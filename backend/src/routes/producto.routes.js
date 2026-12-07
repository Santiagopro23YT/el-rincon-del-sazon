const { Router } = require("express");
const { createProductoController } = require("../controllers/producto.controller");
const { authorizeRoles } = require("../middlewares/auth.middleware");

function createProductoRouter({ productoService, authenticateJWT }) {
  const router = Router();
  const controller = createProductoController(productoService);

  router.use(authenticateJWT);

  // Consulta y filtrado abiertos a todos los roles autenticados (RF-05)
  router.get("/", controller.listar);
  router.get("/:id", controller.obtenerPorId);

  // Administración y cambio rápido de disponibilidad exclusivos de Administrador (RF-05, RF-06)
  router.post("/", authorizeRoles("Administrador"), controller.crear);
  router.put("/:id", authorizeRoles("Administrador"), controller.editar);
  router.patch("/:id/disponibilidad", authorizeRoles("Administrador"), controller.cambiarDisponibilidad);
  router.patch("/:id/desactivar", authorizeRoles("Administrador"), controller.desactivar);

  return router;
}

module.exports = { createProductoRouter };
