import { Link } from "react-router-dom";
import { ArrowLeft, Wrench } from "lucide-react";

export default function ModulePlaceholder({ title, subtitle, nextStep }) {
  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-border-warm bg-surface p-8 text-center shadow-(--shadow-card)">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-terracotta-soft text-terracotta">
        <Wrench className="h-6 w-6" />
      </div>
      <h1 className="font-display mt-4 text-2xl font-bold text-espresso">{title}</h1>
      <p className="mt-2 text-sm leading-relaxed text-cocoa">{subtitle}</p>
      <p className="mt-4 inline-block rounded-full bg-surface-warm px-3 py-1 text-xs font-semibold text-cocoa">
        Programado para el {nextStep} de la Semana 3
      </p>
      <div className="mt-6">
        <Link
          to="/"
          className="btn-press inline-flex items-center gap-2 rounded-xl bg-espresso px-4 py-2.5 text-sm font-semibold text-white hover:bg-espresso/90"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}
