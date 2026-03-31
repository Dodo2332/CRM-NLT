import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Pencil,
  Phone,
  MessageCircle,
  Calendar,
  MapPin,
  Mail,
  Tag,
  FileText,
  Car,
  Activity,
} from "lucide-react";
import { getClienteById, getAttivitaCliente } from "@/lib/actions/clienti";
import { SezioneAccordion } from "@/components/clienti/sezione-fisarmonica";
import { Badge } from "@/components/ui/badge";
import {
  iniziali,
  formatData,
  formatDataOra,
  STATO_PIPELINE_LABEL,
  STATO_PIPELINE_COLORI,
  TIPO_CLIENTE_LABEL,
  FONTE_LEAD_LABEL,
  USO_AUTO_LABEL,
} from "@/lib/utils";

interface Props {
  params: Promise<{ id: string }>;
}

function RigaInfo({
  label,
  value,
}: {
  label: string;
  value?: string | number | null;
}) {
  if (!value && value !== 0) return null;
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs text-brand-400">{label}</span>
      <span className="text-sm text-brand-900">{value}</span>
    </div>
  );
}

export default async function ProfiloClientePage({ params }: Props) {
  const { id } = await params;

  let cliente;
  try {
    cliente = await getClienteById(id);
  } catch {
    notFound();
  }

  const attivita = await getAttivitaCliente(id);

  const ICONE_ATTIVITA: Record<string, React.ReactNode> = {
    creazione: <Activity size={14} />,
    modifica: <Pencil size={14} />,
    nota: <FileText size={14} />,
    chiamata: <Phone size={14} />,
    whatsapp: <MessageCircle size={14} />,
  };

  return (
    <div className="flex min-h-svh flex-col bg-brand-50">
      {/* Header */}
      <header className="bg-white px-5 pb-5 pt-12 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <Link
            href="/clienti"
            className="flex items-center gap-1 text-sm text-brand-500 hover:text-brand-700"
          >
            <ArrowLeft size={18} />
            Clienti
          </Link>
          <Link
            href={`/clienti/${id}/modifica`}
            className="flex items-center gap-1.5 rounded-xl border border-brand-200 px-3 py-1.5 text-sm font-medium text-brand-700 hover:bg-brand-50 active:bg-brand-100 transition-colors"
          >
            <Pencil size={14} />
            Modifica
          </Link>
        </div>

        {/* Avatar e dati principali */}
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-brand-900 text-xl font-semibold text-white">
            {iniziali(cliente.nome, cliente.cognome)}
          </div>
          <div>
            <h1 className="text-xl font-semibold text-brand-900">
              {cliente.nome} {cliente.cognome}
            </h1>
            {cliente.ragione_sociale && (
              <p className="text-sm text-brand-500">{cliente.ragione_sociale}</p>
            )}
            <div className="mt-1.5 flex items-center gap-2">
              <span className="text-xs text-brand-400">
                {TIPO_CLIENTE_LABEL[cliente.tipo_cliente]}
              </span>
              <span className="text-brand-300">·</span>
              <Badge className={STATO_PIPELINE_COLORI[cliente.stato_pipeline]}>
                {STATO_PIPELINE_LABEL[cliente.stato_pipeline]}
              </Badge>
            </div>
          </div>
        </div>

        {/* Azioni rapide */}
        <div className="mt-4 flex gap-3">
          <a
            href={`tel:${cliente.telefono}`}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand-900 py-2.5 text-sm font-medium text-white hover:bg-brand-800 transition-colors"
          >
            <Phone size={16} />
            Chiama
          </a>
          <a
            href={`https://wa.me/${cliente.telefono.replace(/\D/g, "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-green-600 py-2.5 text-sm font-medium text-white hover:bg-green-700 transition-colors"
          >
            <MessageCircle size={16} />
            WhatsApp
          </a>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-5 py-5 pb-10 flex flex-col gap-3">
        {/* Dati personali */}
        <SezioneAccordion titolo="Dati personali" defaultAperta>
          <div className="grid grid-cols-1 gap-4">
            <RigaInfo label="Telefono" value={cliente.telefono} />
            <RigaInfo label="Email" value={cliente.email} />
            <RigaInfo label="Città" value={cliente.citta} />
            <RigaInfo label="Codice fiscale" value={cliente.codice_fiscale} />
            <RigaInfo label="Partita IVA" value={cliente.partita_iva} />
            <RigaInfo label="Ragione sociale" value={cliente.ragione_sociale} />
            {cliente.fonte_lead && (
              <RigaInfo
                label="Fonte lead"
                value={FONTE_LEAD_LABEL[cliente.fonte_lead]}
              />
            )}
            <RigaInfo
              label="Cliente dal"
              value={formatData(cliente.created_at)}
            />
          </div>
        </SezioneAccordion>

        {/* Preferenze auto */}
        <SezioneAccordion titolo="Preferenze auto">
          <div className="grid grid-cols-1 gap-4">
            <RigaInfo label="Auto cercata" value={cliente.auto_interesse} />
            <RigaInfo
              label="Budget mensile"
              value={
                cliente.budget_mensile
                  ? `€ ${cliente.budget_mensile.toLocaleString("it-IT")}/mese`
                  : null
              }
            />
            <RigaInfo
              label="Km annui"
              value={
                cliente.km_annui
                  ? `${cliente.km_annui.toLocaleString("it-IT")} km`
                  : null
              }
            />
            <RigaInfo
              label="Durata preferita"
              value={
                cliente.durata_preferita
                  ? `${cliente.durata_preferita} mesi`
                  : null
              }
            />
            {cliente.uso_auto && (
              <RigaInfo
                label="Uso auto"
                value={USO_AUTO_LABEL[cliente.uso_auto]}
              />
            )}
            {cliente.marche_preferite && cliente.marche_preferite.length > 0 && (
              <div className="flex flex-col gap-1.5">
                <span className="text-xs text-brand-400">Marche preferite</span>
                <div className="flex flex-wrap gap-1.5">
                  {cliente.marche_preferite.map((m) => (
                    <Badge
                      key={m}
                      className="bg-brand-100 text-brand-700"
                    >
                      {m}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            {cliente.segmenti_preferiti &&
              cliente.segmenti_preferiti.length > 0 && (
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs text-brand-400">
                    Segmenti preferiti
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {cliente.segmenti_preferiti.map((s) => (
                      <Badge
                        key={s}
                        className="bg-brand-100 text-brand-700"
                      >
                        {s}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
          </div>
        </SezioneAccordion>

        {/* Note */}
        <SezioneAccordion titolo="Note">
          {cliente.note_libere ? (
            <p className="whitespace-pre-wrap text-sm text-brand-700">
              {cliente.note_libere}
            </p>
          ) : (
            <p className="text-sm text-brand-400">Nessuna nota.</p>
          )}
        </SezioneAccordion>

        {/* Storico attività */}
        <SezioneAccordion titolo={`Storico attività (${attivita.length})`}>
          {attivita.length === 0 ? (
            <p className="text-sm text-brand-400">Nessuna attività registrata.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {attivita.map((att) => (
                <div key={att.id} className="flex gap-3">
                  <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-600">
                    {ICONE_ATTIVITA[att.tipo]}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-brand-800">{att.descrizione}</p>
                    <p className="text-xs text-brand-400">
                      {formatDataOra(att.created_at)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SezioneAccordion>
      </main>
    </div>
  );
}
