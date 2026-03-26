NOTA: NO SE DEBEN AGREGAR LOS CAMBIOS AL MAIN. TODOS LOS CAMBIOS DE ESTAS INSTRUCCIONES SE DEBEN AGREGAR A UNA MISMA RAMA (DIFERENTE DE MAIN).

#### 1.2 Sistema de Votación Grupal

**Objetivo:** Reemplazar disputas bilaterales por votación colectiva.

**Migración SQL:**

`supabase/migrations/007_votacion_grupal.sql`
```sql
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
```

**Hook de votación:**

`src/hooks/useVotacion.js`
```javascript
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export const useVotacion = (groupId, userId) => {
  const [votacionesPendientes, setVotacionesPendientes] = useState([])
  
  useEffect(() => {
    cargarVotacionesPendientes()
    
    // Suscripción realtime
    const channel = supabase
      .channel('vote_requests')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'vote_requests'
      }, () => {
        cargarVotacionesPendientes()
      })
      .subscribe()
    
    return () => {
      supabase.removeChannel(channel)
    }
  }, [groupId, userId])
  
  const cargarVotacionesPendientes = async () => {
    const { data } = await supabase
      .from('vote_requests')
      .select(`
        *,
        completions(
          *,
          habits(name, icon),
          users!completions_user_id_fkey(nickname)
        ),
        requested_by_user:users!vote_requests_requested_by_fkey(nickname)
      `)
      .eq('status', 'pending')
      .eq('completions.group_id', groupId)
    
    setVotacionesPendientes(data || [])
  }
  
  const solicitarVotacion = async (completionId, motivo) => {
    // Verificar que no haya votación activa para esta completion
    const { data: existente } = await supabase
      .from('vote_requests')
      .select('id')
      .eq('completion_id', completionId)
      .eq('status', 'pending')
      .single()
    
    if (existente) {
      throw new Error('Ya hay una votación en curso para esta foto')
    }
    
    // Crear votación
    const { data: request, error } = await supabase
      .from('vote_requests')
      .insert({
        completion_id: completionId,
        requested_by: userId,
        reason: motivo
      })
      .select()
      .single()
    
    if (error) throw error
    
    // Obtener datos de la completion para notificar
    const { data: completion } = await supabase
      .from('completions')
      .select('user_id, habits(name)')
      .eq('id', completionId)
      .single()
    
    // Notificar a todo el grupo EXCEPTO el acusado
    const { data: grupoUsuarios } = await supabase
      .from('users')
      .select('id, nickname')
      .eq('group_id', groupId)
      .neq('id', completion.user_id)
    
    // Enviar notificaciones (implementar con sistema de notif que tengas)
    for (const usuario of grupoUsuarios) {
      await supabase.from('notifications').insert({
        user_id: usuario.id,
        type: 'vote_request',
        title: '🗳️ Votación solicitada',
        message: `Se pidió votar la foto de ${completion.users.nickname} (${completion.habits.name})`,
        data: { vote_request_id: request.id }
      })
    }
    
    return request
  }
  
  const votar = async (voteRequestId, voto) => {
    // Verificar que el usuario no sea el acusado
    const { data: request } = await supabase
      .from('vote_requests')
      .select('completions(user_id)')
      .eq('id', voteRequestId)
      .single()
    
    if (request.completions.user_id === userId) {
      throw new Error('No podés votar tu propia foto')
    }
    
    // Insertar voto
    const { error } = await supabase
      .from('votes')
      .insert({
        vote_request_id: voteRequestId,
        user_id: userId,
        vote: voto
      })
    
    if (error) throw error
    
    // Verificar si todos votaron
    await verificarResultado(voteRequestId)
  }
  
  const verificarResultado = async (voteRequestId) => {
    const { data: request } = await supabase
      .from('vote_requests')
      .select(`
        *,
        completions(user_id, points, group_id)
      `)
      .eq('id', voteRequestId)
      .single()
    
    // Contar votos
    const { data: votes } = await supabase
      .from('votes')
      .select('vote')
      .eq('vote_request_id', voteRequestId)
    
    // Contar usuarios del grupo (excepto el acusado)
    const { count: totalVotantes } = await supabase
      .from('users')
      .select('id', { count: 'exact', head: true })
      .eq('group_id', request.completions.group_id)
      .neq('id', request.completions.user_id)
    
    const todosVotaron = votes.length === totalVotantes
    const expirado = new Date(request.expires_at) < new Date()
    
    if (todosVotaron || expirado) {
      const rechazos = votes.filter(v => v.vote === 'reject').length
      const aprobaciones = votes.filter(v => v.vote === 'approve').length
      
      const rechazada = rechazos > aprobaciones
      
      // Actualizar status de la votación
      await supabase
        .from('vote_requests')
        .update({ 
          status: rechazada ? 'rejected' : 'approved'
        })
        .eq('id', voteRequestId)
      
      if (rechazada) {
        // Rechazar completion
        await supabase
          .from('completions')
          .update({ status: 'rejected' })
          .eq('id', request.completion_id)
        
        // Notificar al acusado
        await supabase.from('notifications').insert({
          user_id: request.completions.user_id,
          type: 'photo_rejected',
          title: '❌ Foto rechazada',
          message: `El grupo rechazó tu foto. -${request.completions.points} puntos`
        })
      } else {
        // Foto aprobada → exponer al objetante
        await supabase.from('notifications').insert({
          user_id: request.requested_by,
          type: 'objection_failed',
          title: '🤡 Objeción fallida',
          message: 'El grupo aprobó la foto.'
        })
      }
    }
  }
  
  return { 
    votacionesPendientes, 
    solicitarVotacion, 
    votar 
  }
}
```

**Componente de votación:**

`src/components/VotacionModal.jsx`
```jsx
import { useState } from 'react'
import { useVotacion } from '../hooks/useVotacion'

export const VotacionModal = ({ voteRequest, onClose, user }) => {
  const { votar } = useVotacion(user.group_id, user.id)
  const [yaVote, setYaVote] = useState(false)
  const [votando, setVotando] = useState(false)
  
  const handleVoto = async (voto) => {
    setVotando(true)
    try {
      await votar(voteRequest.id, voto)
      setYaVote(true)
    } catch (error) {
      alert(error.message)
    } finally {
      setVotando(false)
    }
  }
  
  // Calcular tiempo restante
  const tiempoRestante = () => {
    const ahora = new Date()
    const expira = new Date(voteRequest.expires_at)
    const diff = expira - ahora
    const horas = Math.floor(diff / (1000 * 60 * 60))
    const minutos = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
    return `${horas}h ${minutos}m`
  }
  
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-6">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 animate-slam">
        <div className="text-center mb-4">
          <div className="text-6xl mb-2">🗳️</div>
          <h2 className="text-2xl font-bold">Votación en curso</h2>
          <p className="text-sm text-gray-600 mt-1">
            {voteRequest.requested_by_user.nickname} pidió votar esta foto
          </p>
        </div>
        
        <div className="mb-6">
          <img 
            src={voteRequest.completions.photo_url} 
            className="w-full h-64 object-cover rounded-2xl"
            alt="Foto en votación"
          />
          <div className="mt-3 bg-gray-100 p-3 rounded-xl">
            <p className="text-xs text-gray-500 font-semibold mb-1">Motivo de la objeción:</p>
            <p className="text-sm">{voteRequest.reason}</p>
          </div>
        </div>
        
        {!yaVote ? (
          <>
            <p className="text-sm text-center text-gray-600 mb-4">
              ¿Esta foto cumple con el hábito "{voteRequest.completions.habits.name}"?
            </p>
            
            <div className="flex gap-3">
              <button 
                onClick={() => handleVoto('approve')}
                disabled={votando}
                className="flex-1 bg-emerald-500 text-white py-4 rounded-xl font-bold hover:bg-emerald-600 disabled:opacity-50"
              >
                ✅ Aprobar
              </button>
              <button 
                onClick={() => handleVoto('reject')}
                disabled={votando}
                className="flex-1 bg-red-500 text-white py-4 rounded-xl font-bold hover:bg-red-600 disabled:opacity-50"
              >
                ❌ Rechazar
              </button>
            </div>
          </>
        ) : (
          <div className="text-center">
            <div className="text-4xl mb-2">✓</div>
            <p className="font-semibold text-emerald-600">Tu voto fue registrado</p>
            <p className="text-xs text-gray-500 mt-2">
              Esperando a los demás...
            </p>
            <button 
              onClick={onClose}
              className="mt-4 text-sm text-gray-600 underline"
            >
              Cerrar
            </button>
          </div>
        )}
        
        <div className="mt-4 pt-4 border-t border-gray-200">
          <p className="text-xs text-center text-gray-500">
            ⏰ Expira en {tiempoRestante()}
          </p>
        </div>
      </div>
    </div>
  )
}
```

**Integración en Actividad.jsx:**

```jsx
// En cada foto del feed, agregar botón de objetar
<button 
  onClick={() => {
    const motivo = prompt('¿Por qué objetás esta foto?')
    if (motivo) {
      solicitarVotacion(foto.id, motivo)
    }
  }}
  className="text-sm text-red-600 font-semibold"
>
  🚨 Objetar foto
</button>

// Mostrar modal si hay votaciones pendientes
{votacionesPendientes.length > 0 && (
  <VotacionModal 
    voteRequest={votacionesPendientes[0]}
    onClose={() => cargarVotacionesPendientes()}
    user={user}
  />
)}
```

---
