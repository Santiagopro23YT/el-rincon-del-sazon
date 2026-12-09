const { Router } = require("express");
const { createMesaController } = require("../controllers/mesa.controller");
const { authorizeRoles } = require("../middlewares/auth.middleware");

function createMesaRouter({ mesaService, authenticateJWT }) {
  const router = Router();
  const controller = createMesaController(mesaService);

  router.use(authenticateJWT);

  // Consulta del salón abierta a todos los roles autenticados (RF-07)
  router.get("/", controller.listar);
  router.get("/:id", controller.obtenerPorId);

  // Cambio operativo de estado permitido a Mesero y Administrador (RF-07, RN-05)
  router.patch(
    "/:id/estado",
    authorizeRoles("Administrador", "Mesero"),
    controller.cambiarEstado
  );

  // Gestión estructural de mesas exclusiva de Administrador
  router.post("/", authorizeRoles("Administrador"), controller.crear);
  router.put("/:id", authorizeRoles("Administrador"), controller.editar);
  router.patch("/:id/desactivar", authorizeRoles("Administrador"), controller.desactivar);

  return router;
}

module.exports = { createMesaRouter };
