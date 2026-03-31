"use client";

import { useState, useTransition, useCallback } from "react";
import Link from "next/link";
import { Search, Plus, SlidersHorizontal, X } from "lucide-react";
import type { ClientePipeline } from "@/lib/actions/pipeline";
import type { StatoPipeline } from "@/types/database";
import { aggiornaStatoPipeline } from "@/lib/actions/pipeline";
import { CardKanban } from "@/components/pipeline/card-kanban";
import { BottomSheetStato } from "@/components/pipeline/bottom-sheet-stato";
import { ToastFollowup } from "@/components/pipeline/toast-followup";
import {
  STATO_PIPELINE_LABEL,
  STATI_PIPELINE_ORDINATI,
  COLONNA_PIPELINE_STILE,
  FONTE_LEAD_LABEL,
} from "@/lib/utils";

type Ordinamento = "recente" | "nome";

interface BoardKanbanProps {
  clienti: ClientePipeline[];
}

export function BoardKanban({ clienti: clientiIniziali }: BoardKanbanProps) {
  const [clienti, setClienti] = useState(clientiIniziali);
  const [ricerca, setRicerca] = useState("");
  const [filtroFonte, setFiltroFonte] = useState<string | null>(null);
  const [ordinamento, setOrdinamento] = useState<Ordinamento>("recente");
  const [mostraFiltri, setMostraFiltri] = useState(false);
  const [clienteBottomSheet, setClienteBottomSheet] =
    useState<ClientePipeline | null>(null);
  const [toast, setToast] = useState<{
    clienteId: string;
    clienteNome: string;
  } | null>(null);
  const [, startTransition] = useTransition();

  function handleCambiaStato(clienteId: string, nuovoStato: StatoPipeline) {
    setClienteBottomSheet(null);

    // Aggiornamento ottimistico
    setClienti((prev) =>
      prev.map((c) =>
        c.id === clienteId ? { ...c, stato_pipeline: nuovoStato } : c
      )
    );

    // Toast follow-up se spostato in proposta_inviata
    if (nuovoStato === "proposta_inviata") {
      const cliente = clienti.find((c) => c.id === clienteId);
      if (cliente) {
        setToast({
          clienteId,
          clienteNome: `${cliente.nome} ${cliente.cognome}`,
        });
      }
    }

    startTransition(() => {
      aggiornaStatoPipeline(clienteId, nuovoStato).catch(() => {
        // Ripristina in caso di errore
        setClienti(clientiIniziali);
      });
    });
  }

  const onLongPress = useCallback((cliente: ClientePipeline) => {
    setClienteBottomSheet(cliente);
  }, []);

  // Applica filtri e ordinamento
  function clientiColonna(stato: StatoPipeline): ClientePipeline[] {
    let lista = clienti.filter((c) => c.stato_pipeline === stato);

    if (ricerca.trim()) {
      const t = ricerca.toLowerCase();
      lista = lista.filter(
        (c) =>
          c.nome.toLowerCase().includes(t) ||
          c.cognome.toLowerCase().includes(t)
      );
    }

    if (filtroFonte) {
      lista = lista.filter((c) => c.fonte_lead === filtroFonte);
    }

    if (ordinamento === "nome") {
      lista = [...lista].sort((a, b) =>
        `${a.cognome} ${a.nome}`.localeCompare(`${b.cognome} ${b.nome}`, "it")
      );
    }
    // "recente" è già ordinato per updated_at dal server

    return lista;
  }

  const filtriAttivi = !!filtroFonte;

  return (
    <div className="flex h-full flex-col">
      {/* Barra ricerca + filtri */}
      <div className="flex gap-2 px-4 py-3">
        <div className="relative flex-1">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-400"
          />
          <input
            type="search"
            placeholder="Cerca cliente…"
            value={ricerca}
            onChange={(e) => setRicerca(e.target.value)}
            className="w-full rounded-xl border border-brand-200 bg-white py-2 pl-9 pr-3 text-sm text-brand-900 placeholder:text-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-900"
          />
        </div>

        {/* Ordinamento */}
        <select
          value={ordinamento}
          onChange={(e) => setOrdinamento(e.target.value as Ordinamento)}
          className="rounded-xl border border-brand-200 bg-white px-2 py-2 text-xs text-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-900"
        >
          <option value="recente">Recenti</option>
          <option value="nome">Nome</option>
        </select>

        {/* Filtro fonte */}
        <button
          onClick={() => setMostraFiltri(!mostraFiltri)}
          className={`flex items-center justify-center rounded-xl border px-3 transition-colors ${
            filtriAttivi
              ? "border-brand-900 bg-brand-900 text-white"
              : "border-brand-200 bg-white text-brand-600"
          }`}
        >
          <SlidersHorizontal size={16} />
        </button>
      </div>

      {/* Pannello filtri */}
      {mostraFiltri && (
        <div className="flex flex-wrap gap-2 px-4 pb-3">
          {(["passaparola", "social", "sito", "altro"] as const).map((f) => (
            <button
              key={f}
              onClick={() =>
                setFiltroFonte(filtroFonte === f ? null : f)
              }
              className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                filtroFonte === f
                  ? "bg-brand-900 text-white"
                  : "bg-white border border-brand-200 text-brand-600 hover:bg-brand-50"
              }`}
            >
              {FONTE_LEAD_LABEL[f]}
            </button>
          ))}
          {filtriAttivi && (
            <button
              onClick={() => setFiltroFonte(null)}
              className="flex items-center gap-1 rounded-lg px-3 py-1 text-xs text-brand-400 underline"
            >
              <X size={11} /> Rimuovi
            </button>
          )}
        </div>
      )}

      {/* Board: scroll orizzontale su mobile, flex su desktop */}
      <div className="flex-1 overflow-x-auto pb-6">
        <div
          className="flex gap-3 px-4"
          style={{ minWidth: `${STATI_PIPELINE_ORDINATI.length * 260}px` }}
        >
          {STATI_PIPELINE_ORDINATI.map((stato) => {
            const stile = COLONNA_PIPELINE_STILE[stato];
            const col = clientiColonna(stato);

            return (
              <div
                key={stato}
                className="flex w-60 shrink-0 flex-col gap-2 lg:flex-1"
              >
                {/* Header colonna */}
                <div
                  className={`flex items-center justify-between rounded-xl border px-3 py-2.5 ${stile.header}`}
                >
                  <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${stile.dot}`} />
                    <span className="text-xs font-semibold text-brand-800">
                      {STATO_PIPELINE_LABEL[stato]}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-brand-500 font-medium">
                      {col.length}
                    </span>
                    <Link
                      href={`/clienti/nuovo?stato=${stato}`}
                      className="flex h-5 w-5 items-center justify-center rounded-full bg-white/70 text-brand-600 hover:bg-white transition-colors"
                      title={`Nuovo cliente in ${STATO_PIPELINE_LABEL[stato]}`}
                    >
                      <Plus size={12} />
                    </Link>
                  </div>
                </div>

                {/* Card */}
                <div className="flex flex-col gap-2">
                  {col.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-brand-200 px-3 py-6 text-center">
                      <p className="text-[11px] text-brand-300">Nessun cliente</p>
                    </div>
                  ) : (
                    col.map((cliente) => (
                      <CardKanban
                        key={cliente.id}
                        cliente={cliente}
                        onLongPress={onLongPress}
                      />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom sheet cambio stato */}
      <BottomSheetStato
        cliente={clienteBottomSheet}
        onClose={() => setClienteBottomSheet(null)}
        onCambiaStato={handleCambiaStato}
      />

      {/* Toast follow-up */}
      {toast && (
        <ToastFollowup
          clienteId={toast.clienteId}
          clienteNome={toast.clienteNome}
          onDismiss={() => setToast(null)}
        />
      )}
    </div>
  );
}
