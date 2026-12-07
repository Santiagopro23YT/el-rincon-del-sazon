function createProductoController(productoService) {
  return {
    async listar(req, res, next) {
      try {
        const incluirInactivos =
          req.user.rol === "Administrador" &&
          String(req.query.incluirInactivos || "").toLowerCase() === "true";

        const productos = await productoService.consultarMenu({
          search: req.query.search,
          categoriaId: req.query.categoriaId,
          disponible: req.query.disponible,
          incluirInactivos,
        });
        return res.status(200).json({ data: productos });
      } catch (err) {
        return next(err);
      }
    },

    async obtenerPorId(req, res, next) {
      try {
        const producto = await productoService.obtenerProductoPorId(req.params.id);
        return res.status(200).json({ data: producto });
      } catch (err) {
        return next(err);
      }
    },

    async crear(req, res, next) {
      try {
        const creado = await productoService.registrarPlato(req.body || {});
        return res.status(201).json({
          message: "Producto registrado correctamente",
          data: creado,
        });
      } catch (err) {
        return next(err);
      }
    },

    async editar(req, res, next) {
      try {
        const actualizado = await productoService.editarPlato(
          req.params.id,
          req.body || {}
        );
        return res.status(200).json({
          message: "Producto actualizado correctamente",
          data: actualizado,
        });
      } catch (err) {
        return next(err);
      }
    },

    async cambiarDisponibilidad(req, res, next) {
      try {
        const actualizado = await productoService.cambiarDisponibilidad(
          req.params.id,
          req.body ? req.body.disponible : undefined
        );
        return res.status(200).json({
          message: "Disponibilidad actualizada correctamente",
          data: actualizado,
        });
      } catch (err) {
        return next(err);
      }
    },

    async desactivar(req, res, next) {
      try {
        const desactivado = await productoService.desactivarPlato(req.params.id);
        return res.status(200).json({
          message: "Producto desactivado correctamente",
          data: desactivado,
        });
      } catch (err) {
        return next(err);
      }
    },
  };
}

module.exports = { createProductoController };
