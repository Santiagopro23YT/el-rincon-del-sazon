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

export const MESA_ESTADOS = {
  disponible: {
    label: "Disponible",
    badgeClass: "bg-sage-soft text-sage border-sage/20",
    dotClass: "bg-sage",
  },
  ocupada: {
    label: "Ocupada",
    badgeClass: "bg-terracotta-soft text-terracotta border-terracotta/20",
    dotClass: "bg-terracotta",
  },
  reservada: {
    label: "Reservada",
    badgeClass: "bg-saffron-soft text-saffron border-saffron/25",
    dotClass: "bg-saffron",
  },
};

export const PEDIDO_ESTADOS = {
  pendiente: {
    label: "Pendiente",
    badgeClass: "bg-saffron-soft text-saffron border-saffron/25",
  },
  en_preparacion: {
    label: "En preparación",
    badgeClass: "bg-terracotta-soft text-terracotta border-terracotta/20",
  },
  listo: {
    label: "Listo para servir",
    badgeClass: "bg-teal-soft text-teal border-teal/25",
  },
  entregado: {
    label: "Entregado",
    badgeClass: "bg-sage-soft text-sage border-sage/20",
  },
  cancelado: {
    label: "Cancelado",
    badgeClass: "bg-surface-warm text-cocoa border-border-warm",
  },
};

export const ROL_BADGES = {
  Administrador: "bg-terracotta-soft text-terracotta border-terracotta/25",
  Mesero: "bg-sage-soft text-sage border-sage/25",
  Cocinero: "bg-saffron-soft text-saffron border-saffron/25",
};

export function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}
