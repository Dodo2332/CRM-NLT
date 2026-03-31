import Link from "next/link";
import { Plus } from "lucide-react";
import { NavBottom } from "@/components/layout/nav-bottom";
import { VistaAgenda } from "@/components/agenda/vista-agenda";
import { getAppuntamentiRange } from "@/lib/actions/appuntamenti";
import { inizioSettimana, fineSettimana } from "@/lib/utils";

export default async function AgendaPage() {
  // Carica 4 settimane intorno a oggi per permettere la navigazione senza refetch
  const oggi = new Date();
  const dal = inizioSettimana(new Date(oggi.getTime() - 14 * 24 * 60 * 60 * 1000));
  const al = fineSettimana(new Date(oggi.getTime() + 14 * 24 * 60 * 60 * 1000));

  const appuntamenti = await getAppuntamentiRange(dal, al);

  return (
    <div className="flex min-h-svh flex-col bg-brand-50">
      {/* Header */}
      <header className="bg-white px-5 pb-4 pt-12 shadow-sm">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold text-brand-900">Agenda</h1>
          <Link
            href="/agenda/nuovo"
            className="flex items-center gap-1.5 rounded-xl bg-brand-900 px-4 py-2 text-sm font-medium text-white hover:bg-brand-800 active:bg-brand-950 transition-colors"
          >
            <Plus size={16} />
            Nuovo
          </Link>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-5 py-5 pb-28">
        <VistaAgenda appuntamenti={appuntamenti} />
      </main>

      {/* FAB */}
      <Link
        href="/agenda/nuovo"
        className="fixed bottom-20 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-brand-900 shadow-lg active:bg-brand-800 transition-colors"
        aria-label="Nuovo appuntamento"
      >
        <Plus size={24} className="text-white" />
      </Link>

      <NavBottom />
    </div>
  );
}
