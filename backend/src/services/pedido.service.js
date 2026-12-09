const AppError = require("../errors/AppError");

const ESTADOS_PEDIDO_VALIDOS = Object.freeze([
  "pendiente",
  "en_preparacion",
  "listo",
  "entregado",
  "cancelado",
]);

function parsePositiveInt(rawValue, label) {
  const num = Number(rawValue);
  if (!Number.isInteger(num) || num <= 0) {
    throw AppError.badRequest(`${label} debe ser un entero positivo`);
  }
  return num;
}

function normalizeEstadoPedido(rawEstado) {
  if (typeof rawEstado !== "string") {
    throw AppError.badRequest(
      `El estado del pedido debe ser uno de: ${ESTADOS_PEDIDO_VALIDOS.join(", ")}`
    );
  }
  const normalizado = rawEstado.trim().toLowerCase();
  if (!ESTADOS_PEDIDO_VALIDOS.includes(normalizado)) {
    throw AppError.badRequest(
      `El estado del pedido debe ser uno de: ${ESTADOS_PEDIDO_VALIDOS.join(", ")}`
    );
  }
  return normalizado;
}

class PedidoService {
  constructor(pedidoRepository, mesaRepository, productoRepository) {
    this.pedidoRepository = pedidoRepository;
    this.mesaRepository = mesaRepository;
    this.productoRepository = productoRepository;
  }

  async _validarYCalcularDetalles(items) {
    if (!Array.isArray(items) || items.length === 0) {
      throw AppError.badRequest("El pedido debe incluir al menos un producto");
    }

    const productosCache = new Map();
    const detallesCalculados = [];

    for (let i = 0; i < items.length; i += 1) {
      const rawItem = items[i];
      if (!rawItem || typeof rawItem !== "object") {
        throw AppError.badRequest(`El ítem #${i + 1} del pedido es inválido`);
      }

      const idProducto = parsePositiveInt(
        rawItem.idProducto,
        `El idProducto del ítem #${i + 1}`
      );
      const cantidad = parsePositiveInt(
        rawItem.cantidad,
        `La cantidad del ítem #${i + 1}`
      );

      const notas =
        rawItem.notas === null || rawItem.notas === undefined
          ? null
          : String(rawItem.notas).trim() || null;

      if (notas && notas.length > 200) {
        throw AppError.badRequest(
          `Las notas del ítem #${i + 1} no pueden superar los 200 caracteres`
        );
      }

      let producto = productosCache.get(idProducto);
      if (!producto) {
        producto = await this.productoRepository.buscarPorId(idProducto);
        if (!producto) {
          throw AppError.notFound(`Producto con ID ${idProducto} no encontrado`);
        }
        productosCache.set(idProducto, producto);
      }

      // RN-01: bloquear productos agotados, inactivos o pertenecientes a categorías inactivas
      if (!producto.activo || !producto.categoriaActiva) {
        throw AppError.conflict(
          `El producto "${producto.nombre}" no está activo en el menú`
        );
      }
      if (!producto.disponible) {
        throw AppError.conflict(
          `El producto "${producto.nombre}" se encuentra agotado y no puede agregarse al pedido`
        );
      }

      // RN-02: precio unitario y subtotal calculados exclusivamente desde BD
      const precioUnitario = Number(Number(producto.precio).toFixed(2));
      const subtotal = Number((precioUnitario * cantidad).toFixed(2));

      detallesCalculados.push({
        idProducto,
        cantidad,
        precioUnitario,
        subtotal,
        notas,
      });
    }

    const total = Number(
      detallesCalculados.reduce((acc, item) => acc + item.subtotal, 0).toFixed(2)
    );

    return { detallesCalculados, total };
  }

  async listarPedidos({ estado, mesaId, usuarioId } = {}) {
    let estadoNormalizado = null;
    if (estado !== undefined && estado !== null && estado !== "") {
      estadoNormalizado = normalizeEstadoPedido(estado);
    }

    let parsedMesaId = null;
    if (mesaId !== undefined && mesaId !== null && mesaId !== "") {
      parsedMesaId = parsePositiveInt(mesaId, "ID de mesa");
    }

    let parsedUsuarioId = null;
    if (usuarioId !== undefined && usuarioId !== null && usuarioId !== "") {
      parsedUsuarioId = parsePositiveInt(usuarioId, "ID de usuario");
    }

    return this.pedidoRepository.listar({
      estado: estadoNormalizado,
      mesaId: parsedMesaId,
      usuarioId: parsedUsuarioId,
    });
  }

  async obtenerPedidoPorId(rawId) {
    const id = parsePositiveInt(rawId, "ID de pedido");
    const pedido = await this.pedidoRepository.buscarPorId(id);
    if (!pedido) {
      throw AppError.notFound("Pedido no encontrado");
    }
    return pedido;
  }

  async crearPedido(idUsuario, { idMesa, observaciones = null, items }) {
    const usuarioId = parsePositiveInt(idUsuario, "ID de usuario");
    const mesaId = parsePositiveInt(idMesa, "ID de mesa");

    const obsLimpia =
      observaciones === null || observaciones === undefined
        ? null
        : String(observaciones).trim() || null;

    if (obsLimpia && obsLimpia.length > 255) {
      throw AppError.badRequest("Las observaciones no pueden superar los 255 caracteres");
    }

    const mesa = await this.mesaRepository.buscarPorId(mesaId);
    if (!mesa) {
      throw AppError.notFound("Mesa no encontrada");
    }
    if (!mesa.activa) {
      throw AppError.conflict("La mesa seleccionada se encuentra inactiva");
    }

    const { detallesCalculados, total } = await this._validarYCalcularDetalles(items);

    return this.pedidoRepository.crearConTransaccion({
      idUsuario: usuarioId,
      idMesa: mesaId,
      observaciones: obsLimpia,
      total,
      items: detallesCalculados,
    });
  }

  // HU-09 & RN-03: solo se permite editar un pedido mientras permanezca en estado pendiente
  async editarPedido(rawId, { observaciones, items }) {
    const id = parsePositiveInt(rawId, "ID de pedido");

    if (observaciones === undefined && items === undefined) {
      throw AppError.badRequest("Debe enviar observaciones o items para actualizar el pedido");
    }

    const actual = await this.pedidoRepository.buscarPorId(id);
    if (!actual) {
      throw AppError.notFound("Pedido no encontrado");
    }

    if (actual.estado !== "pendiente") {
      throw AppError.conflict("Solo se pueden modificar pedidos en estado pendiente");
    }

    const cambios = {};

    if (observaciones !== undefined) {
      const obsLimpia =
        observaciones === null ? null : String(observaciones).trim() || null;
      if (obsLimpia && obsLimpia.length > 255) {
        throw AppError.badRequest("Las observaciones no pueden superar los 255 caracteres");
      }
      cambios.observaciones = obsLimpia;
    }

    if (items !== undefined) {
      const { detallesCalculados, total } = await this._validarYCalcularDetalles(items);
      cambios.items = detallesCalculados;
      cambios.total = total;
    }

    return this.pedidoRepository.actualizarConTransaccion(id, cambios);
  }

  // HU-09, RN-03 & RN-05: cancelar pedido y liberar mesa si no quedan pedidos activos
  async cancelarPedido(rawId, usuarioSolicitante) {
    const id = parsePositiveInt(rawId, "ID de pedido");
    const actual = await this.pedidoRepository.buscarPorId(id);
    if (!actual) {
      throw AppError.notFound("Pedido no encontrado");
    }

    if (actual.estado === "entregado" || actual.estado === "cancelado") {
      throw AppError.conflict(
        `No se puede cancelar un pedido en estado '${actual.estado}'`
      );
    }

    // RN-03: si el pedido ya entró a cocina (en_preparacion o listo), solo un Administrador puede cancelarlo
    const rol = usuarioSolicitante ? usuarioSolicitante.rol : null;
    if (actual.estado !== "pendiente" && rol !== "Administrador") {
      throw AppError.forbidden(
        "Solo un Administrador puede cancelar un pedido que ya está en preparación o listo"
      );
    }

    const estadosPermitidosParaCancelar =
      rol === "Administrador" ? ["pendiente", "en_preparacion", "listo"] : ["pendiente"];

    return this.pedidoRepository.cambiarEstadoConTransaccion(id, "cancelado", {
      liberarMesaSiSinActivos: true,
      estadosActualesPermitidos: estadosPermitidosParaCancelar,
    });
  }
}

module.exports = {
  PedidoService,
  ESTADOS_PEDIDO_VALIDOS,
};
