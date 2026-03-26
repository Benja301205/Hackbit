import { useState } from 'react'
import { PUNTOS_POR_NIVEL } from '../lib/utils'

export const VotacionModal = ({ voteRequest, onClose, onVotar }) => {
  const [yaVote, setYaVote] = useState(false)
  const [votando, setVotando] = useState(false)

  const handleVoto = async (voto) => {
    setVotando(true)
    try {
      await onVotar(voteRequest.id, voto)
      setYaVote(true)
    } catch (error) {
      alert(error.message)
    } finally {
      setVotando(false)
    }
  }

  // Calcular tiempo restante
  const tiempoRestante = () => {
    const ahora = new Date()
    const expira = new Date(voteRequest.expires_at)
    const diff = expira - ahora
    if (diff <= 0) return 'Expirada'
    const horas = Math.floor(diff / (1000 * 60 * 60))
    const minutos = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
    return `${horas}h ${minutos}m`
  }

  const completion = voteRequest.completions
  const habitName = completion?.habits?.name || 'Hábito'
  const habitLevel = completion?.habits?.level
  const nickname = completion?.users?.nickname || 'Usuario'

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-6 backdrop-blur-sm">
      <div className="glass-card max-w-md w-full p-6 animate-slam">
        <div className="text-center mb-4">
          <div className="text-6xl mb-2">🗳️</div>
          <h2 className="text-2xl font-bold text-white">Votación en curso</h2>
          <p className="text-sm text-zinc-400 mt-1">
            {voteRequest.requested_by_user?.nickname} pidió votar esta foto
          </p>
        </div>

        <div className="mb-6">
          <img
            src={completion?.photo_url}
            className="w-full h-64 object-cover rounded-2xl"
            alt="Foto en votación"
          />
          <div className="flex items-center justify-between mt-3">
            <div>
              <p className="text-sm font-semibold text-white">{nickname} · {habitName}</p>
              {habitLevel && (
                <p className="text-xs text-zinc-500">Nivel {habitLevel} · {PUNTOS_POR_NIVEL[habitLevel]} puntos</p>
              )}
            </div>
          </div>
          <div className="mt-3 bg-zinc-800/50 border border-white/10 p-3 rounded-xl">
            <p className="text-xs text-zinc-500 font-semibold mb-1">Motivo de la objeción:</p>
            <p className="text-sm text-zinc-300">{voteRequest.reason}</p>
          </div>
        </div>

        {!yaVote ? (
          <>
            <p className="text-sm text-center text-zinc-400 mb-4">
              ¿Esta foto cumple con el hábito "{habitName}"?
            </p>

            <div className="flex gap-3">
              <button
                onClick={() => handleVoto('approve')}
                disabled={votando}
                className="flex-1 bg-emerald-500 text-black py-4 rounded-xl font-bold hover:bg-emerald-400 disabled:opacity-50 transition-colors"
              >
                Aprobar
              </button>
              <button
                onClick={() => handleVoto('reject')}
                disabled={votando}
                className="flex-1 bg-red-500 text-white py-4 rounded-xl font-bold hover:bg-red-600 disabled:opacity-50 transition-colors"
              >
                Rechazar
              </button>
            </div>
          </>
        ) : (
          <div className="text-center">
            <div className="text-4xl mb-2">✓</div>
            <p className="font-semibold text-emerald-500">Tu voto fue registrado</p>
            <p className="text-xs text-zinc-500 mt-2">
              Esperando a los demás...
            </p>
            <button
              onClick={onClose}
              className="mt-4 text-sm text-zinc-400 underline"
            >
              Cerrar
            </button>
          </div>
        )}

        <div className="mt-4 pt-4 border-t border-zinc-700">
          <p className="text-xs text-center text-zinc-500">
            Expira en {tiempoRestante()}
          </p>
        </div>
      </div>
    </div>
  )
}
