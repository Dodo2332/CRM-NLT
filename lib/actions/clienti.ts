"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { ClienteInsert, ClienteUpdate } from "@/types/database";

export async function getClienti() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("clienti")
    .select("*")
    .order("updated_at", { ascending: false });

  if (error) throw error;
  return data;
}

export async function getClienteById(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("clienti")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw error;
  return data;
}

export async function getClientiRecenti() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("clienti")
    .select("id, nome, cognome, tipo_cliente, stato_pipeline, updated_at")
    .order("updated_at", { ascending: false })
    .limit(5);

  if (error) throw error;
  return data;
}

export async function creaCliente(cliente: ClienteInsert) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data, error } = await supabase
    .from("clienti")
    .insert({ ...cliente, consulente_id: user.id })
    .select()
    .single();

  if (error) throw error;

  // Log attività
  await supabase.from("attivita_cliente").insert({
    cliente_id: data.id,
    consulente_id: user.id,
    tipo: "creazione",
    descrizione: `Cliente ${data.nome} ${data.cognome} creato.`,
  });

  revalidatePath("/clienti");
  revalidatePath("/");
  return data;
}

export async function aggiornaCliente(id: string, aggiornamenti: ClienteUpdate) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  // Leggi i valori precedenti per il log
  const { data: precedente } = await supabase
    .from("clienti")
    .select("*")
    .eq("id", id)
    .single();

  const { data, error } = await supabase
    .from("clienti")
    .update(aggiornamenti)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;

  // Log attività con campi modificati
  const campiModificati = Object.keys(aggiornamenti)
    .filter(
      (k) =>
        aggiornamenti[k as keyof ClienteUpdate] !==
        precedente?.[k as keyof typeof precedente]
    )
    .join(", ");

  await supabase.from("attivita_cliente").insert({
    cliente_id: id,
    consulente_id: user.id,
    tipo: "modifica",
    descrizione: `Profilo aggiornato. Campi modificati: ${campiModificati || "nessuno"}.`,
    metadati: { campi: aggiornamenti, precedente: precedente ?? undefined },
  });

  revalidatePath(`/clienti/${id}`);
  revalidatePath("/clienti");
  revalidatePath("/");
  return data;
}

export async function getAttivitaCliente(clienteId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("attivita_cliente")
    .select("*")
    .eq("cliente_id", clienteId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}
