-- ============================================================
-- CRM Luxury NLT — Schema Modulo 3: Migrazione enum stato_pipeline
-- Esegui questo SQL nell'SQL Editor del tuo progetto Supabase
-- ============================================================

-- Rinomina l'enum esistente per poterne creare uno nuovo con lo stesso nome
ALTER TYPE stato_pipeline RENAME TO stato_pipeline_old;

-- Crea il nuovo enum con i 6 valori corretti
CREATE TYPE stato_pipeline AS ENUM (
  'lead',
  'primo_contatto',
  'trattativa',
  'proposta_inviata',
  'contratto_firmato',
  'post_vendita'
);

-- Migra la colonna clienti al nuovo enum
-- (converte i valori vecchi nei nuovi equivalenti)
ALTER TABLE clienti
  ALTER COLUMN stato_pipeline DROP DEFAULT,
  ALTER COLUMN stato_pipeline TYPE stato_pipeline
    USING CASE stato_pipeline::text
      WHEN 'lead'         THEN 'lead'::stato_pipeline
      WHEN 'contatto'     THEN 'primo_contatto'::stato_pipeline
      WHEN 'trattativa'   THEN 'trattativa'::stato_pipeline
      WHEN 'contratto'    THEN 'contratto_firmato'::stato_pipeline
      WHEN 'post_vendita' THEN 'post_vendita'::stato_pipeline
      ELSE 'lead'::stato_pipeline
    END,
  ALTER COLUMN stato_pipeline SET DEFAULT 'lead';

-- Elimina il vecchio enum
DROP TYPE stato_pipeline_old;
