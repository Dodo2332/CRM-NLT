"use server";

import Anthropic from "@anthropic-ai/sdk";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getAttivitaCliente } from "@/lib/actions/clienti";
import {
  TIPO_APPUNTAMENTO_LABEL,
  LUOGO_APPUNTAMENTO_LABEL,
  TIPO_CLIENTE_LABEL,
  STATO_PIPELINE_LABEL,
  FONTE_LEAD_LABEL,
  USO_AUTO_LABEL,
  formatDataCompleta,
  formatOra,
} from "@/lib/utils";
import type { AppuntamentoConCliente } from "@/types/database";

const SOGLIA_ORE_RIGENERA = 6;

function briefRecente(generatoAt: string | null): boolean {
  if (!generatoAt) return false;
  const diffMs = Date.now() - new Date(generatoAt).getTime();
  const diffOre = diffMs / (1000 * 60 * 60);
  return diffOre < SOGLIA_ORE_RIGENERA;
}

function costruisciPrompt(app: AppuntamentoConCliente, ultimaAttivita: string): string {
  const c = app.clienti;
  return `Sei un assistente per consulenti di noleggio auto a lungo termine (NLT) di alto livello.
Genera un brief pre-appuntamento professionale e conciso per il seguente incontro.

DATI APPUNTAMENTO:
- Tipo: ${TIPO_APPUNTAMENTO_LABEL[app.tipo]}
- Data: ${formatDataCompleta(app.data_ora)} alle ${formatOra(app.data_ora)}
- Durata: ${app.durata_minuti} minuti
- Luogo: ${LUOGO_APPUNTAMENTO_LABEL[app.luogo]}

PROFILO CLIENTE:
- Nome: ${c.nome} ${c.cognome}
- Tipo: ${TIPO_CLIENTE_LABEL[c.tipo_cliente]}
- Stato pipeline: ${STATO_PIPELINE_LABEL[c.stato_pipeline]}
- Fonte lead: ${c.fonte_lead ? FONTE_LEAD_LABEL[c.fonte_lead] : "Non specificata"}
- Città: ${c.citta ?? "Non specificata"}
- Budget mensile: ${c.budget_mensile ? `€${c.budget_mensile}/mese` : "Non specificato"}
- Km annui desiderati: ${c.km_annui ? `${c.km_annui.toLocaleString("it-IT")} km` : "Non specificati"}
- Durata preferita: ${c.durata_preferita ? `${c.durata_preferita} mesi` : "Non specificata"}
- Uso auto: ${c.uso_auto ? USO_AUTO_LABEL[c.uso_auto] : "Non specificato"}
- Marche preferite: ${c.marche_preferite?.length ? c.marche_preferite.join(", ") : "Nessuna preferenza"}
- Segmenti preferiti: ${c.segmenti_preferiti?.length ? c.segmenti_preferiti.join(", ") : "Nessuna preferenza"}
- Note consulente: ${c.note_libere ?? "Nessuna nota"}

ULTIME ATTIVITÀ:
${ultimaAttivita}

Genera un brief strutturato in 4 sezioni:
1. PROFILO (2-3 righe): sintesi del cliente e del contesto della relazione
2. PREFERENZE AUTO (2-3 righe): analisi delle preferenze con eventuali osservazioni utili
3. CONTESTO (2-3 righe): storico della relazione e punti chiave da tenere a mente
4. DOMANDE SUGGERITE (3-5 domande): domande specifiche per questo cliente

Tono: professionale, diretto, utile. Niente fronzoli.
Lingua: italiano.`;
}

export async function generaBrief(appuntamentoId: string, forza = false) {
  const supabase = await createClient();

  // Leggi l'appuntamento completo
  const { data: app, error: appError } = await supabase
    .from("appuntamenti")
    .select(
      `*, clienti (id, nome, cognome, telefono, tipo_cliente, stato_pipeline,
       fonte_lead, budget_mensile, km_annui, durata_preferita, uso_auto,
       marche_preferite, segmenti_preferiti, note_libere, citta)`
    )
    .eq("id", appuntamentoId)
    .single();

  if (appError || !app) {
    return { error: "Appuntamento non trovato." };
  }

  const appConCliente = app as AppuntamentoConCliente;

  // Controllo costi: non rigenerare se brief recente e non forzato
  if (!forza && briefRecente(appConCliente.brief_generato_at)) {
    return {
      skipped: true,
      messaggio: `Brief già generato meno di ${SOGLIA_ORE_RIGENERA} ore fa.`,
      brief_testo: appConCliente.brief_testo,
    };
  }

  // Segna come "in_generazione"
  await supabase
    .from("appuntamenti")
    .update({ brief_stato: "in_generazione" })
    .eq("id", appuntamentoId);

  revalidatePath(`/agenda/${appuntamentoId}`);

  try {
    // Ultime 3 attività del cliente
    const attivita = await getAttivitaCliente(appConCliente.cliente_id);
    const ultimaAttivita =
      attivita.length === 0
        ? "Nessuna attività registrata."
        : attivita
            .slice(0, 3)
            .map(
              (a) =>
                `- [${new Date(a.created_at).toLocaleDateString("it-IT")}] ${a.descrizione}`
            )
            .join("\n");

    const client = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });

    const message = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      messages: [
        {
          role: "user",
          content: costruisciPrompt(appConCliente, ultimaAttivita),
        },
      ],
    });

    const briefTesto =
      message.content[0].type === "text" ? message.content[0].text : "";

    // Salva il brief
    await supabase
      .from("appuntamenti")
      .update({
        brief_stato: "pronto",
        brief_testo: briefTesto,
        brief_generato_at: new Date().toISOString(),
      })
      .eq("id", appuntamentoId);

    revalidatePath(`/agenda/${appuntamentoId}`);
    revalidatePath("/agenda");
    revalidatePath("/");

    return { success: true, brief_testo: briefTesto };
  } catch (err) {
    console.error("Errore generazione brief:", err);

    await supabase
      .from("appuntamenti")
      .update({ brief_stato: "errore" })
      .eq("id", appuntamentoId);

    revalidatePath(`/agenda/${appuntamentoId}`);
    return { error: "Errore durante la generazione del brief. Riprova." };
  }
}
