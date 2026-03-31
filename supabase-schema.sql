-- ============================================================
-- CRM Luxury NLT — Schema Supabase
-- Esegui questo SQL nell'SQL Editor del tuo progetto Supabase
-- ============================================================

-- Tipi ENUM
CREATE TYPE tipo_cliente AS ENUM ('privato', 'partita_iva', 'societa');
CREATE TYPE stato_pipeline AS ENUM ('lead', 'contatto', 'trattativa', 'contratto', 'post_vendita');
CREATE TYPE fonte_lead AS ENUM ('passaparola', 'social', 'sito', 'altro');
CREATE TYPE uso_auto AS ENUM ('privato', 'lavoro', 'misto');
CREATE TYPE tipo_attivita AS ENUM ('creazione', 'modifica', 'nota', 'chiamata', 'whatsapp');

-- ============================================================
-- Tabella: clienti
-- ============================================================
CREATE TABLE clienti (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  consulente_id       UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  nome                TEXT NOT NULL,
  cognome             TEXT NOT NULL,
  tipo_cliente        tipo_cliente NOT NULL DEFAULT 'privato',
  email               TEXT,
  telefono            TEXT NOT NULL,
  codice_fiscale      TEXT,
  partita_iva         TEXT,
  ragione_sociale     TEXT,
  citta               TEXT,
  stato_pipeline      stato_pipeline NOT NULL DEFAULT 'lead',
  fonte_lead          fonte_lead,
  note_libere         TEXT,
  auto_interesse      TEXT,
  budget_mensile      INTEGER,
  km_annui            INTEGER,
  durata_preferita    INTEGER,
  uso_auto            uso_auto,
  marche_preferite    TEXT[],
  segmenti_preferiti  TEXT[]
);

-- Trigger per aggiornare updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER clienti_updated_at
  BEFORE UPDATE ON clienti
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- Tabella: attivita_cliente
-- ============================================================
CREATE TABLE attivita_cliente (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  cliente_id      UUID NOT NULL REFERENCES clienti(id) ON DELETE CASCADE,
  consulente_id   UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tipo            tipo_attivita NOT NULL,
  descrizione     TEXT NOT NULL,
  metadati        JSONB
);

-- ============================================================
-- Row Level Security (RLS)
-- Ogni consulente vede solo i propri clienti
-- ============================================================
ALTER TABLE clienti ENABLE ROW LEVEL SECURITY;
ALTER TABLE attivita_cliente ENABLE ROW LEVEL SECURITY;

-- Policy clienti: il consulente vede solo i suoi clienti
CREATE POLICY "Consulente vede i propri clienti"
  ON clienti FOR ALL
  USING (consulente_id = auth.uid())
  WITH CHECK (consulente_id = auth.uid());

-- Policy attivita: il consulente vede solo le attività dei suoi clienti
CREATE POLICY "Consulente vede le proprie attività"
  ON attivita_cliente FOR ALL
  USING (consulente_id = auth.uid())
  WITH CHECK (consulente_id = auth.uid());

-- ============================================================
-- Indici per performance
-- ============================================================
CREATE INDEX idx_clienti_consulente ON clienti(consulente_id);
CREATE INDEX idx_clienti_stato ON clienti(stato_pipeline);
CREATE INDEX idx_clienti_updated ON clienti(updated_at DESC);
CREATE INDEX idx_attivita_cliente ON attivita_cliente(cliente_id);
CREATE INDEX idx_attivita_created ON attivita_cliente(created_at DESC);
