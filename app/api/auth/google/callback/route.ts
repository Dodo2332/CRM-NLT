/**
 * GET /api/auth/google/callback
 * Riceve il code OAuth da Google, scambia con refresh_token e salva in Supabase.
 */
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { exchangeCode } from "@/lib/google-calendar";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state"); // userId passato come state
  const error = searchParams.get("error");
  const appUrl = process.env.NEXT_PUBLIC_APP_URL!;

  if (error || !code || !state) {
    return NextResponse.redirect(
      `${appUrl}/impostazioni?calendar_error=accesso_negato`
    );
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Verifica che lo state corrisponda all'utente loggato
  if (!user || user.id !== state) {
    return NextResponse.redirect(`${appUrl}/login`);
  }

  try {
    const tokens = await exchangeCode(code);

    // Upsert nella tabella consulenti
    await supabase.from("consulenti").upsert({
      id: user.id,
      google_refresh_token: tokens.refresh_token,
      google_calendar_id: "primary",
    });

    return NextResponse.redirect(
      `${appUrl}/impostazioni?calendar_ok=1`
    );
  } catch (err) {
    console.error("Google OAuth callback error:", err);
    return NextResponse.redirect(
      `${appUrl}/impostazioni?calendar_error=token_fallito`
    );
  }
}
