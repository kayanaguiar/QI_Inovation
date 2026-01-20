-- =============================================================================
-- ATUALIZAÇÃO DA TABELA DE LOGS
-- Execute este SQL no Supabase SQL Editor para atualizar a tabela de logs
-- =============================================================================

-- 1. Adicionar novas colunas à tabela logs (se não existirem)
-- -----------------------------------------------------------------------------

-- Adiciona coluna 'level' para níveis de log (INFO, WARN, ERROR, CRITICAL)
ALTER TABLE logs ADD COLUMN IF NOT EXISTS level TEXT DEFAULT 'INFO';

-- Adiciona coluna 'ip_address' para rastrear IPs
ALTER TABLE logs ADD COLUMN IF NOT EXISTS ip_address TEXT;

-- Adiciona coluna 'user_agent' para rastrear user agents
ALTER TABLE logs ADD COLUMN IF NOT EXISTS user_agent TEXT;

-- Garante que created_at existe com valor padrão
ALTER TABLE logs ALTER COLUMN created_at SET DEFAULT NOW();


-- 2. Criar índices para melhorar performance de consultas
-- -----------------------------------------------------------------------------

-- Índice principal para consultas por nome do evento
CREATE INDEX IF NOT EXISTS idx_logs_event_name ON logs(event_name);

-- Índice para consultas por nível de log (filtrar ERRORs, CRITICALs, etc)
CREATE INDEX IF NOT EXISTS idx_logs_level ON logs(level);

-- Índice para consultas por data (logs recentes, período específico)
CREATE INDEX IF NOT EXISTS idx_logs_created_at ON logs(created_at DESC);

-- Índice para consultas por email do usuário
CREATE INDEX IF NOT EXISTS idx_logs_related_email ON logs(related_email);

-- Índice composto para consultas frequentes (evento + data)
CREATE INDEX IF NOT EXISTS idx_logs_event_created ON logs(event_name, created_at DESC);

-- Índice composto para consultas por nível e data (ex: erros recentes)
CREATE INDEX IF NOT EXISTS idx_logs_level_created ON logs(level, created_at DESC);


-- 3. Comentários nas colunas para documentação
-- -----------------------------------------------------------------------------

COMMENT ON COLUMN logs.event_name IS 'Nome do evento (ex: WEBHOOK_SUCCESS, GENERATE_PIX_ERROR)';
COMMENT ON COLUMN logs.level IS 'Nível do log: INFO, WARN, ERROR, CRITICAL';
COMMENT ON COLUMN logs.payload IS 'Dados contextuais do evento em formato JSONB';
COMMENT ON COLUMN logs.related_email IS 'Email do usuário relacionado ao evento (opcional)';
COMMENT ON COLUMN logs.ip_address IS 'Endereço IP do cliente (opcional)';
COMMENT ON COLUMN logs.user_agent IS 'User-Agent do navegador/cliente (opcional)';
COMMENT ON COLUMN logs.created_at IS 'Data e hora de criação do log';


-- 4. Consultas úteis para auditoria
-- -----------------------------------------------------------------------------

-- Exemplo: Buscar todos os erros das últimas 24 horas
-- SELECT * FROM logs
-- WHERE level IN ('ERROR', 'CRITICAL')
-- AND created_at > NOW() - INTERVAL '24 hours'
-- ORDER BY created_at DESC;

-- Exemplo: Buscar logs de um usuário específico
-- SELECT * FROM logs
-- WHERE related_email = 'usuario@email.com'
-- ORDER BY created_at DESC
-- LIMIT 100;

-- Exemplo: Contar eventos por tipo nas últimas 24 horas
-- SELECT event_name, level, COUNT(*) as count
-- FROM logs
-- WHERE created_at > NOW() - INTERVAL '24 hours'
-- GROUP BY event_name, level
-- ORDER BY count DESC;

-- Exemplo: Buscar pagamentos bem-sucedidos
-- SELECT * FROM logs
-- WHERE event_name IN ('WEBHOOK_SUCCESS', 'GENERATE_PIX_SUCCESS')
-- AND created_at > NOW() - INTERVAL '7 days'
-- ORDER BY created_at DESC;
