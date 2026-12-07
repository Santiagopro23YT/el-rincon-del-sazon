const { Router } = require("express");
const { createHealthRouter } = require("./health.routes");
const { createAuthRouter } = require("./auth.routes");
const { createUsuarioRouter } = require("./usuario.routes");
const { MySQLUsuarioRepository } = require("../repositories/mysqlUsuario.repository");
const { AuthService } = require("../services/auth.service");
const { UsuarioService } = require("../services/usuario.service");
const { createAuthenticateJWT } = require("../middlewares/auth.middleware");

function createApiRouter(options = {}) {
  const router = Router();

  const usuarioRepository = options.usuarioRepository || new MySQLUsuarioRepository();
  const authService = options.authService || new AuthService(usuarioRepository);
  const usuarioService = options.usuarioService || new UsuarioService(usuarioRepository);
  const authenticateJWT = options.authenticateJWT || createAuthenticateJWT(authService);

  router.use(createHealthRouter(options));
  router.use("/auth", createAuthRouter({ authService, authenticateJWT }));
  router.use("/usuarios", createUsuarioRouter({ usuarioService, authenticateJWT }));

  return router;
}

module.exports = { createApiRouter };
