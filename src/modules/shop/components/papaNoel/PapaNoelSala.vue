<!-- src/modules/shop/components/papaNoel/PapaNoelSala.vue
     Fondo de la videollamada: la sala de Papá Noel. Pared cálida, ventana con nieve
     que cae, chimenea con fuego que titila y árbol con luces. SVG y CSS propios,
     ids "pns-". Cubre todo el contenedor (preserveAspectRatio slice): en el teléfono
     vertical se ve el centro (ventana y chimenea a los costados, recortadas). -->
<template>
  <div class="pns" aria-hidden="true">
    <svg class="pns-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice">
      <defs>
        <linearGradient id="pns-pared" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#4a1712" />
          <stop offset=".6" stop-color="#6b2418" />
          <stop offset="1" stop-color="#3a120d" />
        </linearGradient>
        <pattern id="pns-papel" width="80" height="80" patternUnits="userSpaceOnUse">
          <path d="M40 8 L48 40 L40 72 L32 40 Z" fill="#ffd27a" opacity=".05" />
          <circle cx="0" cy="0" r="3" fill="#ffd27a" opacity=".05" />
          <circle cx="80" cy="80" r="3" fill="#ffd27a" opacity=".05" />
        </pattern>
        <linearGradient id="pns-piso" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#5a3418" />
          <stop offset="1" stop-color="#2b170a" />
        </linearGradient>
        <linearGradient id="pns-cielo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#0d1b3d" />
          <stop offset="1" stop-color="#2c4a80" />
        </linearGradient>
        <radialGradient id="pns-luz-fuego" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stop-color="#ffb347" stop-opacity=".55" />
          <stop offset="1" stop-color="#ff7a1a" stop-opacity="0" />
        </radialGradient>
        <radialGradient id="pns-calido" cx="0.5" cy="0.62" r="0.7">
          <stop offset="0" stop-color="#ffcf8a" stop-opacity=".22" />
          <stop offset=".6" stop-color="#ff9a3d" stop-opacity=".06" />
          <stop offset="1" stop-color="#000" stop-opacity=".55" />
        </radialGradient>
        <linearGradient id="pns-piedra" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#9a8f86" />
          <stop offset="1" stop-color="#5e544d" />
        </linearGradient>
        <linearGradient id="pns-llama" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stop-color="#ff5a00" />
          <stop offset=".55" stop-color="#ffa21a" />
          <stop offset="1" stop-color="#ffe680" />
        </linearGradient>
        <radialGradient id="pns-arbol" cx="0.5" cy="0.3" r="0.8">
          <stop offset="0" stop-color="#2f8a46" />
          <stop offset="1" stop-color="#0f3b1d" />
        </radialGradient>
        <clipPath id="pns-vidrio"><rect x="150" y="150" width="300" height="340" rx="10" /></clipPath>
      </defs>

      <!-- pared y piso -->
      <rect width="1600" height="900" fill="url(#pns-pared)" />
      <rect width="1600" height="700" fill="url(#pns-papel)" />
      <rect y="560" width="1600" height="16" fill="#2a0e08" opacity=".6" />
      <rect y="690" width="1600" height="210" fill="url(#pns-piso)" />
      <g stroke="#1e0f05" stroke-opacity=".5" stroke-width="2">
        <path d="M0 740 H1600" /><path d="M0 800 H1600" /><path d="M0 860 H1600" />
      </g>
      <!-- alfombra -->
      <ellipse cx="800" cy="820" rx="520" ry="70" fill="#7d1219" />
      <ellipse cx="800" cy="820" rx="480" ry="56" fill="none" stroke="#e0b23c" stroke-opacity=".5" stroke-width="4" stroke-dasharray="14 10" />

      <!-- ventana con nieve -->
      <rect x="136" y="136" width="328" height="368" rx="14" fill="#3a2412" />
      <rect x="150" y="150" width="300" height="340" rx="10" fill="url(#pns-cielo)" />
      <g clip-path="url(#pns-vidrio)">
        <path d="M150 440 Q230 400 310 430 Q380 455 450 420 L450 490 L150 490 Z" fill="#e8f0fa" />
        <path d="M200 430 l20 -60 l20 60 Z M330 440 l16 -48 l16 48 Z" fill="#1d4a2c" />
        <circle cx="390" cy="200" r="22" fill="#fff6d0" opacity=".85" />
        <g class="pns-nieve">
          <circle v-for="c in copos" :key="c.id" :cx="c.x" :cy="c.y" :r="c.r" fill="#fff" :style="c.estilo" />
        </g>
      </g>
      <path d="M300 150 V490 M150 320 H450" stroke="#3a2412" stroke-width="12" />
      <rect x="124" y="496" width="352" height="18" rx="4" fill="#4a2e17" />

      <!-- árbol con luces -->
      <g transform="translate(1320 250)">
        <rect x="-18" y="420" width="36" height="50" fill="#4a2c12" />
        <path d="M0 0 L120 170 L60 170 L160 300 L80 300 L190 440 L-190 440 L-80 300 L-160 300 L-60 170 L-120 170 Z" fill="url(#pns-arbol)" />
        <path d="M0 -36 L10 -8 L40 -8 L16 8 L26 36 L0 18 L-26 36 L-16 8 L-40 -8 L-10 -8 Z" fill="#ffd34d" class="pns-estrella" />
        <g class="pns-luces">
          <circle v-for="l in luces" :key="l.id" :cx="l.x" :cy="l.y" r="7" :fill="l.color" :style="l.estilo" />
        </g>
        <!-- regalos -->
        <rect x="-150" y="420" width="80" height="60" rx="4" fill="#c41e2d" /><rect x="-114" y="420" width="10" height="60" fill="#ffd34d" />
        <rect x="90" y="432" width="64" height="48" rx="4" fill="#1e6fb0" /><rect x="118" y="432" width="9" height="48" fill="#fff" />
      </g>

      <!-- chimenea -->
      <g transform="translate(1000 330)">
        <ellipse cx="80" cy="230" rx="320" ry="200" fill="url(#pns-luz-fuego)" class="pns-brillo" />
        <rect x="-150" y="0" width="460" height="40" rx="6" fill="#6e4a2a" />
        <rect x="-130" y="40" width="420" height="320" fill="url(#pns-piedra)" />
        <g fill="#000" opacity=".12">
          <rect x="-130" y="90" width="420" height="4" /><rect x="-130" y="150" width="420" height="4" /><rect x="-130" y="210" width="420" height="4" />
        </g>
        <path d="M-50 360 L-50 170 Q80 90 210 170 L210 360 Z" fill="#170a05" />
        <!-- fuego -->
        <g class="pns-fuego" transform="translate(80 350)">
          <path class="pns-llama pns-llama--1" d="M-90 0 Q-100 -70 -60 -110 Q-50 -60 -30 -50 Q-30 -120 10 -160 Q10 -90 40 -80 Q50 -120 80 -130 Q100 -60 90 0 Z" fill="url(#pns-llama)" />
          <path class="pns-llama pns-llama--2" d="M-60 0 Q-60 -50 -30 -80 Q-20 -40 0 -40 Q10 -90 40 -110 Q40 -50 60 -40 Q70 -20 60 0 Z" fill="#ffcf4d" opacity=".9" />
          <path class="pns-llama pns-llama--3" d="M-30 0 Q-30 -30 -10 -50 Q0 -20 10 -30 Q20 -60 34 -64 Q36 -20 30 0 Z" fill="#fff3b0" />
          <rect x="-100" y="-6" width="200" height="22" rx="10" fill="#4a2c12" />
          <rect x="-80" y="-16" width="160" height="18" rx="9" fill="#5e3a1a" transform="rotate(-6)" />
        </g>
        <!-- medias -->
        <path d="M-80 40 v50 q0 20 -24 24 q-20 2 -18 -14 q4 -10 22 -12 v-48 z" fill="#c41e2d" />
        <rect x="-86" y="34" width="28" height="12" rx="4" fill="#fff" />
        <path d="M240 40 v50 q0 20 -24 24 q-20 2 -18 -14 q4 -10 22 -12 v-48 z" fill="#2f8a46" />
        <rect x="234" y="34" width="28" height="12" rx="4" fill="#fff" />
      </g>

      <!-- luz cálida general y viñeta -->
      <rect width="1600" height="900" fill="url(#pns-calido)" />
    </svg>
  </div>
</template>

<script setup>
// Copos y luces se generan una vez (posiciones fijas, animación por CSS).
const copos = Array.from({ length: 40 }, (_, i) => {
  const x = 150 + Math.random() * 300;
  const r = 1.5 + Math.random() * 2.5;
  const dur = 5 + Math.random() * 6;
  return {
    id: i,
    x: x.toFixed(1),
    y: 120,
    r: r.toFixed(1),
    estilo: `animation-duration:${dur.toFixed(1)}s;animation-delay:-${(Math.random() * dur).toFixed(1)}s;--deriva:${(Math.random() * 30 - 15).toFixed(0)}px`,
  };
});

const colores = ["#ffd34d", "#ff4d4d", "#6fc3ff", "#ffffff", "#ff9a3d"];
const luces = [];
let k = 0;
for (const [y, ancho] of [[120, 60], [200, 110], [270, 120], [350, 150], [410, 170]]) {
  const n = Math.round(ancho / 26);
  for (let j = 0; j <= n; j++) {
    const x = -ancho + (2 * ancho * j) / n;
    luces.push({
      id: k,
      x: x.toFixed(0),
      y: (y + Math.sin(j) * 6).toFixed(0),
      color: colores[k % colores.length],
      estilo: `animation-delay:-${(Math.random() * 2.4).toFixed(2)}s`,
    });
    k++;
  }
}
</script>

<style scoped>
.pns {
  position: absolute;
  inset: 0;
  overflow: hidden;
  background: #3a120d;
}
.pns-svg {
  width: 100%;
  height: 100%;
  display: block;
}
.pns-nieve circle {
  animation: pns-cae linear infinite;
}
@keyframes pns-cae {
  from {
    transform: translate(0, 0);
  }
  to {
    transform: translate(var(--deriva), 400px);
  }
}
.pns-luces circle {
  animation: pns-titila 2.4s ease-in-out infinite;
}
@keyframes pns-titila {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.35;
  }
}
.pns-estrella {
  animation: pns-titila 3s ease-in-out infinite;
}
.pns-llama {
  transform-box: fill-box;
  transform-origin: 50% 100%;
  animation: pns-llama 0.9s ease-in-out infinite alternate;
}
.pns-llama--2 {
  animation-duration: 0.7s;
  animation-delay: -0.3s;
}
.pns-llama--3 {
  animation-duration: 0.5s;
  animation-delay: -0.2s;
}
@keyframes pns-llama {
  0% {
    transform: scale(1, 1) skewX(0deg);
  }
  35% {
    transform: scale(0.96, 1.08) skewX(2deg);
  }
  70% {
    transform: scale(1.03, 0.94) skewX(-2deg);
  }
  100% {
    transform: scale(0.98, 1.05) skewX(1deg);
  }
}
.pns-brillo {
  animation: pns-brillo 1.3s ease-in-out infinite alternate;
}
@keyframes pns-brillo {
  from {
    opacity: 0.75;
  }
  to {
    opacity: 1;
  }
}
@media (prefers-reduced-motion: reduce) {
  .pns-nieve circle,
  .pns-luces circle,
  .pns-estrella,
  .pns-llama,
  .pns-brillo {
    animation: none;
  }
}
</style>
