Antes de arrancar, leé todos los archivos del proyecto actual para entender
la estructura, componentes existentes, estilos y animaciones reales.
Luego creá una carpeta nueva llamada `hackbit-prototipo` en el mismo nivel
que el proyecto actual. Dentro construí el prototipo visual completo como
un proyecto React + Vite independiente, sin tocar nada del proyecto original.
El prototipo debe copiar y elevar la estética real del proyecto —
no inventar un diseño desde cero.
Sos un diseñador UI/UX senior especializado en apps móviles oscuras de alto impacto visual.
Necesito que construyas un prototipo visual completo de una app llamada HACKBIT.
Es solo frontend estático — sin backend, sin Supabase, sin auth, sin APIs. Todo con datos hardcodeados de ejemplo.

---

## QUÉ ES HACKBIT

App móvil de competencia de hábitos entre amigos. Los usuarios forman grupos, definen hábitos, suben fotos como prueba de cumplimiento, y compiten por premios en rondas. Hay un sistema de objeciones: si alguien ve una foto sospechosa puede objetarla, el acusado se defiende, y el objetante resuelve.

---

## STACK

- React + Vite
- Tailwind CSS (solo clases utilitarias + estilos custom en index.css)
- Sin librerías de componentes (NO MUI, NO Chakra, NO shadcn, nada)
- React Router para navegación entre pantallas
- Sin backend, sin fetch, sin llamadas a APIs — todo datos de ejemplo hardcodeados

---

## IDENTIDAD VISUAL

- Fondo base: `#050505` (negro total)
- Color primario: `#10B981` (emerald-500)
- Tipografía: Inter
- Estética: glassmorphism oscuro, brillos emerald, microanimaciones
- Mobile-first, diseñado para 375px+, touch targets mínimo 44px
- Todo el texto en español

### Clases base que deben existir en index.css

```css
.glass-card {
  background: rgba(255,255,255,0.03);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 28px;
}

.btn-aesthetic {
  background: #10B981;
  color: black;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border-radius: 16px;
  box-shadow: 0 0 25px rgba(16,185,129,0.3);
  transition: all 0.2s;
}
.btn-aesthetic:active { transform: scale(0.95); }
Animaciones que deben existir en index.css
* fadeIn + clase .page-enter (0.2s fade + translateY 6px)
* scaleIn + clase .animate-scaleIn (0.3s cubic-bezier scale 0.9→1)
* slideUp + clase .stagger-item con delay calc(var(--i,0)*60ms)
* slam + clase .slam-active (stamp effect: scale 3→0.9→1.05→1)
* successPulse + clase .animate-success (scale 0.8→1.05→1)
* badgePing + clase .animate-badge-ping (pulso infinito)
* celebrate + clase .animate-celebrate (bounce + rotate)
* sheetUp + clase .sheet-enter (translateY 100%→0)
* modalIn + clase .modal-enter (scale 0.95 + translateY 10px → normal)

DATOS DE EJEMPLO (hardcodeados)
Grupo: "Los Pibes" — código: HACK42 — 6 días de racha perfecta Ronda: Semanal, quedan 2 días — Premio: "El que pierde invita a comer" Usuarios:
* Matías (vos) — 85 pts — título "El Constante" — completó hoy
* Facu — 95 pts — completó hoy
* Guille — 70 pts — NO completó hoy
* Sofi — 88 pts — completó hoy
Hábitos:
* 🏋️ Ir al gym — 10 pts — nivel Avanzado
* 📚 Leer 20 min — 5 pts — nivel Básico
* 🥗 Comer sano — 8 pts — nivel Intermedio
Fotos de ejemplo: Usar placeholder images de https://picsum.photos
Disputa activa: Facu objetó la foto de Guille con "Eso no es el gym, es tu casa"

PANTALLAS A CONSTRUIR
1. Login
* Logo Hackbit con glow emerald
* Inputs email + contraseña sobre fondo oscuro con radial gradient emerald sutil arriba
* Botón "Entrar" con .btn-aesthetic
* Link "¿No tenés cuenta? Registrate"
2. Dashboard (pantalla principal)
La más importante — debe transmitir presión social y urgencia.
Header sticky:
* Saludo "Hola, Matías" + badge "Ronda: 2 días restantes"
Bloque 1 — Racha del grupo (hero visual):
* "🔥 Los Pibes — 6 días perfectos"
* "⚠️ Guille todavía no subió — quedan 4hs"
* Si la racha está en riesgo, fondo con tinte rojo/naranja sutil
Bloque 2 — Tu rival:
* Una sola línea: "Facu te lleva 10 puntos. Subió hoy. Vos no."
* Solo aparece si el usuario no subió todos sus hábitos
Bloque 3 — Hábitos de hoy:
* Lista de hábitos con estado (completado/pendiente)
* Botón "Subir prueba" en cada pendiente
Bloque 4 — Ranking:
* Top 4 con tratamiento especial al 1er puesto (glow emerald, fondo emerald/8)
* Barra de progreso proporcional a puntos
Bloque 5 — Disputa pendiente (si existe):
* Card amber: "Facu cuestionó tu evidencia 👀 — Respondé"
Bloque 6 — Actividad reciente:
* Fila horizontal de fotos (picsum.photos) con nombre debajo
3. Completar Hábito
* Info del hábito (nombre, puntos, nivel)
* Zona drop de foto con dashed border (sin foto) / preview (con foto)
* Al "subir foto" usar una imagen de picsum hardcodeada
* Stamp .slam-active sobre la foto al confirmar
* Botón "Completar"
4. Actividad
* Grilla 3 columnas de fotos (picsum.photos)
* Al tocar una foto: modal oscuro con foto grande, info, botón "Objetar"
* Modal con .modal-enter
5. Disputa
* Foto de la completion
* Caja roja con texto de objeción: "Eso no es el gym, es tu casa"
* Caja azul vacía para escribir defensa
* Textarea oscuro + botón "Enviar defensa"
* Si ya hay defensa: botones "Aceptar ✓" / "Rechazar ✗"
6. Info del Grupo
* Nombre grupo + código grande con glow: HACK42
* Botones copiar/compartir
* Lista de hábitos
* Premios (ronda + anual)
* Lista de miembros con puntos
* Botón "Salir del grupo" (destructivo, rojo)
7. Tabla Anual
* Tab selector: Ranking / Heatmap
* Ranking: mismos 4 usuarios con puntos anuales
* Heatmap: grilla de días del año con celdas emerald para días completados

NAVEGACIÓN
Bottom navigation fija con 4 tabs:
* 🏠 Inicio → Dashboard
* 📸 Actividad
* 📊 Anual
* ℹ️ Grupo
Usar React Router. Bottom nav no aparece en Login.

SISTEMA DE DISEÑO (aplicar en todas las pantallas)
Fondo de páginas con scroll:
<div className="min-h-dvh bg-[#050505] text-white">
  <div className="px-4 pt-6 pb-32 space-y-4">...</div>
</div>
Fondo de páginas de auth:
<div className="min-h-dvh bg-[#050505] relative overflow-hidden">
  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-emerald-500/8 blur-[100px] rounded-full pointer-events-none" />
  <div className="relative z-10 min-h-dvh flex flex-col justify-center px-6 py-12">...</div>
</div>
Inputs:
bg-zinc-900/50 border border-white/10 rounded-2xl
text-white placeholder:text-zinc-700
px-4 py-3.5 text-base w-full
focus:border-emerald-500/50 focus:outline-none
focus:shadow-[0_0_0_3px_rgba(16,185,129,0.12)]
transition-all duration-200
Labels:
text-xs font-bold text-zinc-500 uppercase tracking-[0.1em] mb-2 block
Títulos de sección:
text-[10px] font-black uppercase tracking-[0.25em] text-zinc-500 mb-3
Badges de estado:
* Éxito: bg-emerald-500/12 border border-emerald-500/25 text-emerald-400
* Warning: bg-amber-500/12 border border-amber-500/25 text-amber-400
* Error: bg-red-500/12 border border-red-500/25 text-red-400
* Neutral: bg-white/8 border border-white/10 text-zinc-400
BottomNav:
fixed bottom-6 left-4 right-4
bg-zinc-900/80 backdrop-blur-2xl
border border-white/10
rounded-3xl shadow-[0_0_40px_rgba(0,0,0,0.6)]
* Tab activo: text-emerald-400 bg-emerald-500/15 shadow-[0_0_20px_rgba(16,185,129,0.4)] scale-110
* Tab inactivo: text-zinc-600

RESTRICCIONES
* Sin bg-white en ninguna pantalla
* Sin text-gray-* (usar zinc equivalentes)
* Sin librerías externas
* Sin llamadas a APIs
* Todo debe verse bien en 375px de ancho
* Hacer commit al terminar con mensaje "feat: prototipo visual Hackbit"

