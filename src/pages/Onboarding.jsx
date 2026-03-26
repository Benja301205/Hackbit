import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const pasos = [
  {
    title: "Compite con tus amigos",
    desc: "Crea hábitos y subí fotos. Gana puntos por cada hábito completado.",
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

export default function Onboarding() {
  const [paso, setPaso] = useState(0)
  const navigate = useNavigate()

  const completarOnboarding = () => {
    localStorage.setItem('onboarding_completed', 'true')
  }

  const saltarOnboarding = () => {
    completarOnboarding()
    navigate('/')
  }

  return (
    <div className="min-h-screen px-6 bg-[radial-gradient(circle_at_top,_rgba(16,185,129,0.08)_0%,_transparent_50%)]">
      <div className="max-w-md mx-auto pt-20">
        <div key={paso} className="text-center animate-slam">
          <div className="text-8xl mb-6">{pasos[paso].visual}</div>
          <h2 className="text-3xl font-bold text-white mb-4">
            {pasos[paso].title}
          </h2>
          <p className="text-lg text-zinc-400 mb-4">{pasos[paso].desc}</p>
          {pasos[paso].highlight && (
            <div className="inline-block bg-emerald-500/10 text-emerald-500 px-4 py-2 rounded-full text-sm font-semibold border border-emerald-500/20">
              {pasos[paso].highlight}
            </div>
          )}
        </div>

        <div className="mt-12">
          {paso < 3 ? (
            <>
              <button
                onClick={() => setPaso(paso + 1)}
                className="w-full py-4 btn-aesthetic text-lg tracking-wide"
              >
                Siguiente
              </button>
              <button
                onClick={saltarOnboarding}
                className="w-full mt-3 text-sm text-zinc-500 hover:text-zinc-300 transition-colors"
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
                className="w-full py-4 btn-aesthetic text-lg tracking-wide mb-3"
              >
                Crear mi grupo
              </button>
              <button
                onClick={() => {
                  completarOnboarding()
                  navigate('/login')
                }}
                className="w-full py-4 bg-zinc-900/50 hover:bg-zinc-800 border border-emerald-500/30 hover:border-emerald-500/50 text-emerald-500 rounded-2xl font-bold text-lg tracking-wide transition-all"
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
                i === paso ? 'bg-emerald-500 w-6' : 'bg-zinc-700 w-2'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
