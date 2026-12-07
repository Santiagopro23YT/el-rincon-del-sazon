const { Router } = require("express");
const { createAuthController } = require("../controllers/auth.controller");

function createAuthRouter({ authService, authenticateJWT }) {
  const router = Router();
  const controller = createAuthController(authService);

  router.post("/login", controller.login);
  router.get("/me", authenticateJWT, controller.me);
  router.post("/logout", authenticateJWT, controller.logout);

  return router;
}

module.exports = { createAuthRouter };
