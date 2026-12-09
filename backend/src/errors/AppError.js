class AppError extends Error {
  constructor(message, statusCode = 500, code = "INTERNAL_ERROR", details = null) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(message = "Solicitud inválida", details = null) {
    return new AppError(message, 400, "BAD_REQUEST", details);
  }

  static unauthorized(message = "No autenticado") {
    return new AppError(message, 401, "UNAUTHORIZED");
  }

  static forbidden(message = "No autorizado para realizar esta acción") {
    return new AppError(message, 403, "FORBIDDEN");
  }

  static notFound(message = "Recurso no encontrado") {
    return new AppError(message, 404, "NOT_FOUND");
  }

  static conflict(message = "Conflicto con el estado actual del recurso", details = null) {
    return new AppError(message, 409, "CONFLICT", details);
  }

  static tooManyRequests(message = "Demasiadas solicitudes. Intente nuevamente más tarde", details = null) {
    return new AppError(message, 429, "TOO_MANY_REQUESTS", details);
  }
}

module.exports = AppError;
