const AppError = require("../errors/AppError");

function createAuthenticateJWT(authService) {
  return async function authenticateJWT(req, _res, next) {
    try {
      const authHeader = req.headers.authorization || "";
      if (!authHeader.startsWith("Bearer ")) {
        throw AppError.unauthorized("Cabecera Authorization Bearer requerida");
      }

      const token = authHeader.slice(7).trim();
      const usuario = await authService.validarToken(token);
      req.user = usuario;
      req.authToken = token;
      return next();
    } catch (err) {
      return next(err);
    }
  };
}

function authorizeRoles(...allowedRoles) {
  return function roleGuard(req, _res, next) {
    if (!req.user) {
      return next(AppError.unauthorized("Usuario no autenticado"));
    }

    if (!allowedRoles.includes(req.user.rol)) {
      return next(
        AppError.forbidden(
          `Acceso denegado: se requiere rol ${allowedRoles.join(" o ")}`
        )
      );
    }

    return next();
  };
}

module.exports = {
  createAuthenticateJWT,
  authorizeRoles,
};
