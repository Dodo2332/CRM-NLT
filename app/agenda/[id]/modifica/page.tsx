import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getClienti } from "@/lib/actions/clienti";
import { getAppuntamentoById } from "@/lib/actions/appuntamenti";
import { FormAppuntamento } from "@/components/agenda/form-appuntamento";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function ModificaAppuntamentoPage({ params }: Props) {
  const { id } = await params;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  let appuntamento;
  try {
    appuntamento = await getAppuntamentoById(id);
  } catch {
    notFound();
  }

  const clienti = await getClienti();

  return (
    <div className="flex min-h-svh flex-col bg-brand-50">
      <header className="bg-white px-5 pb-4 pt-12 shadow-sm">
        <div className="mb-1 flex items-center gap-2">
          <Link
            href={`/agenda/${id}`}
            className="flex items-center gap-1 text-sm text-brand-500 hover:text-brand-700"
          >
            <ArrowLeft size={18} />
            Dettaglio
          </Link>
        </div>
        <h1 className="text-xl font-semibold text-brand-900">
          Modifica appuntamento
        </h1>
      </header>

      <main className="flex-1 overflow-y-auto px-5 py-5">
        <FormAppuntamento appuntamento={appuntamento} clienti={clienti} />
      </main>
    </div>
  );
}
