const { Router } = require("express");
const { createHealthRouter } = require("./health.routes");

function createApiRouter(options = {}) {
  const router = Router();

  router.use(createHealthRouter(options));

  return router;
}

module.exports = { createApiRouter };
