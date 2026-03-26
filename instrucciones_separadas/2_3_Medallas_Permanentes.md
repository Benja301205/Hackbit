NOTA: NO SE DEBEN AGREGAR LOS CAMBIOS AL MAIN. TODOS LOS CAMBIOS DE ESTAS INSTRUCCIONES SE DEBEN AGREGAR A UNA MISMA RAMA (DIFERENTE DE MAIN).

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
