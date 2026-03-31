"use client";

import { useState, useEffect, useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { creaCliente, aggiornaCliente } from "@/lib/actions/clienti";
import type { Cliente, ClienteInsert, ClienteUpdate, StatoPipeline } from "@/types/database";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { X, Plus } from "lucide-react";

interface FormClienteProps {
  cliente?: Cliente;
  consulenteId: string;
  statoPipelineIniziale?: StatoPipeline;
}

type FormErrors = Partial<Record<keyof ClienteInsert, string>>;

const MARCHE_COMUNI = [
  "Audi", "BMW", "Mercedes", "Volkswagen", "Volvo",
  "Porsche", "Lexus", "Tesla", "Range Rover", "Alfa Romeo",
];

const SEGMENTI_COMUNI = [
  "SUV", "Berlina", "Station Wagon", "Coupé",
  "Crossover", "Monovolume", "Cabrio", "Pick-up",
];

export function FormCliente({ cliente, consulenteId, statoPipelineIniziale }: FormClienteProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [errori, setErrori] = useState<FormErrors>({});
  const [salvataggioAuto, setSalvataggioAuto] = useState<string | null>(null);
  const bozzaRef = useRef<NodeJS.Timeout | null>(null);

  // Stato form
  const [form, setForm] = useState<ClienteInsert>({
    consulente_id: consulenteId,
    nome: cliente?.nome ?? "",
    cognome: cliente?.cognome ?? "",
    tipo_cliente: cliente?.tipo_cliente ?? "privato",
    email: cliente?.email ?? "",
    telefono: cliente?.telefono ?? "",
    codice_fiscale: cliente?.codice_fiscale ?? "",
    partita_iva: cliente?.partita_iva ?? "",
    ragione_sociale: cliente?.ragione_sociale ?? "",
    citta: cliente?.citta ?? "",
    stato_pipeline: cliente?.stato_pipeline ?? statoPipelineIniziale ?? "lead",
    fonte_lead: cliente?.fonte_lead ?? null,
    note_libere: cliente?.note_libere ?? "",
    auto_interesse: cliente?.auto_interesse ?? "",
    budget_mensile: cliente?.budget_mensile ?? null,
    km_annui: cliente?.km_annui ?? null,
    durata_preferita: cliente?.durata_preferita ?? null,
    uso_auto: cliente?.uso_auto ?? null,
    marche_preferite: cliente?.marche_preferite ?? [],
    segmenti_preferiti: cliente?.segmenti_preferiti ?? [],
  });

  const [nuovaMarca, setNuovaMarca] = useState("");
  const [nuovoSegmento, setNuovoSegmento] = useState("");

  // Salvataggio automatico bozza ogni 30s in localStorage
  useEffect(() => {
    if (!cliente) {
      bozzaRef.current = setInterval(() => {
        localStorage.setItem("crm_bozza_cliente", JSON.stringify(form));
        setSalvataggioAuto(
          new Intl.DateTimeFormat("it-IT", {
            hour: "2-digit",
            minute: "2-digit",
          }).format(new Date())
        );
      }, 30000);
    }
    return () => {
      if (bozzaRef.current) clearInterval(bozzaRef.current);
    };
  }, [form, cliente]);

  // Ripristina bozza se presente
  useEffect(() => {
    if (!cliente) {
      const bozza = localStorage.getItem("crm_bozza_cliente");
      if (bozza) {
        try {
          const dati = JSON.parse(bozza) as ClienteInsert;
          setForm((prev) => ({ ...prev, ...dati }));
        } catch {
          // ignora bozza corrotta
        }
      }
    }
  }, [cliente]);

  function aggiornaField<K extends keyof ClienteInsert>(
    field: K,
    value: ClienteInsert[K]
  ) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errori[field]) {
      setErrori((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  function valida(): boolean {
    const nuoviErrori: FormErrors = {};
    if (!form.nome.trim()) nuoviErrori.nome = "Il nome è obbligatorio";
    if (!form.cognome.trim()) nuoviErrori.cognome = "Il cognome è obbligatorio";
    if (!form.telefono.trim()) nuoviErrori.telefono = "Il telefono è obbligatorio";
    if (!form.tipo_cliente) nuoviErrori.tipo_cliente = "Seleziona un tipo";
    if (!form.stato_pipeline) nuoviErrori.stato_pipeline = "Seleziona uno stato";
    setErrori(nuoviErrori);
    return Object.keys(nuoviErrori).length === 0;
  }

  function handleSubmit() {
    if (!valida()) return;

    startTransition(async () => {
      try {
        const datiPuliti = {
          ...form,
          email: form.email || null,
          codice_fiscale: form.codice_fiscale || null,
          partita_iva: form.partita_iva || null,
          ragione_sociale: form.ragione_sociale || null,
          citta: form.citta || null,
          note_libere: form.note_libere || null,
          auto_interesse: form.auto_interesse || null,
        };

        if (cliente) {
          const aggiornamenti: ClienteUpdate = { ...datiPuliti };
          await aggiornaCliente(cliente.id, aggiornamenti);
          router.push(`/clienti/${cliente.id}`);
        } else {
          const result = await creaCliente(datiPuliti);
          localStorage.removeItem("crm_bozza_cliente");
          router.push(`/clienti/${result.id}`);
        }
      } catch (e) {
        console.error(e);
        setErrori({ nome: "Errore durante il salvataggio. Riprova." });
      }
    });
  }

  function aggiungiMarca(marca: string) {
    const m = marca.trim();
    if (m && !form.marche_preferite?.includes(m)) {
      aggiornaField("marche_preferite", [...(form.marche_preferite ?? []), m]);
    }
    setNuovaMarca("");
  }

  function rimuoviMarca(marca: string) {
    aggiornaField(
      "marche_preferite",
      (form.marche_preferite ?? []).filter((m) => m !== marca)
    );
  }

  function aggiungiSegmento(segmento: string) {
    const s = segmento.trim();
    if (s && !form.segmenti_preferiti?.includes(s)) {
      aggiornaField("segmenti_preferiti", [
        ...(form.segmenti_preferiti ?? []),
        s,
      ]);
    }
    setNuovoSegmento("");
  }

  function rimuoviSegmento(segmento: string) {
    aggiornaField(
      "segmenti_preferiti",
      (form.segmenti_preferiti ?? []).filter((s) => s !== segmento)
    );
  }

  return (
    <div className="flex flex-col gap-6 pb-10">
      {/* Sezione: Dati anagrafici */}
      <Sezione titolo="Dati anagrafici">
        <div className="grid grid-cols-2 gap-4">
          <Input
            id="nome"
            label="Nome"
            value={form.nome}
            onChange={(e) => aggiornaField("nome", e.target.value)}
            error={errori.nome}
            required
          />
          <Input
            id="cognome"
            label="Cognome"
            value={form.cognome}
            onChange={(e) => aggiornaField("cognome", e.target.value)}
            error={errori.cognome}
            required
          />
        </div>

        <Select
          id="tipo_cliente"
          label="Tipo cliente"
          value={form.tipo_cliente}
          onChange={(e) =>
            aggiornaField(
              "tipo_cliente",
              e.target.value as ClienteInsert["tipo_cliente"]
            )
          }
          options={[
            { value: "privato", label: "Privato" },
            { value: "partita_iva", label: "Partita IVA" },
            { value: "societa", label: "Società" },
          ]}
          error={errori.tipo_cliente}
          required
        />

        <Input
          id="telefono"
          label="Telefono"
          type="tel"
          value={form.telefono}
          onChange={(e) => aggiornaField("telefono", e.target.value)}
          error={errori.telefono}
          placeholder="+39 333 123 4567"
          required
        />

        <Input
          id="email"
          label="Email"
          type="email"
          value={form.email ?? ""}
          onChange={(e) => aggiornaField("email", e.target.value)}
          placeholder="nome@email.it"
        />

        <Input
          id="citta"
          label="Città"
          value={form.citta ?? ""}
          onChange={(e) => aggiornaField("citta", e.target.value)}
          placeholder="Milano"
        />

        {form.tipo_cliente === "privato" && (
          <Input
            id="codice_fiscale"
            label="Codice fiscale"
            value={form.codice_fiscale ?? ""}
            onChange={(e) => aggiornaField("codice_fiscale", e.target.value.toUpperCase())}
            placeholder="RSSMRA80A01H501U"
            className="uppercase"
          />
        )}

        {(form.tipo_cliente === "partita_iva" ||
          form.tipo_cliente === "societa") && (
          <>
            <Input
              id="partita_iva"
              label="Partita IVA"
              value={form.partita_iva ?? ""}
              onChange={(e) => aggiornaField("partita_iva", e.target.value)}
              placeholder="IT12345678901"
            />
            {form.tipo_cliente === "societa" && (
              <Input
                id="ragione_sociale"
                label="Ragione sociale"
                value={form.ragione_sociale ?? ""}
                onChange={(e) =>
                  aggiornaField("ragione_sociale", e.target.value)
                }
                placeholder="Azienda S.r.l."
              />
            )}
          </>
        )}
      </Sezione>

      {/* Sezione: Pipeline */}
      <Sezione titolo="Pipeline">
        <Select
          id="stato_pipeline"
          label="Stato pipeline"
          value={form.stato_pipeline}
          onChange={(e) =>
            aggiornaField(
              "stato_pipeline",
              e.target.value as ClienteInsert["stato_pipeline"]
            )
          }
          options={[
            { value: "lead", label: "Lead" },
            { value: "primo_contatto", label: "Primo contatto" },
            { value: "trattativa", label: "Trattativa" },
            { value: "proposta_inviata", label: "Proposta inviata" },
            { value: "contratto_firmato", label: "Contratto firmato" },
            { value: "post_vendita", label: "Post vendita" },
          ]}
          required
        />

        <Select
          id="fonte_lead"
          label="Fonte lead"
          value={form.fonte_lead ?? ""}
          onChange={(e) =>
            aggiornaField(
              "fonte_lead",
              (e.target.value as ClienteInsert["fonte_lead"]) || null
            )
          }
          options={[
            { value: "passaparola", label: "Passaparola" },
            { value: "social", label: "Social" },
            { value: "sito", label: "Sito web" },
            { value: "altro", label: "Altro" },
          ]}
          placeholder="Seleziona fonte (opzionale)"
        />
      </Sezione>

      {/* Sezione: Preferenze auto */}
      <Sezione titolo="Preferenze auto">
        <Input
          id="auto_interesse"
          label="Auto cercata"
          value={form.auto_interesse ?? ""}
          onChange={(e) => aggiornaField("auto_interesse", e.target.value)}
          placeholder="Es. SUV elettrico premium"
        />

        <div className="grid grid-cols-3 gap-4">
          <Input
            id="budget_mensile"
            label="Budget €/mese"
            type="number"
            min={0}
            value={form.budget_mensile ?? ""}
            onChange={(e) =>
              aggiornaField(
                "budget_mensile",
                e.target.value ? parseInt(e.target.value) : null
              )
            }
            placeholder="800"
          />
          <Input
            id="km_annui"
            label="Km annui"
            type="number"
            min={0}
            value={form.km_annui ?? ""}
            onChange={(e) =>
              aggiornaField(
                "km_annui",
                e.target.value ? parseInt(e.target.value) : null
              )
            }
            placeholder="20000"
          />
          <Input
            id="durata_preferita"
            label="Durata (mesi)"
            type="number"
            min={12}
            max={60}
            value={form.durata_preferita ?? ""}
            onChange={(e) =>
              aggiornaField(
                "durata_preferita",
                e.target.value ? parseInt(e.target.value) : null
              )
            }
            placeholder="48"
          />
        </div>

        <Select
          id="uso_auto"
          label="Uso auto"
          value={form.uso_auto ?? ""}
          onChange={(e) =>
            aggiornaField(
              "uso_auto",
              (e.target.value as ClienteInsert["uso_auto"]) || null
            )
          }
          options={[
            { value: "privato", label: "Uso privato" },
            { value: "lavoro", label: "Uso lavoro" },
            { value: "misto", label: "Uso misto" },
          ]}
          placeholder="Seleziona uso (opzionale)"
        />

        {/* Marche preferite */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-brand-800">
            Marche preferite
          </label>
          <div className="flex flex-wrap gap-2">
            {(form.marche_preferite ?? []).map((m) => (
              <span
                key={m}
                className="flex items-center gap-1 rounded-lg bg-brand-100 px-2.5 py-1 text-sm text-brand-700"
              >
                {m}
                <button
                  type="button"
                  onClick={() => rimuoviMarca(m)}
                  className="text-brand-400 hover:text-brand-700"
                >
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {MARCHE_COMUNI.filter(
              (m) => !form.marche_preferite?.includes(m)
            ).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => aggiungiMarca(m)}
                className="rounded-lg border border-brand-200 px-2.5 py-1 text-xs text-brand-500 hover:bg-brand-100 transition-colors"
              >
                + {m}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              value={nuovaMarca}
              onChange={(e) => setNuovaMarca(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), aggiungiMarca(nuovaMarca))}
              placeholder="Altra marca…"
              className="flex-1 rounded-xl border border-brand-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-900"
            />
            <button
              type="button"
              onClick={() => aggiungiMarca(nuovaMarca)}
              className="rounded-xl bg-brand-100 px-3 py-2 text-brand-700 hover:bg-brand-200"
            >
              <Plus size={16} />
            </button>
          </div>
        </div>

        {/* Segmenti preferiti */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-brand-800">
            Segmenti preferiti
          </label>
          <div className="flex flex-wrap gap-2">
            {(form.segmenti_preferiti ?? []).map((s) => (
              <span
                key={s}
                className="flex items-center gap-1 rounded-lg bg-brand-100 px-2.5 py-1 text-sm text-brand-700"
              >
                {s}
                <button
                  type="button"
                  onClick={() => rimuoviSegmento(s)}
                  className="text-brand-400 hover:text-brand-700"
                >
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SEGMENTI_COMUNI.filter(
              (s) => !form.segmenti_preferiti?.includes(s)
            ).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => aggiungiSegmento(s)}
                className="rounded-lg border border-brand-200 px-2.5 py-1 text-xs text-brand-500 hover:bg-brand-100 transition-colors"
              >
                + {s}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              value={nuovoSegmento}
              onChange={(e) => setNuovoSegmento(e.target.value)}
              onKeyDown={(e) =>
                e.key === "Enter" && (e.preventDefault(), aggiungiSegmento(nuovoSegmento))
              }
              placeholder="Altro segmento…"
              className="flex-1 rounded-xl border border-brand-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-900"
            />
            <button
              type="button"
              onClick={() => aggiungiSegmento(nuovoSegmento)}
              className="rounded-xl bg-brand-100 px-3 py-2 text-brand-700 hover:bg-brand-200"
            >
              <Plus size={16} />
            </button>
          </div>
        </div>
      </Sezione>

      {/* Sezione: Note */}
      <Sezione titolo="Note">
        <Textarea
          id="note_libere"
          label="Note qualitative"
          value={form.note_libere ?? ""}
          onChange={(e) => aggiornaField("note_libere", e.target.value)}
          placeholder="Annotazioni libere sul cliente, preferenze particolari, dettagli utili…"
          rows={5}
        />
      </Sezione>

      {/* Bozza salvata */}
      {salvataggioAuto && (
        <p className="text-center text-xs text-brand-400">
          Bozza salvata automaticamente alle {salvataggioAuto}
        </p>
      )}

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
          {isPending ? "Salvataggio…" : "Salva"}
        </Button>
      </div>
    </div>
  );
}

// Componente interno per le sezioni del form
function Sezione({
  titolo,
  children,
}: {
  titolo: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl bg-white p-5 shadow-sm">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-brand-400">
        {titolo}
      </h2>
      {children}
    </div>
  );
}
