import Link from "next/link";
import { MapPin, ChevronRight } from "lucide-react";
import type { AppuntamentoConCliente } from "@/types/database";
import { Badge } from "@/components/ui/badge";
import {
  formatOra,
  TIPO_APPUNTAMENTO_LABEL,
  LUOGO_APPUNTAMENTO_LABEL,
  STATO_APPUNTAMENTO_LABEL,
} from "@/lib/utils";

const STATO_APP_COLORI: Record<string, string> = {
  programmato: "bg-blue-100 text-blue-700",
  completato: "bg-green-100 text-green-700",
  annullato: "bg-brand-100 text-brand-500",
};

interface CardAppuntamentoProps {
  appuntamento: AppuntamentoConCliente;
  mostraData?: boolean;
}

export function CardAppuntamento({
  appuntamento: a,
  mostraData = false,
}: CardAppuntamentoProps) {
  const c = a.clienti;

  return (
    <Link
      href={`/agenda/${a.id}`}
      className="flex items-stretch gap-3 rounded-2xl bg-white p-4 shadow-sm active:bg-brand-50 transition-colors"
    >
      {/* Colonna orario */}
      <div className="flex w-14 shrink-0 flex-col items-center justify-start pt-0.5">
        <span className="text-base font-semibold text-brand-900">
          {formatOra(a.data_ora)}
        </span>
        <span className="text-[10px] text-brand-400">
          {a.durata_minuti}min
        </span>
      </div>

      {/* Separatore verticale */}
      <div className="w-px bg-brand-100 self-stretch" />

      {/* Contenuto */}
      <div className="flex flex-1 min-w-0 flex-col gap-1">
        {mostraData && (
          <p className="text-xs font-medium text-brand-400">
            {new Intl.DateTimeFormat("it-IT", {
              weekday: "short",
              day: "numeric",
              month: "short",
            }).format(new Date(a.data_ora))}
          </p>
        )}
        <p className="font-medium text-brand-900 truncate">
          {c.nome} {c.cognome}
        </p>
        <p className="text-xs text-brand-500">
          {TIPO_APPUNTAMENTO_LABEL[a.tipo]}
        </p>
        <div className="mt-1 flex items-center gap-1.5 text-xs text-brand-400">
          <MapPin size={11} />
          <span>{LUOGO_APPUNTAMENTO_LABEL[a.luogo]}</span>
        </div>
      </div>

      {/* Badge stato appuntamento + chevron */}
      <div className="flex shrink-0 flex-col items-end justify-between">
        <Badge className={STATO_APP_COLORI[a.stato]}>
          {STATO_APPUNTAMENTO_LABEL[a.stato]}
        </Badge>
        <ChevronRight size={16} className="text-brand-300" />
      </div>
    </Link>
  );
}
