const AppError = require("../errors/AppError");
const env = require("../config/env");

function normalizeError(err) {
  if (err instanceof AppError) {
    return err;
  }

  // JSON mal formado en el cuerpo de la petición
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return AppError.badRequest("El cuerpo JSON de la petición es inválido");
  }

  // Errores estándar de JWT
  if (err && (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError")) {
    return AppError.unauthorized("Token inválido o expirado");
  }

  // Errores frecuentes de MySQL / TiDB
  if (err && err.code === "ER_DUP_ENTRY") {
    return AppError.conflict("Ya existe un registro con el mismo valor único");
  }

  if (err && (err.code === "ER_NO_REFERENCED_ROW_2" || err.code === "ER_BAD_FIELD_ERROR")) {
    return AppError.badRequest("Referencia o datos inválidos en la operación solicitada");
  }

  if (err && err.code === "ER_CHECK_CONSTRAINT_VIOLATED") {
    return AppError.badRequest("Los datos incumplen una restricción de dominio");
  }

  return new AppError("Error interno del servidor", 500, "INTERNAL_ERROR");
}

function errorHandler(err, _req, res, _next) {
  const normalized = normalizeError(err);

  if (normalized.statusCode >= 500 && env.nodeEnv !== "test") {
    console.error("[backend] Error no controlado:", err);
  }

  const payload = {
    status: "error",
    code: normalized.code,
    message: normalized.message,
  };

  if (normalized.details) {
    payload.details = normalized.details;
  }

  return res.status(normalized.statusCode).json(payload);
}

module.exports = {
  normalizeError,
  errorHandler,
};
