const { Router } = require("express");
const { createCategoriaController } = require("../controllers/categoria.controller");
const { authorizeRoles } = require("../middlewares/auth.middleware");

function createCategoriaRouter({ categoriaService, authenticateJWT }) {
  const router = Router();
  const controller = createCategoriaController(categoriaService);

  router.use(authenticateJWT);

  // Consulta abierta a todos los roles autenticados (Administrador, Mesero, Cocinero)
  router.get("/", controller.listar);
  router.get("/:id", controller.obtenerPorId);

  // Escritura exclusiva de Administrador (RF-04)
  router.post("/", authorizeRoles("Administrador"), controller.crear);
  router.put("/:id", authorizeRoles("Administrador"), controller.editar);
  router.patch("/:id/desactivar", authorizeRoles("Administrador"), controller.desactivar);

  return router;
}

module.exports = { createCategoriaRouter };
