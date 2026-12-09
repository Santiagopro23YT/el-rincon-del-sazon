const { Router } = require("express");
const { createCocinaController } = require("../controllers/cocina.controller");

function createCocinaRouter({ cocinaService, authenticateJWT }) {
  const router = Router();
  const controller = createCocinaController(cocinaService);

  router.use(authenticateJWT);

  // Tablero FIFO de comandas activas (HU-10)
  router.get("/comandas", controller.listarComandas);

  return router;
}

module.exports = { createCocinaRouter };
