import Link from "next/link";
import { Plus, Calendar, ChevronRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getClientiRecenti } from "@/lib/actions/clienti";
import { logout } from "@/lib/actions/auth";
import { NavBottom } from "@/components/layout/nav-bottom";
import { Badge } from "@/components/ui/badge";
import {
  iniziali,
  formatData,
  STATO_PIPELINE_LABEL,
  STATO_PIPELINE_COLORI,
  TIPO_CLIENTE_LABEL,
} from "@/lib/utils";

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const clientiRecenti = await getClientiRecenti();

  const nomeConsulente = user?.email?.split("@")[0] ?? "Consulente";
  const oggi = new Intl.DateTimeFormat("it-IT", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());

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
          <div className="rounded-2xl bg-brand-900 p-5 text-white">
            <div className="flex items-center gap-2 mb-1">
              <Calendar size={16} className="opacity-70" />
              <span className="text-sm opacity-70">Oggi</span>
            </div>
            <p className="text-3xl font-bold">0</p>
            <p className="text-sm opacity-70 mt-0.5">Appuntamenti in programma</p>
          </div>
        </section>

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
                  {/* Avatar */}
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
                    {iniziali(cliente.nome, cliente.cognome)}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-brand-900 truncate">
                      {cliente.nome} {cliente.cognome}
                    </p>
                    <p className="text-xs text-brand-400">
                      {TIPO_CLIENTE_LABEL[cliente.tipo_cliente]} ·{" "}
                      {formatData(cliente.updated_at)}
                    </p>
                  </div>

                  {/* Badge stato */}
                  <div className="flex items-center gap-2 shrink-0">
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
        </section>
      </main>

      {/* FAB: nuovo cliente */}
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
