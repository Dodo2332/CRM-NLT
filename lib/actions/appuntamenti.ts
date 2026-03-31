"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type {
  AppuntamentoInsert,
  AppuntamentoUpdate,
  AppuntamentoConCliente,
} from "@/types/database";
import {
  sincronizzaCreazione,
  sincronizzaAggiornamento,
  sincronizzaEliminazione,
} from "@/lib/actions/calendar";

// ============================================================
// Query
// ============================================================

export async function getAppuntamentiOggi() {
  const supabase = await createClient();
  const ora = new Date();
  const inizioOggi = new Date(ora);
  inizioOggi.setHours(0, 0, 0, 0);
  const fineOggi = new Date(ora);
  fineOggi.setHours(23, 59, 59, 999);

  const { data, error } = await supabase
    .from("appuntamenti")
    .select(
      `*, clienti (id, nome, cognome, telefono, tipo_cliente, stato_pipeline,
       fonte_lead, budget_mensile, km_annui, durata_preferita, uso_auto,
       marche_preferite, segmenti_preferiti, note_libere, citta)`
    )
    .gte("data_ora", inizioOggi.toISOString())
    .lte("data_ora", fineOggi.toISOString())
    .neq("stato", "annullato")
    .order("data_ora", { ascending: true });

  if (error) throw error;
  return data as AppuntamentoConCliente[];
}

export async function getAppuntamentiRange(dal: Date, al: Date) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("appuntamenti")
    .select(
      `*, clienti (id, nome, cognome, telefono, tipo_cliente, stato_pipeline,
       fonte_lead, budget_mensile, km_annui, durata_preferita, uso_auto,
       marche_preferite, segmenti_preferiti, note_libere, citta)`
    )
    .gte("data_ora", dal.toISOString())
    .lte("data_ora", al.toISOString())
    .neq("stato", "annullato")
    .order("data_ora", { ascending: true });

  if (error) throw error;
  return data as AppuntamentoConCliente[];
}

export async function getAppuntamentoById(id: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("appuntamenti")
    .select(
      `*, clienti (id, nome, cognome, telefono, tipo_cliente, stato_pipeline,
       fonte_lead, budget_mensile, km_annui, durata_preferita, uso_auto,
       marche_preferite, segmenti_preferiti, note_libere, citta)`
    )
    .eq("id", id)
    .single();

  if (error) throw error;
  return data as AppuntamentoConCliente;
}

export async function getProssimiAppuntamenti(limit = 3) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("appuntamenti")
    .select(
      `*, clienti (id, nome, cognome, telefono, tipo_cliente, stato_pipeline,
       fonte_lead, budget_mensile, km_annui, durata_preferita, uso_auto,
       marche_preferite, segmenti_preferiti, note_libere, citta)`
    )
    .gte("data_ora", new Date().toISOString())
    .neq("stato", "annullato")
    .order("data_ora", { ascending: true })
    .limit(limit);

  if (error) throw error;
  return data as AppuntamentoConCliente[];
}

// ============================================================
// Mutazioni
// ============================================================

export async function creaAppuntamento(
  dati: Omit<AppuntamentoInsert, "consulente_id" | "brief_stato">,
  syncCalendar = false
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data, error } = await supabase
    .from("appuntamenti")
    .insert({
      ...dati,
      consulente_id: user.id,
      brief_stato: "da_generare",
    })
    .select(
      `*, clienti (id, nome, cognome, telefono, tipo_cliente, stato_pipeline,
       fonte_lead, budget_mensile, km_annui, durata_preferita, uso_auto,
       marche_preferite, segmenti_preferiti, note_libere, citta)`
    )
    .single();

  if (error) throw error;

  // Sync Google Calendar in background (non blocca il return)
  if (syncCalendar) {
    sincronizzaCreazione(data as AppuntamentoConCliente).catch(console.error);
  }

  revalidatePath("/agenda");
  revalidatePath("/");
  return data;
}

export async function aggiornaAppuntamento(
  id: string,
  aggiornamenti: AppuntamentoUpdate,
  syncCalendar = false
) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("appuntamenti")
    .update(aggiornamenti)
    .eq("id", id)
    .select(
      `*, clienti (id, nome, cognome, telefono, tipo_cliente, stato_pipeline,
       fonte_lead, budget_mensile, km_annui, durata_preferita, uso_auto,
       marche_preferite, segmenti_preferiti, note_libere, citta)`
    )
    .single();

  if (error) throw error;

  if (syncCalendar) {
    sincronizzaAggiornamento(data as AppuntamentoConCliente).catch(console.error);
  }

  revalidatePath(`/agenda/${id}`);
  revalidatePath("/agenda");
  revalidatePath("/");
  return data;
}

export async function completaAppuntamento(id: string, notePost?: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // Ottieni l'appuntamento per sapere il cliente
  const { data: app } = await supabase
    .from("appuntamenti")
    .select("cliente_id")
    .eq("id", id)
    .single();

  if (!app) throw new Error("Appuntamento non trovato");

  // Segna come completato
  await supabase
    .from("appuntamenti")
    .update({
      stato: "completato",
      ...(notePost ? { note_post: notePost } : {}),
    })
    .eq("id", id);

  // Log attività sul cliente
  await supabase.from("attivita_cliente").insert({
    cliente_id: app.cliente_id,
    consulente_id: user.id,
    tipo: "modifica",
    descrizione: "Appuntamento completato.",
    metadati: { appuntamento_id: id },
  });

  revalidatePath(`/agenda/${id}`);
  revalidatePath("/agenda");
  revalidatePath("/");
}

export async function eliminaAppuntamento(id: string) {
  const supabase = await createClient();

  // Recupera google_event_id prima di eliminare
  const { data: app } = await supabase
    .from("appuntamenti")
    .select("google_event_id, consulente_id")
    .eq("id", id)
    .single();

  const { error } = await supabase
    .from("appuntamenti")
    .delete()
    .eq("id", id);

  if (error) throw error;

  // Elimina evento Google Calendar se presente
  if (app?.google_event_id && app.consulente_id) {
    sincronizzaEliminazione(app.consulente_id, app.google_event_id).catch(console.error);
  }

  revalidatePath("/agenda");
  revalidatePath("/");
  return { success: true };
}
