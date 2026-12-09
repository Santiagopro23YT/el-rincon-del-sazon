const { Router } = require("express");
const { createReporteController } = require("../controllers/reporte.controller");
const { authorizeRoles } = require("../middlewares/auth.middleware");

function createReporteRouter({ reporteService, authenticateJWT }) {
  const router = Router();
  const controller = createReporteController(reporteService);

  router.use(authenticateJWT);
  // HU-12 y HU-13: reportes reservados exclusivamente al Administrador (403 a otros roles)
  router.use(authorizeRoles("Administrador"));

  router.get("/ventas", controller.ventas);
  router.get("/platos-mas-solicitados", controller.platosMasSolicitados);

  return router;
}

module.exports = { createReporteRouter };
