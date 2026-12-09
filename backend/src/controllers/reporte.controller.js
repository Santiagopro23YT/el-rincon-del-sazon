function createReporteController(reporteService) {
  return {
    async ventas(req, res, next) {
      try {
        const reporte = await reporteService.consultarVentas({
          inicio: req.query.inicio,
          fin: req.query.fin,
        });
        return res.status(200).json({ data: reporte });
      } catch (err) {
        return next(err);
      }
    },

    async platosMasSolicitados(req, res, next) {
      try {
        const reporte = await reporteService.consultarPlatosMasSolicitados({
          inicio: req.query.inicio,
          fin: req.query.fin,
          limit: req.query.limit,
        });
        return res.status(200).json({ data: reporte });
      } catch (err) {
        return next(err);
      }
    },
  };
}

module.exports = { createReporteController };
