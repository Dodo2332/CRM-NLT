import Link from "next/link";
import { ArrowLeft, Calendar, CheckCircle, AlertCircle } from "lucide-react";
import { getStatoCalendar, disconnettiCalendar } from "@/lib/actions/calendar";
import { NavBottom } from "@/components/layout/nav-bottom";

interface Props {
  searchParams: Promise<{
    calendar_ok?: string;
    calendar_error?: string;
  }>;
}

export default async function ImpostazioniPage({ searchParams }: Props) {
  const params = await searchParams;
  const { connesso, calendarId } = await getStatoCalendar();

  return (
    <div className="flex min-h-svh flex-col bg-brand-50">
      <header className="bg-white px-5 pb-4 pt-12 shadow-sm">
        <div className="mb-1 flex items-center gap-2">
          <Link
            href="/"
            className="flex items-center gap-1 text-sm text-brand-500 hover:text-brand-700"
          >
            <ArrowLeft size={18} />
            Home
          </Link>
        </div>
        <h1 className="text-xl font-semibold text-brand-900">Impostazioni</h1>
      </header>

      <main className="flex-1 overflow-y-auto px-5 py-5 pb-28 flex flex-col gap-4">
        {/* Feedback OAuth */}
        {params.calendar_ok && (
          <div className="flex items-center gap-2 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700">
            <CheckCircle size={16} />
            Google Calendar connesso correttamente.
          </div>
        )}
        {params.calendar_error && (
          <div className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle size={16} />
            {params.calendar_error === "accesso_negato"
              ? "Accesso negato. Riprova."
              : "Connessione fallita. Riprova."}
          </div>
        )}

        {/* Google Calendar */}
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Calendar size={18} className="text-brand-700" />
            <h2 className="font-semibold text-brand-900">Google Calendar</h2>
          </div>

          {connesso ? (
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 text-sm text-green-700">
                <CheckCircle size={15} />
                <span>
                  Connesso · calendario{" "}
                  <span className="font-medium">{calendarId ?? "primary"}</span>
                </span>
              </div>
              <p className="text-xs text-brand-400">
                Gli appuntamenti creati con il toggle attivo vengono
                sincronizzati automaticamente.
              </p>
              <form action={disconnettiCalendar}>
                <button
                  type="submit"
                  className="rounded-xl border border-red-200 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                >
                  Disconnetti Google Calendar
                </button>
              </form>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <p className="text-sm text-brand-500">
                Connetti il tuo account Google per sincronizzare
                automaticamente gli appuntamenti con Google Calendar.
              </p>
              <a
                href="/api/auth/google"
                className="inline-flex items-center gap-2 rounded-xl bg-brand-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-800 transition-colors"
              >
                <Calendar size={15} />
                Connetti Google Calendar
              </a>
              <p className="text-xs text-brand-400">
                Verrai reindirizzato a Google per autorizzare l&apos;accesso.
                Richiediamo solo il permesso di creare/modificare eventi.
              </p>
            </div>
          )}
        </div>
      </main>

      <NavBottom />
    </div>
  );
}
