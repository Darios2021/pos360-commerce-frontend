<!-- src/modules/shop/components/ShopNavidadFlotantes.vue
     Modo navidad: decoración flotante en los márgenes de la tienda.
     - Esferas, bastones y moños rojos colgando a los costados, saliendo de atrás del header
       (z-index 50, el header es 60) y balanceándose.
     - Papá Noel saludando, flotando en el margen izquierdo, por encima de la
       burbuja del chat.
     Fijo a la ventana, no recibe clics y no toca el diseño de la página. Solo en
     pantallas con margen libre a los costados (>= 1380 px); en el teléfono no se
     muestra. Lo monta ShopLayout; cuándo se muestra: utils/navidad.js. -->
<template>
  <div class="xmf" aria-hidden="true">
    <div v-for="lado in ['izq', 'der']" :key="lado" class="xmf-lado" :class="`xmf-lado--${lado}`">
      <div
        v-for="a in adornos[lado]"
        :key="a.x"
        class="xmf-adorno"
        :style="{ left: `${a.x}px`, animationDuration: `${a.vaiven}s`, animationDelay: `${a.desfase}s` }"
      >
        <svg :width="40" :height="a.largo + 44" :viewBox="`0 0 40 ${a.largo + 44}`" focusable="false">
          <line x1="20" y1="0" x2="20" :y2="a.largo" class="xmf-hilo" />

          <!-- bastón rojo y blanco -->
          <g v-if="a.tipo === 'baston'" :transform="`translate(20 ${a.largo})`">
            <path d="M-6 40 L-6 12 Q -6 2 3 2 Q 12 2 12 11" stroke="#ffffff" stroke-width="7" stroke-linecap="round" fill="none" />
            <path
              d="M-6 40 L-6 12 Q -6 2 3 2 Q 12 2 12 11"
              stroke="#d7262e"
              stroke-width="7"
              stroke-linecap="round"
              stroke-dasharray="5 5"
              fill="none"
            />
          </g>

          <!-- moño rojo -->
          <g v-else-if="a.tipo === 'mono'" :transform="`translate(20 ${a.largo + 12})`">
            <path d="M0 0 Q -16 -14 -17 -2 Q -16 9 0 0 Z" fill="#d7262e" />
            <path d="M0 0 Q 16 -14 17 -2 Q 16 9 0 0 Z" fill="#d7262e" />
            <path d="M0 0 Q -9 -7 -11 -2" stroke="#a8141b" stroke-width="1.4" fill="none" />
            <path d="M0 0 Q 9 -7 11 -2" stroke="#a8141b" stroke-width="1.4" fill="none" />
            <path d="M-2 2 L-8 20 L-4 18 L-3 22 Z" fill="#b3141c" />
            <path d="M2 2 L8 20 L4 18 L3 22 Z" fill="#b3141c" />
            <circle cx="0" cy="0" r="4" fill="#b3141c" />
          </g>

          <template v-else>
            <rect x="15" :y="a.largo" width="10" height="7" rx="1.5" fill="#c9a24a" />
            <circle cx="20" :cy="a.largo + 7" r="2.2" fill="none" stroke="#c9a24a" stroke-width="1.2" />
            <circle cx="20" :cy="a.largo + 24" :r="a.radio" :fill="a.color" />
            <!-- franja -->
            <path
              :d="`M ${20 - a.radio + 1} ${a.largo + 26} Q 20 ${a.largo + 31} ${20 + a.radio - 1} ${a.largo + 26}`"
              stroke="rgba(255,255,255,0.75)"
              stroke-width="2.2"
              fill="none"
            />
            <!-- brillo -->
            <ellipse :cx="20 - a.radio * 0.38" :cy="a.largo + 24 - a.radio * 0.4" :rx="a.radio * 0.28" :ry="a.radio * 0.18" fill="rgba(255,255,255,0.55)" transform-origin="center" />
          </template>
        </svg>
      </div>
    </div>

    <!-- Papá Noel saludando -->
    <div class="xmf-noel">
      <svg viewBox="0 0 120 150" focusable="false">
        <!-- brazo que saluda (detrás del cuerpo) -->
        <g class="xmf-saludo">
          <path d="M84 88 Q 100 74 104 56" stroke="#e3262f" stroke-width="12" stroke-linecap="round" fill="none" />
          <rect x="94" y="56" width="18" height="6" rx="3" fill="#ffffff" transform="rotate(-20 103 59)" />
          <circle cx="105" cy="50" r="7" fill="#2b2b2b" />
        </g>
        <!-- cuerpo -->
        <path d="M30 142 Q 26 82 60 74 Q 94 82 90 142 Z" fill="#e3262f" />
        <rect x="56" y="78" width="8" height="60" fill="#ffffff" />
        <rect x="28" y="110" width="64" height="8" fill="#1d1d1d" />
        <rect x="54" y="108" width="12" height="12" rx="2" fill="none" stroke="#f2b705" stroke-width="2.4" />
        <rect x="26" y="134" width="68" height="12" rx="6" fill="#ffffff" />
        <!-- brazo quieto -->
        <path d="M36 88 Q 26 102 24 118" stroke="#e3262f" stroke-width="12" stroke-linecap="round" fill="none" />
        <circle cx="24" cy="122" r="7" fill="#2b2b2b" />
        <!-- cara -->
        <circle cx="60" cy="52" r="20" fill="#f6c9a6" />
        <path d="M40 50 Q 40 86 60 90 Q 80 86 80 50 Q 72 63 60 61 Q 48 63 40 50 Z" fill="#ffffff" />
        <ellipse cx="53" cy="61" rx="7" ry="4" fill="#ffffff" />
        <ellipse cx="67" cy="61" rx="7" ry="4" fill="#ffffff" />
        <circle cx="60" cy="57" r="3.6" fill="#ef9f86" />
        <circle cx="53" cy="48" r="2" fill="#2b2b2b" />
        <circle cx="67" cy="48" r="2" fill="#2b2b2b" />
        <circle cx="47" cy="55" r="3" fill="#f3a7a0" opacity="0.6" />
        <circle cx="73" cy="55" r="3" fill="#f3a7a0" opacity="0.6" />
        <!-- gorro -->
        <path d="M38 38 Q 44 8 70 10 Q 94 14 98 42 Q 88 28 78 30 Z" fill="#e3262f" />
        <rect x="35" y="32" width="50" height="11" rx="5.5" fill="#ffffff" />
        <circle cx="98" cy="43" r="6.5" fill="#ffffff" />
      </svg>
    </div>
  </div>
</template>

<script setup>
// largo: cuánto cuelga el hilo desde el borde superior de la ventana (el header
// mide ~122 px, así que todo lo que cuelga menos queda tapado por él).
// Todo en rojo: esferas en tres tonos, bastones rojo y blanco y moños.
const ROJO = "#d7262e";
const BORRAVINO = "#a8141b";
const CORAL = "#ec4048";
const adornos = {
  izq: [
    { x: 18, largo: 170, radio: 14, color: ROJO, tipo: "esfera", vaiven: 4.2, desfase: 0 },
    { x: 58, largo: 250, radio: 17, color: BORRAVINO, tipo: "esfera", vaiven: 5.1, desfase: -1.3 },
    { x: 98, largo: 190, radio: 0, color: "", tipo: "baston", vaiven: 4.6, desfase: -2.1 },
    { x: 128, largo: 140, radio: 0, color: "", tipo: "mono", vaiven: 4.4, desfase: -0.9 },
  ],
  der: [
    { x: 0, largo: 150, radio: 0, color: "", tipo: "mono", vaiven: 4.3, desfase: -1.5 },
    { x: 30, largo: 215, radio: 0, color: "", tipo: "baston", vaiven: 4.8, desfase: -0.7 },
    { x: 68, largo: 160, radio: 15, color: CORAL, tipo: "esfera", vaiven: 4.0, desfase: -1.8 },
    { x: 104, largo: 270, radio: 16, color: ROJO, tipo: "esfera", vaiven: 5.4, desfase: -0.4 },
  ],
};
</script>

<style scoped>
.xmf {
  display: none;
}

/* Solo con margen libre a los costados del contenido */
@media (min-width: 1380px) {
  .xmf {
    display: block;
  }
}

.xmf-lado {
  position: fixed;
  top: 0;
  width: 160px;
  height: 0;
  z-index: 50; /* debajo del header (60), diálogos y menús */
  pointer-events: none;
}
.xmf-lado--izq { left: 6px; }
.xmf-lado--der { right: 14px; }

.xmf-adorno {
  position: absolute;
  top: 0;
  transform-origin: 20px 0;
  animation-name: xmf-vaiven;
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
  animation-direction: alternate;
  filter: drop-shadow(0 3px 4px rgba(0, 0, 0, 0.22));
}

.xmf-adorno svg {
  display: block;
  overflow: visible;
}

.xmf-hilo {
  stroke: #b8a27a;
  stroke-width: 1.2;
}

@keyframes xmf-vaiven {
  0%   { transform: rotate(-5deg); }
  100% { transform: rotate(5deg); }
}

.xmf-noel {
  position: fixed;
  left: 22px;
  bottom: 96px; /* por encima de la burbuja del chat */
  width: 104px;
  z-index: 50;
  pointer-events: none;
  animation: xmf-flota 3.2s ease-in-out infinite alternate;
  filter: drop-shadow(0 6px 8px rgba(0, 0, 0, 0.25));
}

.xmf-noel svg {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
}

.xmf-saludo {
  transform-origin: 84px 88px;
  animation: xmf-saluda 0.9s ease-in-out infinite alternate;
}

@keyframes xmf-flota {
  0%   { transform: translateY(0) rotate(-2deg); }
  100% { transform: translateY(-10px) rotate(2deg); }
}

@keyframes xmf-saluda {
  0%   { transform: rotate(-12deg); }
  100% { transform: rotate(14deg); }
}

@media (prefers-reduced-motion: reduce) {
  .xmf-adorno,
  .xmf-noel,
  .xmf-saludo {
    animation: none;
  }
}
</style>
