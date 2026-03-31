"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import type {
  Appuntamento,
  AppuntamentoInsert,
  Cliente,
} from "@/types/database";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { creaAppuntamento, aggiornaAppuntamento } from "@/lib/actions/appuntamenti";
import { generaBrief } from "@/lib/actions/brief";
import { TIPO_CLIENTE_LABEL } from "@/lib/utils";

interface FormAppuntamentoProps {
  appuntamento?: Appuntamento;
  clienti: Pick<Cliente, "id" | "nome" | "cognome" | "tipo_cliente">[];
  clientePreselezionato?: Pick<Cliente, "id" | "nome" | "cognome" | "tipo_cliente">;
}

type DatiForm = {
  cliente_id: string;
  data: string;
  ora: string;
  durata_minuti: 30 | 60 | 90 | 120;
  tipo: AppuntamentoInsert["tipo"];
  luogo: AppuntamentoInsert["luogo"];
  note_pre: string;
  sync_calendar: boolean;
};

function defaultData(appuntamento?: Appuntamento): DatiForm {
  if (appuntamento) {
    const d = new Date(appuntamento.data_ora);
    return {
      cliente_id: appuntamento.cliente_id,
      data: d.toISOString().slice(0, 10),
      ora: d.toTimeString().slice(0, 5),
      durata_minuti: appuntamento.durata_minuti,
      tipo: appuntamento.tipo,
      luogo: appuntamento.luogo,
      note_pre: appuntamento.note_pre ?? "",
      sync_calendar: false,
    };
  }
  const domani = new Date();
  domani.setDate(domani.getDate() + 1);
  return {
    cliente_id: "",
    data: domani.toISOString().slice(0, 10),
    ora: "10:00",
    durata_minuti: 60,
    tipo: "prima_consulenza",
    luogo: "sede",
    note_pre: "",
    sync_calendar: true,
  };
}

export function FormAppuntamento({
  appuntamento,
  clienti,
  clientePreselezionato,
}: FormAppuntamentoProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [form, setForm] = useState<DatiForm>(() => {
    const d = defaultData(appuntamento);
    if (clientePreselezionato) d.cliente_id = clientePreselezionato.id;
    return d;
  });
  const [errori, setErrori] = useState<Partial<Record<keyof DatiForm, string>>>({});
  const [ricercaCliente, setRicercaCliente] = useState("");
  const [clienteSelezionato, setClienteSelezionato] = useState<
    Pick<Cliente, "id" | "nome" | "cognome" | "tipo_cliente"> | undefined
  >(
    clientePreselezionato ??
      clienti.find((c) => c.id === appuntamento?.cliente_id)
  );
  const [dropdownAperto, setDropdownAperto] = useState(false);

  const clientiFiltrati = clienti.filter((c) => {
    const t = ricercaCliente.toLowerCase();
    return (
      !t ||
      c.nome.toLowerCase().includes(t) ||
      c.cognome.toLowerCase().includes(t)
    );
  });

  function set<K extends keyof DatiForm>(k: K, v: DatiForm[K]) {
    setForm((p) => ({ ...p, [k]: v }));
    if (errori[k]) setErrori((p) => ({ ...p, [k]: undefined }));
  }

  function valida(): boolean {
    const e: typeof errori = {};
    if (!form.cliente_id) e.cliente_id = "Seleziona un cliente";
    if (!form.data) e.data = "Inserisci una data";
    if (!form.ora) e.ora = "Inserisci un'ora";
    setErrori(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit() {
    if (!valida()) return;

    startTransition(async () => {
      const data_ora = new Date(`${form.data}T${form.ora}:00`).toISOString();

      const payload = {
        cliente_id: form.cliente_id,
        data_ora,
        durata_minuti: form.durata_minuti,
        tipo: form.tipo,
        luogo: form.luogo,
        note_pre: form.note_pre || null,
        stato: "programmato" as const,
        google_event_id: null,
        brief_testo: null,
        brief_generato_at: null,
      };

      try {
        if (appuntamento) {
          await aggiornaAppuntamento(appuntamento.id, payload, form.sync_calendar);
          router.push(`/agenda/${appuntamento.id}`);
        } else {
          const nuovo = await creaAppuntamento(payload, form.sync_calendar);
          // Genera brief in background dopo la creazione
          generaBrief(nuovo.id).catch(console.error);
          router.push(`/agenda/${nuovo.id}`);
        }
      } catch (e) {
        console.error(e);
        setErrori({ cliente_id: "Errore durante il salvataggio. Riprova." });
      }
    });
  }

  return (
    <div className="flex flex-col gap-5 pb-10">
      {/* Selezione cliente */}
      <div className="flex flex-col gap-4 rounded-2xl bg-white p-5 shadow-sm">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-brand-400">
          Cliente
        </h2>

        {clienteSelezionato ? (
          <div className="flex items-center justify-between rounded-xl bg-brand-50 px-4 py-3">
            <div>
              <p className="font-medium text-brand-900">
                {clienteSelezionato.nome} {clienteSelezionato.cognome}
              </p>
              <p className="text-xs text-brand-500">
                {TIPO_CLIENTE_LABEL[clienteSelezionato.tipo_cliente]}
              </p>
            </div>
            {!appuntamento && (
              <button
                type="button"
                onClick={() => {
                  setClienteSelezionato(undefined);
                  set("cliente_id", "");
                }}
                className="text-brand-400 hover:text-brand-700"
              >
                <X size={18} />
              </button>
            )}
          </div>
        ) : (
          <div className="relative">
            <div className="relative">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-400"
              />
              <input
                type="text"
                placeholder="Cerca cliente…"
                value={ricercaCliente}
                onChange={(e) => {
                  setRicercaCliente(e.target.value);
                  setDropdownAperto(true);
                }}
                onFocus={() => setDropdownAperto(true)}
                className="w-full rounded-xl border border-brand-200 bg-white py-2.5 pl-9 pr-4 text-sm text-brand-900 placeholder:text-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-900"
              />
            </div>
            {dropdownAperto && clientiFiltrati.length > 0 && (
              <div className="absolute z-10 mt-1 max-h-52 w-full overflow-y-auto rounded-xl border border-brand-200 bg-white shadow-lg">
                {clientiFiltrati.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onMouseDown={() => {
                      setClienteSelezionato(c);
                      set("cliente_id", c.id);
                      setDropdownAperto(false);
                      setRicercaCliente("");
                    }}
                    className="flex w-full flex-col px-4 py-2.5 text-left hover:bg-brand-50"
                  >
                    <span className="text-sm font-medium text-brand-900">
                      {c.nome} {c.cognome}
                    </span>
                    <span className="text-xs text-brand-400">
                      {TIPO_CLIENTE_LABEL[c.tipo_cliente]}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        {errori.cliente_id && (
          <p className="text-xs text-red-600">{errori.cliente_id}</p>
        )}
      </div>

      {/* Data e ora */}
      <div className="flex flex-col gap-4 rounded-2xl bg-white p-5 shadow-sm">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-brand-400">
          Data e ora
        </h2>
        <div className="grid grid-cols-2 gap-4">
          <Input
            id="data"
            label="Data"
            type="date"
            value={form.data}
            onChange={(e) => set("data", e.target.value)}
            error={errori.data}
            required
          />
          <Input
            id="ora"
            label="Ora"
            type="time"
            value={form.ora}
            onChange={(e) => set("ora", e.target.value)}
            error={errori.ora}
            required
          />
        </div>
        <Select
          id="durata"
          label="Durata"
          value={String(form.durata_minuti)}
          onChange={(e) => set("durata_minuti", Number(e.target.value) as 30 | 60 | 90 | 120)}
          options={[
            { value: "30", label: "30 minuti" },
            { value: "60", label: "1 ora" },
            { value: "90", label: "1 ora e 30 minuti" },
            { value: "120", label: "2 ore" },
          ]}
        />
      </div>

      {/* Tipo e luogo */}
      <div className="flex flex-col gap-4 rounded-2xl bg-white p-5 shadow-sm">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-brand-400">
          Dettagli
        </h2>
        <Select
          id="tipo"
          label="Tipo appuntamento"
          value={form.tipo}
          onChange={(e) => set("tipo", e.target.value as AppuntamentoInsert["tipo"])}
          options={[
            { value: "prima_consulenza", label: "Prima consulenza" },
            { value: "offerta", label: "Presentazione offerta" },
            { value: "firma", label: "Firma contratto" },
            { value: "rinnovo", label: "Rinnovo" },
            { value: "altro", label: "Altro" },
          ]}
        />
        <Select
          id="luogo"
          label="Luogo"
          value={form.luogo}
          onChange={(e) => set("luogo", e.target.value as AppuntamentoInsert["luogo"])}
          options={[
            { value: "sede", label: "In sede" },
            { value: "domicilio", label: "A domicilio cliente" },
            { value: "videochiamata", label: "Videochiamata" },
            { value: "altro", label: "Altro" },
          ]}
        />
      </div>

      {/* Note pre */}
      <div className="flex flex-col gap-4 rounded-2xl bg-white p-5 shadow-sm">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-brand-400">
          Note
        </h2>
        <Textarea
          id="note_pre"
          label="Note pre-appuntamento"
          value={form.note_pre}
          onChange={(e) => set("note_pre", e.target.value)}
          placeholder="Promemoria, richieste specifiche, contesto…"
          rows={4}
        />
      </div>

      {/* Toggle Google Calendar */}
      <div className="flex items-center justify-between rounded-2xl bg-white px-5 py-4 shadow-sm">
        <div>
          <p className="text-sm font-medium text-brand-900">
            Sincronizza con Google Calendar
          </p>
          <p className="text-xs text-brand-400">
            Crea un evento nel tuo calendario
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={form.sync_calendar}
          onClick={() => set("sync_calendar", !form.sync_calendar)}
          className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
            form.sync_calendar ? "bg-brand-900" : "bg-brand-200"
          }`}
        >
          <span
            className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-all duration-200 ${
              form.sync_calendar ? "left-[26px]" : "left-1"
            }`}
          />
        </button>
      </div>

      {/* Azioni */}
      <div className="flex gap-3">
        <Button
          type="button"
          variant="secondary"
          size="lg"
          className="flex-1"
          onClick={() => router.back()}
          disabled={isPending}
        >
          Annulla
        </Button>
        <Button
          type="button"
          size="lg"
          className="flex-1"
          onClick={handleSubmit}
          disabled={isPending}
        >
          {isPending
            ? "Salvataggio…"
            : appuntamento
            ? "Salva modifiche"
            : "Crea appuntamento"}
        </Button>
      </div>

      {!appuntamento && (
        <p className="text-center text-xs text-brand-400">
          Il brief AI verrà generato automaticamente dopo il salvataggio.
        </p>
      )}
    </div>
  );
}
