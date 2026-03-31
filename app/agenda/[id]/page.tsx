import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Pencil,
  Phone,
  MessageCircle,
  MapPin,
  Clock,
  Calendar,
} from "lucide-react";
import { getAppuntamentoById } from "@/lib/actions/appuntamenti";
import { SezioneBrief } from "@/components/agenda/sezione-brief";
import { AzioniAppuntamento } from "@/components/agenda/azioni-appuntamento";
import { Badge } from "@/components/ui/badge";
import {
  formatDataCompleta,
  formatOra,
  TIPO_APPUNTAMENTO_LABEL,
  LUOGO_APPUNTAMENTO_LABEL,
  STATO_PIPELINE_LABEL,
  STATO_PIPELINE_COLORI,
  TIPO_CLIENTE_LABEL,
  iniziali,
} from "@/lib/utils";

interface Props {
  params: Promise<{ id: string }>;
}

const STATO_APP_COLORI = {
  programmato: "bg-blue-100 text-blue-700",
  completato: "bg-green-100 text-green-700",
  annullato: "bg-brand-100 text-brand-500",
};

const STATO_APP_LABEL = {
  programmato: "Programmato",
  completato: "Completato",
  annullato: "Annullato",
};

export default async function DettaglioAppuntamentoPage({ params }: Props) {
  const { id } = await params;

  let app;
  try {
    app = await getAppuntamentoById(id);
  } catch {
    notFound();
  }

  const c = app.clienti;

  return (
    <div className="flex min-h-svh flex-col bg-brand-50">
      {/* Header */}
      <header className="bg-white px-5 pb-5 pt-12 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <Link
            href="/agenda"
            className="flex items-center gap-1 text-sm text-brand-500 hover:text-brand-700"
          >
            <ArrowLeft size={18} />
            Agenda
          </Link>
          {app.stato === "programmato" && (
            <Link
              href={`/agenda/${id}/modifica`}
              className="flex items-center gap-1.5 rounded-xl border border-brand-200 px-3 py-1.5 text-sm font-medium text-brand-700 hover:bg-brand-50 transition-colors"
            >
              <Pencil size={14} />
              Modifica
            </Link>
          )}
        </div>

        {/* Tipo + stato */}
        <div className="flex items-center gap-2 mb-2">
          <Badge className={STATO_APP_COLORI[app.stato]}>
            {STATO_APP_LABEL[app.stato]}
          </Badge>
          <span className="text-sm text-brand-500">
            {TIPO_APPUNTAMENTO_LABEL[app.tipo]}
          </span>
        </div>

        {/* Data e orario */}
        <h1 className="text-xl font-semibold text-brand-900 capitalize">
          {formatDataCompleta(app.data_ora)}
        </h1>
        <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-brand-500">
          <span className="flex items-center gap-1.5">
            <Clock size={14} />
            {formatOra(app.data_ora)} · {app.durata_minuti} min
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin size={14} />
            {LUOGO_APPUNTAMENTO_LABEL[app.luogo]}
          </span>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-5 py-5 pb-10 flex flex-col gap-4">
        {/* Card cliente */}
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-brand-400">
            Cliente
          </p>
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
              {iniziali(c.nome, c.cognome)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-brand-900">
                {c.nome} {c.cognome}
              </p>
              <div className="mt-0.5 flex items-center gap-2">
                <span className="text-xs text-brand-400">
                  {TIPO_CLIENTE_LABEL[c.tipo_cliente]}
                </span>
                <Badge className={STATO_PIPELINE_COLORI[c.stato_pipeline]}>
                  {STATO_PIPELINE_LABEL[c.stato_pipeline]}
                </Badge>
              </div>
            </div>
            <Link
              href={`/clienti/${c.id}`}
              className="shrink-0 rounded-xl border border-brand-200 px-3 py-1.5 text-xs text-brand-600 hover:bg-brand-50"
            >
              Profilo
            </Link>
          </div>

          {/* Azioni rapide */}
          <div className="mt-4 flex gap-3">
            <a
              href={`tel:${c.telefono}`}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand-900 py-2.5 text-sm font-medium text-white hover:bg-brand-800 transition-colors"
            >
              <Phone size={15} />
              Chiama
            </a>
            <a
              href={`https://wa.me/${c.telefono.replace(/\D/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-green-600 py-2.5 text-sm font-medium text-white hover:bg-green-700 transition-colors"
            >
              <MessageCircle size={15} />
              WhatsApp
            </a>
          </div>
        </div>

        {/* Brief AI */}
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <SezioneBrief
            appuntamentoId={app.id}
            briefStato={app.brief_stato}
            briefTesto={app.brief_testo}
            briefGeneratoAt={app.brief_generato_at}
          />
        </div>

        {/* Note pre */}
        {app.note_pre && (
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-brand-400">
              Note pre-appuntamento
            </p>
            <p className="whitespace-pre-wrap text-sm text-brand-700">
              {app.note_pre}
            </p>
          </div>
        )}

        {/* Chiudi / completa */}
        <AzioniAppuntamento
          appuntamentoId={app.id}
          stato={app.stato}
          notePost={app.note_post}
        />

        {/* Link Google Calendar placeholder */}
        {app.google_event_id && (
          <a
            href={`https://calendar.google.com/calendar/r/eventedit/${app.google_event_id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-2xl border border-brand-200 bg-white py-3 text-sm text-brand-600 hover:bg-brand-50 shadow-sm transition-colors"
          >
            <Calendar size={15} />
            Apri in Google Calendar
          </a>
        )}
      </main>
    </div>
  );
}
