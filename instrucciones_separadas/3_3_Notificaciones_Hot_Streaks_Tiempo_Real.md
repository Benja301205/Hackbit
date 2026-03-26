NOTA: NO SE DEBEN AGREGAR LOS CAMBIOS AL MAIN. TODOS LOS CAMBIOS DE ESTAS INSTRUCCIONES SE DEBEN AGREGAR A UNA MISMA RAMA (DIFERENTE DE MAIN).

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
