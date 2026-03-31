"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Calendar } from "lucide-react";
import type { AppuntamentoConCliente } from "@/types/database";
import { CardAppuntamento } from "@/components/agenda/card-appuntamento";
import {
  inizioSettimana,
  fineSettimana,
  inizioGiorno,
  fineGiorno,
  isOggi,
} from "@/lib/utils";

interface VistaAgendaProps {
  appuntamenti: AppuntamentoConCliente[];
}

type Vista = "giorno" | "settimana";

function aggiornaTitolo(vista: Vista, data: Date): string {
  if (vista === "giorno") {
    if (isOggi(data.toISOString())) return "Oggi";
    return new Intl.DateTimeFormat("it-IT", {
      weekday: "long",
      day: "numeric",
      month: "long",
    }).format(data);
  }
  const inizio = inizioSettimana(data);
  const fine = fineSettimana(data);
  return `${new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "short" }).format(inizio)} – ${new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "short" }).format(fine)}`;
}

function giorniSettimana(data: Date): Date[] {
  const inizio = inizioSettimana(data);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(inizio);
    d.setDate(d.getDate() + i);
    return d;
  });
}

export function VistaAgenda({ appuntamenti }: VistaAgendaProps) {
  const [vista, setVista] = useState<Vista>("giorno");
  const [dataCorrente, setDataCorrente] = useState(new Date());

  function naviga(direzione: -1 | 1) {
    const d = new Date(dataCorrente);
    if (vista === "giorno") {
      d.setDate(d.getDate() + direzione);
    } else {
      d.setDate(d.getDate() + direzione * 7);
    }
    setDataCorrente(d);
  }

  function tornaOggi() {
    setDataCorrente(new Date());
  }

  // Filtra appuntamenti per il range visibile
  const appFiltrati = appuntamenti.filter((a) => {
    const dataApp = new Date(a.data_ora);
    if (vista === "giorno") {
      const inizio = inizioGiorno(dataCorrente);
      const fine = fineGiorno(dataCorrente);
      return dataApp >= inizio && dataApp <= fine;
    } else {
      const inizio = inizioSettimana(dataCorrente);
      const fine = fineSettimana(dataCorrente);
      return dataApp >= inizio && dataApp <= fine;
    }
  });

  const titolo = aggiornaTitolo(vista, dataCorrente);
  const isOggiVisibile = isOggi(dataCorrente.toISOString());

  return (
    <div className="flex flex-col gap-4">
      {/* Controlli navigazione */}
      <div className="flex items-center gap-2">
        {/* Toggle vista */}
        <div className="flex rounded-xl border border-brand-200 bg-white overflow-hidden">
          <button
            onClick={() => setVista("giorno")}
            className={`px-3 py-1.5 text-sm font-medium transition-colors ${
              vista === "giorno"
                ? "bg-brand-900 text-white"
                : "text-brand-600 hover:bg-brand-50"
            }`}
          >
            Giorno
          </button>
          <button
            onClick={() => setVista("settimana")}
            className={`px-3 py-1.5 text-sm font-medium transition-colors ${
              vista === "settimana"
                ? "bg-brand-900 text-white"
                : "text-brand-600 hover:bg-brand-50"
            }`}
          >
            Settimana
          </button>
        </div>

        {/* Navigazione data */}
        <div className="flex flex-1 items-center gap-1">
          <button
            onClick={() => naviga(-1)}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-brand-500 hover:bg-brand-100 active:bg-brand-200 transition-colors"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            onClick={tornaOggi}
            className="flex-1 text-center text-sm font-medium text-brand-900 hover:text-brand-600"
          >
            {titolo}
          </button>
          <button
            onClick={() => naviga(1)}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-brand-500 hover:bg-brand-100 active:bg-brand-200 transition-colors"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        {/* Torna a oggi */}
        {!isOggiVisibile && (
          <button
            onClick={tornaOggi}
            className="flex items-center gap-1 rounded-xl border border-brand-200 bg-white px-2.5 py-1.5 text-xs font-medium text-brand-600 hover:bg-brand-50"
          >
            <Calendar size={12} />
            Oggi
          </button>
        )}
      </div>

      {/* Vista settimana: mini calendario con punti */}
      {vista === "settimana" && (
        <div className="flex justify-between rounded-2xl bg-white px-3 py-3 shadow-sm">
          {giorniSettimana(dataCorrente).map((giorno) => {
            const haAppuntamenti = appuntamenti.some((a) => {
              const dataApp = new Date(a.data_ora);
              return (
                dataApp >= inizioGiorno(giorno) &&
                dataApp <= fineGiorno(giorno)
              );
            });
            const isSelezionato =
              giorno.toDateString() === dataCorrente.toDateString();
            const isOggiGiorno = isOggi(giorno.toISOString());

            return (
              <button
                key={giorno.toISOString()}
                onClick={() => {
                  setDataCorrente(giorno);
                  setVista("giorno");
                }}
                className={`flex flex-col items-center gap-1 rounded-xl px-2 py-1.5 transition-colors ${
                  isSelezionato
                    ? "bg-brand-900 text-white"
                    : "hover:bg-brand-50"
                }`}
              >
                <span
                  className={`text-[10px] font-medium uppercase ${
                    isSelezionato
                      ? "text-white/70"
                      : isOggiGiorno
                      ? "text-brand-900"
                      : "text-brand-400"
                  }`}
                >
                  {new Intl.DateTimeFormat("it-IT", { weekday: "short" })
                    .format(giorno)
                    .slice(0, 2)}
                </span>
                <span
                  className={`text-sm font-semibold ${
                    isSelezionato
                      ? "text-white"
                      : isOggiGiorno
                      ? "text-brand-900"
                      : "text-brand-700"
                  }`}
                >
                  {giorno.getDate()}
                </span>
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    haAppuntamenti
                      ? isSelezionato
                        ? "bg-white"
                        : "bg-brand-900"
                      : "bg-transparent"
                  }`}
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Lista appuntamenti */}
      {appFiltrati.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl bg-white py-10 text-center shadow-sm">
          <Calendar size={32} className="text-brand-200" />
          <p className="text-sm text-brand-400">
            Nessun appuntamento per{" "}
            {vista === "giorno" ? "questo giorno" : "questa settimana"}.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {vista === "settimana"
            ? // Raggruppati per giorno in vista settimanale
              giorniSettimana(dataCorrente).map((giorno) => {
                const appGiorno = appFiltrati.filter((a) => {
                  const dataApp = new Date(a.data_ora);
                  return (
                    dataApp >= inizioGiorno(giorno) &&
                    dataApp <= fineGiorno(giorno)
                  );
                });
                if (appGiorno.length === 0) return null;
                return (
                  <div key={giorno.toISOString()} className="flex flex-col gap-2">
                    <p className="px-1 text-xs font-semibold uppercase tracking-wider text-brand-400">
                      {new Intl.DateTimeFormat("it-IT", {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                      }).format(giorno)}
                    </p>
                    {appGiorno.map((a) => (
                      <CardAppuntamento key={a.id} appuntamento={a} />
                    ))}
                  </div>
                );
              })
            : appFiltrati.map((a) => (
                <CardAppuntamento key={a.id} appuntamento={a} />
              ))}
        </div>
      )}
    </div>
  );
}
