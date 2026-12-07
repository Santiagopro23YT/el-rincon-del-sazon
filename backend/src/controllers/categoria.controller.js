function createCategoriaController(categoriaService) {
  return {
    async listar(req, res, next) {
      try {
        const incluirInactivas =
          req.user.rol === "Administrador" &&
          String(req.query.incluirInactivas || "").toLowerCase() === "true";
        const categorias = await categoriaService.listarCategorias({ incluirInactivas });
        return res.status(200).json({ data: categorias });
      } catch (err) {
        return next(err);
      }
    },

    async obtenerPorId(req, res, next) {
      try {
        const categoria = await categoriaService.obtenerCategoriaPorId(req.params.id);
        return res.status(200).json({ data: categoria });
      } catch (err) {
        return next(err);
      }
    },

    async crear(req, res, next) {
      try {
        const creada = await categoriaService.crearCategoria(req.body || {});
        return res.status(201).json({
          message: "Categoría creada correctamente",
          data: creada,
        });
      } catch (err) {
        return next(err);
      }
    },

    async editar(req, res, next) {
      try {
        const actualizada = await categoriaService.editarCategoria(
          req.params.id,
          req.body || {}
        );
        return res.status(200).json({
          message: "Categoría actualizada correctamente",
          data: actualizada,
        });
      } catch (err) {
        return next(err);
      }
    },

    async desactivar(req, res, next) {
      try {
        const desactivada = await categoriaService.desactivarCategoria(req.params.id);
        return res.status(200).json({
          message: "Categoría desactivada correctamente",
          data: desactivada,
        });
      } catch (err) {
        return next(err);
      }
    },
  };
}

module.exports = { createCategoriaController };
