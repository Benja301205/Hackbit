instrucciones_claudiovich
# INSTRUCCIONES DE IMPLEMENTACIÓN FINAL — Hackbit

**Para:** Claude Code  
**Por:** Claudiovich + Benjamin  
**Fecha:** 21 de febrero de 2026

---

## CONTEXTO

Lee `CLAUDE.md` para entender el stack y las reglas del proyecto.

Este documento consolida TODAS las features acordadas después de análisis psicológico y behavioral science. Implementá en el orden especificado.

---

## SPEC FINAL ACORDADA

### Features Confirmadas

1. ✅ **Hábitos predeterminados con íconos**
2. ✅ **Sistema de votación grupal** (tipo CS:GO)
3. ✅ **Onboarding** (splash + tour 4 pasos)
4. ✅ **Rachas grupales por hábito**
5. ✅ **Checkpoints de bonus** (sin reset)
6. ✅ **Medallas permanentes** (no activas)
7. ✅ **Rival de proximidad** (no ranking completo)
8. ✅ **Blur con preview** (recompensas desbloqueables)
9. ✅ **Notificaciones hot streaks** (tiempo real)
10. ✅ **Retos semanales** (todo o nada)

---

## ORDEN DE IMPLEMENTACIÓN

### FASE 1: FUNDACIÓN (Semana 1-2)

#### 1.1 Hábitos Predeterminados con Íconos

**Objetivo:** Reducir fricción de entrada de 5 min → 30 seg.

**Archivos a crear/modificar:**

`src/constants/habitosPredeterminados.js`
```javascript
export const HABITOS_PREDETERMINADOS = [
  { name: 'Correr', icon: '🏃', points: 30, category: 'fitness' },
  { name: 'Leer', icon: '📚', points: 20, category: 'desarrollo' },
  { name: 'Ir al gym', icon: '🏋️', points: 30, category: 'fitness' },
  { name: 'Comer sano', icon: '🥗', points: 20, category: 'salud' },
  { name: 'Meditar', icon: '🧘', points: 20, category: 'bienestar' },
  { name: 'No alcohol', icon: '🚫', points: 10, category: 'salud' },
  { name: 'Estudiar', icon: '📖', points: 30, category: 'desarrollo' },
  { name: '10k pasos', icon: '👟', points: 20, category: 'fitness' },
  { name: 'Dormir 8hs', icon: '😴', points: 10, category: 'salud' },
  { name: 'Agua (2L)', icon: '💧', points: 10, category: 'salud' }
]
```

`src/pages/CrearGrupo.jsx` — Modificar sección de hábitos:
```jsx
import { HABITOS_PREDETERMINADOS } from '../constants/habitosPredeterminados'

// Agregar estado
const [habitosSeleccionados, setHabitosSeleccionados] = useState([])
const [habitosCustom, setHabitosCustom] = useState([])

// Función para toggle
const toggleHabito = (habito) => {
  setHabitosSeleccionados(prev => {
    const existe = prev.find(h => h.name === habito.name)
    if (existe) {
      return prev.filter(h => h.name !== habito.name)
    } else {
      return [...prev, habito]
    }
  })
}

// UI (reemplazar la sección actual de hábitos)
<div className="mb-6">
  <h3 className="font-bold text-lg mb-3">Hábitos del grupo</h3>
  
  <p className="text-sm text-gray-600 mb-3">
    Seleccioná los hábitos que van a competir
  </p>
  
  <div className="grid grid-cols-2 gap-2 mb-4">
    {HABITOS_PREDETERMINADOS.map(h => (
      <button
        key={h.name}
        onClick={() => toggleHabito(h)}
        className={`p-3 rounded-xl border-2 text-left transition-all ${
          habitosSeleccionados.find(sel => sel.name === h.name)
            ? 'border-emerald-500 bg-emerald-50'
            : 'border-gray-200 bg-white hover:border-emerald-200'
        }`}
      >
        <div className="flex items-center gap-2 mb-1">
          <span className="text-2xl">{h.icon}</span>
          <span className="font-semibold text-sm">{h.name}</span>
        </div>
        <p className="text-xs text-gray-600">{h.points} puntos</p>
      </button>
    ))}
  </div>
  
  <button 
    onClick={() => setMostrarCustom(true)}
    className="w-full border-2 border-dashed border-gray-300 p-3 rounded-xl text-gray-600 font-semibold text-sm hover:border-emerald-400 hover:text-emerald-600"
  >
    + Agregar hábito personalizado
  </button>
  
  {habitosCustom.length > 0 && (
    <div className="mt-3 space-y-2">
      <p className="text-xs font-semibold text-gray-600">Hábitos personalizados:</p>
      {habitosCustom.map((h, i) => (
        <div key={i} className="flex items-center justify-between p-2 bg-purple-50 rounded-lg">
          <div className="flex items-center gap-2">
            <span className="text-xl">{h.icon || '⭐'}</span>
            <span className="font-semibold text-sm">{h.name}</span>
            <span className="text-xs text-gray-600">{h.points} pts</span>
          </div>
          <button 
            onClick={() => setHabitosCustom(prev => prev.filter((_, idx) => idx !== i))}
            className="text-red-500 text-xs"
          >
            Eliminar
          </button>
        </div>
      ))}
    </div>
  )}
</div>

// Al crear el grupo, combinar habitosSeleccionados + habitosCustom
const todosLosHabitos = [...habitosSeleccionados, ...habitosCustom]
```

**Modal para hábitos custom:**
```jsx
{mostrarCustom && (
  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-6">
    <div className="bg-white rounded-3xl max-w-md w-full p-6">
      <h3 className="text-xl font-bold mb-4">Agregar hábito personalizado</h3>
      
      <div className="space-y-3">
        <div>
          <label className="text-sm font-semibold">Nombre</label>
          <input 
            type="text"
            value={nuevoHabito.name}
            onChange={(e) => setNuevoHabito({...nuevoHabito, name: e.target.value})}
            placeholder="Ej: Tocar guitarra"
            className="w-full p-3 border border-gray-300 rounded-xl mt-1"
          />
        </div>
        
        <div>
          <label className="text-sm font-semibold">Emoji</label>
          <input 
            type="text"
            value={nuevoHabito.icon}
            onChange={(e) => setNuevoHabito({...nuevoHabito, icon: e.target.value})}
            placeholder="🎸"
            className="w-full p-3 border border-gray-300 rounded-xl mt-1"
          />
        </div>
        
        <div>
          <label className="text-sm font-semibold">Puntos</label>
          <select
            value={nuevoHabito.points}
            onChange={(e) => setNuevoHabito({...nuevoHabito, points: parseInt(e.target.value)})}
            className="w-full p-3 border border-gray-300 rounded-xl mt-1"
          >
            <option value={10}>10 puntos (fácil)</option>
            <option value={20}>20 puntos (medio)</option>
            <option value={30}>30 puntos (difícil)</option>
          </select>
        </div>
      </div>
      
      <div className="flex gap-3 mt-6">
        <button 
          onClick={() => setMostrarCustom(false)}
          className="flex-1 py-3 rounded-xl border-2 border-gray-300 font-semibold"
        >
          Cancelar
        </button>
        <button 
          onClick={() => {
            setHabitosCustom([...habitosCustom, nuevoHabito])
            setNuevoHabito({ name: '', icon: '', points: 20 })
            setMostrarCustom(false)
          }}
          className="flex-1 py-3 rounded-xl bg-emerald-500 text-white font-semibold"
        >
          Agregar
        </button>
      </div>
    </div>
  </div>
)}
```

---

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

#### 1.3 Onboarding (Splash + Tour)

**Objetivo:** Reducir abandono 40-60% → 10-15%.

`src/pages/Onboarding.jsx`
```jsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export const Onboarding = () => {
  const [paso, setPaso] = useState(0)
  const navigate = useNavigate()
  
  const pasos = [
    {
      title: "Compite con tus amigos",
      desc: "Crea hábitos y súbe fotos. Gana puntos por cada hábito completado.",
      visual: "🏆",
      highlight: "La competencia sana te motiva"
    },
    {
      title: "Tu grupo, tus reglas",
      desc: "Define los hábitos, la frecuencia y el premio. El ganador se lleva TODO.",
      visual: "🎯",
      highlight: "Premio real, compromiso real"
    },
    {
      title: "Accountability instantáneo",
      desc: "Tus fotos se aprueban al instante. Si el grupo duda, vota.",
      visual: "📸",
      highlight: "No hay trampa que valga"
    },
    {
      title: "Listo para empezar",
      desc: "¿Querés crear un grupo o unirte a uno existente?",
      visual: "🚀",
      buttons: true
    }
  ]
  
  const completarOnboarding = () => {
    localStorage.setItem('onboarding_completed', 'true')
  }
  
  const saltarOnboarding = () => {
    completarOnboarding()
    navigate('/')
  }
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50 p-6">
      <div className="max-w-md mx-auto pt-20">
        <div className="text-center animate-slam">
          <div className="text-8xl mb-6">{pasos[paso].visual}</div>
          <h2 className="text-3xl font-bold text-gray-800 mb-4">
            {pasos[paso].title}
          </h2>
          <p className="text-lg text-gray-600 mb-4">{pasos[paso].desc}</p>
          <div className="inline-block bg-emerald-100 text-emerald-800 px-4 py-2 rounded-full text-sm font-semibold">
            {pasos[paso].highlight}
          </div>
        </div>
        
        <div className="mt-12">
          {paso < 3 ? (
            <>
              <button 
                onClick={() => setPaso(paso + 1)}
                className="w-full btn-aesthetic bg-emerald-500 text-white py-4 rounded-2xl font-bold"
              >
                Siguiente
              </button>
              <button 
                onClick={saltarOnboarding}
                className="w-full mt-3 text-sm text-gray-500 underline"
              >
                Saltar
              </button>
            </>
          ) : (
            <>
              <button 
                onClick={() => {
                  completarOnboarding()
                  navigate('/crear-grupo')
                }}
                className="w-full btn-aesthetic bg-emerald-500 text-white py-4 rounded-2xl font-bold mb-3"
              >
                Crear mi grupo
              </button>
              <button 
                onClick={() => {
                  completarOnboarding()
                  navigate('/unirse-grupo')
                }}
                className="w-full btn-aesthetic bg-white border-2 border-emerald-500 text-emerald-600 py-4 rounded-2xl font-bold"
              >
                Unirme a un grupo
              </button>
            </>
          )}
        </div>
        
        <div className="flex justify-center gap-2 mt-6">
          {pasos.map((_, i) => (
            <div 
              key={i} 
              className={`h-2 rounded-full transition-all ${
                i === paso ? 'bg-emerald-500 w-6' : 'bg-gray-300 w-2'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
```

`src/App.jsx` — Agregar ruta de onboarding:
```jsx
import { Onboarding } from './pages/Onboarding'

// En el Router, antes de las otras rutas
<Route path="/onboarding" element={<Onboarding />} />

// En Inicio.jsx, verificar si completó onboarding
useEffect(() => {
  const completado = localStorage.getItem('onboarding_completed')
  if (!completado) {
    navigate('/onboarding')
  }
}, [])
```

---

### FASE 2: ENGAGEMENT (Semana 3-4)

#### 2.1 Rachas Grupales por Hábito

**Migración SQL:**

`supabase/migrations/008_rachas_por_habito.sql`
```sql
CREATE TABLE habit_streaks (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  habit_id uuid NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
  current_streak int NOT NULL DEFAULT 0,
  best_streak int NOT NULL DEFAULT 0,
  last_check_date date NOT NULL DEFAULT CURRENT_DATE,
  broken_at timestamptz,
  UNIQUE(habit_id)
);

CREATE INDEX idx_habit_streaks_habit ON habit_streaks(habit_id);

ALTER TABLE habit_streaks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "habit_streaks_select" ON habit_streaks FOR SELECT USING (true);
CREATE POLICY "habit_streaks_update" ON habit_streaks FOR UPDATE USING (true);
CREATE POLICY "habit_streaks_insert" ON habit_streaks FOR INSERT WITH CHECK (true);

-- Función para inicializar rachas al crear hábito
CREATE OR REPLACE FUNCTION init_habit_streak()
RETURNS trigger AS $$
BEGIN
  INSERT INTO habit_streaks (habit_id)
  VALUES (NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER init_habit_streak_trigger
AFTER INSERT ON habits
FOR EACH ROW
EXECUTE FUNCTION init_habit_streak();
```

**Hook para rachas:**

`src/hooks/useRachasGrupales.js`
```javascript
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export const useRachasGrupales = (groupId) => {
  const [rachas, setRachas] = useState([])
  const [loading, setLoading] = useState(true)
  
  useEffect(() => {
    cargarRachas()
    
    // Verificar rachas cada hora
    const interval = setInterval(verificarRachas, 3600000)
    
    return () => clearInterval(interval)
  }, [groupId])
  
  const cargarRachas = async () => {
    const { data } = await supabase
      .from('habit_streaks')
      .select(`
        *,
        habits(
          id,
          name,
          icon,
          group_id
        )
      `)
      .eq('habits.group_id', groupId)
    
    setRachas(data || [])
    setLoading(false)
  }
  
  const verificarRachas = async () => {
    const hoy = new Date().toISOString().split('T')[0]
    
    const { data: habitos } = await supabase
      .from('habits')
      .select('id, name, icon')
      .eq('group_id', groupId)
    
    for (const habito of habitos) {
      // Obtener usuarios del grupo
      const { data: usuarios } = await supabase
        .from('users')
        .select('id')
        .eq('group_id', groupId)
      
      // Verificar completions de hoy
      const { data: completions } = await supabase
        .from('completions')
        .select('user_id')
        .eq('habit_id', habito.id)
        .gte('created_at', `${hoy}T00:00:00`)
        .lte('created_at', `${hoy}T23:59:59`)
        .eq('status', 'approved')
      
      const todosCompletaron = usuarios.every(u => 
        completions.some(c => c.user_id === u.id)
      )
      
      // Obtener racha actual
      const { data: racha } = await supabase
        .from('habit_streaks')
        .select('*')
        .eq('habit_id', habito.id)
        .single()
      
      if (todosCompletaron) {
        // Sumar día a la racha
        const nuevaRacha = racha.current_streak + 1
        await supabase
          .from('habit_streaks')
          .update({
            current_streak: nuevaRacha,
            best_streak: Math.max(nuevaRacha, racha.best_streak),
            last_check_date: hoy
          })
          .eq('habit_id', habito.id)
      } else {
        // Verificar si pasó el día sin completar
        const ayer = new Date()
        ayer.setDate(ayer.getDate() - 1)
        const ayerStr = ayer.toISOString().split('T')[0]
        
        if (racha.last_check_date === ayerStr && racha.current_streak > 0) {
          // Romper la racha
          await supabase
            .from('habit_streaks')
            .update({
              current_streak: 0,
              broken_at: new Date().toISOString(),
              last_check_date: hoy
            })
            .eq('habit_id', habito.id)
          
          // Notificar al grupo
          const { data: grupoUsuarios } = await supabase
            .from('users')
            .select('id')
            .eq('group_id', groupId)
          
          for (const usuario of grupoUsuarios) {
            await supabase.from('notifications').insert({
              user_id: usuario.id,
              type: 'streak_broken',
              title: '💔 Racha rota',
              message: `La racha de ${habito.name} se rompió después de ${racha.current_streak} días`
            })
          }
        }
      }
    }
    
    await cargarRachas()
  }
  
  return { rachas, loading, verificarRachas }
}
```

**UI de rachas (Dashboard):**

```jsx
// Dashboard.jsx
import { useRachasGrupales } from '../hooks/useRachasGrupales'

const { rachas } = useRachasGrupales(user.group_id)

// Obtener la mejor racha
const mejorRacha = rachas.reduce((mejor, actual) => 
  actual.current_streak > (mejor?.current_streak || 0) ? actual : mejor
, null)

// Mostrar solo la mejor racha en el dashboard principal
{mejorRacha && (
  <div className="glass-card p-4 mb-4">
    <h3 className="font-bold text-lg mb-3">🔥 Mejor Racha del Grupo</h3>
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <span className="text-4xl">{mejorRacha.habits.icon}</span>
        <div>
          <p className="font-bold text-lg">{mejorRacha.habits.name}</p>
          <p className="text-xs text-gray-600">
            Mejor: {mejorRacha.best_streak} días
          </p>
        </div>
      </div>
      <div className="text-right">
        <p className="text-5xl font-bold text-emerald-600">
          {mejorRacha.current_streak}
        </p>
        <p className="text-sm text-emerald-700">días consecutivos</p>
      </div>
    </div>
    <button 
      onClick={() => navigate('/rachas')}
      className="mt-3 text-sm text-emerald-600 font-semibold"
    >
      Ver todas las rachas →
    </button>
  </div>
)}
```

**Página de todas las rachas:**

`src/pages/Rachas.jsx`
```jsx
import { useRachasGrupales } from '../hooks/useRachasGrupales'
import { useSession } from '../hooks/useSession'

export const Rachas = () => {
  const { user } = useSession()
  const { rachas, loading } = useRachasGrupales(user.group_id)
  
  if (loading) return <div>Cargando...</div>
  
  // Ordenar por racha actual (mayor primero)
  const rachasOrdenadas = [...rachas].sort((a, b) => 
    b.current_streak - a.current_streak
  )
  
  const diasDesde = (fecha) => {
    const diff = new Date() - new Date(fecha)
    const dias = Math.floor(diff / (1000 * 60 * 60 * 24))
    return dias === 0 ? 'hoy' : `hace ${dias}d`
  }
  
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">🔥 Rachas del Grupo</h1>
      
      <div className="space-y-3">
        {rachasOrdenadas.map((racha, i) => (
          <div 
            key={racha.id}
            className={`glass-card p-4 ${
              i === 0 && racha.current_streak > 0
                ? 'border-2 border-emerald-500 bg-gradient-to-r from-emerald-50 to-teal-50'
                : racha.current_streak > 0
                ? 'bg-emerald-50 border border-emerald-200'
                : 'bg-gray-50 border border-gray-200'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-4xl">{racha.habits.icon}</span>
                <div>
                  <p className="font-bold text-lg">{racha.habits.name}</p>
                  <p className="text-xs text-gray-600">
                    Récord: {racha.best_streak} días
                  </p>
                </div>
              </div>
              <div className="text-right">
                {racha.current_streak > 0 ? (
                  <>
                    <p className="text-4xl font-bold text-emerald-600">
                      {racha.current_streak}
                    </p>
                    <p className="text-sm text-emerald-700">días activos</p>
                  </>
                ) : (
                  <>
                    <p className="text-3xl font-bold text-gray-400">0</p>
                    <p className="text-xs text-red-600">
                      Rota {diasDesde(racha.broken_at)}
                    </p>
                  </>
                )}
              </div>
            </div>
            
            {i === 0 && racha.current_streak > 0 && (
              <div className="mt-3 pt-3 border-t border-emerald-200">
                <p className="text-xs text-emerald-700 font-semibold text-center">
                  🏆 La racha más larga del grupo
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
```

---

#### 2.2 Checkpoints de Bonus

**Migración SQL:**

`supabase/migrations/009_checkpoints.sql`
```sql
-- Agregar campos a completions
ALTER TABLE completions ADD COLUMN bonus_points int DEFAULT 0;
ALTER TABLE completions ADD COLUMN checkpoint_reached int DEFAULT NULL;

-- Agregar campos a users para trackear rachas individuales por hábito
CREATE TABLE user_habit_streaks (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  habit_id uuid NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
  current_streak int NOT NULL DEFAULT 0,
  last_completion_date date,
  UNIQUE(user_id, habit_id)
);

CREATE INDEX idx_user_habit_streaks_user ON user_habit_streaks(user_id);
CREATE INDEX idx_user_habit_streaks_habit ON user_habit_streaks(habit_id);

ALTER TABLE user_habit_streaks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "user_habit_streaks_select" ON user_habit_streaks FOR SELECT USING (true);
CREATE POLICY "user_habit_streaks_update" ON user_habit_streaks FOR UPDATE USING (true);
CREATE POLICY "user_habit_streaks_insert" ON user_habit_streaks FOR INSERT WITH CHECK (true);
```

**Función para calcular bonus:**

`src/lib/checkpoints.js`
```javascript
export const CHECKPOINTS = {
  3: 10,
  7: 25,
  14: 50,
  30: 100,
  60: 250,
  90: 500
}

export const calcularBonus = (rachaActual) => {
  return CHECKPOINTS[rachaActual] || 0
}

export const proximoCheckpoint = (rachaActual) => {
  const checkpoints = Object.keys(CHECKPOINTS).map(Number).sort((a, b) => a - b)
  const proximo = checkpoints.find(cp => cp > rachaActual)
  
  if (!proximo) return null
  
  return {
    dia: proximo,
    bonus: CHECKPOINTS[proximo],
    faltanDias: proximo - rachaActual
  }
}
```

**Actualizar hook de completar hábito:**

`src/hooks/useDashboard.js` — modificar función completarHabito:
```javascript
import { calcularBonus } from '../lib/checkpoints'

const completarHabito = async (habitId, photoUrl) => {
  // ... código existente de upload foto y crear completion
  
  // Obtener o crear racha del usuario para este hábito
  let { data: userStreak } = await supabase
    .from('user_habit_streaks')
    .select('*')
    .eq('user_id', user.id)
    .eq('habit_id', habitId)
    .single()
  
  if (!userStreak) {
    const { data: newStreak } = await supabase
      .from('user_habit_streaks')
      .insert({ user_id: user.id, habit_id: habitId, current_streak: 0 })
      .select()
      .single()
    userStreak = newStreak
  }
  
  // Verificar si completó ayer (racha continúa) o antes (se rompió)
  const hoy = new Date().toISOString().split('T')[0]
  const ayer = new Date()
  ayer.setDate(ayer.getDate() - 1)
  const ayerStr = ayer.toISOString().split('T')[0]
  
  let nuevaRacha = 1
  if (userStreak.last_completion_date === ayerStr) {
    nuevaRacha = userStreak.current_streak + 1
  } else if (userStreak.last_completion_date !== hoy) {
    nuevaRacha = 1
  }
  
  // Calcular bonus si alcanzó checkpoint
  const bonus = calcularBonus(nuevaRacha)
  const puntosBase = habito.points
  const puntosTotal = puntosBase + bonus
  
  // Actualizar completion con bonus
  await supabase
    .from('completions')
    .update({
      points: puntosTotal,
      bonus_points: bonus,
      checkpoint_reached: bonus > 0 ? nuevaRacha : null
    })
    .eq('id', completion.id)
  
  // Actualizar racha del usuario
  await supabase
    .from('user_habit_streaks')
    .update({
      current_streak: nuevaRacha,
      last_completion_date: hoy
    })
    .eq('id', userStreak.id)
  
  // Si alcanzó checkpoint, mostrar celebración
  if (bonus > 0) {
    mostrarNotificacion({
      title: `🎉 CHECKPOINT ALCANZADO!`,
      body: `Día ${nuevaRacha} de racha → +${bonus} puntos bonus`,
      type: 'bonus'
    })
  }
  
  return { completion, bonus, nuevaRacha }
}
```

**UI de checkpoints (CompletarHabito.jsx):**

```jsx
import { proximoCheckpoint } from '../lib/checkpoints'

// Obtener racha actual del usuario para este hábito
const { data: userStreak } = await supabase
  .from('user_habit_streaks')
  .select('current_streak')
  .eq('user_id', user.id)
  .eq('habit_id', habitoSeleccionado.id)
  .single()

const rachaActual = userStreak?.current_streak || 0
const proximo = proximoCheckpoint(rachaActual)

// Mostrar card de progreso
{proximo && (
  <div className="glass-card p-4 bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 mb-4">
    <div className="flex items-center justify-between mb-3">
      <div>
        <p className="text-sm font-semibold text-purple-700">Tu racha</p>
        <p className="text-3xl font-bold text-purple-600">{rachaActual} días 🔥</p>
      </div>
      <div className="text-right">
        <p className="text-xs text-gray-600">Próximo checkpoint</p>
        <p className="text-2xl font-bold text-emerald-600">
          {proximo.faltanDias} días
        </p>
        <p className="text-xs text-emerald-700">+{proximo.bonus} pts</p>
      </div>
    </div>
    
    <div>
      <div className="flex justify-between text-xs text-gray-600 mb-1">
        <span>Día {rachaActual}</span>
        <span>Día {proximo.dia}</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div 
          className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all duration-500"
          style={{ width: `${(rachaActual / proximo.dia) * 100}%` }}
        />
      </div>
    </div>
  </div>
)}
```

---

#### 2.3 Medallas Permanentes

**Migración SQL:**

`supabase/migrations/010_medallas.sql`
```sql
CREATE TABLE medals (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN (
    'bronze_7',
    'silver_30',
    'gold_90',
    'elite_365',
    'judge',
    'untouchable'
  )),
  habit_id uuid REFERENCES habits(id) ON DELETE SET NULL,
  earned_at timestamptz NOT NULL DEFAULT now(),
  metadata jsonb
);

CREATE INDEX idx_medals_user ON medals(user_id);
CREATE INDEX idx_medals_type ON medals(type);

ALTER TABLE medals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "medals_select" ON medals FOR SELECT USING (true);
CREATE POLICY "medals_insert" ON medals FOR INSERT WITH CHECK (true);

-- Verificar y otorgar medallas al actualizar racha
CREATE OR REPLACE FUNCTION check_and_award_medals()
RETURNS trigger AS $$
BEGIN
  -- Medallas de racha
  IF NEW.current_streak >= 7 THEN
    INSERT INTO medals (user_id, type, habit_id)
    VALUES (NEW.user_id, 'bronze_7', NEW.habit_id)
    ON CONFLICT DO NOTHING;
  END IF;
  
  IF NEW.current_streak >= 30 THEN
    INSERT INTO medals (user_id, type, habit_id)
    VALUES (NEW.user_id, 'silver_30', NEW.habit_id)
    ON CONFLICT DO NOTHING;
  END IF;
  
  IF NEW.current_streak >= 90 THEN
    INSERT INTO medals (user_id, type, habit_id)
    VALUES (NEW.user_id, 'gold_90', NEW.habit_id)
    ON CONFLICT DO NOTHING;
  END IF;
  
  IF NEW.current_streak >= 365 THEN
    INSERT INTO medals (user_id, type, habit_id)
    VALUES (NEW.user_id, 'elite_365', NEW.habit_id)
    ON CONFLICT DO NOTHING;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER award_medals_trigger
AFTER UPDATE ON user_habit_streaks
FOR EACH ROW
EXECUTE FUNCTION check_and_award_medals();
```

**Constantes de medallas:**

`src/constants/medallas.js`
```javascript
export const MEDALLAS = {
  bronze_7: {
    emoji: '🥉',
    name: 'Bronce',
    desc: '7 días consecutivos',
    color: 'from-amber-100 to-orange-100',
    borderColor: 'border-amber-300'
  },
  silver_30: {
    emoji: '🥈',
    name: 'Plata',
    desc: '30 días consecutivos',
    color: 'from-gray-100 to-slate-100',
    borderColor: 'border-gray-300'
  },
  gold_90: {
    emoji: '🥇',
    name: 'Oro',
    desc: '90 días consecutivos',
    color: 'from-yellow-100 to-amber-100',
    borderColor: 'border-yellow-400'
  },
  elite_365: {
    emoji: '💎',
    name: 'Élite',
    desc: '365 días consecutivos',
    color: 'from-blue-100 to-cyan-100',
    borderColor: 'border-blue-400'
  },
  judge: {
    emoji: '🔍',
    name: 'El Juez',
    desc: '10 votaciones correctas',
    color: 'from-purple-100 to-pink-100',
    borderColor: 'border-purple-300'
  },
  untouchable: {
    emoji: '🛡️',
    name: 'Intocable',
    desc: 'Nunca rechazado',
    color: 'from-emerald-100 to-teal-100',
    borderColor: 'border-emerald-300'
  }
}
```

**Componente de medallas:**

`src/components/MedallasDisplay.jsx`
```jsx
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { MEDALLAS } from '../constants/medallas'

export const MedallasDisplay = ({ userId }) => {
  const [medallas, setMedallas] = useState([])
  
  useEffect(() => {
    cargarMedallas()
  }, [userId])
  
  const cargarMedallas = async () => {
    const { data } = await supabase
      .from('medals')
      .select(`
        *,
        habits(name, icon)
      `)
      .eq('user_id', userId)
      .order('earned_at', { ascending: false })
    
    setMedallas(data || [])
  }
  
  if (medallas.length === 0) {
    return (
      <div className="glass-card p-6 text-center">
        <p className="text-gray-600 text-sm">
          Todavía no tenés medallas. ¡Empezá a completar hábitos!
        </p>
      </div>
    )
  }
  
  return (
    <div className="glass-card p-4">
      <h3 className="font-bold text-lg mb-4">🏆 Medallas</h3>
      
      <div className="grid grid-cols-2 gap-3">
        {medallas.map((medalla) => {
          const config = MEDALLAS[medalla.type]
          return (
            <div 
              key={medalla.id}
              className={`p-4 rounded-xl bg-gradient-to-br ${config.color} border-2 ${config.borderColor}`}
            >
              <div className="text-center">
                <div className="text-5xl mb-2">{config.emoji}</div>
                <p className="font-bold text-sm mb-1">{config.name}</p>
                <p className="text-xs text-gray-600 mb-2">{config.desc}</p>
                {medalla.habits && (
                  <div className="flex items-center justify-center gap-1 text-xs">
                    <span>{medalla.habits.icon}</span>
                    <span className="text-gray-600">{medalla.habits.name}</span>
                  </div>
                )}
                <p className="text-xs text-gray-500 mt-2">
                  {new Date(medalla.earned_at).toLocaleDateString()}
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
```

**Integración en InfoGrupo.jsx o perfil:**

```jsx
import { MedallasDisplay } from '../components/MedallasDisplay'

<MedallasDisplay userId={user.id} />
```

---

### FASE 3: RETENCIÓN (Semana 5-6)

#### 3.1 Rival de Proximidad

`src/hooks/useRivalCercano.js`
```javascript
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export const useRivalCercano = (userId, groupId) => {
  const [rival, setRival] = useState(null)
  const [tuPosicion, setTuPosicion] = useState(null)
  
  useEffect(() => {
    cargarRival()
  }, [userId, groupId])
  
  const cargarRival = async () => {
    // Obtener ranking completo
    const { data: ranking } = await supabase
      .from('users')
      .select(`
        id,
        nickname,
        completions(points)
      `)
      .eq('group_id', groupId)
    
    // Calcular puntos totales
    const rankingConPuntos = ranking.map(user => ({
      ...user,
      points: user.completions
        .filter(c => c.status === 'approved')
        .reduce((sum, c) => sum + c.points, 0)
    }))
    
    // Ordenar por puntos
    rankingConPuntos.sort((a, b) => b.points - a.points)
    
    // Encontrar posición del usuario
    const miPosicion = rankingConPuntos.findIndex(u => u.id === userId)
    setTuPosicion(miPosicion + 1)
    
    // Encontrar rival (el inmediatamente arriba)
    if (miPosicion > 0) {
      setRival({
        ...rankingConPuntos[miPosicion - 1],
        posicion: miPosicion,
        ventaja: rankingConPuntos[miPosicion - 1].points - rankingConPuntos[miPosicion].points
      })
    } else {
      // Si sos primero, tu rival es el segundo
      if (rankingConPuntos.length > 1) {
        setRival({
          ...rankingConPuntos[1],
          posicion: 2,
          ventaja: rankingConPuntos[0].points - rankingConPuntos[1].points
        })
      }
    }
  }
  
  return { rival, tuPosicion }
}
```

**UI de rival:**

```jsx
// Dashboard.jsx
import { useRivalCercano } from '../hooks/useRivalCercano'

const { rival, tuPosicion } = useRivalCercano(user.id, user.group_id)

{rival && (
  <div className="glass-card p-4 mb-4">
    <h3 className="font-bold text-lg mb-3">⚔️ Tu Rival</h3>
    
    {tuPosicion === 1 ? (
      // Sos primero, rival es el segundo
      <div className="bg-yellow-50 p-3 rounded-xl border border-yellow-200">
        <div className="flex justify-between items-center">
          <div>
            <p className="font-bold text-yellow-700">↓ {rival.nickname}</p>
            <p className="text-xs text-gray-600">Le ganás por {rival.ventaja} pts</p>
          </div>
          <span className="text-2xl font-bold text-yellow-600">{rival.points}</span>
        </div>
      </div>
    ) : (
      // No sos primero, rival es el de arriba
      <div className="bg-red-50 p-3 rounded-xl border border-red-200">
        <div className="flex justify-between items-center">
          <div>
            <p className="font-bold text-red-700">↑ {rival.nickname}</p>
            <p className="text-xs text-gray-600">Te lleva {rival.ventaja} pts</p>
          </div>
          <span className="text-2xl font-bold text-red-500">{rival.points}</span>
        </div>
      </div>
    )}
    
    <div className="mt-3 pt-3 border-t border-gray-200">
      <button 
        onClick={() => navigate('/ranking')}
        className="text-sm text-emerald-600 font-semibold"
      >
        Ver ranking completo →
      </button>
    </div>
  </div>
)}
```

---

#### 3.2 Blur con Preview (Recompensas Desbloqueables)

`src/pages/Actividad.jsx` — Modificar:
```jsx
const { data: completionsHoy } = await supabase
  .from('completions')
  .select('id')
  .eq('user_id', user.id)
  .gte('created_at', `${hoy}T00:00:00`)

const completoHoy = completionsHoy && completionsHoy.length > 0

return (
  <div className="p-6">
    <h1 className="text-2xl font-bold mb-6">📸 Actividad Reciente</h1>
    
    {!completoHoy ? (
      <div className="relative">
        {/* Fotos borrosas de fondo */}
        <div className="blur-lg pointer-events-none">
          {actividadReciente.slice(0, 3).map(foto => (
            <img 
              key={foto.id}
              src={foto.photo_url} 
              className="w-full h-48 object-cover rounded-2xl mb-3"
            />
          ))}
        </div>
        
        {/* Overlay */}
        <div className="absolute inset-0 flex items-center justify-center bg-black/30 rounded-3xl">
          <div className="text-center text-white p-6">
            <div className="text-6xl mb-4">🔒</div>
            <p className="font-bold text-xl mb-2">Feed bloqueado</p>
            <p className="text-sm mb-6 opacity-90">
              Completá al menos 1 hábito hoy para desbloquear el feed
            </p>
            <button 
              onClick={() => navigate('/completar')}
              className="bg-emerald-500 hover:bg-emerald-600 text-white px-8 py-4 rounded-xl font-bold"
            >
              Ir a completar
            </button>
          </div>
        </div>
      </div>
    ) : (
      <div className="space-y-4">
        {actividadReciente.map(foto => (
          <FotoCard key={foto.id} foto={foto} />
        ))}
      </div>
    )}
  </div>
)
```

---

#### 3.3 Notificaciones Hot Streaks (Tiempo Real)

`src/hooks/useHotStreaks.js`
```javascript
import { useEffect } from 'react'
import { supabase } from '../lib/supabase'

export const useHotStreaks = (userId, groupId, rivalId) => {
  useEffect(() => {
    if (!rivalId) return
    
    const channel = supabase
      .channel('hot_streaks')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'completions',
        filter: `user_id=eq.${rivalId}`
      }, (payload) => {
        enviarNotificacion(payload.new)
      })
      .subscribe()
    
    return () => {
      supabase.removeChannel(channel)
    }
  }, [rivalId])
  
  const enviarNotificacion = async (completion) => {
    // Obtener info del rival y hábito
    const { data: rival } = await supabase
      .from('users')
      .select('nickname')
      .eq('id', completion.user_id)
      .single()
    
    const { data: habit } = await supabase
      .from('habits')
      .select('name, icon')
      .eq('id', completion.habit_id)
      .single()
    
    // Mostrar notificación en la app
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(`🔥 ${rival.nickname} completó ${habit.name}`, {
        body: '¿Te vas a quedar atrás?',
        icon: habit.icon
      })
    }
    
    // También mostrar toast in-app
    mostrarToast({
      title: `🔥 ${rival.nickname} completó ${habit.name}`,
      body: '¿Te vas a quedar atrás?',
      action: () => navigate('/completar')
    })
  }
}
```

**Integración en Dashboard:**

```jsx
import { useHotStreaks } from '../hooks/useHotStreaks'
import { useRivalCercano } from '../hooks/useRivalCercano'

const { rival } = useRivalCercano(user.id, user.group_id)
useHotStreaks(user.id, user.group_id, rival?.id)
```

---

#### 3.4 Retos Semanales

**Migración SQL:**

`supabase/migrations/011_retos_semanales.sql`
```sql
CREATE TABLE weekly_challenges (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_id uuid NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  week_start date NOT NULL,
  week_end date NOT NULL,
  challenge_type text NOT NULL,
  goal_value int NOT NULL,
  reward_points int NOT NULL DEFAULT 100,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'failed')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_weekly_challenges_group ON weekly_challenges(group_id);
CREATE INDEX idx_weekly_challenges_week ON weekly_challenges(week_start);

ALTER TABLE weekly_challenges ENABLE ROW LEVEL SECURITY;
CREATE POLICY "weekly_challenges_select" ON weekly_challenges FOR SELECT USING (true);
CREATE POLICY "weekly_challenges_insert" ON weekly_challenges FOR INSERT WITH CHECK (true);
CREATE POLICY "weekly_challenges_update" ON weekly_challenges FOR UPDATE USING (true);
```

**Hook para retos:**

`src/hooks/useRetosSemanales.js`
```javascript
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export const useRetosSemanales = (groupId) => {
  const [retoActual, setRetoActual] = useState(null)
  const [progreso, setProgreso] = useState(0)
  
  useEffect(() => {
    cargarRetoActual()
    
    // Actualizar progreso cada hora
    const interval = setInterval(actualizarProgreso, 3600000)
    
    return () => clearInterval(interval)
  }, [groupId])
  
  const cargarRetoActual = async () => {
    const hoy = new Date().toISOString().split('T')[0]
    
    const { data: reto } = await supabase
      .from('weekly_challenges')
      .select('*')
      .eq('group_id', groupId)
      .lte('week_start', hoy)
      .gte('week_end', hoy)
      .eq('status', 'active')
      .single()
    
    if (reto) {
      setRetoActual(reto)
      await actualizarProgreso(reto)
    } else {
      // Crear reto nuevo si no hay
      await crearRetoSemanal()
    }
  }
  
  const crearRetoSemanal = async () => {
    const hoy = new Date()
    const lunes = new Date(hoy)
    lunes.setDate(hoy.getDate() - hoy.getDay() + 1)
    
    const domingo = new Date(lunes)
    domingo.setDate(lunes.getDate() + 6)
    
    // Generar reto aleatorio
    const retos = [
      { type: 'total_completions', goal: 50, name: 'Completar 50 hábitos entre todos' },
      { type: 'perfect_days', goal: 3, name: 'Que todos completen sus hábitos 3 días seguidos' },
      { type: 'no_rejections', goal: 0, name: 'Cero fotos rechazadas esta semana' }
    ]
    
    const retoElegido = retos[Math.floor(Math.random() * retos.length)]
    
    const { data: nuevoReto } = await supabase
      .from('weekly_challenges')
      .insert({
        group_id: groupId,
        week_start: lunes.toISOString().split('T')[0],
        week_end: domingo.toISOString().split('T')[0],
        challenge_type: retoElegido.type,
        goal_value: retoElegido.goal,
        reward_points: 100
      })
      .select()
      .single()
    
    setRetoActual(nuevoReto)
  }
  
  const actualizarProgreso = async (reto = retoActual) => {
    if (!reto) return
    
    let valorActual = 0
    
    if (reto.challenge_type === 'total_completions') {
      const { count } = await supabase
        .from('completions')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'approved')
        .gte('created_at', `${reto.week_start}T00:00:00`)
        .lte('created_at', `${reto.week_end}T23:59:59`)
      
      valorActual = count
    } else if (reto.challenge_type === 'no_rejections') {
      const { count } = await supabase
        .from('completions')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'rejected')
        .gte('created_at', `${reto.week_start}T00:00:00`)
        .lte('created_at', `${reto.week_end}T23:59:59`)
      
      valorActual = count
    }
    
    setProgreso(valorActual)
    
    // Verificar si se completó
    if (valorActual >= reto.goal_value && reto.status === 'active') {
      await completarReto(reto)
    }
  }
  
  const completarReto = async (reto) => {
    await supabase
      .from('weekly_challenges')
      .update({ status: 'completed' })
      .eq('id', reto.id)
    
    // Otorgar puntos a todos los del grupo
    const { data: usuarios } = await supabase
      .from('users')
      .select('id, nickname')
      .eq('group_id', groupId)
    
    for (const usuario of usuarios) {
      // Crear completion especial de bonus
      await supabase.from('completions').insert({
        user_id: usuario.id,
        habit_id: null, // bonus del reto
        points: reto.reward_points,
        status: 'approved',
        photo_url: null,
        created_at: new Date().toISOString()
      })
      
      // Notificar
      await supabase.from('notifications').insert({
        user_id: usuario.id,
        type: 'challenge_completed',
        title: '🎉 ¡Reto completado!',
        message: `El grupo logró el reto semanal. +${reto.reward_points} pts`
      })
    }
  }
  
  return { retoActual, progreso }
}
```

**UI de reto:**

```jsx
// Dashboard.jsx
import { useRetosSemanales } from '../hooks/useRetosSemanales'

const { retoActual, progreso } = useRetosSemanales(user.group_id)

{retoActual && (
  <div className="glass-card p-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white mb-4">
    <div className="flex items-center justify-between mb-3">
      <div>
        <div className="inline-block bg-white/20 px-2 py-1 rounded text-xs font-bold mb-2">
          RETO SEMANAL
        </div>
        <p className="font-bold text-lg">
          {retoActual.challenge_type === 'total_completions' && 
            `Completar ${retoActual.goal_value} hábitos`}
          {retoActual.challenge_type === 'no_rejections' && 
            'Cero fotos rechazadas'}
        </p>
      </div>
      <div className="text-right">
        <p className="text-4xl font-bold">
          {Math.round((progreso / retoActual.goal_value) * 100)}%
        </p>
      </div>
    </div>
    
    <div className="mb-3">
      <div className="flex justify-between text-xs mb-1 opacity-90">
        <span>Progreso del grupo</span>
        <span>{progreso}/{retoActual.goal_value}</span>
      </div>
      <div className="w-full bg-white/20 rounded-full h-3">
        <div 
          className="bg-white h-3 rounded-full transition-all"
          style={{ width: `${Math.min((progreso / retoActual.goal_value) * 100, 100)}%` }}
        />
      </div>
    </div>
    
    <p className="text-xs opacity-75">
      🎁 Premio: +{retoActual.reward_points} pts para todos si lo logran
    </p>
  </div>
)}
```

---

## MÉTRICAS A TRACKEAR

Implementar sistema de analytics simple:

`src/lib/analytics.js`
```javascript
export const trackEvent = async (userId, eventType, data = {}) => {
  await supabase.from('analytics_events').insert({
    user_id: userId,
    event_type: eventType,
    data: data,
    created_at: new Date().toISOString()
  })
}

// Eventos a trackear:
// - onboarding_started
// - onboarding_completed
// - onboarding_skipped
// - vote_requested
// - vote_cast
// - checkpoint_reached
// - medal_earned
// - streak_broken
// - challenge_completed
```

**Migración:**

```sql
CREATE TABLE analytics_events (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  event_type text NOT NULL,
  data jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_analytics_events_user ON analytics_events(user_id);
CREATE INDEX idx_analytics_events_type ON analytics_events(event_type);
CREATE INDEX idx_analytics_events_date ON analytics_events(created_at);
```

---

## RESUMEN DE ARCHIVOS A CREAR/MODIFICAR

### Nuevos archivos:
1. `src/constants/habitosPredeterminados.js`
2. `src/hooks/useVotacion.js`
3. `src/components/VotacionModal.jsx`
4. `src/pages/Onboarding.jsx`
5. `src/hooks/useRachasGrupales.js`
6. `src/pages/Rachas.jsx`
7. `src/lib/checkpoints.js`
8. `src/constants/medallas.js`
9. `src/components/MedallasDisplay.jsx`
10. `src/hooks/useRivalCercano.js`
11. `src/hooks/useHotStreaks.js`
12. `src/hooks/useRetosSemanales.js`
13. `src/lib/analytics.js`

### Modificar:
1. `src/pages/CrearGrupo.jsx` — Hábitos predeterminados
2. `src/pages/Actividad.jsx` — Votaciones + blur
3. `src/App.jsx` — Ruta de onboarding
4. `src/pages/Inicio.jsx` — Verificar onboarding
5. `src/pages/Dashboard.jsx` — Rival, rachas, retos, medallas
6. `src/hooks/useDashboard.js` — Checkpoints al completar
7. `src/pages/CompletarHabito.jsx` — UI de checkpoints

### Migraciones SQL:
1. `007_votacion_grupal.sql`
2. `008_rachas_por_habito.sql`
3. `009_checkpoints.sql`
4. `010_medallas.sql`
5. `011_retos_semanales.sql`
6. `012_analytics.sql`

---

## NOTAS FINALES

- **Mantener TODO en español** (UI, variables, comentarios)
- **Mobile-first** — testeá en 375px primero
- **Solo Tailwind CSS** — sin librerías de componentes
- **Animaciones suaves** — usar las clases custom del proyecto (animate-slam, animate-shake)
- **Errores claros** — mensajes en español para el usuario

**Si algo no está claro o falta info, preguntá antes de implementar.**

---

**¡Éxito con la implementación!** 🚀
