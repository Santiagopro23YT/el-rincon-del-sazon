const AppError = require("../errors/AppError");

function parsePositiveId(rawId, label = "ID") {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw AppError.badRequest(`${label} inválido`);
  }
  return id;
}

function parseOptionalBoolean(rawValue, fieldName) {
  if (rawValue === undefined || rawValue === null || rawValue === "") {
    return null;
  }
  if (typeof rawValue === "boolean") return rawValue;
  const norm = String(rawValue).trim().toLowerCase();
  if (norm === "true" || norm === "1") return true;
  if (norm === "false" || norm === "0") return false;
  throw AppError.badRequest(`El filtro ${fieldName} debe ser true o false`);
}

class ProductoService {
  constructor(productoRepository, categoriaRepository) {
    this.productoRepository = productoRepository;
    this.categoriaRepository = categoriaRepository;
  }

  async consultarMenu({ search, categoriaId, disponible, incluirInactivos = false } = {}) {
    let parsedCategoriaId = null;
    if (categoriaId !== undefined && categoriaId !== null && categoriaId !== "") {
      parsedCategoriaId = parsePositiveId(categoriaId, "ID de categoría");
    }

    const parsedDisponible = parseOptionalBoolean(disponible, "disponible");
    const searchLimpio = typeof search === "string" ? search.trim() : "";

    return this.productoRepository.listarPorFiltro({
      search: searchLimpio,
      categoriaId: parsedCategoriaId,
      disponible: parsedDisponible,
      incluirInactivos: Boolean(incluirInactivos),
    });
  }

  async obtenerProductoPorId(rawId) {
    const id = parsePositiveId(rawId, "ID de producto");
    const producto = await this.productoRepository.buscarPorId(id);
    if (!producto) {
      throw AppError.notFound("Producto no encontrado");
    }
    return producto;
  }

  async registrarPlato({ idCategoria, nombre, descripcion = null, precio, disponible = true }) {
    const nombreLimpio = typeof nombre === "string" ? nombre.trim() : "";
    const descLimpia =
      descripcion === null || descripcion === undefined
        ? null
        : String(descripcion).trim() || null;
    const precioNum = Number(precio);
    const catId = parsePositiveId(idCategoria, "ID de categoría");

    if (!nombreLimpio || nombreLimpio.length < 2 || nombreLimpio.length > 100) {
      throw AppError.badRequest("El nombre del plato es obligatorio (2 a 100 caracteres)");
    }
    if (descLimpia && descLimpia.length > 255) {
      throw AppError.badRequest("La descripción del plato no puede superar los 255 caracteres");
    }
    // HU-05 CA2: precio mayor a cero
    if (!Number.isFinite(precioNum) || precioNum <= 0) {
      throw AppError.badRequest("El precio del plato debe ser un número mayor a cero");
    }
    if (typeof disponible !== "boolean") {
      throw AppError.badRequest("El campo disponible debe ser booleano");
    }

    const categoria = await this.categoriaRepository.buscarPorId(catId);
    if (!categoria || !categoria.activa) {
      throw AppError.badRequest("Debe asignar una categoría existente y activa");
    }

    return this.productoRepository.guardar({
      idCategoria: catId,
      nombre: nombreLimpio,
      descripcion: descLimpia,
      precio: Number(precioNum.toFixed(2)),
      disponible,
    });
  }

  async editarPlato(rawId, { idCategoria, nombre, descripcion, precio, disponible, activo }) {
    const id = parsePositiveId(rawId, "ID de producto");
    const actual = await this.productoRepository.buscarPorId(id);
    if (!actual) {
      throw AppError.notFound("Producto no encontrado");
    }

    const cambios = {};

    if (idCategoria !== undefined) {
      const catId = parsePositiveId(idCategoria, "ID de categoría");
      const categoria = await this.categoriaRepository.buscarPorId(catId);
      if (!categoria || !categoria.activa) {
        throw AppError.badRequest("La categoría asignada debe existir y estar activa");
      }
      cambios.idCategoria = catId;
    }

    if (nombre !== undefined) {
      const nombreLimpio = typeof nombre === "string" ? nombre.trim() : "";
      if (!nombreLimpio || nombreLimpio.length < 2 || nombreLimpio.length > 100) {
        throw AppError.badRequest("El nombre del plato debe tener entre 2 y 100 caracteres");
      }
      cambios.nombre = nombreLimpio;
    }

    if (descripcion !== undefined) {
      const descLimpia = descripcion === null ? null : String(descripcion).trim() || null;
      if (descLimpia && descLimpia.length > 255) {
        throw AppError.badRequest("La descripción no puede superar los 255 caracteres");
      }
      cambios.descripcion = descLimpia;
    }

    if (precio !== undefined) {
      const precioNum = Number(precio);
      if (!Number.isFinite(precioNum) || precioNum <= 0) {
        throw AppError.badRequest("El precio del plato debe ser un número mayor a cero");
      }
      cambios.precio = Number(precioNum.toFixed(2));
    }

    if (disponible !== undefined) {
      if (typeof disponible !== "boolean") {
        throw AppError.badRequest("El campo disponible debe ser booleano");
      }
      cambios.disponible = disponible;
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

    return this.productoRepository.actualizar(id, cambios);
  }

  async cambiarDisponibilidad(rawId, disponible) {
    const id = parsePositiveId(rawId, "ID de producto");
    if (typeof disponible !== "boolean") {
      throw AppError.badRequest("El campo disponible es obligatorio y debe ser booleano");
    }

    const actual = await this.productoRepository.buscarPorId(id);
    if (!actual) {
      throw AppError.notFound("Producto no encontrado");
    }

    // HU-06 & RN-06: actualiza disponibilidad sin eliminar el plato ni alterar historial
    return this.productoRepository.actualizarDisponibilidad(id, disponible);
  }

  async desactivarPlato(rawId) {
    const id = parsePositiveId(rawId, "ID de producto");
    const actual = await this.productoRepository.buscarPorId(id);
    if (!actual) {
      throw AppError.notFound("Producto no encontrado");
    }
    return this.productoRepository.desactivar(id);
  }
}

module.exports = { ProductoService };
