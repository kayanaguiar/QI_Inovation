-- =============================================================================
-- Schema do QI Inovation (PostgreSQL)
-- Idempotente: roda a cada inicialização do container (scripts/migrate.mjs).
-- Para mudar uma tabela existente, acrescente ALTER TABLE ... IF NOT EXISTS
-- no final, nunca edite um CREATE TABLE já aplicado em produção.
-- =============================================================================

-- Resultados do quiz (um por tentativa)
CREATE TABLE IF NOT EXISTS results (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id         text NOT NULL UNIQUE,
  user_info       jsonb NOT NULL,              -- {name, surname, email, phone}
  score_raw       integer,
  qi_estimated    integer,
  category_scores jsonb,
  question_ids    text[],
  answers         integer[],
  price           numeric(10, 2),
  status          text NOT NULL DEFAULT 'PENDENTE',  -- PENDENTE / PAGO
  payment_id      text,
  created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_results_payment_id ON results (payment_id);
CREATE INDEX IF NOT EXISTS idx_results_email ON results ((user_info ->> 'email'));
CREATE INDEX IF NOT EXISTS idx_results_created_at ON results (created_at DESC);

-- Configuração do site (linha única, id = 1)
CREATE TABLE IF NOT EXISTS config (
  id              integer PRIMARY KEY CHECK (id = 1),
  price           numeric(10, 2) NOT NULL,
  is_promo_active boolean NOT NULL DEFAULT false
);

INSERT INTO config (id, price, is_promo_active)
VALUES (1, 2.00, false)
ON CONFLICT (id) DO NOTHING;

-- Logs de eventos da aplicação (ver src/lib/logger.ts)
CREATE TABLE IF NOT EXISTS logs (
  id            bigserial PRIMARY KEY,
  event_name    text NOT NULL,
  level         text NOT NULL DEFAULT 'INFO',  -- INFO, WARN, ERROR, CRITICAL
  payload       jsonb,
  related_email text,
  ip_address    text,
  user_agent    text,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_logs_event_created ON logs (event_name, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_logs_level_created ON logs (level, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_logs_related_email ON logs (related_email);
CREATE INDEX IF NOT EXISTS idx_logs_created_at ON logs (created_at DESC);
