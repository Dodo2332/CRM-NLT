"use server";

import { createClient } from "@/lib/supabase/server";
import {
  refreshAccessToken,
  creaEventoCalendar,
  aggiornaEventoCalendar,
  eliminaEventoCalendar,
  type EventoCalendar,
} from "@/lib/google-calendar";
import {
  TIPO_APPUNTAMENTO_LABEL,
  LUOGO_APPUNTAMENTO_LABEL,
} from "@/lib/utils";
import type { AppuntamentoConCliente } from "@/types/database";

// ============================================================
// Ottiene access token fresco per l'utente corrente
// ============================================================
async function getAccessToken(consulenteId: string): Promise<{
  accessToken: string;
  calendarId: string;
} | null> {
  const supabase = await createClient();

  const { data: consulente } = await supabase
    .from("consulenti")
    .select("google_refresh_token, google_calendar_id")
    .eq("id", consulenteId)
    .single();

  if (!consulente?.google_refresh_token) return null;

  const accessToken = await refreshAccessToken(consulente.google_refresh_token);
  return {
    accessToken,
    calendarId: consulente.google_calendar_id ?? "primary",
  };
}

// ============================================================
// Costruisce l'oggetto evento dal appuntamento
// ============================================================
function buildEvento(app: AppuntamentoConCliente): EventoCalendar {
  const c = app.clienti;
  const inizio = new Date(app.data_ora);
  const fine = new Date(inizio.getTime() + app.durata_minuti * 60 * 1000);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "";

  return {
    titolo: `${TIPO_APPUNTAMENTO_LABEL[app.tipo]} — ${c.nome} ${c.cognome}`,
    dataInizio: inizio.toISOString(),
    dataFine: fine.toISOString(),
    luogo: LUOGO_APPUNTAMENTO_LABEL[app.luogo],
    descrizione: [
      `Cliente: ${c.nome} ${c.cognome}`,
      `Tipo: ${TIPO_APPUNTAMENTO_LABEL[app.tipo]}`,
      app.note_pre ? `Note: ${app.note_pre}` : "",
      appUrl ? `CRM: ${appUrl}/agenda/${app.id}` : "",
    ]
      .filter(Boolean)
      .join("\n"),
  };
}

// ============================================================
// Crea evento e salva google_event_id sull'appuntamento
// ============================================================
export async function sincronizzaCreazione(
  app: AppuntamentoConCliente
): Promise<void> {
  const supabase = await createClient();

  const tokens = await getAccessToken(app.consulente_id);
  if (!tokens) return; // Google Calendar non connesso — skip silenzioso

  try {
    const eventId = await creaEventoCalendar(
      tokens.accessToken,
      tokens.calendarId,
      buildEvento(app)
    );

    await supabase
      .from("appuntamenti")
      .update({ google_event_id: eventId })
      .eq("id", app.id);
  } catch (err) {
    console.error("Sync Google Calendar creazione fallita:", err);
  }
}

// ============================================================
// Aggiorna evento esistente
// ============================================================
export async function sincronizzaAggiornamento(
  app: AppuntamentoConCliente
): Promise<void> {
  if (!app.google_event_id) {
    // Non ancora sincronizzato — prova a crearlo
    await sincronizzaCreazione(app);
    return;
  }

  const tokens = await getAccessToken(app.consulente_id);
  if (!tokens) return;

  try {
    await aggiornaEventoCalendar(
      tokens.accessToken,
      tokens.calendarId,
      app.google_event_id,
      buildEvento(app)
    );
  } catch (err) {
    console.error("Sync Google Calendar aggiornamento fallita:", err);
  }
}

// ============================================================
// Elimina evento
// ============================================================
export async function sincronizzaEliminazione(
  consulenteId: string,
  googleEventId: string
): Promise<void> {
  const tokens = await getAccessToken(consulenteId);
  if (!tokens) return;

  try {
    await eliminaEventoCalendar(
      tokens.accessToken,
      tokens.calendarId,
      googleEventId
    );
  } catch (err) {
    console.error("Sync Google Calendar eliminazione fallita:", err);
  }
}

// ============================================================
// Stato connessione Google Calendar per l'utente corrente
// ============================================================
export async function getStatoCalendar(): Promise<{
  connesso: boolean;
  calendarId: string | null;
}> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { connesso: false, calendarId: null };

  const { data } = await supabase
    .from("consulenti")
    .select("google_refresh_token, google_calendar_id")
    .eq("id", user.id)
    .single();

  return {
    connesso: !!data?.google_refresh_token,
    calendarId: data?.google_calendar_id ?? null,
  };
}

export async function disconnettiCalendar(): Promise<void> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  await supabase
    .from("consulenti")
    .upsert({ id: user.id, google_refresh_token: null });
}
