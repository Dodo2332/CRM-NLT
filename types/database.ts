// ============================================================
// Modulo 1 — Anagrafica
// ============================================================

export type TipoCliente = "privato" | "partita_iva" | "societa";

export type StatoPipeline =
  | "lead"
  | "primo_contatto"
  | "trattativa"
  | "proposta_inviata"
  | "contratto_firmato"
  | "post_vendita";

export type FonteLead = "passaparola" | "social" | "sito" | "altro";

export type UsoAuto = "privato" | "lavoro" | "misto";

export type TipoAttivita =
  | "creazione"
  | "modifica"
  | "nota"
  | "chiamata"
  | "whatsapp";

export interface Cliente {
  id: string;
  created_at: string;
  updated_at: string;
  consulente_id: string;
  nome: string;
  cognome: string;
  tipo_cliente: TipoCliente;
  email: string | null;
  telefono: string;
  codice_fiscale: string | null;
  partita_iva: string | null;
  ragione_sociale: string | null;
  citta: string | null;
  stato_pipeline: StatoPipeline;
  fonte_lead: FonteLead | null;
  note_libere: string | null;
  auto_interesse: string | null;
  budget_mensile: number | null;
  km_annui: number | null;
  durata_preferita: number | null;
  uso_auto: UsoAuto | null;
  marche_preferite: string[] | null;
  segmenti_preferiti: string[] | null;
}

export type ClienteInsert = Omit<Cliente, "id" | "created_at" | "updated_at">;

export type ClienteUpdate = Partial<
  Omit<Cliente, "id" | "created_at" | "consulente_id">
>;

export interface AttivitaCliente {
  id: string;
  created_at: string;
  cliente_id: string;
  consulente_id: string;
  tipo: TipoAttivita;
  descrizione: string;
  metadati: Record<string, unknown> | null;
}

export type AttivitaInsert = Omit<AttivitaCliente, "id" | "created_at">;

// ============================================================
// Modulo 2 — Appuntamenti
// ============================================================

export type TipoAppuntamento =
  | "prima_consulenza"
  | "offerta"
  | "firma"
  | "rinnovo"
  | "altro";

export type LuogoAppuntamento =
  | "sede"
  | "domicilio"
  | "videochiamata"
  | "altro";

export type StatoAppuntamento = "programmato" | "completato" | "annullato";

export type BriefStato = "da_generare" | "in_generazione" | "pronto" | "errore";

export interface Appuntamento {
  id: string;
  created_at: string;
  updated_at: string;
  consulente_id: string;
  cliente_id: string;
  data_ora: string;
  durata_minuti: 30 | 60 | 90 | 120;
  tipo: TipoAppuntamento;
  luogo: LuogoAppuntamento;
  note_pre: string | null;
  note_post: string | null;
  stato: StatoAppuntamento;
  google_event_id: string | null;
  brief_stato: BriefStato;
  brief_testo: string | null;
  brief_generato_at: string | null;
}

export type AppuntamentoInsert = Omit<
  Appuntamento,
  "id" | "created_at" | "updated_at"
>;

export type AppuntamentoUpdate = Partial<
  Omit<Appuntamento, "id" | "created_at" | "consulente_id">
>;

export interface AppuntamentoConCliente extends Appuntamento {
  clienti: Pick<
    Cliente,
    | "id"
    | "nome"
    | "cognome"
    | "telefono"
    | "tipo_cliente"
    | "stato_pipeline"
    | "fonte_lead"
    | "budget_mensile"
    | "km_annui"
    | "durata_preferita"
    | "uso_auto"
    | "marche_preferite"
    | "segmenti_preferiti"
    | "note_libere"
    | "citta"
  >;
}

export interface Consulente {
  id: string;
  created_at: string;
  updated_at: string;
  nome_display: string | null;
  google_refresh_token: string | null;
  google_calendar_id: string | null;
}

export interface Database {
  public: {
    Tables: {
      clienti: {
        Row: Cliente;
        Insert: ClienteInsert;
        Update: ClienteUpdate;
      };
      attivita_cliente: {
        Row: AttivitaCliente;
        Insert: AttivitaInsert;
        Update: Partial<AttivitaInsert>;
      };
      appuntamenti: {
        Row: Appuntamento;
        Insert: AppuntamentoInsert;
        Update: AppuntamentoUpdate;
      };
      consulenti: {
        Row: Consulente;
        Insert: Omit<Consulente, "created_at" | "updated_at">;
        Update: Partial<Omit<Consulente, "id" | "created_at">>;
      };
    };
  };
}
