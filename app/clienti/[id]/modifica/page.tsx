import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getClienteById } from "@/lib/actions/clienti";
import { FormCliente } from "@/components/clienti/form-cliente";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function ModificaClientePage({ params }: Props) {
  const { id } = await params;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  let cliente;
  try {
    cliente = await getClienteById(id);
  } catch {
    notFound();
  }

  return (
    <div className="flex min-h-svh flex-col bg-brand-50">
      {/* Header */}
      <header className="bg-white px-5 pb-4 pt-12 shadow-sm">
        <div className="mb-1 flex items-center gap-2">
          <Link
            href={`/clienti/${id}`}
            className="flex items-center gap-1 text-sm text-brand-500 hover:text-brand-700"
          >
            <ArrowLeft size={18} />
            Profilo
          </Link>
        </div>
        <h1 className="text-xl font-semibold text-brand-900">
          Modifica cliente
        </h1>
        <p className="text-sm text-brand-400">
          {cliente.nome} {cliente.cognome}
        </p>
      </header>

      <main className="flex-1 overflow-y-auto px-5 py-5">
        <FormCliente cliente={cliente} consulenteId={user.id} />
      </main>
    </div>
  );
}
