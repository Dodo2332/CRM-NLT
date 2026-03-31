/**
 * GET /api/auth/google
 * Avvia il flusso OAuth Google Calendar.
 * Redirect a Google con state = userId (per sicurezza usa un token CSRF in produzione).
 */
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { buildAuthUrl } from "@/lib/google-calendar";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(new URL("/login", process.env.NEXT_PUBLIC_APP_URL!));
  }

  const url = buildAuthUrl(user.id);
  return NextResponse.redirect(url);
}
