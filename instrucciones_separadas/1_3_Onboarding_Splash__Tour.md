NOTA: NO SE DEBEN AGREGAR LOS CAMBIOS AL MAIN. TODOS LOS CAMBIOS DE ESTAS INSTRUCCIONES SE DEBEN AGREGAR A UNA MISMA RAMA (DIFERENTE DE MAIN).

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
