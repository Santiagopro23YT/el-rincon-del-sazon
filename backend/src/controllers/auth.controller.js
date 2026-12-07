function createAuthController(authService) {
  return {
    async login(req, res, next) {
      try {
        const { correo, password } = req.body || {};
        const result = await authService.iniciarSesion(correo, password);
        return res.status(200).json(result);
      } catch (err) {
        return next(err);
      }
    },

    async me(req, res, next) {
      try {
        const usuario = await authService.obtenerPerfil(req.user.idUsuario);
        return res.status(200).json({ usuario });
      } catch (err) {
        return next(err);
      }
    },

    logout(_req, res) {
      const result = authService.cerrarSesion();
      return res.status(200).json(result);
    },
  };
}

module.exports = { createAuthController };
