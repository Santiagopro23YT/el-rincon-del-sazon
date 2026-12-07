function createUsuarioController(usuarioService) {
  return {
    async listarRoles(_req, res, next) {
      try {
        const roles = await usuarioService.listarRoles();
        return res.status(200).json({ data: roles });
      } catch (err) {
        return next(err);
      }
    },

    async listar(_req, res, next) {
      try {
        const usuarios = await usuarioService.listarUsuarios();
        return res.status(200).json({ data: usuarios });
      } catch (err) {
        return next(err);
      }
    },

    async obtenerPorId(req, res, next) {
      try {
        const usuario = await usuarioService.obtenerUsuarioPorId(req.params.id);
        return res.status(200).json({ data: usuario });
      } catch (err) {
        return next(err);
      }
    },

    async crear(req, res, next) {
      try {
        const creado = await usuarioService.crearUsuario(req.body || {});
        return res.status(201).json({
          message: "Usuario creado correctamente",
          data: creado,
        });
      } catch (err) {
        return next(err);
      }
    },

    async editar(req, res, next) {
      try {
        const actualizado = await usuarioService.editarUsuario(
          req.params.id,
          req.body || {}
        );
        return res.status(200).json({
          message: "Usuario actualizado correctamente",
          data: actualizado,
        });
      } catch (err) {
        return next(err);
      }
    },

    async desactivar(req, res, next) {
      try {
        const desactivado = await usuarioService.desactivarUsuario(
          req.params.id,
          req.user.idUsuario
        );
        return res.status(200).json({
          message: "Usuario desactivado correctamente",
          data: desactivado,
        });
      } catch (err) {
        return next(err);
      }
    },
  };
}

module.exports = { createUsuarioController };
