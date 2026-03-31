/**
 * Google Calendar API v3 — helper lato server
 *
 * Setup richiesto:
 * 1. Google Cloud Console → APIs & Services → Enable "Google Calendar API"
 * 2. OAuth 2.0 Client ID (Web application)
 * 3. Authorized redirect URI: ${NEXT_PUBLIC_APP_URL}/api/auth/google/callback
 * 4. Aggiungi GOOGLE_CLIENT_ID e GOOGLE_CLIENT_SECRET in .env.local
 */

const SCOPES = "https://www.googleapis.com/auth/calendar.events";
const REDIRECT_URI = `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/google/callback`;

// ============================================================
// Costruisce l'URL di autorizzazione OAuth
// ============================================================
export function buildAuthUrl(state: string): string {
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: REDIRECT_URI,
    response_type: "code",
    scope: SCOPES,
    access_type: "offline",
    prompt: "consent",
    state,
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params}`;
}

// ============================================================
// Scambia il code OAuth con access_token + refresh_token
// ============================================================
export async function exchangeCode(
  code: string
): Promise<{ access_token: string; refresh_token: string; expires_in: number }> {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: REDIRECT_URI,
      grant_type: "authorization_code",
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Google token exchange failed: ${err}`);
  }

  return res.json();
}

// ============================================================
// Ottiene un access token fresco dal refresh token
// ============================================================
export async function refreshAccessToken(
  refreshToken: string
): Promise<string> {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      refresh_token: refreshToken,
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      grant_type: "refresh_token",
    }),
  });

  if (!res.ok) throw new Error("Impossibile rinnovare il token Google.");
  const data = await res.json();
  return data.access_token as string;
}

// ============================================================
// Crea un evento su Google Calendar
// ============================================================
export interface EventoCalendar {
  titolo: string;
  dataInizio: string; // ISO 8601
  dataFine: string;   // ISO 8601
  luogo?: string;
  descrizione?: string;
  timeZone?: string;
}

export async function creaEventoCalendar(
  accessToken: string,
  calendarId: string,
  evento: EventoCalendar
): Promise<string> {
  const timeZone = evento.timeZone ?? "Europe/Rome";
  const body = {
    summary: evento.titolo,
    location: evento.luogo,
    description: evento.descrizione,
    start: { dateTime: evento.dataInizio, timeZone },
    end: { dateTime: evento.dataFine, timeZone },
  };

  const res = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    }
  );

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Google Calendar creaEvento failed: ${err}`);
  }

  const data = await res.json();
  return data.id as string;
}

// ============================================================
// Aggiorna un evento esistente
// ============================================================
export async function aggiornaEventoCalendar(
  accessToken: string,
  calendarId: string,
  eventId: string,
  evento: Partial<EventoCalendar>
): Promise<void> {
  const timeZone = evento.timeZone ?? "Europe/Rome";
  const body: Record<string, unknown> = {};
  if (evento.titolo) body.summary = evento.titolo;
  if (evento.luogo) body.location = evento.luogo;
  if (evento.descrizione) body.description = evento.descrizione;
  if (evento.dataInizio)
    body.start = { dateTime: evento.dataInizio, timeZone };
  if (evento.dataFine)
    body.end = { dateTime: evento.dataFine, timeZone };

  const res = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events/${eventId}`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    }
  );

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Google Calendar aggiornaEvento failed: ${err}`);
  }
}

// ============================================================
// Elimina un evento
// ============================================================
export async function eliminaEventoCalendar(
  accessToken: string,
  calendarId: string,
  eventId: string
): Promise<void> {
  const res = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events/${eventId}`,
    {
      method: "DELETE",
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );

  // 404 = già eliminato, va bene
  if (!res.ok && res.status !== 404) {
    throw new Error(`Google Calendar eliminaEvento failed: ${res.status}`);
  }
}
