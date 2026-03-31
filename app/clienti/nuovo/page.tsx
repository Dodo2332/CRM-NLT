import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { FormCliente } from "@/components/clienti/form-cliente";
import type { StatoPipeline } from "@/types/database";

interface Props {
  searchParams: Promise<{ stato?: string }>;
}

export default async function NuovoClientePage({ searchParams }: Props) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { stato } = await searchParams;
  const statoPreselezionato = stato as StatoPipeline | undefined;

  return (
    <div className="flex min-h-svh flex-col bg-brand-50">
      <header className="bg-white px-5 pb-4 pt-12 shadow-sm">
        <div className="mb-1 flex items-center gap-2">
          <Link
            href="/clienti"
            className="flex items-center gap-1 text-sm text-brand-500 hover:text-brand-700"
          >
            <ArrowLeft size={18} />
            Annulla
          </Link>
        </div>
        <h1 className="text-xl font-semibold text-brand-900">Nuovo cliente</h1>
      </header>

      <main className="flex-1 overflow-y-auto px-5 py-5">
        <FormCliente
          consulenteId={user.id}
          statoPipelineIniziale={statoPreselezionato}
        />
      </main>
    </div>
  );
}
