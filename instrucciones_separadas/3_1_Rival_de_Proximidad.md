NOTA: NO SE DEBEN AGREGAR LOS CAMBIOS AL MAIN. TODOS LOS CAMBIOS DE ESTAS INSTRUCCIONES SE DEBEN AGREGAR A UNA MISMA RAMA (DIFERENTE DE MAIN).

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
