"use client";

import { useEffect } from "react";
import { X, Check } from "lucide-react";
import type { ClientePipeline } from "@/lib/actions/pipeline";
import type { StatoPipeline } from "@/types/database";
import {
  STATO_PIPELINE_LABEL,
  STATI_PIPELINE_ORDINATI,
  COLONNA_PIPELINE_STILE,
} from "@/lib/utils";

interface BottomSheetStatoProps {
  cliente: ClientePipeline | null;
  onClose: () => void;
  onCambiaStato: (clienteId: string, nuovoStato: StatoPipeline) => void;
}

export function BottomSheetStato({
  cliente,
  onClose,
  onCambiaStato,
}: BottomSheetStatoProps) {
  // Blocca scroll body quando aperto
  useEffect(() => {
    if (cliente) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [cliente]);

  if (!cliente) return null;

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Sheet */}
      <div className="fixed bottom-0 left-0 right-0 z-50 rounded-t-3xl bg-white pb-safe shadow-2xl">
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="h-1 w-10 rounded-full bg-brand-200" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-brand-100">
          <div>
            <p className="text-xs text-brand-400">Sposta cliente</p>
            <p className="font-semibold text-brand-900">
              {cliente.nome} {cliente.cognome}
            </p>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-brand-100 text-brand-400"
          >
            <X size={18} />
          </button>
        </div>

        {/* Opzioni stato */}
        <div className="px-4 py-3 flex flex-col gap-1">
          {STATI_PIPELINE_ORDINATI.map((stato) => {
            const stile = COLONNA_PIPELINE_STILE[stato];
            const isAttuale = stato === cliente.stato_pipeline;

            return (
              <button
                key={stato}
                disabled={isAttuale}
                onClick={() => {
                  if (!isAttuale) onCambiaStato(cliente.id, stato);
                }}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-left transition-colors
                  ${isAttuale
                    ? "opacity-50 cursor-default"
                    : "hover:bg-brand-50 active:bg-brand-100"
                  }`}
              >
                <span className={`h-2.5 w-2.5 rounded-full ${stile.dot}`} />
                <span className="flex-1 text-sm font-medium text-brand-900">
                  {STATO_PIPELINE_LABEL[stato]}
                </span>
                {isAttuale && (
                  <Check size={15} className="text-brand-400" />
                )}
              </button>
            );
          })}
        </div>

        {/* Safe area iOS */}
        <div className="h-4" />
      </div>
    </>
  );
}
