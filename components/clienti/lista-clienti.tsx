"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, ChevronRight, SlidersHorizontal } from "lucide-react";
import type { Cliente, TipoCliente, StatoPipeline } from "@/types/database";
import { Badge } from "@/components/ui/badge";
import {
  iniziali,
  formatData,
  STATO_PIPELINE_LABEL,
  STATO_PIPELINE_COLORI,
  TIPO_CLIENTE_LABEL,
} from "@/lib/utils";

interface ListaClientiProps {
  clienti: Cliente[];
}

const TUTTI = "tutti";

export function ListaClienti({ clienti }: ListaClientiProps) {
  const [ricerca, setRicerca] = useState("");
  const [filtroTipo, setFiltroTipo] = useState<TipoCliente | typeof TUTTI>(
    TUTTI
  );
  const [filtroStato, setFiltroStato] = useState<
    StatoPipeline | typeof TUTTI
  >(TUTTI);
  const [mostraFiltri, setMostraFiltri] = useState(false);

  const clientiFiltrati = clienti.filter((c) => {
    const termineRicerca = ricerca.toLowerCase();
    const matchRicerca =
      !ricerca ||
      `${c.nome} ${c.cognome}`.toLowerCase().includes(termineRicerca) ||
      c.email?.toLowerCase().includes(termineRicerca) ||
      c.telefono.includes(termineRicerca);

    const matchTipo = filtroTipo === TUTTI || c.tipo_cliente === filtroTipo;
    const matchStato =
      filtroStato === TUTTI || c.stato_pipeline === filtroStato;

    return matchRicerca && matchTipo && matchStato;
  });

  const filtriAttivi =
    filtroTipo !== TUTTI || filtroStato !== TUTTI;

  return (
    <div className="flex flex-col gap-4">
      {/* Barra di ricerca */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-400"
          />
          <input
            type="search"
            placeholder="Cerca per nome, email o telefono…"
            value={ricerca}
            onChange={(e) => setRicerca(e.target.value)}
            className="w-full rounded-xl border border-brand-200 bg-white py-2.5 pl-9 pr-4 text-sm text-brand-900 placeholder:text-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-900 focus:border-transparent"
          />
        </div>
        <button
          onClick={() => setMostraFiltri(!mostraFiltri)}
          className={`flex items-center justify-center rounded-xl border px-3 transition-colors ${
            filtriAttivi
              ? "border-brand-900 bg-brand-900 text-white"
              : "border-brand-200 bg-white text-brand-600 hover:bg-brand-50"
          }`}
          aria-label="Filtri"
        >
          <SlidersHorizontal size={18} />
        </button>
      </div>

      {/* Filtri */}
      {mostraFiltri && (
        <div className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm">
          {/* Filtro tipo */}
          <div>
            <p className="mb-2 text-xs font-medium text-brand-500">
              Tipo cliente
            </p>
            <div className="flex flex-wrap gap-2">
              {([TUTTI, "privato", "partita_iva", "societa"] as const).map(
                (t) => (
                  <button
                    key={t}
                    onClick={() => setFiltroTipo(t)}
                    className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                      filtroTipo === t
                        ? "bg-brand-900 text-white"
                        : "bg-brand-100 text-brand-700 hover:bg-brand-200"
                    }`}
                  >
                    {t === TUTTI ? "Tutti" : TIPO_CLIENTE_LABEL[t]}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Filtro stato */}
          <div>
            <p className="mb-2 text-xs font-medium text-brand-500">
              Stato pipeline
            </p>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  TUTTI,
                  "lead",
                  "primo_contatto",
                  "trattativa",
                  "proposta_inviata",
                  "contratto_firmato",
                  "post_vendita",
                ] as const
              ).map((s) => (
                <button
                  key={s}
                  onClick={() => setFiltroStato(s)}
                  className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                    filtroStato === s
                      ? "bg-brand-900 text-white"
                      : "bg-brand-100 text-brand-700 hover:bg-brand-200"
                  }`}
                >
                  {s === TUTTI ? "Tutti" : STATO_PIPELINE_LABEL[s]}
                </button>
              ))}
            </div>
          </div>

          {filtriAttivi && (
            <button
              onClick={() => {
                setFiltroTipo(TUTTI);
                setFiltroStato(TUTTI);
              }}
              className="text-left text-xs text-brand-500 underline"
            >
              Rimuovi filtri
            </button>
          )}
        </div>
      )}

      {/* Contatore */}
      <p className="text-sm text-brand-400">
        {clientiFiltrati.length}{" "}
        {clientiFiltrati.length === 1 ? "cliente" : "clienti"}
      </p>

      {/* Lista */}
      {clientiFiltrati.length === 0 ? (
        <div className="rounded-2xl bg-white p-8 text-center">
          <p className="text-sm text-brand-400">
            {ricerca || filtriAttivi
              ? "Nessun cliente trovato con questi filtri."
              : "Nessun cliente ancora."}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {clientiFiltrati.map((cliente) => (
            <Link
              key={cliente.id}
              href={`/clienti/${cliente.id}`}
              className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm active:bg-brand-50 transition-colors"
            >
              {/* Avatar */}
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
                {iniziali(cliente.nome, cliente.cognome)}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="font-medium text-brand-900 truncate">
                  {cliente.nome} {cliente.cognome}
                </p>
                <p className="text-xs text-brand-400 truncate">
                  {TIPO_CLIENTE_LABEL[cliente.tipo_cliente]}
                  {cliente.citta && ` · ${cliente.citta}`}
                  {" · "}{formatData(cliente.updated_at)}
                </p>
              </div>

              {/* Badge + chevron */}
              <div className="flex shrink-0 items-center gap-2">
                <Badge
                  className={STATO_PIPELINE_COLORI[cliente.stato_pipeline]}
                >
                  {STATO_PIPELINE_LABEL[cliente.stato_pipeline]}
                </Badge>
                <ChevronRight size={16} className="text-brand-300" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
