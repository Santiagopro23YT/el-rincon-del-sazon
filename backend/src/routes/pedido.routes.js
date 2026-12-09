const { Router } = require("express");
const { createPedidoController } = require("../controllers/pedido.controller");
const { authorizeRoles } = require("../middlewares/auth.middleware");

function createPedidoRouter({ pedidoService, authenticateJWT }) {
  const router = Router();
  const controller = createPedidoController(pedidoService);

  router.use(authenticateJWT);

  // Consulta de pedidos disponible para roles autenticados
  router.get("/", controller.listar);
  router.get("/:id", controller.obtenerPorId);

  // Registro de pedidos reservado a Mesero y Administrador (RF-08, HU-08)
  router.post("/", authorizeRoles("Administrador", "Mesero"), controller.crear);

  return router;
}

module.exports = { createPedidoRouter };
