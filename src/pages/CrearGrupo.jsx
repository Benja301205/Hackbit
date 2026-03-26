import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { generateInviteCode, calcularFechasRonda } from '../lib/utils'
import { HABITOS_PREDETERMINADOS } from '../constants/habitosPredeterminados'
import ConfigurarHabitoModal from '../components/ConfigurarHabitoModal'

const pointsToLevel = (points) => {
  if (points >= 30) return 1
  if (points >= 20) return 2
  return 3
}

export default function CrearGrupo() {
  const navigate = useNavigate()
  const [apodo, setApodo] = useState(() => {
    const saved = localStorage.getItem('temp_nickname')
    if (saved) localStorage.removeItem('temp_nickname')
    return saved || ''
  })
  const [nombreGrupo, setNombreGrupo] = useState('')
  const [habitosConfigurados, setHabitosConfigurados] = useState([])
  const [habitoSeleccionadoParaConfig, setHabitoSeleccionadoParaConfig] = useState(null)
  const [habitosCustom, setHabitosCustom] = useState([])
  const [mostrarCustom, setMostrarCustom] = useState(false)
  const [nuevoHabito, setNuevoHabito] = useState({ name: '', icon: '', points: 20 })
  const [premio, setPremio] = useState('')
  const [premioAnual, setPremioAnual] = useState('')
  const [period, setPeriod] = useState('weekly')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Estado post-creación
  const [grupoCreado, setGrupoCreado] = useState(null)
  const [copiado, setCopiado] = useState(false)

  const yaAgregado = (habitoId) => habitosConfigurados.some(h => h.id === habitoId)

  const formValido = () => {
    const todosLosHabitos = [...habitosConfigurados, ...habitosCustom]
    return (
      apodo.trim() &&
      nombreGrupo.trim() &&
      premio.trim() &&
      todosLosHabitos.length > 0
    )
  }

  const getConfigLabel = (habito) => {
    if (habito.config_mode !== 'advanced' || !habito.config_value) return null
    const cv = habito.config_value
    if (cv.distancia) return `${cv.distancia} km`
    if (cv.tiempo) return `${cv.tiempo} min`
    if (cv.veces_por_semana) return `${cv.veces_por_semana}x/semana`
    if (cv.cantidad) return `${cv.cantidad} ${habito.modoAvanzado?.unidad || ''}`
    return null
  }

  const handleCrear = async () => {
    if (!formValido()) return
    setLoading(true)
    setError(null)

    try {
      // 1. Crear grupo con código único
      let inviteCode = generateInviteCode()
      const { data: existente } = await supabase
        .from('groups')
        .select('id')
        .eq('invite_code', inviteCode)
        .maybeSingle()
      if (existente) inviteCode = generateInviteCode()

      const { data: grupo, error: errorGrupo } = await supabase
        .from('groups')
        .insert({
          name: nombreGrupo.trim(),
          invite_code: inviteCode,
          prize: premio.trim(),
          annual_prize: premioAnual.trim() || null,
          period,
        })
        .select()
        .single()

      if (errorGrupo) throw errorGrupo

      // 2. Crear usuario con session_token
      const existingToken = localStorage.getItem('session_token')
      const sessionToken = existingToken || crypto.randomUUID()
      const { data: usuario, error: errorUsuario } = await supabase
        .from('users')
        .insert({
          group_id: grupo.id,
          nickname: apodo.trim(),
          session_token: sessionToken,
        })
        .select()
        .single()

      if (errorUsuario) throw errorUsuario

      await supabase.from('groups').update({ created_by: usuario.id }).eq('id', grupo.id)

      // 3. Crear hábitos (configurados + custom)
      const todosLosHabitos = [...habitosConfigurados, ...habitosCustom]

      // Intentar con columnas avanzadas, si falla (migración no aplicada) usar solo las básicas
      let errorHabitos
      const { error: errAdvanced } = await supabase
        .from('habits')
        .insert(
          todosLosHabitos.map((h) => ({
            group_id: grupo.id,
            name: h.name.trim(),
            level: pointsToLevel(h.points),
            config_mode: h.config_mode || 'basic',
            config_type: h.config_type || null,
            config_value: h.config_value || null,
          }))
        )

      if (errAdvanced && errAdvanced.message?.includes('config_mode')) {
        // Migración 009 no aplicada, insertar solo columnas básicas
        const { error: errBasic } = await supabase
          .from('habits')
          .insert(
            todosLosHabitos.map((h) => ({
              group_id: grupo.id,
              name: h.name.trim(),
              level: pointsToLevel(h.points),
            }))
          )
        errorHabitos = errBasic
      } else {
        errorHabitos = errAdvanced
      }

      if (errorHabitos) throw errorHabitos

      // 4. Crear primera ronda
      const fechas = calcularFechasRonda(period)
      const { error: errorRonda } = await supabase
        .from('rounds')
        .insert({
          group_id: grupo.id,
          start_date: fechas.start_date,
          end_date: fechas.end_date,
          is_active: true,
        })

      if (errorRonda) throw errorRonda

      // 5. Guardar sesión
      localStorage.setItem('session_token', sessionToken)
      localStorage.setItem('active_group_id', grupo.id)

      setGrupoCreado({ ...grupo, inviteCode })
    } catch (err) {
      setError(err.message || 'Error al crear el grupo')
    } finally {
      setLoading(false)
    }
  }

  const copiarCodigo = async () => {
    try {
      await navigator.clipboard.writeText(grupoCreado.inviteCode)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2000)
    } catch {
      // Fallback
    }
  }

  const compartirLink = async () => {
    const url = `${window.location.origin}/unirse/${grupoCreado.inviteCode}`
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Competencia de Hábitos', text: `Unite a mi grupo "${grupoCreado.name}"`, url })
      } catch {
        // Usuario canceló
      }
    } else {
      await navigator.clipboard.writeText(url)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2000)
    }
  }

  // ============================
  // Pantalla post-creación
  // ============================
  if (grupoCreado) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen px-6 bg-[radial-gradient(circle_at_top,_rgba(16,185,129,0.05)_0%,_transparent_50%)]">
        <div className="w-full max-w-sm text-center">
          <div className="text-6xl mb-6 animate-celebrate">🎉</div>
          <h1 className="text-3xl font-bold mb-3 text-white">¡Grupo creado!</h1>
          <p className="text-zinc-400 mb-10 text-sm">
            Compartí este código para que tus amigos se unan
          </p>

          <div className="glass-card p-8 mb-8 border-emerald-500/30 animate-scaleIn opacity-0" style={{ animationDelay: '0.15s' }}>
            <p className="text-xs text-zinc-500 uppercase tracking-widest mb-3 font-medium">Código de invitación</p>
            <p className="text-5xl font-mono font-bold tracking-[0.2em] text-emerald-500 drop-shadow-[0_0_15px_rgba(16,185,129,0.5)]">
              {grupoCreado.inviteCode}
            </p>
          </div>

          <div className="space-y-4 mb-10">
            <button
              onClick={copiarCodigo}
              className="w-full py-4 bg-zinc-900/50 hover:bg-zinc-800 border border-zinc-700 hover:border-zinc-600 active:bg-zinc-700 text-white rounded-2xl font-medium transition-all"
            >
              {copiado ? '¡Copiado!' : 'Copiar código'}
            </button>
            <button
              onClick={compartirLink}
              className="w-full py-4 bg-zinc-900/50 hover:bg-zinc-800 border border-zinc-700 hover:border-zinc-600 active:bg-zinc-700 text-white rounded-2xl font-medium transition-all"
            >
              Compartir link
            </button>
          </div>

          <button
            onClick={() => navigate('/dashboard', { replace: true })}
            className="w-full py-4 btn-aesthetic text-lg tracking-wide hover:scale-[1.02]"
          >
            Ir al Dashboard
          </button>
        </div>
      </div>
    )
  }

  // ============================
  // Formulario de creación
  // ============================
  return (
    <div className="min-h-screen px-6 py-8 pb-24 bg-[radial-gradient(circle_at_top,_rgba(16,185,129,0.05)_0%,_transparent_50%)]">
      <div className="w-full max-w-sm mx-auto">
        <button
          onClick={() => navigate('/')}
          className="text-zinc-500 hover:text-white mb-8 text-sm flex items-center gap-2 transition-colors uppercase tracking-widest font-medium"
        >
          <span>←</span> Volver
        </button>

        <h1 className="text-3xl font-bold mb-8 text-white tracking-tight">Crear grupo</h1>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-xl mb-6 text-sm backdrop-blur-sm animate-error">
            {error}
          </div>
        )}

        <div className="space-y-6">
          {/* Apodo */}
          <div>
            <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2 ml-1">
              Tu apodo
            </label>
            <input
              type="text"
              value={apodo}
              onChange={(e) => setApodo(e.target.value)}
              placeholder="Ej: Benja"
              className="w-full py-4 px-5 bg-zinc-900/50 border border-white/10 rounded-2xl focus:border-emerald-500/50 focus:outline-none text-white placeholder-zinc-700 transition-colors"
            />
          </div>

          {/* Nombre del grupo */}
          <div>
            <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2 ml-1">
              Nombre del grupo
            </label>
            <input
              type="text"
              value={nombreGrupo}
              onChange={(e) => setNombreGrupo(e.target.value)}
              placeholder="Ej: Los saludables"
              className="w-full py-4 px-5 bg-zinc-900/50 border border-white/10 rounded-2xl focus:border-emerald-500/50 focus:outline-none text-white placeholder-zinc-700 transition-colors"
            />
          </div>

          {/* Hábitos predeterminados */}
          <div>
            <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-3 ml-1">
              Hábitos del grupo
            </label>

            <p className="text-sm text-zinc-400 mb-3">
              Seleccioná un hábito para configurarlo
            </p>

            <div className="grid grid-cols-2 gap-2 mb-4">
              {HABITOS_PREDETERMINADOS.map(h => (
                <button
                  key={h.id}
                  onClick={() => !yaAgregado(h.id) && setHabitoSeleccionadoParaConfig(h)}
                  disabled={yaAgregado(h.id)}
                  className={`p-3 rounded-xl border-2 text-left transition-all ${
                    yaAgregado(h.id)
                      ? 'border-emerald-500/30 bg-emerald-500/5 opacity-50 cursor-not-allowed'
                      : 'border-zinc-700 bg-zinc-900/50 hover:border-emerald-500/30'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-2xl">{h.icon}</span>
                    <span className="font-semibold text-sm text-white">{h.name}</span>
                  </div>
                  <p className="text-xs text-zinc-500">
                    {h.modoAvanzado ? 'Configurable' : `${h.points} pts`}
                  </p>
                </button>
              ))}
            </div>

            <button
              onClick={() => setMostrarCustom(true)}
              className="w-full border-2 border-dashed border-zinc-700 hover:border-emerald-500/50 p-3 rounded-xl text-zinc-500 hover:text-emerald-500 font-semibold text-sm transition-colors"
            >
              + Agregar hábito personalizado
            </button>
          </div>

          {/* Hábitos configurados */}
          {(habitosConfigurados.length > 0 || habitosCustom.length > 0) && (
            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-3 ml-1">
                Hábitos agregados
              </label>

              {habitosConfigurados.length === 0 && habitosCustom.length === 0 ? (
                <p className="text-sm text-zinc-600">
                  Todavía no agregaste ningún hábito.
                </p>
              ) : (
                <div className="space-y-2">
                  {habitosConfigurados.map((habito, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between p-3 bg-emerald-500/5 border border-emerald-500/20 rounded-xl"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{habito.icon}</span>
                        <div>
                          <p className="font-bold text-sm text-white">{habito.name}</p>
                          {getConfigLabel(habito) && (
                            <p className="text-xs text-zinc-400">{getConfigLabel(habito)}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-emerald-500 font-bold text-sm">
                          {habito.points} pts
                        </span>
                        <button
                          onClick={() => setHabitosConfigurados(prev => prev.filter((_, idx) => idx !== i))}
                          className="text-red-500 text-sm"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}

                  {habitosCustom.map((h, i) => (
                    <div key={`custom-${i}`} className="flex items-center justify-between p-3 bg-purple-500/5 border border-purple-500/20 rounded-xl">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{h.icon || '⭐'}</span>
                        <p className="font-bold text-sm text-white">{h.name}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-purple-400 font-bold text-sm">{h.points} pts</span>
                        <button
                          onClick={() => setHabitosCustom(prev => prev.filter((_, idx) => idx !== i))}
                          className="text-red-500 text-sm"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Premio por ronda */}
          <div>
            <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2 ml-1">
              Premio por ronda
            </label>
            <input
              type="text"
              value={premio}
              onChange={(e) => setPremio(e.target.value)}
              placeholder="Ej: El perdedor paga la cena"
              className="w-full py-4 px-5 bg-zinc-900/50 border border-white/10 rounded-2xl focus:border-emerald-500/50 focus:outline-none text-white placeholder-zinc-700 transition-colors"
            />
          </div>

          {/* Premio anual */}
          <div>
            <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2 ml-1">
              Premio anual{' '}
              <span className="text-zinc-600 font-normal lowercase tracking-normal">(opcional)</span>
            </label>
            <input
              type="text"
              value={premioAnual}
              onChange={(e) => setPremioAnual(e.target.value)}
              placeholder="Ej: El perdedor paga un viaje"
              className="w-full py-4 px-5 bg-zinc-900/50 border border-white/10 rounded-2xl focus:border-emerald-500/50 focus:outline-none text-white placeholder-zinc-700 transition-colors"
            />
          </div>

          {/* Frecuencia */}
          <div>
            <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-3 ml-1">
              Frecuencia de ronda
            </label>
            <div className="flex gap-3 bg-zinc-900/50 p-1 rounded-2xl border border-white/5">
              {[
                { value: 'weekly', label: 'Semanal' },
                { value: 'monthly', label: 'Mensual' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setPeriod(opt.value)}
                  className={`flex-1 py-3 rounded-xl text-sm font-bold uppercase tracking-wide transition-all ${period === opt.value
                      ? 'bg-zinc-800 text-white shadow-lg'
                      : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Botón crear */}
          <button
            onClick={handleCrear}
            disabled={loading || !formValido()}
            className="w-full py-4 btn-aesthetic text-lg tracking-wide disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.02] mt-8"
          >
            {loading ? 'Creando...' : 'Crear grupo'}
          </button>
        </div>
      </div>

      {/* Modal configurar hábito predeterminado */}
      {habitoSeleccionadoParaConfig && (
        <ConfigurarHabitoModal
          habito={habitoSeleccionadoParaConfig}
          onConfirmar={(habitoConfig) => {
            setHabitosConfigurados(prev => [...prev, habitoConfig])
            setHabitoSeleccionadoParaConfig(null)
          }}
          onCancelar={() => setHabitoSeleccionadoParaConfig(null)}
        />
      )}

      {/* Modal hábito personalizado */}
      {mostrarCustom && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-6 backdrop-blur-sm">
          <div className="glass-card max-w-md w-full p-6">
            <h3 className="text-xl font-bold mb-4 text-white">Agregar hábito personalizado</h3>

            <div className="space-y-3">
              <div>
                <label className="text-sm font-semibold text-zinc-400">Nombre</label>
                <input
                  type="text"
                  value={nuevoHabito.name}
                  onChange={(e) => setNuevoHabito({...nuevoHabito, name: e.target.value})}
                  placeholder="Ej: Tocar guitarra"
                  className="w-full p-3 bg-zinc-900/50 border border-white/10 rounded-xl mt-1 text-white placeholder-zinc-700 focus:border-emerald-500/50 focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-zinc-400">Emoji</label>
                <input
                  type="text"
                  value={nuevoHabito.icon}
                  onChange={(e) => setNuevoHabito({...nuevoHabito, icon: e.target.value})}
                  placeholder="🎸"
                  className="w-full p-3 bg-zinc-900/50 border border-white/10 rounded-xl mt-1 text-white placeholder-zinc-700 focus:border-emerald-500/50 focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-zinc-400">Puntos</label>
                <select
                  value={nuevoHabito.points}
                  onChange={(e) => setNuevoHabito({...nuevoHabito, points: parseInt(e.target.value)})}
                  className="w-full p-3 bg-zinc-900/50 border border-white/10 rounded-xl mt-1 text-white focus:border-emerald-500/50 focus:outline-none transition-colors"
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
                className="flex-1 py-3 rounded-xl border-2 border-zinc-700 font-semibold text-zinc-400 hover:border-zinc-500 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  if (!nuevoHabito.name.trim()) return
                  setHabitosCustom([...habitosCustom, { ...nuevoHabito, config_mode: 'basic' }])
                  setNuevoHabito({ name: '', icon: '', points: 20 })
                  setMostrarCustom(false)
                }}
                disabled={!nuevoHabito.name.trim()}
                className="flex-1 py-3 rounded-xl bg-emerald-500 text-black font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Agregar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
