NOTA: NO SE DEBEN AGREGAR LOS CAMBIOS AL MAIN. TODOS LOS CAMBIOS DE ESTAS INSTRUCCIONES SE DEBEN AGREGAR A UNA MISMA RAMA (DIFERENTE DE MAIN).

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
