import { useState } from 'react'

const calcularPuntosCustom = (config) => {
  if (config.distancia) return Math.round(config.distancia * 10)
  if (config.tiempo) return Math.round(config.tiempo / 2)
  if (config.cantidad) return Math.round(config.cantidad / 100)
  return 20
}

export default function ConfigurarHabitoModal({ habito, onConfirmar, onCancelar }) {
  const [modo, setModo] = useState('basic')
  const [varianteSeleccionada, setVarianteSeleccionada] = useState(null)
  const [opcionSeleccionada, setOpcionSeleccionada] = useState(null)
  const [valorCustom, setValorCustom] = useState('')

  const tieneConfigAvanzada = !!habito.modoAvanzado

  const handleConfirmar = () => {
    if (modo === 'basic') {
      onConfirmar({
        ...habito,
        config_mode: 'basic',
        config_type: null,
        config_value: null
      })
    } else {
      let config = {}

      if (habito.modoAvanzado.tipo === 'multi') {
        config = {
          tipo: varianteSeleccionada.tipo,
          [varianteSeleccionada.tipo]: opcionSeleccionada.value === 'custom'
            ? parseFloat(valorCustom)
            : opcionSeleccionada.value
        }
      } else if (habito.modoAvanzado.tipo === 'frecuencia') {
        config = {
          veces_por_semana: opcionSeleccionada.value
        }
      } else {
        config = {
          [habito.modoAvanzado.tipo]: opcionSeleccionada.value === 'custom'
            ? parseFloat(valorCustom)
            : opcionSeleccionada.value
        }
      }

      // Frecuencia: los puntos son siempre los base del hábito (la frecuencia solo define la meta semanal)
      const esFrecuencia = habito.modoAvanzado.tipo === 'frecuencia'
      const points = esFrecuencia
        ? habito.points
        : opcionSeleccionada.value === 'custom'
          ? calcularPuntosCustom(config)
          : opcionSeleccionada.points

      onConfirmar({
        ...habito,
        config_mode: 'advanced',
        config_type: habito.modoAvanzado.tipo,
        config_value: { ...config, points },
        points
      })
    }
  }

  const opciones = habito.modoAvanzado?.tipo === 'multi'
    ? varianteSeleccionada?.opciones
    : habito.modoAvanzado?.opciones

  const puedeConfirmar = modo === 'basic' ||
    (opcionSeleccionada && (opcionSeleccionada.value !== 'custom' || valorCustom))

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-6 backdrop-blur-sm">
      <div className="glass-card max-w-md w-full p-6 max-h-[80vh] overflow-y-auto">
        <div className="text-center mb-6">
          <div className="text-6xl mb-3">{habito.icon}</div>
          <h2 className="text-2xl font-bold text-white">{habito.name}</h2>
        </div>

        {/* Selector de modo */}
        {tieneConfigAvanzada && (
          <div className="mb-6">
            <p className="text-sm font-semibold text-zinc-400 mb-3">
              ¿Cómo querés configurarlo?
            </p>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setModo('basic')
                  setOpcionSeleccionada(null)
                  setVarianteSeleccionada(null)
                }}
                className={`flex-1 p-4 rounded-xl border-2 transition-all ${
                  modo === 'basic'
                    ? 'border-emerald-500 bg-emerald-500/10'
                    : 'border-zinc-700 bg-zinc-900/50 hover:border-zinc-500'
                }`}
              >
                <div className="text-center">
                  <p className="font-bold text-white mb-1">Básico</p>
                  <p className="text-xs text-zinc-400">
                    Solo marcar como completado
                  </p>
                  <p className="text-sm font-bold text-emerald-500 mt-2">
                    {habito.points} pts
                  </p>
                </div>
              </button>

              <button
                onClick={() => setModo('advanced')}
                className={`flex-1 p-4 rounded-xl border-2 transition-all ${
                  modo === 'advanced'
                    ? 'border-purple-500 bg-purple-500/10'
                    : 'border-zinc-700 bg-zinc-900/50 hover:border-zinc-500'
                }`}
              >
                <div className="text-center">
                  <p className="font-bold text-white mb-1">Avanzado</p>
                  <p className="text-xs text-zinc-400">
                    {habito.modoAvanzado?.tipo === 'frecuencia'
                      ? 'Definí tu meta semanal'
                      : 'Con metas específicas'}
                  </p>
                  <p className="text-xs text-purple-400 mt-2">
                    {habito.modoAvanzado?.tipo === 'frecuencia'
                      ? 'Racha semanal'
                      : 'Más puntos'}
                  </p>
                </div>
              </button>
            </div>
          </div>
        )}

        {/* Configuración avanzada */}
        {modo === 'advanced' && tieneConfigAvanzada && (
          <div className="mb-6">
            {/* Variantes (correr: distancia o tiempo) */}
            {habito.modoAvanzado.tipo === 'multi' && (
              <>
                <p className="text-sm font-semibold text-zinc-400 mb-3">
                  ¿Por distancia o por tiempo?
                </p>
                <div className="flex gap-3 mb-4">
                  {habito.modoAvanzado.variantes.map(variante => (
                    <button
                      key={variante.tipo}
                      onClick={() => {
                        setVarianteSeleccionada(variante)
                        setOpcionSeleccionada(null)
                      }}
                      className={`flex-1 p-3 rounded-xl border-2 transition-all ${
                        varianteSeleccionada?.tipo === variante.tipo
                          ? 'border-purple-500 bg-purple-500/10'
                          : 'border-zinc-700 bg-zinc-900/50 hover:border-zinc-500'
                      }`}
                    >
                      <p className="font-bold text-sm text-white">{variante.label}</p>
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* Opciones */}
            {opciones && (
              <>
                <p className="text-sm font-semibold text-zinc-400 mb-3">
                  {habito.modoAvanzado.tipo === 'frecuencia'
                    ? '¿Cuántas veces por semana?'
                    : 'Elegí tu meta:'}
                </p>
                <div className="space-y-2">
                  {opciones.map(opcion => (
                    <button
                      key={opcion.value}
                      onClick={() => setOpcionSeleccionada(opcion)}
                      className={`w-full p-3 rounded-xl border-2 text-left transition-all ${
                        opcionSeleccionada?.value === opcion.value
                          ? 'border-purple-500 bg-purple-500/10'
                          : 'border-zinc-700 bg-zinc-900/50 hover:border-zinc-500'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-sm text-white">{opcion.label}</span>
                        {opcion.points && (
                          <span className="text-purple-400 font-bold text-sm">
                            {opcion.points} pts
                          </span>
                        )}
                      </div>
                    </button>
                  ))}
                </div>

                {/* Input custom */}
                {opcionSeleccionada?.value === 'custom' && (
                  <div className="mt-4">
                    <label className="text-sm font-semibold text-zinc-400 mb-2 block">
                      Ingresá el valor:
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={valorCustom}
                      onChange={(e) => setValorCustom(e.target.value)}
                      placeholder="Ej: 7.5"
                      className="w-full p-3 bg-zinc-900/50 border border-white/10 rounded-xl text-white placeholder-zinc-700 focus:border-purple-500/50 focus:outline-none transition-colors"
                    />
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* Resumen */}
        <div className="bg-zinc-800/50 border border-white/5 p-4 rounded-xl mb-6">
          <p className="text-xs font-semibold text-zinc-500 mb-2">Resumen:</p>
          <p className="font-bold text-white">
            {habito.icon} {habito.name}
            {modo === 'advanced' && opcionSeleccionada && (
              <>
                {' '}- {opcionSeleccionada.value === 'custom'
                  ? `${valorCustom} ${habito.modoAvanzado.unidad || ''}`
                  : opcionSeleccionada.label}
              </>
            )}
          </p>
          <p className="text-sm text-emerald-500 font-bold mt-1">
            {modo === 'basic'
              ? `${habito.points} puntos`
              : habito.modoAvanzado.tipo === 'frecuencia' && opcionSeleccionada
                ? `${habito.points} puntos por vez`
                : opcionSeleccionada?.points
                  ? `${opcionSeleccionada.points} puntos`
                  : opcionSeleccionada?.value === 'custom' && valorCustom
                    ? `${calcularPuntosCustom({
                        [varianteSeleccionada?.tipo || habito.modoAvanzado.tipo]:
                          parseFloat(valorCustom)
                      })} puntos`
                    : 'Elegí una opción'}
          </p>
          {modo === 'advanced' && habito.modoAvanzado.tipo === 'frecuencia' && opcionSeleccionada && (
            <p className="text-xs text-zinc-400 mt-1">
              Meta: completar {opcionSeleccionada.value} veces en la semana
            </p>
          )}
        </div>

        {/* Botones */}
        <div className="flex gap-3">
          <button
            onClick={onCancelar}
            className="flex-1 py-3 rounded-xl border-2 border-zinc-700 font-semibold text-zinc-400 hover:border-zinc-500 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleConfirmar}
            disabled={!puedeConfirmar}
            className="flex-1 py-3 rounded-xl bg-emerald-500 text-black font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Confirmar
          </button>
        </div>
      </div>
    </div>
  )
}
