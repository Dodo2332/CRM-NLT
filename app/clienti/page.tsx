import Link from "next/link";
import { Plus } from "lucide-react";
import { getClienti } from "@/lib/actions/clienti";
import { ListaClienti } from "@/components/clienti/lista-clienti";
import { NavBottom } from "@/components/layout/nav-bottom";

export default async function ClientiPage() {
  const clienti = await getClienti();

  return (
    <div className="flex min-h-svh flex-col bg-brand-50">
      {/* Header */}
      <header className="bg-white px-5 pb-4 pt-12 shadow-sm">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold text-brand-900">Clienti</h1>
          <Link
            href="/clienti/nuovo"
            className="flex items-center gap-1.5 rounded-xl bg-brand-900 px-4 py-2 text-sm font-medium text-white hover:bg-brand-800 active:bg-brand-950 transition-colors"
          >
            <Plus size={16} />
            Nuovo
          </Link>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-5 py-5 pb-28">
        <ListaClienti clienti={clienti} />
      </main>

      <NavBottom />
    </div>
  );
}
