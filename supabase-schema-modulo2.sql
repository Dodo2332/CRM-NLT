-- ============================================================
-- CRM Luxury NLT — Schema Modulo 2: Appuntamenti
-- Esegui questo SQL nell'SQL Editor del tuo progetto Supabase
-- ============================================================

-- Tipi ENUM
CREATE TYPE tipo_appuntamento AS ENUM (
  'prima_consulenza', 'offerta', 'firma', 'rinnovo', 'altro'
);

CREATE TYPE luogo_appuntamento AS ENUM (
  'sede', 'domicilio', 'videochiamata', 'altro'
);

CREATE TYPE stato_appuntamento AS ENUM (
  'programmato', 'completato', 'annullato'
);

CREATE TYPE brief_stato AS ENUM (
  'da_generare', 'in_generazione', 'pronto', 'errore'
);

-- ============================================================
-- Tabella: appuntamenti
-- ============================================================
CREATE TABLE appuntamenti (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  consulente_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  cliente_id            UUID NOT NULL REFERENCES clienti(id) ON DELETE CASCADE,
  data_ora              TIMESTAMPTZ NOT NULL,
  durata_minuti         INTEGER NOT NULL DEFAULT 60 CHECK (durata_minuti IN (30, 60, 90, 120)),
  tipo                  tipo_appuntamento NOT NULL DEFAULT 'prima_consulenza',
  luogo                 luogo_appuntamento NOT NULL DEFAULT 'sede',
  note_pre              TEXT,
  note_post             TEXT,
  stato                 stato_appuntamento NOT NULL DEFAULT 'programmato',
  google_event_id       TEXT,
  brief_stato           brief_stato NOT NULL DEFAULT 'da_generare',
  brief_testo           TEXT,
  brief_generato_at     TIMESTAMPTZ
);

-- Trigger updated_at
CREATE TRIGGER appuntamenti_updated_at
  BEFORE UPDATE ON appuntamenti
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- Tabella: consulenti (per OAuth tokens Google Calendar)
-- ============================================================
CREATE TABLE consulenti (
  id                    UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  nome_display          TEXT,
  google_refresh_token  TEXT,
  google_calendar_id    TEXT DEFAULT 'primary'
);

CREATE TRIGGER consulenti_updated_at
  BEFORE UPDATE ON consulenti
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- Row Level Security
-- ============================================================
ALTER TABLE appuntamenti ENABLE ROW LEVEL SECURITY;
ALTER TABLE consulenti ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Consulente vede i propri appuntamenti"
  ON appuntamenti FOR ALL
  USING (consulente_id = auth.uid())
  WITH CHECK (consulente_id = auth.uid());

CREATE POLICY "Consulente vede il proprio profilo"
  ON consulenti FOR ALL
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- ============================================================
-- Indici
-- ============================================================
CREATE INDEX idx_appuntamenti_consulente ON appuntamenti(consulente_id);
CREATE INDEX idx_appuntamenti_cliente ON appuntamenti(cliente_id);
CREATE INDEX idx_appuntamenti_data ON appuntamenti(data_ora);
CREATE INDEX idx_appuntamenti_stato ON appuntamenti(stato);
