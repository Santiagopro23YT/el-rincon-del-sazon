const AppError = require("../errors/AppError");

const ESTADOS_MESA_VALIDOS = Object.freeze(["disponible", "ocupada", "reservada"]);

function parsePositiveInt(rawValue, label) {
  const num = Number(rawValue);
  if (!Number.isInteger(num) || num <= 0) {
    throw AppError.badRequest(`${label} debe ser un entero positivo`);
  }
  return num;
}

function normalizeEstadoMesa(rawEstado) {
  if (typeof rawEstado !== "string") {
    throw AppError.badRequest(
      `El estado de mesa debe ser uno de: ${ESTADOS_MESA_VALIDOS.join(", ")}`
    );
  }
  const normalizado = rawEstado.trim().toLowerCase();
  if (!ESTADOS_MESA_VALIDOS.includes(normalizado)) {
    throw AppError.badRequest(
      `El estado de mesa debe ser uno de: ${ESTADOS_MESA_VALIDOS.join(", ")}`
    );
  }
  return normalizado;
}

class MesaService {
  constructor(mesaRepository) {
    this.mesaRepository = mesaRepository;
  }

  async listarMesas({ estado, incluirInactivas = false } = {}) {
    let estadoNormalizado = null;
    if (estado !== undefined && estado !== null && estado !== "") {
      estadoNormalizado = normalizeEstadoMesa(estado);
    }

    return this.mesaRepository.listar({
      estado: estadoNormalizado,
      incluirInactivas: Boolean(incluirInactivas),
    });
  }

  async obtenerMesaPorId(rawId) {
    const id = parsePositiveInt(rawId, "ID de mesa");
    const mesa = await this.mesaRepository.buscarPorId(id);
    if (!mesa) {
      throw AppError.notFound("Mesa no encontrada");
    }
    return mesa;
  }

  async crearMesa({ numero, capacidad, estado = "disponible" }) {
    const numMesa = parsePositiveInt(numero, "El número de mesa");
    const capMesa = parsePositiveInt(capacidad, "La capacidad de la mesa");
    const estadoMesa = normalizeEstadoMesa(estado);

    const existente = await this.mesaRepository.buscarPorNumero(numMesa);
    if (existente) {
      throw AppError.conflict(`Ya existe la mesa número ${numMesa}`);
    }

    return this.mesaRepository.guardar({
      numero: numMesa,
      capacidad: capMesa,
      estado: estadoMesa,
    });
  }

  async actualizarMesa(rawId, { numero, capacidad, estado, activa }) {
    const id = parsePositiveInt(rawId, "ID de mesa");
    const actual = await this.mesaRepository.buscarPorId(id);
    if (!actual) {
      throw AppError.notFound("Mesa no encontrada");
    }

    const cambios = {};

    if (numero !== undefined) {
      const numMesa = parsePositiveInt(numero, "El número de mesa");
      const otra = await this.mesaRepository.buscarPorNumero(numMesa);
      if (otra && otra.idMesa !== id) {
        throw AppError.conflict(`Ya existe la mesa número ${numMesa}`);
      }
      cambios.numero = numMesa;
    }

    if (capacidad !== undefined) {
      cambios.capacidad = parsePositiveInt(capacidad, "La capacidad de la mesa");
    }

    if (estado !== undefined) {
      const nuevoEstado = normalizeEstadoMesa(estado);
      if (nuevoEstado !== "ocupada") {
        const pedidosActivos = await this.mesaRepository.contarPedidosActivos(id);
        if (pedidosActivos > 0) {
          throw AppError.conflict(
            "No se puede cambiar la mesa a disponible o reservada mientras tenga pedidos activos"
          );
        }
      }
      cambios.estado = nuevoEstado;
    }

    if (activa !== undefined) {
      if (typeof activa !== "boolean") {
        throw AppError.badRequest("El campo activa debe ser booleano");
      }
      if (activa === false) {
        const pedidosActivos = await this.mesaRepository.contarPedidosActivos(id);
        if (pedidosActivos > 0) {
          throw AppError.conflict("No se puede desactivar una mesa con pedidos activos");
        }
      }
      cambios.activa = activa;
    }

    if (Object.keys(cambios).length === 0) {
      throw AppError.badRequest("Debe enviar al menos un campo para actualizar");
    }

    return this.mesaRepository.actualizar(id, cambios);
  }

  async cambiarEstadoMesa(rawId, rawEstado) {
    const id = parsePositiveInt(rawId, "ID de mesa");
    const nuevoEstado = normalizeEstadoMesa(rawEstado);

    const actual = await this.mesaRepository.buscarPorId(id);
    if (!actual) {
      throw AppError.notFound("Mesa no encontrada");
    }
    if (!actual.activa) {
      throw AppError.conflict("No se puede cambiar el estado de una mesa inactiva");
    }

    // RN-05: protege la integridad de mesas con pedidos en curso
    if (nuevoEstado !== "ocupada") {
      const pedidosActivos = await this.mesaRepository.contarPedidosActivos(id);
      if (pedidosActivos > 0) {
        throw AppError.conflict(
          "No se puede liberar o reservar una mesa mientras tenga pedidos activos"
        );
      }
    }

    return this.mesaRepository.actualizarEstado(id, nuevoEstado);
  }

  async desactivarMesa(rawId) {
    const id = parsePositiveInt(rawId, "ID de mesa");
    const actual = await this.mesaRepository.buscarPorId(id);
    if (!actual) {
      throw AppError.notFound("Mesa no encontrada");
    }

    const pedidosActivos = await this.mesaRepository.contarPedidosActivos(id);
    if (pedidosActivos > 0) {
      throw AppError.conflict("No se puede desactivar una mesa con pedidos activos");
    }

    return this.mesaRepository.desactivar(id);
  }
}

module.exports = {
  MesaService,
  ESTADOS_MESA_VALIDOS,
};
