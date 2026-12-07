const AppError = require("../errors/AppError");

function parsePositiveId(rawId, label = "ID") {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw AppError.badRequest(`${label} inválido`);
  }
  return id;
}

class CategoriaService {
  constructor(categoriaRepository) {
    this.categoriaRepository = categoriaRepository;
  }

  async listarCategorias({ incluirInactivas = false } = {}) {
    return this.categoriaRepository.listar({ incluirInactivas });
  }

  async obtenerCategoriaPorId(rawId) {
    const id = parsePositiveId(rawId, "ID de categoría");
    const categoria = await this.categoriaRepository.buscarPorId(id);
    if (!categoria) {
      throw AppError.notFound("Categoría no encontrada");
    }
    return categoria;
  }

  async crearCategoria({ nombre, descripcion = null }) {
    const nombreLimpio = typeof nombre === "string" ? nombre.trim() : "";
    const descLimpia =
      descripcion === null || descripcion === undefined
        ? null
        : String(descripcion).trim() || null;

    if (!nombreLimpio || nombreLimpio.length < 2 || nombreLimpio.length > 60) {
      throw AppError.badRequest("El nombre de la categoría es obligatorio (2 a 60 caracteres)");
    }
    if (descLimpia && descLimpia.length > 200) {
      throw AppError.badRequest("La descripción no puede superar los 200 caracteres");
    }

    // HU-04 CA2: nombre único
    const existente = await this.categoriaRepository.buscarPorNombre(nombreLimpio);
    if (existente) {
      throw AppError.conflict("Ya existe una categoría con ese nombre");
    }

    return this.categoriaRepository.guardar({
      nombre: nombreLimpio,
      descripcion: descLimpia,
    });
  }

  async editarCategoria(rawId, { nombre, descripcion, activa }) {
    const id = parsePositiveId(rawId, "ID de categoría");
    const actual = await this.categoriaRepository.buscarPorId(id);
    if (!actual) {
      throw AppError.notFound("Categoría no encontrada");
    }

    const cambios = {};

    if (nombre !== undefined) {
      const nombreLimpio = typeof nombre === "string" ? nombre.trim() : "";
      if (!nombreLimpio || nombreLimpio.length < 2 || nombreLimpio.length > 60) {
        throw AppError.badRequest("El nombre de la categoría debe tener entre 2 y 60 caracteres");
      }
      if (nombreLimpio.toLowerCase() !== actual.nombre.toLowerCase()) {
        const duplicada = await this.categoriaRepository.buscarPorNombre(nombreLimpio);
        if (duplicada && duplicada.idCategoria !== id) {
          throw AppError.conflict("Ya existe otra categoría con ese nombre");
        }
      }
      cambios.nombre = nombreLimpio;
    }

    if (descripcion !== undefined) {
      const descLimpia = descripcion === null ? null : String(descripcion).trim() || null;
      if (descLimpia && descLimpia.length > 200) {
        throw AppError.badRequest("La descripción no puede superar los 200 caracteres");
      }
      cambios.descripcion = descLimpia;
    }

    if (activa !== undefined) {
      if (typeof activa !== "boolean") {
        throw AppError.badRequest("El campo activa debe ser booleano");
      }
      cambios.activa = activa;
    }

    if (Object.keys(cambios).length === 0) {
      throw AppError.badRequest("Debe enviar al menos un campo para actualizar");
    }

    return this.categoriaRepository.actualizar(id, cambios);
  }

  async desactivarCategoria(rawId) {
    const id = parsePositiveId(rawId, "ID de categoría");
    const actual = await this.categoriaRepository.buscarPorId(id);
    if (!actual) {
      throw AppError.notFound("Categoría no encontrada");
    }
    // RN-06 & RN-01: desactivación lógica sin borrado físico
    return this.categoriaRepository.desactivar(id);
  }
}

module.exports = { CategoriaService };
