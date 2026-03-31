import Link from "next/link";
import { Plus, Calendar, ChevronRight, Clock, MapPin } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getClientiRecenti } from "@/lib/actions/clienti";
import { getAppuntamentiOggi, getProssimiAppuntamenti } from "@/lib/actions/appuntamenti";
import { logout } from "@/lib/actions/auth";
import { NavBottom } from "@/components/layout/nav-bottom";
import { Badge } from "@/components/ui/badge";
import {
  iniziali,
  formatData,
  formatOra,
  STATO_PIPELINE_LABEL,
  STATO_PIPELINE_COLORI,
  TIPO_CLIENTE_LABEL,
  TIPO_APPUNTAMENTO_LABEL,
  LUOGO_APPUNTAMENTO_LABEL,
  BRIEF_STATO_COLORI,
  BRIEF_STATO_LABEL,
} from "@/lib/utils";

export default async function HomePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const [clientiRecenti, appOggi, prossimiApp] = await Promise.all([
    getClientiRecenti(),
    getAppuntamentiOggi(),
    getProssimiAppuntamenti(3),
  ]);

  const nomeConsulente = user?.email?.split("@")[0] ?? "Consulente";
  const oggi = new Intl.DateTimeFormat("it-IT", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());

  // Appuntamenti futuri (escludi quelli già passati oggi)
  const adesso = new Date();
  const appFuturi = prossimiApp.filter(
    (a) => new Date(a.data_ora) >= adesso
  );

  return (
    <div className="flex min-h-svh flex-col bg-brand-50">
      {/* Header */}
      <header className="bg-white px-5 pb-4 pt-12 shadow-sm">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-brand-400 capitalize">{oggi}</p>
            <h1 className="mt-0.5 text-xl font-semibold text-brand-900">
              Ciao, {nomeConsulente}
            </h1>
          </div>
          <form action={logout}>
            <button
              type="submit"
              className="rounded-xl px-3 py-1.5 text-sm text-brand-500 hover:bg-brand-100 active:bg-brand-200 transition-colors"
            >
              Esci
            </button>
          </form>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-5 py-6 pb-28">
        {/* Card: Oggi */}
        <section className="mb-6">
          <Link
            href="/agenda"
            className="block rounded-2xl bg-brand-900 p-5 text-white hover:bg-brand-800 transition-colors"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Calendar size={16} className="opacity-70" />
                <span className="text-sm opacity-70">Oggi</span>
              </div>
              <span className="text-xs opacity-50">Vai all&apos;agenda →</span>
            </div>
            <p className="text-3xl font-bold">{appOggi.length}</p>
            <p className="text-sm opacity-70 mt-0.5">
              {appOggi.length === 1
                ? "Appuntamento in programma"
                : "Appuntamenti in programma"}
            </p>
          </Link>
        </section>

        {/* Prossimi appuntamenti */}
        {appFuturi.length > 0 && (
          <section className="mb-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-semibold text-brand-900">
                Prossimi appuntamenti
              </h2>
              <Link
                href="/agenda"
                className="text-sm text-brand-500 hover:text-brand-700"
              >
                Vedi tutti
              </Link>
            </div>
            <div className="flex flex-col gap-2">
              {appFuturi.map((a) => (
                <Link
                  key={a.id}
                  href={`/agenda/${a.id}`}
                  className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm active:bg-brand-50 transition-colors"
                >
                  {/* Orario */}
                  <div className="flex w-12 shrink-0 flex-col items-center">
                    <span className="text-sm font-semibold text-brand-900">
                      {formatOra(a.data_ora)}
                    </span>
                    <span className="text-[10px] text-brand-400">
                      {a.durata_minuti}min
                    </span>
                  </div>

                  <div className="w-px self-stretch bg-brand-100" />

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-brand-900 truncate">
                      {a.clienti.nome} {a.clienti.cognome}
                    </p>
                    <p className="text-xs text-brand-400">
                      {TIPO_APPUNTAMENTO_LABEL[a.tipo]} ·{" "}
                      {LUOGO_APPUNTAMENTO_LABEL[a.luogo]}
                    </p>
                  </div>

                  {/* Brief badge */}
                  <Badge className={BRIEF_STATO_COLORI[a.brief_stato]}>
                    {BRIEF_STATO_LABEL[a.brief_stato]}
                  </Badge>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Clienti recenti */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold text-brand-900">
              Clienti recenti
            </h2>
            <Link
              href="/clienti"
              className="text-sm text-brand-500 hover:text-brand-700"
            >
              Vedi tutti
            </Link>
          </div>

          {clientiRecenti.length === 0 ? (
            <div className="rounded-2xl bg-white p-6 text-center">
              <p className="text-sm text-brand-400">
                Nessun cliente ancora. Aggiungine uno!
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {clientiRecenti.map((cliente) => (
                <Link
                  key={cliente.id}
                  href={`/clienti/${cliente.id}`}
                  className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm active:bg-brand-50 transition-colors"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
                    {iniziali(cliente.nome, cliente.cognome)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-brand-900 truncate">
                      {cliente.nome} {cliente.cognome}
                    </p>
                    <p className="text-xs text-brand-400">
                      {TIPO_CLIENTE_LABEL[cliente.tipo_cliente]} ·{" "}
                      {formatData(cliente.updated_at)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge className={STATO_PIPELINE_COLORI[cliente.stato_pipeline]}>
                      {STATO_PIPELINE_LABEL[cliente.stato_pipeline]}
                    </Badge>
                    <ChevronRight size={16} className="text-brand-300" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>

      <Link
        href="/clienti/nuovo"
        className="fixed bottom-20 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-brand-900 shadow-lg active:bg-brand-800 transition-colors"
        aria-label="Nuovo cliente"
      >
        <Plus size={24} className="text-white" />
      </Link>

      <NavBottom />
    </div>
  );
}
