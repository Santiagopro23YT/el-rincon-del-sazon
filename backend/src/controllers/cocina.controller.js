function createCocinaController(cocinaService) {
  return {
    async listarComandas(req, res, next) {
      try {
        const comandas = await cocinaService.listarComandas({
          estado: req.query.estado,
        });
        return res.status(200).json({ data: comandas });
      } catch (err) {
        return next(err);
      }
    },
  };
}

module.exports = { createCocinaController };
