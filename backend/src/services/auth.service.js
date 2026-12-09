const crypto = require("node:crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const env = require("../config/env");
const AppError = require("../errors/AppError");

function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash, ...safeUser } = user;
  return safeUser;
}

class AuthService {
  constructor(usuarioRepository, jwtConfig = env.jwt, tokenRevocationRepository = null) {
    this.usuarioRepository = usuarioRepository;
    this.jwtConfig = jwtConfig;
    this.tokenRevocationRepository = tokenRevocationRepository;
  }

  async iniciarSesion(correo, password) {
    const emailNormalized = typeof correo === "string" ? correo.trim().toLowerCase() : "";
    const plainPassword = typeof password === "string" ? password : "";

    if (!emailNormalized || !plainPassword) {
      throw AppError.badRequest("Correo electrónico y contraseña son obligatorio(s)");
    }

    const usuario = await this.usuarioRepository.buscarPorCorreo(emailNormalized);

    // HU-01 CA2: mensaje genérico 401 sin revelar si falló correo, clave o estado inactivo
    if (!usuario || !usuario.activo) {
      throw AppError.unauthorized("Credenciales inválidas o usuario inactivo");
    }

    const passwordValida = await bcrypt.compare(plainPassword, usuario.passwordHash);
    if (!passwordValida) {
      throw AppError.unauthorized("Credenciales inválidas o usuario inactivo");
    }

    const payload = {
      sub: usuario.idUsuario,
      idRol: usuario.idRol,
      rol: usuario.rol,
      nombre: usuario.nombre,
      correo: usuario.correo,
    };

    const token = jwt.sign(payload, this.jwtConfig.secret, {
      expiresIn: this.jwtConfig.expiresIn,
      jwtid: crypto.randomUUID(),
    });

    return {
      token,
      tokenType: "Bearer",
      expiresIn: this.jwtConfig.expiresIn,
      usuario: sanitizeUser(usuario),
    };
  }

  async validarToken(token) {
    if (!token) {
      throw AppError.unauthorized("Token de autenticación requerido");
    }

    let decoded;
    try {
      decoded = jwt.verify(token, this.jwtConfig.secret);
    } catch (_err) {
      throw AppError.unauthorized("Token inválido o expirado");
    }

    if (decoded.jti && this.tokenRevocationRepository) {
      const revocado = await this.tokenRevocationRepository.estaRevocado(decoded.jti);
      if (revocado) {
        throw AppError.unauthorized("Sesión revocada. Inicie sesión nuevamente");
      }
    }

    const usuario = await this.usuarioRepository.buscarPorId(decoded.sub);
    if (!usuario || !usuario.activo) {
      throw AppError.unauthorized("Sesión inválida o usuario desactivado");
    }

    return sanitizeUser(usuario);
  }

  async obtenerPerfil(idUsuario) {
    const usuario = await this.usuarioRepository.buscarPorId(idUsuario);
    if (!usuario || !usuario.activo) {
      throw AppError.unauthorized("Usuario no disponible");
    }
    return sanitizeUser(usuario);
  }

  async cerrarSesion(token) {
    if (token && this.tokenRevocationRepository) {
      let decoded;
      try {
        decoded = jwt.verify(token, this.jwtConfig.secret);
      } catch (_err) {
        throw AppError.unauthorized("Token inválido o expirado");
      }

      if (decoded.jti) {
        const expiraEn = decoded.exp
          ? new Date(decoded.exp * 1000)
          : new Date(Date.now() + 8 * 60 * 60 * 1000);
        await this.tokenRevocationRepository.revocar({
          jti: decoded.jti,
          idUsuario: decoded.sub,
          expiraEn,
        });
      }
    }

    return {
      message: "Sesión cerrada correctamente",
      revoked: Boolean(token && this.tokenRevocationRepository),
    };
  }
}

module.exports = { AuthService, sanitizeUser };
