"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { StatoPipeline } from "@/types/database";

// ============================================================
// Tipi specifici pipeline
// ============================================================

export interface ClientePipeline {
  id: string;
  nome: string;
  cognome: string;
  tipo_cliente: string;
  stato_pipeline: StatoPipeline;
  fonte_lead: string | null;
  updated_at: string;
  ultima_attivita_at: string | null;
  prossimo_appuntamento: string | null; // data_ora del prossimo appuntamento
}

// ============================================================
// Query principale: tutti i clienti con dati pipeline
// ============================================================

export async function getClientiPipeline(): Promise<ClientePipeline[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // Clienti
  const { data: clienti, error } = await supabase
    .from("clienti")
    .select("id, nome, cognome, tipo_cliente, stato_pipeline, fonte_lead, updated_at")
    .order("updated_at", { ascending: false });

  if (error) throw error;
  if (!clienti || clienti.length === 0) return [];

  const clienteIds = clienti.map((c) => c.id);

  // Ultima attività per cliente
  const { data: attivita } = await supabase
    .from("attivita_cliente")
    .select("cliente_id, created_at")
    .in("cliente_id", clienteIds)
    .order("created_at", { ascending: false });

  // Prossimo appuntamento programmato per cliente (nelle prossime 48h)
  const ora = new Date();
  const fra48h = new Date(ora.getTime() + 48 * 60 * 60 * 1000);

  const { data: appuntamenti } = await supabase
    .from("appuntamenti")
    .select("cliente_id, data_ora")
    .in("cliente_id", clienteIds)
    .eq("stato", "programmato")
    .gte("data_ora", ora.toISOString())
    .lte("data_ora", fra48h.toISOString())
    .order("data_ora", { ascending: true });

  // Mappa ultima attività per cliente
  const ultimaAttivitaMap = new Map<string, string>();
  for (const a of attivita ?? []) {
    if (!ultimaAttivitaMap.has(a.cliente_id)) {
      ultimaAttivitaMap.set(a.cliente_id, a.created_at);
    }
  }

  // Mappa prossimo appuntamento per cliente
  const prossimoAppMap = new Map<string, string>();
  for (const a of appuntamenti ?? []) {
    if (!prossimoAppMap.has(a.cliente_id)) {
      prossimoAppMap.set(a.cliente_id, a.data_ora);
    }
  }

  return clienti.map((c) => ({
    ...c,
    ultima_attivita_at: ultimaAttivitaMap.get(c.id) ?? null,
    prossimo_appuntamento: prossimoAppMap.get(c.id) ?? null,
  }));
}

// ============================================================
// Cambia stato pipeline di un cliente
// ============================================================

export async function aggiornaStatoPipeline(
  clienteId: string,
  nuovoStato: StatoPipeline
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: precedente } = await supabase
    .from("clienti")
    .select("stato_pipeline, nome, cognome")
    .eq("id", clienteId)
    .single();

  const { error } = await supabase
    .from("clienti")
    .update({ stato_pipeline: nuovoStato })
    .eq("id", clienteId);

  if (error) throw error;

  // Log attività
  await supabase.from("attivita_cliente").insert({
    cliente_id: clienteId,
    consulente_id: user.id,
    tipo: "modifica",
    descrizione: `Stato pipeline aggiornato: ${precedente?.stato_pipeline ?? "—"} → ${nuovoStato}.`,
    metadati: {
      campo: "stato_pipeline",
      da: precedente?.stato_pipeline,
      a: nuovoStato,
    },
  });

  revalidatePath("/pipeline");
  revalidatePath("/");
  revalidatePath(`/clienti/${clienteId}`);
}

// ============================================================
// Metriche rapide per la Home
// ============================================================

export async function getMetrichePipeline() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("clienti")
    .select("stato_pipeline");

  if (error || !data) return { attivi: 0, trattativa: 0, proposta: 0 };

  return {
    attivi: data.filter(
      (c) => c.stato_pipeline !== "post_vendita"
    ).length,
    trattativa: data.filter((c) => c.stato_pipeline === "trattativa").length,
    proposta: data.filter(
      (c) => c.stato_pipeline === "proposta_inviata"
    ).length,
  };
}
