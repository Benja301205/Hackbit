import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSession } from '../hooks/useSession'
import { useVotacion } from '../hooks/useVotacion'
import { supabase } from '../lib/supabase'
import { PUNTOS_POR_NIVEL } from '../lib/utils'
import { VotacionModal } from '../components/VotacionModal'
import BottomNav from '../components/BottomNav'

export default function Actividad() {
  const navigate = useNavigate()
  const { user, loading: loadingSession } = useSession()

  const [completions, setCompletions] = useState([])
  const [voteRequests, setVoteRequests] = useState({})
  const [loading, setLoading] = useState(true)
  const [objetando, setObjetando] = useState(null)
  const [textoObjecion, setTextoObjecion] = useState('')
  const [enviando, setEnviando] = useState(false)

  // Modal de detalle
  const [selectedCompletion, setSelectedCompletion] = useState(null)
  const [closing, setClosing] = useState(false)

  // Hook de votación
  const {
    votacionesPendientes,
    solicitarVotacion,
    votar,
    cargarVotacionesPendientes
  } = useVotacion(user?.group_id, user?.id)

  useEffect(() => {
    if (!loadingSession && !user) {
      navigate('/', { replace: true })
      return
    }
    if (user) cargarActividad()
  }, [loadingSession, user])

  const cargarActividad = async () => {
    setLoading(true)

    const { data: usuarios } = await supabase
      .from('users')
      .select('id, nickname')
      .eq('group_id', user.group_id)

    if (!usuarios || usuarios.length === 0) {
      setCompletions([])
      setLoading(false)
      return
    }

    const userIds = usuarios.map((u) => u.id)
    const nickMap = {}
    usuarios.forEach((u) => { nickMap[u.id] = u.nickname })

    let { data: comps } = await supabase
      .from('completions')
      .select('*, habits(name, level, config_mode, config_value)')
      .in('user_id', userIds)
      .eq('status', 'approved')
      .order('created_at', { ascending: false })
      .limit(50)

    // Fallback si las columnas avanzadas no existen
    if (!comps) {
      const { data: fallback } = await supabase
        .from('completions')
        .select('*, habits(name, level)')
        .in('user_id', userIds)
        .eq('status', 'approved')
        .order('created_at', { ascending: false })
        .limit(50)
      comps = fallback
    }

    const lista = (comps || []).map((c) => ({
      ...c,
      nickname: nickMap[c.user_id] || 'Usuario',
    }))

    setCompletions(lista)

    // Cargar vote_requests existentes para estas completions
    if (lista.length > 0) {
      const { data: voteRequestsData } = await supabase
        .from('vote_requests')
        .select('*')
        .in('completion_id', lista.map(c => c.id))

      const vrMap = {}
      ;(voteRequestsData || []).forEach((vr) => {
        vrMap[vr.completion_id] = vr
      })
      setVoteRequests(vrMap)
    }

    setLoading(false)
  }

  const handleObjetar = async (completionId) => {
    if (!textoObjecion.trim()) return
    setEnviando(true)

    try {
      await solicitarVotacion(completionId, textoObjecion.trim())

      // Actualizar mapa local de vote_requests
      const { data: newVr } = await supabase
        .from('vote_requests')
        .select('*')
        .eq('completion_id', completionId)
        .maybeSingle()

      if (newVr) {
        setVoteRequests((prev) => ({ ...prev, [completionId]: newVr }))
      }
    } catch (err) {
      alert(err.message)
    }

    setObjetando(null)
    setTextoObjecion('')
    setEnviando(false)
  }

  // Agrupar por fecha
  const groupedCompletions = completions.reduce((acc, c) => {
    const date = new Date(c.created_at)
    const today = new Date()
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)

    let dateLabel = date.toLocaleDateString('es-AR')

    const isToday = date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()

    const isYesterday = date.getDate() === yesterday.getDate() &&
      date.getMonth() === yesterday.getMonth() &&
      date.getFullYear() === yesterday.getFullYear()

    if (isToday) dateLabel = 'Hoy'
    if (isYesterday) dateLabel = 'Ayer'

    if (!acc[dateLabel]) acc[dateLabel] = []
    acc[dateLabel].push(c)
    return acc
  }, {})

  const dateKeys = Object.keys(groupedCompletions)

  if (loadingSession || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen pb-20">
      <div className="px-6 pt-8 pb-4">
        <h1 className="text-2xl font-bold">Actividad</h1>
        <p className="text-gray-400 text-sm mt-1">
          Fotos recientes del grupo
        </p>
      </div>

      {completions.length === 0 ? (
        <div className="text-center py-12 px-6">
          <p className="text-5xl mb-4">📷</p>
          <p className="text-gray-500">No hay actividad todavía</p>
        </div>
      ) : (
        <div className="px-4 space-y-6">
          {dateKeys.map(dateLabel => (
            <div key={dateLabel}>
              <h3 className="text-sm font-semibold text-gray-500 mb-3 px-1">{dateLabel}</h3>
              <div className="grid grid-cols-3 gap-2">
                {groupedCompletions[dateLabel].map((completion, i) => (
                  <button
                    key={completion.id}
                    onClick={() => setSelectedCompletion(completion)}
                    className="relative aspect-square bg-gray-100 rounded-xl overflow-hidden shadow-sm active:scale-95 transition-transform stagger-item"
                    style={{ '--i': Math.min(i, 8) }}
                  >
                    <img
                      src={completion.photo_url}
                      alt={completion.habits?.name}
                      className="w-full h-full object-cover photo-reveal"
                    />
                    {completion.habits?.name && (
                      <div className="absolute bottom-2 left-2 px-2 py-1 max-w-[85%] bg-black/55 backdrop-blur border border-white/10 rounded-full z-10">
                        <span className="text-xs text-white font-medium truncate block">{completion.habits.name}</span>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Detalle */}
      {selectedCompletion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-6 backdrop-blur-sm modal-overlay"
          onClick={() => {
            setClosing(true)
          }}>
          <div className={`bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden ${closing ? 'modal-exit' : 'modal-enter'}`}
            onClick={(e) => e.stopPropagation()}
            onAnimationEnd={() => {
              if (closing) {
                setSelectedCompletion(null)
                setClosing(false)
              }
            }}>

            {/* Header del Modal */}
            <div className="relative">
              <img
                src={selectedCompletion.photo_url}
                alt="Detalle"
                className="w-full aspect-square object-cover"
              />

              <button
                onClick={() => setClosing(true)}
                className="absolute top-3 right-3 bg-black/30 hover:bg-black/50 text-white rounded-full p-1 transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-4">
              {(() => {
                const completion = selectedCompletion
                const esMio = completion.user_id === user.id
                const vrExistente = voteRequests[completion.id]
                const puedeObjetar = !esMio && !vrExistente

                return (
                  <>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-lg font-bold text-emerald-600">
                        {completion.nickname}
                        {esMio && <span className="text-gray-400 font-normal"> (vos)</span>}
                      </span>
                      <span className="text-xs text-gray-400">
                        {new Date(completion.created_at).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-sm font-medium mb-0.5">
                      {completion.habits?.name}
                    </p>
                    <p className="text-xs text-gray-500 mb-2">
                      {completion.habits?.config_mode === 'advanced' && completion.habits?.config_value?.points
                        ? `${completion.habits.config_value.points} puntos`
                        : `Nivel ${completion.habits?.level} · ${PUNTOS_POR_NIVEL[completion.habits?.level]} puntos`}
                    </p>

                    {/* Valor completado (modo avanzado) */}
                    {completion.completion_value?.valor && (
                      <div className="bg-purple-50 border border-purple-200 p-2 rounded-lg mb-2">
                        <p className="text-xs font-semibold text-purple-700">
                          Completó: {completion.completion_value.valor}
                          {completion.habits?.config_value?.distancia && ' km'}
                          {completion.habits?.config_value?.tiempo && ' min'}
                        </p>
                      </div>
                    )}

                    {/* Estado de votación */}
                    {vrExistente && (
                      <div className={`w-full py-2.5 text-sm font-medium rounded-xl text-center mb-2 ${
                        vrExistente.status === 'approved'
                          ? 'bg-emerald-50 text-emerald-700'
                          : vrExistente.status === 'rejected'
                            ? 'bg-red-50 text-red-700'
                            : 'bg-amber-50 text-amber-700'
                      }`}>
                        {vrExistente.status === 'approved'
                          ? 'Votación: Aprobada'
                          : vrExistente.status === 'rejected'
                            ? 'Votación: Rechazada'
                            : 'Votación en curso'}
                      </div>
                    )}

                    {/* Botón objetar */}
                    {puedeObjetar && objetando !== completion.id && (
                      <button
                        onClick={() => setObjetando(completion.id)}
                        className="w-full py-2.5 bg-red-50 hover:bg-red-100 text-red-600 text-sm font-medium rounded-xl transition-colors"
                      >
                        Objetar foto
                      </button>
                    )}

                    {/* Formulario de objeción */}
                    {objetando === completion.id && (
                      <div className="space-y-3 mt-2">
                        <textarea
                          value={textoObjecion}
                          onChange={(e) => setTextoObjecion(e.target.value)}
                          placeholder="¿Por qué objetás esta foto?"
                          rows={3}
                          autoFocus
                          className="w-full p-3 bg-white text-gray-900 border-2 border-gray-200 rounded-xl text-sm placeholder:text-gray-400 caret-emerald-500 focus:border-emerald-500/40 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none resize-none selection:bg-emerald-500/25 selection:text-gray-900"
                        />
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setObjetando(null)
                              setTextoObjecion('')
                            }}
                            className="flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-600 text-sm font-medium rounded-xl transition-colors"
                          >
                            Cancelar
                          </button>
                          <button
                            onClick={() => handleObjetar(completion.id)}
                            disabled={enviando || !textoObjecion.trim()}
                            className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 disabled:bg-gray-300 text-white text-sm font-medium rounded-xl transition-colors"
                          >
                            {enviando ? 'Enviando...' : 'Enviar objeción'}
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )
              })()}
            </div>
          </div>
        </div>
      )}

      {/* Modal de votación grupal */}
      {votacionesPendientes.length > 0 && !selectedCompletion && (
        <VotacionModal
          voteRequest={votacionesPendientes[0]}
          onClose={() => cargarVotacionesPendientes()}
          onVotar={votar}
          user={user}
        />
      )}

      <BottomNav />
    </div>
  )
}
