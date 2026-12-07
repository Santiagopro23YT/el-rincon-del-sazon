const bcrypt = require("bcryptjs");
const AppError = require("../errors/AppError");
const { sanitizeUser } = require("./auth.service");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BCRYPT_ROUNDS = 10;

function parsePositiveId(rawId, label = "ID") {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw AppError.badRequest(`${label} inválido`);
  }
  return id;
}

class UsuarioService {
  constructor(usuarioRepository) {
    this.usuarioRepository = usuarioRepository;
  }

  async listarUsuarios() {
    const usuarios = await this.usuarioRepository.listarTodos();
    return usuarios.map(sanitizeUser);
  }

  async listarRoles() {
    return this.usuarioRepository.listarRoles();
  }

  async obtenerUsuarioPorId(rawId) {
    const id = parsePositiveId(rawId, "ID de usuario");
    const usuario = await this.usuarioRepository.buscarPorId(id);
    if (!usuario) {
      throw AppError.notFound("Usuario no encontrado");
    }
    return sanitizeUser(usuario);
  }

  async crearUsuario({ nombre, correo, password, idRol }) {
    const nombreLimpio = typeof nombre === "string" ? nombre.trim() : "";
    const correoLimpio = typeof correo === "string" ? correo.trim().toLowerCase() : "";
    const clave = typeof password === "string" ? password : "";
    const rolId = Number(idRol);

    if (!nombreLimpio || nombreLimpio.length < 2 || nombreLimpio.length > 100) {
      throw AppError.badRequest("El nombre es obligatorio (2 a 100 caracteres)");
    }
    if (!correoLimpio || !EMAIL_REGEX.test(correoLimpio) || correoLimpio.length > 120) {
      throw AppError.badRequest("Debe proporcionar un correo electrónico válido");
    }
    if (!clave || clave.length < 6) {
      throw AppError.badRequest("La contraseña debe tener al menos 6 caracteres");
    }
    if (!Number.isInteger(rolId) || rolId <= 0) {
      throw AppError.badRequest("Debe asignar un rol válido");
    }

    const rol = await this.usuarioRepository.buscarRolPorId(rolId);
    if (!rol) {
      throw AppError.badRequest("El rol especificado no existe");
    }

    // HU-03 CA2: duplicidad de correo -> HTTP 409
    const existente = await this.usuarioRepository.buscarPorCorreo(correoLimpio);
    if (existente) {
      throw AppError.conflict("Ya existe un usuario registrado con ese correo electrónico");
    }

    const passwordHash = await bcrypt.hash(clave, BCRYPT_ROUNDS);
    const creado = await this.usuarioRepository.guardar({
      nombre: nombreLimpio,
      correo: correoLimpio,
      passwordHash,
      idRol: rolId,
    });

    return sanitizeUser(creado);
  }

  async editarUsuario(rawId, { nombre, correo, idRol, password, activo }) {
    const id = parsePositiveId(rawId, "ID de usuario");
    const actual = await this.usuarioRepository.buscarPorId(id);
    if (!actual) {
      throw AppError.notFound("Usuario no encontrado");
    }

    const cambios = {};

    if (nombre !== undefined) {
      const nombreLimpio = typeof nombre === "string" ? nombre.trim() : "";
      if (!nombreLimpio || nombreLimpio.length < 2 || nombreLimpio.length > 100) {
        throw AppError.badRequest("El nombre debe tener entre 2 y 100 caracteres");
      }
      cambios.nombre = nombreLimpio;
    }

    if (correo !== undefined) {
      const correoLimpio = typeof correo === "string" ? correo.trim().toLowerCase() : "";
      if (!correoLimpio || !EMAIL_REGEX.test(correoLimpio) || correoLimpio.length > 120) {
        throw AppError.badRequest("Debe proporcionar un correo electrónico válido");
      }
      if (correoLimpio !== actual.correo.toLowerCase()) {
        const duplicado = await this.usuarioRepository.buscarPorCorreo(correoLimpio);
        if (duplicado && duplicado.idUsuario !== id) {
          throw AppError.conflict("Ya existe otro usuario registrado con ese correo electrónico");
        }
      }
      cambios.correo = correoLimpio;
    }

    if (idRol !== undefined) {
      const rolId = Number(idRol);
      if (!Number.isInteger(rolId) || rolId <= 0) {
        throw AppError.badRequest("El rol proporcionado es inválido");
      }
      const rol = await this.usuarioRepository.buscarRolPorId(rolId);
      if (!rol) {
        throw AppError.badRequest("El rol especificado no existe");
      }
      cambios.idRol = rolId;
    }

    if (password !== undefined && password !== "") {
      if (typeof password !== "string" || password.length < 6) {
        throw AppError.badRequest("La nueva contraseña debe tener al menos 6 caracteres");
      }
      cambios.passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    }

    if (activo !== undefined) {
      if (typeof activo !== "boolean") {
        throw AppError.badRequest("El campo activo debe ser booleano");
      }
      cambios.activo = activo;
    }

    if (Object.keys(cambios).length === 0) {
      throw AppError.badRequest("Debe enviar al menos un campo para actualizar");
    }

    const actualizado = await this.usuarioRepository.actualizar(id, cambios);
    return sanitizeUser(actualizado);
  }

  async desactivarUsuario(rawId, actorIdUsuario) {
    const id = parsePositiveId(rawId, "ID de usuario");
    const actual = await this.usuarioRepository.buscarPorId(id);
    if (!actual) {
      throw AppError.notFound("Usuario no encontrado");
    }

    if (actorIdUsuario && id === Number(actorIdUsuario)) {
      throw AppError.conflict("No puede desactivar su propia cuenta de administrador activa");
    }

    // RN-06: desactivación lógica sin borrado físico
    const desactivado = await this.usuarioRepository.desactivar(id);
    return sanitizeUser(desactivado);
  }
}

module.exports = { UsuarioService };
