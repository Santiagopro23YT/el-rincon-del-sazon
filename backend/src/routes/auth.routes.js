const { Router } = require("express");
const { createAuthController } = require("../controllers/auth.controller");
const { createLoginRateLimiter } = require("../middlewares/loginRateLimiter");

function createAuthRouter({ authService, authenticateJWT, loginRateLimiter }) {
  const router = Router();
  const controller = createAuthController(authService);
  const rateLimitMiddleware = loginRateLimiter || createLoginRateLimiter();

  router.post("/login", rateLimitMiddleware, controller.login);
  router.get("/me", authenticateJWT, controller.me);
  router.post("/logout", authenticateJWT, controller.logout);

  return router;
}

module.exports = { createAuthRouter };
