-- ============================================
-- Migración 009: Hábitos con configuración avanzada
-- ============================================

-- Agregar campos para configuración avanzada en habits
ALTER TABLE habits ADD COLUMN config_mode text DEFAULT 'basic'
  CHECK (config_mode IN ('basic', 'advanced'));

ALTER TABLE habits ADD COLUMN config_type text;
ALTER TABLE habits ADD COLUMN config_value jsonb;

-- Agregar campo para tracking de cumplimiento en completions
ALTER TABLE completions ADD COLUMN completion_value jsonb;

CREATE INDEX idx_habits_config_mode ON habits(config_mode);
