NOTA: NO SE DEBEN AGREGAR LOS CAMBIOS AL MAIN. TODOS LOS CAMBIOS DE ESTAS INSTRUCCIONES SE DEBEN AGREGAR A UNA MISMA RAMA (DIFERENTE DE MAIN).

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
