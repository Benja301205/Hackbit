NOTA: NO SE DEBEN AGREGAR LOS CAMBIOS AL MAIN. TODOS LOS CAMBIOS DE ESTAS INSTRUCCIONES SE DEBEN AGREGAR A UNA MISMA RAMA (DIFERENTE DE MAIN).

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
