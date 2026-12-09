function createPedidoController(pedidoService, cocinaService) {
  return {
    async listar(req, res, next) {
      try {
        const pedidos = await pedidoService.listarPedidos({
          estado: req.query.estado,
          mesaId: req.query.mesaId,
          usuarioId: req.query.usuarioId,
        });
        return res.status(200).json({ data: pedidos });
      } catch (err) {
        return next(err);
      }
    },

    async obtenerPorId(req, res, next) {
      try {
        const pedido = await pedidoService.obtenerPedidoPorId(req.params.id);
        return res.status(200).json({ data: pedido });
      } catch (err) {
        return next(err);
      }
    },

    async crear(req, res, next) {
      try {
        const creado = await pedidoService.crearPedido(req.user.idUsuario, req.body || {});
        return res.status(201).json({
          message: "Pedido registrado correctamente",
          data: creado,
        });
      } catch (err) {
        return next(err);
      }
    },

    async editar(req, res, next) {
      try {
        const actualizado = await pedidoService.editarPedido(req.params.id, req.body || {});
        return res.status(200).json({
          message: "Pedido actualizado correctamente",
          data: actualizado,
        });
      } catch (err) {
        return next(err);
      }
    },

    async cancelar(req, res, next) {
      try {
        const cancelado = await pedidoService.cancelarPedido(req.params.id, req.user);
        return res.status(200).json({
          message: "Pedido cancelado correctamente",
          data: cancelado,
        });
      } catch (err) {
        return next(err);
      }
    },

    async avanzarEstado(req, res, next) {
      try {
        const actualizado = await cocinaService.avanzarEstadoPedido(
          req.params.id,
          req.body ? req.body.estado : undefined,
          req.user
        );
        return res.status(200).json({
          message: "Estado del pedido actualizado correctamente",
          data: actualizado,
        });
      } catch (err) {
        return next(err);
      }
    },
  };
}

module.exports = { createPedidoController };
