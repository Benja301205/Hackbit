NOTA: NO SE DEBEN AGREGAR LOS CAMBIOS AL MAIN. TODOS LOS CAMBIOS DE ESTAS INSTRUCCIONES SE DEBEN AGREGAR A UNA MISMA RAMA (DIFERENTE DE MAIN).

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
