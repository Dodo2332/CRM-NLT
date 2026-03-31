import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getClienti } from "@/lib/actions/clienti";
import { FormAppuntamento } from "@/components/agenda/form-appuntamento";

interface Props {
  searchParams: Promise<{ cliente_id?: string }>;
}

export default async function NuovoAppuntamentoPage({ searchParams }: Props) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { cliente_id } = await searchParams;
  const clienti = await getClienti();

  const clientePreselezionato = cliente_id
    ? clienti.find((c) => c.id === cliente_id)
    : undefined;

  return (
    <div className="flex min-h-svh flex-col bg-brand-50">
      <header className="bg-white px-5 pb-4 pt-12 shadow-sm">
        <div className="mb-1 flex items-center gap-2">
          <Link
            href="/agenda"
            className="flex items-center gap-1 text-sm text-brand-500 hover:text-brand-700"
          >
            <ArrowLeft size={18} />
            Agenda
          </Link>
        </div>
        <h1 className="text-xl font-semibold text-brand-900">
          Nuovo appuntamento
        </h1>
      </header>

      <main className="flex-1 overflow-y-auto px-5 py-5">
        <FormAppuntamento
          clienti={clienti}
          clientePreselezionato={clientePreselezionato}
        />
      </main>
    </div>
  );
}
