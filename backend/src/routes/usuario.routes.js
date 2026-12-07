const { Router } = require("express");
const { createUsuarioController } = require("../controllers/usuario.controller");
const { authorizeRoles } = require("../middlewares/auth.middleware");

function createUsuarioRouter({ usuarioService, authenticateJWT }) {
  const router = Router();
  const controller = createUsuarioController(usuarioService);

  // RF-02 y RF-03: gestión de personal restringida exclusivamente a Administrador
  router.use(authenticateJWT, authorizeRoles("Administrador"));

  router.get("/roles", controller.listarRoles);
  router.get("/", controller.listar);
  router.get("/:id", controller.obtenerPorId);
  router.post("/", controller.crear);
  router.put("/:id", controller.editar);
  router.patch("/:id/desactivar", controller.desactivar);

  return router;
}

module.exports = { createUsuarioRouter };
