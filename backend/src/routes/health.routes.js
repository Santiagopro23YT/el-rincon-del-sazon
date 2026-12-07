const { Router } = require("express");
const { createHealthController } = require("../controllers/health.controller");

function createHealthRouter(options = {}) {
  const router = Router();
  const controller = createHealthController(options);

  router.get("/health", controller.getHealth);

  return router;
}

module.exports = { createHealthRouter };
