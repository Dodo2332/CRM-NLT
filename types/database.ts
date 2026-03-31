export type TipoCliente = "privato" | "partita_iva" | "societa";

export type StatoPipeline =
  | "lead"
  | "contatto"
  | "trattativa"
  | "contratto"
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
    };
  };
}
