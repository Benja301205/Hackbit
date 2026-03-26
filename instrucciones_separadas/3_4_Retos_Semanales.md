NOTA: NO SE DEBEN AGREGAR LOS CAMBIOS AL MAIN. TODOS LOS CAMBIOS DE ESTAS INSTRUCCIONES SE DEBEN AGREGAR A UNA MISMA RAMA (DIFERENTE DE MAIN).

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
