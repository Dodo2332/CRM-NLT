"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle, Trash2 } from "lucide-react";
import { completaAppuntamento, eliminaAppuntamento } from "@/lib/actions/appuntamenti";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

interface AzioniAppuntamentoProps {
  appuntamentoId: string;
  stato: "programmato" | "completato" | "annullato";
  notePost: string | null;
}

export function AzioniAppuntamento({
  appuntamentoId,
  stato,
  notePost,
}: AzioniAppuntamentoProps) {
  const router = useRouter();
  const [isPendingCompleta, startCompleta] = useTransition();
  const [isPendingElimina, startElimina] = useTransition();
  const [notePostForm, setNotePostForm] = useState(notePost ?? "");
  const [confermaElimina, setConfermaElimina] = useState(false);

  function handleCompleta() {
    startCompleta(async () => {
      await completaAppuntamento(appuntamentoId, notePostForm || undefined);
      router.refresh();
    });
  }

  function handleElimina() {
    if (!confermaElimina) {
      setConfermaElimina(true);
      return;
    }
    startElimina(async () => {
      await eliminaAppuntamento(appuntamentoId);
      router.push("/agenda");
    });
  }

  if (stato === "completato") {
    return (
      <div className="rounded-2xl bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2 text-green-700">
          <CheckCircle size={18} />
          <span className="font-medium">Appuntamento completato</span>
        </div>
        {notePost && (
          <p className="mt-3 whitespace-pre-wrap text-sm text-brand-700">
            {notePost}
          </p>
        )}
      </div>
    );
  }

  if (stato === "annullato") {
    return (
      <div className="rounded-2xl bg-brand-100 px-5 py-4 text-center text-sm text-brand-500">
        Appuntamento annullato
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 rounded-2xl bg-white p-5 shadow-sm">
      <h3 className="text-sm font-semibold uppercase tracking-wider text-brand-400">
        Chiudi appuntamento
      </h3>

      <Textarea
        id="note_post"
        label="Note post-appuntamento"
        value={notePostForm}
        onChange={(e) => setNotePostForm(e.target.value)}
        placeholder="Com'è andato? Prossimi passi, osservazioni…"
        rows={3}
      />

      <Button
        onClick={handleCompleta}
        disabled={isPendingCompleta}
        size="lg"
        className="w-full"
      >
        <CheckCircle size={18} />
        {isPendingCompleta ? "Salvataggio…" : "Segna come completato"}
      </Button>

      <div className="border-t border-brand-100 pt-3">
        <button
          onClick={handleElimina}
          disabled={isPendingElimina}
          className="flex w-full items-center justify-center gap-2 rounded-xl py-2 text-sm text-red-500 hover:bg-red-50 transition-colors disabled:opacity-50"
        >
          <Trash2 size={14} />
          {confermaElimina
            ? "Conferma eliminazione"
            : "Elimina appuntamento"}
        </button>
        {confermaElimina && (
          <button
            onClick={() => setConfermaElimina(false)}
            className="mt-1 w-full text-center text-xs text-brand-400 underline"
          >
            Annulla
          </button>
        )}
      </div>
    </div>
  );
}
