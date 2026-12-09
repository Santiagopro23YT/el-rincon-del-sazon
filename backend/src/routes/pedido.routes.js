const { Router } = require("express");
const { createPedidoController } = require("../controllers/pedido.controller");
const { authorizeRoles } = require("../middlewares/auth.middleware");

function createPedidoRouter({ pedidoService, cocinaService, authenticateJWT }) {
  const router = Router();
  const controller = createPedidoController(pedidoService, cocinaService);

  router.use(authenticateJWT);

  // Consulta de pedidos disponible para roles autenticados
  router.get("/", controller.listar);
  router.get("/:id", controller.obtenerPorId);

  // Registro, edición (RN-03) y cancelación (RN-03, RN-05) para Mesero y Administrador
  router.post("/", authorizeRoles("Administrador", "Mesero"), controller.crear);
  router.put("/:id", authorizeRoles("Administrador", "Mesero"), controller.editar);
  router.patch("/:id/cancelar", authorizeRoles("Administrador", "Mesero"), controller.cancelar);

  // Avance secuencial de estados (RN-04, HU-10, HU-11): Cocina avanza preparación y Mesero/Admin entregan
  router.patch(
    "/:id/estado",
    authorizeRoles("Administrador", "Cocinero", "Mesero"),
    controller.avanzarEstado
  );

  return router;
}

module.exports = { createPedidoRouter };
