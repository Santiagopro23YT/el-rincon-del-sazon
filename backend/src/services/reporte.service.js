const AppError = require("../errors/AppError");

const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

function parseOptionalDate(rawValue, label) {
  if (rawValue === undefined || rawValue === null || rawValue === "") {
    return null;
  }
  const str = String(rawValue).trim();
  const match = ISO_DATE_RE.exec(str);
  if (!match) {
    throw AppError.badRequest(`La fecha '${label}' debe tener formato YYYY-MM-DD`);
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const probe = new Date(Date.UTC(year, month - 1, day));

  if (
    probe.getUTCFullYear() !== year ||
    probe.getUTCMonth() + 1 !== month ||
    probe.getUTCDate() !== day
  ) {
    throw AppError.badRequest(`La fecha '${label}' no es una fecha válida del calendario`);
  }

  return str;
}

function validateDateRange(rawInicio, rawFin) {
  const inicio = parseOptionalDate(rawInicio, "inicio");
  const fin = parseOptionalDate(rawFin, "fin");

  if (inicio && fin && inicio > fin) {
    throw AppError.badRequest("La fecha 'inicio' no puede ser posterior a la fecha 'fin'");
  }

  return { inicio, fin };
}

class ReporteService {
  constructor(reporteRepository) {
    this.reporteRepository = reporteRepository;
  }

  async consultarVentas({ inicio, fin } = {}) {
    const rango = validateDateRange(inicio, fin);
    return this.reporteRepository.obtenerResumenVentas(rango);
  }

  async consultarPlatosMasSolicitados({ inicio, fin, limit } = {}) {
    const rango = validateDateRange(inicio, fin);

    let parsedLimit = 10;
    if (limit !== undefined && limit !== null && limit !== "") {
      const num = Number(limit);
      if (!Number.isInteger(num) || num < 1 || num > 100) {
        throw AppError.badRequest("El parámetro 'limit' debe ser un entero entre 1 y 100");
      }
      parsedLimit = num;
    }

    return this.reporteRepository.obtenerPlatosMasSolicitados({
      ...rango,
      limit: parsedLimit,
    });
  }
}

module.exports = { ReporteService };
