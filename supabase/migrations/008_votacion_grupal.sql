-- ============================================
-- Migración 008: Sistema de votación grupal
-- Reemplaza disputas bilaterales por votación colectiva
-- ============================================

-- Eliminar tabla disputes si existe
DROP TABLE IF EXISTS disputes CASCADE;

-- Tabla de solicitudes de votación
CREATE TABLE vote_requests (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  completion_id uuid NOT NULL REFERENCES completions(id) ON DELETE CASCADE,
  requested_by uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reason text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '24 hours'),
  UNIQUE(completion_id)
);

-- Tabla de votos individuales
CREATE TABLE votes (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  vote_request_id uuid NOT NULL REFERENCES vote_requests(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  vote text NOT NULL CHECK (vote IN ('approve', 'reject')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(vote_request_id, user_id)
);

CREATE INDEX idx_vote_requests_completion ON vote_requests(completion_id);
CREATE INDEX idx_vote_requests_pending ON vote_requests(completion_id) WHERE status = 'pending';
CREATE INDEX idx_votes_request ON votes(vote_request_id);

ALTER TABLE vote_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE votes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "vote_requests_select" ON vote_requests FOR SELECT USING (true);
CREATE POLICY "vote_requests_insert" ON vote_requests FOR INSERT WITH CHECK (true);
CREATE POLICY "vote_requests_update" ON vote_requests FOR UPDATE USING (true);
CREATE POLICY "votes_select" ON votes FOR SELECT USING (true);
CREATE POLICY "votes_insert" ON votes FOR INSERT WITH CHECK (true);

-- Función para auto-resolver votaciones expiradas
CREATE OR REPLACE FUNCTION check_expired_votes()
RETURNS void AS $$
DECLARE
  expired_request RECORD;
BEGIN
  FOR expired_request IN
    SELECT * FROM vote_requests
    WHERE status = 'pending'
    AND expires_at < NOW()
  LOOP
    -- Contar votos
    DECLARE
      approves int;
      rejects int;
    BEGIN
      SELECT
        COUNT(*) FILTER (WHERE vote = 'approve') as approves,
        COUNT(*) FILTER (WHERE vote = 'reject') as rejects
      INTO approves, rejects
      FROM votes
      WHERE vote_request_id = expired_request.id;

      -- Actualizar status
      UPDATE vote_requests
      SET status = CASE WHEN rejects > approves THEN 'rejected' ELSE 'approved' END
      WHERE id = expired_request.id;

      -- Si fue rechazada, actualizar completion
      IF rejects > approves THEN
        UPDATE completions
        SET status = 'rejected'
        WHERE id = expired_request.completion_id;
      END IF;
    END;
  END LOOP;
END;
$$ LANGUAGE plpgsql;
