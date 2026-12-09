const copFormatter = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

const dateTimeFormatter = new Intl.DateTimeFormat("es-CO", {
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

const longDateFormatter = new Intl.DateTimeFormat("es-CO", {
  weekday: "long",
  day: "numeric",
  month: "long",
});

const clockFormatter = new Intl.DateTimeFormat("es-CO", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

export function formatCOP(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return "$ 0";
  return copFormatter.format(num);
}

export function formatDateTime(isoString) {
  if (!isoString) return "—";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "—";
  return dateTimeFormatter.format(date);
}

export function formatLongDate(date = new Date()) {
  const value = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(value.getTime())) return "";
  const formatted = longDateFormatter.format(value);
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function formatClock(date = new Date()) {
  const value = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(value.getTime())) return "";
  return clockFormatter.format(value);
}

export function pluralize(count, singular, plural) {
  const n = Number(count) || 0;
  return `${n} ${n === 1 ? singular : plural}`;
}

export function getElapsedMinutes(isoString, nowMs = Date.now()) {
  if (!isoString) return 0;
  const ts = new Date(isoString).getTime();
  if (Number.isNaN(ts)) return 0;
  return Math.max(0, Math.floor((nowMs - ts) / 60000));
}

export function formatElapsedShort(isoString, nowMs = Date.now()) {
  const diffMin = getElapsedMinutes(isoString, nowMs);
  if (diffMin < 1) return "Ahora";
  if (diffMin < 60) return `${diffMin} min`;
  const h = Math.floor(diffMin / 60);
  const m = diffMin % 60;
  return `${h}h ${m}m`;
}

export const MESA_ESTADOS = {
  disponible: {
    label: "Disponible",
    badgeClass: "bg-laurel-soft text-laurel border-laurel/25",
    dotClass: "bg-laurel",
  },
  ocupada: {
    label: "Ocupada",
    badgeClass: "bg-occupied-soft text-occupied border-occupied/20",
    dotClass: "bg-occupied",
  },
  reservada: {
    label: "Reservada",
    badgeClass: "bg-saffron-soft text-saffron-ink border-saffron/30",
    dotClass: "bg-saffron",
  },
};

export const PEDIDO_ESTADOS = {
  pendiente: {
    label: "Pendiente",
    badgeClass: "bg-saffron-soft text-saffron-ink border-saffron/30",
    dotClass: "bg-saffron",
  },
  en_preparacion: {
    label: "En preparación",
    badgeClass: "bg-copper-soft text-copper-ink border-copper/30",
    dotClass: "bg-copper",
  },
  listo: {
    label: "Listo para servir",
    badgeClass: "bg-teal-soft text-teal border-teal/25",
    dotClass: "bg-teal",
  },
  entregado: {
    label: "Entregado",
    badgeClass: "bg-laurel-soft text-laurel border-laurel/25",
    dotClass: "bg-laurel",
  },
  cancelado: {
    label: "Cancelado",
    badgeClass: "bg-danger-soft text-danger border-danger/25",
    dotClass: "bg-danger",
  },
};

export const ROL_BADGES = {
  Administrador: "bg-occupied-soft text-occupied border-occupied/20",
  Mesero: "bg-laurel-soft text-laurel border-laurel/25",
  Cocinero: "bg-copper-soft text-copper-ink border-copper/30",
};

export function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}
