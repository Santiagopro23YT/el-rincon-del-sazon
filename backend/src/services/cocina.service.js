const AppError = require("../errors/AppError");

const ESTADOS_COCINA_ACTIVOS = Object.freeze(["pendiente", "en_preparacion", "listo"]);
const ESTADOS_DESTINO_AVANCE = Object.freeze(["en_preparacion", "listo", "entregado"]);

// RN-04: máquina de estados estrictamente secuencial
const SIGUIENTE_ESTADO = Object.freeze({
  pendiente: "en_preparacion",
  en_preparacion: "listo",
  listo: "entregado",
});

// Roles autorizados para cada transición operativa (HU-10, HU-11)
const ROLES_POR_TRANSICION = Object.freeze({
  en_preparacion: ["Administrador", "Cocinero"],
  listo: ["Administrador", "Cocinero"],
  entregado: ["Administrador", "Mesero"],
});

function parsePositiveInt(rawValue, label) {
  const num = Number(rawValue);
  if (!Number.isInteger(num) || num <= 0) {
    throw AppError.badRequest(`${label} debe ser un entero positivo`);
  }
  return num;
}

class CocinaService {
  constructor(pedidoRepository) {
    this.pedidoRepository = pedidoRepository;
  }

  async listarComandas({ estado } = {}) {
    let estadoNormalizado = null;
    if (estado !== undefined && estado !== null && estado !== "") {
      if (typeof estado !== "string") {
        throw AppError.badRequest(
          `El filtro estado en cocina debe ser uno de: ${ESTADOS_COCINA_ACTIVOS.join(", ")}`
        );
      }
      estadoNormalizado = estado.trim().toLowerCase();
      if (!ESTADOS_COCINA_ACTIVOS.includes(estadoNormalizado)) {
        throw AppError.badRequest(
          `El filtro estado en cocina debe ser uno de: ${ESTADOS_COCINA_ACTIVOS.join(", ")}`
        );
      }
    }

    return this.pedidoRepository.listarComandasCocina({ estado: estadoNormalizado });
  }

  async avanzarEstadoPedido(rawId, rawNuevoEstado, usuarioSolicitante) {
    const id = parsePositiveInt(rawId, "ID de pedido");

    if (typeof rawNuevoEstado !== "string" || !rawNuevoEstado.trim()) {
      throw AppError.badRequest(
        `El nuevo estado es obligatorio y debe ser uno de: ${ESTADOS_DESTINO_AVANCE.join(", ")}`
      );
    }

    const nuevoEstado = rawNuevoEstado.trim().toLowerCase();

    if (nuevoEstado === "cancelado") {
      throw AppError.conflict(
        "Para cancelar un pedido utilice el endpoint PATCH /api/pedidos/:id/cancelar"
      );
    }

    if (!ESTADOS_DESTINO_AVANCE.includes(nuevoEstado)) {
      throw AppError.badRequest(
        `El nuevo estado debe ser uno de: ${ESTADOS_DESTINO_AVANCE.join(", ")}`
      );
    }

    const actual = await this.pedidoRepository.buscarPorId(id);
    if (!actual) {
      throw AppError.notFound("Pedido no encontrado");
    }

    const esperado = SIGUIENTE_ESTADO[actual.estado];
    if (!esperado) {
      throw AppError.conflict(
        `El pedido ya se encuentra en estado final '${actual.estado}' y no admite transiciones`
      );
    }

    // RN-04: bloquea saltos o retrocesos en el flujo secuencial de preparación
    if (nuevoEstado !== esperado) {
      throw AppError.conflict(
        `Transición de estado inválida: de '${actual.estado}' solo se puede avanzar a '${esperado}'`
      );
    }

    const rolesPermitidos = ROLES_POR_TRANSICION[nuevoEstado] || [];
    const rolUsuario = usuarioSolicitante ? usuarioSolicitante.rol : null;
    if (!rolesPermitidos.includes(rolUsuario)) {
      throw AppError.forbidden(
        `Acceso denegado: para pasar un pedido a '${nuevoEstado}' se requiere rol ${rolesPermitidos.join(" o ")}`
      );
    }

    // RN-04 & RN-05: revalidar el estado previo exacto dentro de la transacción FOR UPDATE
    return this.pedidoRepository.cambiarEstadoConTransaccion(id, nuevoEstado, {
      liberarMesaSiSinActivos: nuevoEstado === "entregado",
      estadosActualesPermitidos: [actual.estado],
    });
  }
}

module.exports = {
  CocinaService,
  ESTADOS_COCINA_ACTIVOS,
  ESTADOS_DESTINO_AVANCE,
  SIGUIENTE_ESTADO,
};
