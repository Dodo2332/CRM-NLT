"use client";

import Link from "next/link";
import { CalendarClock, Clock } from "lucide-react";
import type { ClientePipeline } from "@/lib/actions/pipeline";
import { Badge } from "@/components/ui/badge";
import {
  formatData,
  TIPO_CLIENTE_LABEL,
  COLONNA_PIPELINE_STILE,
} from "@/lib/utils";

const TIPO_COLORI: Record<string, string> = {
  privato: "bg-slate-100 text-slate-600",
  partita_iva: "bg-indigo-100 text-indigo-600",
  societa: "bg-violet-100 text-violet-600",
};

const GIORNI_INATTIVITA = 14;

interface CardKanbanProps {
  cliente: ClientePipeline;
  onLongPress: (cliente: ClientePipeline) => void;
}

export function CardKanban({ cliente, onLongPress }: CardKanbanProps) {
  const stile = COLONNA_PIPELINE_STILE[cliente.stato_pipeline];

  // Calcola inattività
  const riferimento = cliente.ultima_attivita_at ?? cliente.updated_at;
  const giorniInattivi = Math.floor(
    (Date.now() - new Date(riferimento).getTime()) / (1000 * 60 * 60 * 24)
  );
  const isInattivo = giorniInattivi >= GIORNI_INATTIVITA;

  // Long press handling
  let timerRef: ReturnType<typeof setTimeout> | null = null;

  function handlePointerDown() {
    timerRef = setTimeout(() => onLongPress(cliente), 600);
  }

  function handlePointerUp() {
    if (timerRef) clearTimeout(timerRef);
  }

  return (
    <div
      className={`relative rounded-xl bg-white shadow-sm border-l-4 ${stile.bordo} overflow-hidden select-none`}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      <Link
        href={`/clienti/${cliente.id}`}
        className="block p-3 active:bg-brand-50 transition-colors"
        draggable={false}
      >
        {/* Nome */}
        <p className="font-semibold text-sm text-brand-900 leading-tight">
          {cliente.nome} {cliente.cognome}
        </p>

        {/* Badge tipo + inattivo */}
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          <Badge className={`text-[10px] py-0 px-2 ${TIPO_COLORI[cliente.tipo_cliente]}`}>
            {TIPO_CLIENTE_LABEL[cliente.tipo_cliente]}
          </Badge>
          {isInattivo && (
            <Badge className="text-[10px] py-0 px-2 bg-red-100 text-red-600">
              Inattivo {giorniInattivi}gg
            </Badge>
          )}
        </div>

        {/* Indicatori footer */}
        <div className="mt-2 flex items-center justify-between">
          <span className="text-[10px] text-brand-400">
            {formatData(cliente.updated_at)}
          </span>
          {cliente.prossimo_appuntamento && (
            <span className="flex items-center gap-1 text-[10px] font-medium text-amber-600">
              <CalendarClock size={11} />
              Appuntamento
            </span>
          )}
        </div>
      </Link>
    </div>
  );
}
