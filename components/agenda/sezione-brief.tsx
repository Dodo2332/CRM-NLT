"use client";

import { useState, useTransition } from "react";
import { RefreshCw, Sparkles, AlertCircle, Clock } from "lucide-react";
import { generaBrief } from "@/lib/actions/brief";
import type { BriefStato } from "@/types/database";
import { BRIEF_STATO_LABEL, BRIEF_STATO_COLORI, formatDataOra } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface SezioneBriefProps {
  appuntamentoId: string;
  briefStato: BriefStato;
  briefTesto: string | null;
  briefGeneratoAt: string | null;
}

// Parsing del brief strutturato in 4 sezioni
function parseBrief(testo: string): { titolo: string; corpo: string }[] {
  const sezioni: { titolo: string; corpo: string }[] = [];
  const righe = testo.split("\n");
  let corrente: { titolo: string; corpo: string } | null = null;

  for (const riga of righe) {
    const match = riga.match(/^#+\s+(.+)$/) ?? riga.match(/^\d+\.\s+([A-ZÀÈÉÌÒÙ\s]+)(.*)$/);
    if (match && riga.match(/^(#+|\d+\.)\s+(PROFILO|PREFERENZE|CONTESTO|DOMANDE)/i)) {
      if (corrente) sezioni.push(corrente);
      corrente = { titolo: riga.replace(/^#+\s+|\d+\.\s+/, "").trim(), corpo: "" };
    } else if (corrente && riga.trim()) {
      corrente.corpo += (corrente.corpo ? "\n" : "") + riga.trim();
    }
  }
  if (corrente) sezioni.push(corrente);

  // Se il parsing non ha trovato sezioni, mostra il testo grezzo
  if (sezioni.length === 0) return [{ titolo: "Brief", corpo: testo }];
  return sezioni;
}

export function SezioneBrief({
  appuntamentoId,
  briefStato: initialStato,
  briefTesto: initialTesto,
  briefGeneratoAt,
}: SezioneBriefProps) {
  const [stato, setStato] = useState(initialStato);
  const [testo, setTesto] = useState(initialTesto);
  const [erroreMsg, setErroreMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function rigenera(forza = true) {
    setErroreMsg(null);
    setStato("in_generazione");

    startTransition(async () => {
      const result = await generaBrief(appuntamentoId, forza);

      if (result.error) {
        setStato("errore");
        setErroreMsg(result.error);
        return;
      }
      if (result.skipped) {
        setErroreMsg(result.messaggio ?? null);
        setStato("pronto");
        return;
      }
      if (result.brief_testo) {
        setTesto(result.brief_testo);
        setStato("pronto");
      }
    });
  }

  const sezioni = testo ? parseBrief(testo) : [];

  return (
    <div className="flex flex-col gap-3">
      {/* Header sezione */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles size={16} className="text-brand-600" />
          <span className="text-sm font-semibold text-brand-900">Brief AI</span>
          <Badge className={BRIEF_STATO_COLORI[stato]}>
            {BRIEF_STATO_LABEL[stato]}
          </Badge>
        </div>

        <button
          onClick={() => rigenera(true)}
          disabled={isPending || stato === "in_generazione"}
          className="flex items-center gap-1.5 rounded-xl border border-brand-200 px-3 py-1.5 text-xs font-medium text-brand-600 hover:bg-brand-50 disabled:opacity-40 transition-colors"
        >
          <RefreshCw size={12} className={isPending ? "animate-spin" : ""} />
          {isPending ? "Generazione…" : "Rigenera"}
        </button>
      </div>

      {/* Timestamp */}
      {briefGeneratoAt && stato === "pronto" && (
        <div className="flex items-center gap-1.5 text-xs text-brand-400">
          <Clock size={11} />
          <span>Generato il {formatDataOra(briefGeneratoAt)}</span>
        </div>
      )}

      {/* Messaggio skip / errore */}
      {erroreMsg && (
        <div className="flex items-start gap-2 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-700">
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          <span>{erroreMsg}</span>
        </div>
      )}

      {/* Stato: in generazione */}
      {(stato === "in_generazione" || isPending) && (
        <div className="flex flex-col gap-2.5 rounded-2xl bg-brand-50 p-5">
          {[80, 60, 72, 50].map((w, i) => (
            <div
              key={i}
              className="h-3 animate-pulse rounded-full bg-brand-200"
              style={{ width: `${w}%` }}
            />
          ))}
        </div>
      )}

      {/* Stato: da generare */}
      {stato === "da_generare" && !isPending && (
        <div className="flex flex-col items-center gap-3 rounded-2xl bg-brand-50 py-8">
          <Sparkles size={28} className="text-brand-300" />
          <p className="text-sm text-brand-400">Brief non ancora generato.</p>
          <button
            onClick={() => rigenera(true)}
            className="rounded-xl bg-brand-900 px-4 py-2 text-sm font-medium text-white hover:bg-brand-800 transition-colors"
          >
            Genera ora
          </button>
        </div>
      )}

      {/* Stato: errore */}
      {stato === "errore" && !isPending && (
        <div className="flex flex-col items-center gap-3 rounded-2xl bg-red-50 py-8">
          <AlertCircle size={28} className="text-red-400" />
          <p className="text-sm text-red-600">
            Errore durante la generazione. Riprova.
          </p>
          <button
            onClick={() => rigenera(true)}
            className="rounded-xl bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 transition-colors"
          >
            Riprova
          </button>
        </div>
      )}

      {/* Stato: pronto */}
      {stato === "pronto" && testo && !isPending && (
        <div className="flex flex-col gap-3">
          {sezioni.map((s, i) => (
            <div
              key={i}
              className="rounded-2xl border border-brand-100 bg-brand-50 p-4"
            >
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-brand-500">
                {s.titolo}
              </p>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-brand-800">
                {s.corpo}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
