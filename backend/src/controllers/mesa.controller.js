function createMesaController(mesaService) {
  return {
    async listar(req, res, next) {
      try {
        const incluirInactivas =
          req.user.rol === "Administrador" &&
          String(req.query.incluirInactivas || "").toLowerCase() === "true";

        const mesas = await mesaService.listarMesas({
          estado: req.query.estado,
          incluirInactivas,
        });
        return res.status(200).json({ data: mesas });
      } catch (err) {
        return next(err);
      }
    },

    async obtenerPorId(req, res, next) {
      try {
        const mesa = await mesaService.obtenerMesaPorId(req.params.id);
        return res.status(200).json({ data: mesa });
      } catch (err) {
        return next(err);
      }
    },

    async crear(req, res, next) {
      try {
        const creada = await mesaService.crearMesa(req.body || {});
        return res.status(201).json({
          message: "Mesa registrada correctamente",
          data: creada,
        });
      } catch (err) {
        return next(err);
      }
    },

    async editar(req, res, next) {
      try {
        const actualizada = await mesaService.actualizarMesa(req.params.id, req.body || {});
        return res.status(200).json({
          message: "Mesa actualizada correctamente",
          data: actualizada,
        });
      } catch (err) {
        return next(err);
      }
    },

    async cambiarEstado(req, res, next) {
      try {
        const actualizada = await mesaService.cambiarEstadoMesa(
          req.params.id,
          req.body ? req.body.estado : undefined
        );
        return res.status(200).json({
          message: "Estado de mesa actualizado correctamente",
          data: actualizada,
        });
      } catch (err) {
        return next(err);
      }
    },

    async desactivar(req, res, next) {
      try {
        const desactivada = await mesaService.desactivarMesa(req.params.id);
        return res.status(200).json({
          message: "Mesa desactivada correctamente",
          data: desactivada,
        });
      } catch (err) {
        return next(err);
      }
    },
  };
}

module.exports = { createMesaController };
