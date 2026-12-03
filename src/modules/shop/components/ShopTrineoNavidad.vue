<!-- src/modules/shop/components/ShopTrineoNavidad.vue
     Papá Noel en su trineo con tres renos, cruzando el header de derecha a
     izquierda cada 40 s. Va dentro de la franja recortada de ShopNavidad
     (por detrás de logo y buscador). Dibujo propio, sin imágenes externas. -->
<template>
  <div class="xm-vuelo">
    <svg class="xm-trineo" viewBox="0 0 250 64" aria-hidden="true" focusable="false">
      <!-- riendas -->
      <path d="M44 33 Q 70 28 96 31 Q 122 28 150 36" stroke="#e8c15a" stroke-width="1.2" fill="none" />

      <!-- renos: Rudolph adelante -->
      <g v-for="r in renos" :key="r.x" :transform="`translate(${r.x} ${r.y})`">
        <g class="xm-reno" :style="{ animationDelay: `${r.d}s` }">
          <!-- cuerpo -->
          <ellipse cx="14" cy="22" rx="12" ry="6" fill="#8a5a3c" />
          <!-- patas -->
          <path d="M5 26 L1 34 M9 27 L7 35 M20 27 L24 34 M23 26 L28 32" stroke="#6b4329" stroke-width="2.2" stroke-linecap="round" />
          <!-- cuello y cabeza -->
          <path d="M5 20 Q 1 14 0 10" stroke="#8a5a3c" stroke-width="5" stroke-linecap="round" fill="none" />
          <ellipse cx="-2" cy="9" rx="5" ry="3.6" fill="#8a5a3c" />
          <circle :cx="-7" cy="9.5" r="1.8" :fill="r.rudolph ? '#ff2b2b' : '#3b2416'" />
          <circle cx="-1" cy="7.6" r="0.9" fill="#1a1a1a" />
          <!-- astas -->
          <path d="M0 6 L2 -1 L0 -4 M2 -1 L5 -3 M3 5 L7 0 L6 -3 M7 0 L10 -1" stroke="#c9a26b" stroke-width="1.4" stroke-linecap="round" fill="none" />
          <!-- cola -->
          <circle cx="26" cy="19" r="2" fill="#f3e6d6" />
        </g>
      </g>

      <!-- trineo -->
      <g transform="translate(150 14)">
        <!-- Papá Noel -->
        <g>
          <!-- cuerpo -->
          <path d="M24 30 Q 22 14 34 12 Q 46 14 44 30 Z" fill="#e3262f" stroke="#ffffff" stroke-width="1" />
          <!-- cinturón -->
          <rect x="24" y="21" width="20" height="3" fill="#1d1d1d" />
          <rect x="32" y="20.5" width="4" height="4" rx="0.6" fill="none" stroke="#ffc21a" stroke-width="1" />
          <!-- brazo con las riendas -->
          <path d="M28 20 Q 18 22 6 22" stroke="#d7262e" stroke-width="5" stroke-linecap="round" fill="none" />
          <circle cx="5" cy="22" r="2.6" fill="#2b2b2b" />
          <!-- cara y barba -->
          <circle cx="34" cy="7" r="6" fill="#f6c9a6" />
          <path d="M27 7 Q 27 19 34 20 Q 41 19 41 7 Q 37 12 34 11 Q 31 12 27 7 Z" fill="#ffffff" />
          <circle cx="32" cy="5.5" r="0.9" fill="#2b2b2b" />
          <!-- gorro -->
          <path d="M27 3 Q 30 -7 40 -4 Q 46 -1 46 6 Q 43 1 40 2 Z" fill="#e3262f" stroke="#ffffff" stroke-width="0.8" />
          <circle cx="46" cy="6" r="2.4" fill="#ffffff" />
          <rect x="26" y="1" width="16" height="4" rx="2" fill="#ffffff" />
        </g>
        <!-- bolsa de regalos -->
        <path d="M46 28 Q 44 12 56 10 Q 66 12 64 28 Z" fill="#6d4c2f" />
        <rect x="52" y="6" width="7" height="7" rx="1" fill="#2bb24c" />
        <rect x="54.8" y="6" width="1.4" height="7" fill="#ffc21a" />
        <!-- caja del trineo -->
        <path d="M2 26 L68 26 Q 74 26 72 34 L68 40 L14 40 Q 4 40 2 30 Z" fill="#17703c" stroke="#ffc21a" stroke-width="1.4" />
        <path d="M6 30 L66 30" stroke="#ffc21a" stroke-width="1.6" />
        <!-- patín -->
        <path d="M8 46 L74 46 Q 82 46 82 40" stroke="#e8c15a" stroke-width="2.4" fill="none" stroke-linecap="round" />
        <path d="M20 40 L18 46 M58 40 L60 46" stroke="#e8c15a" stroke-width="2" />
      </g>
    </svg>
  </div>
</template>

<script setup>
const renos = [
  { x: 14, y: 10, d: 0, rudolph: true },
  { x: 58, y: 13, d: 0.18, rudolph: false },
  { x: 102, y: 10, d: 0.36, rudolph: false },
];
</script>

<style scoped>
.xm-vuelo {
  position: absolute;
  top: 2px;
  left: 0;
  width: 130px;
  animation: xm-cruce 40s linear infinite;
  animation-delay: 3s;
  transform: translateX(110vw);
  will-change: transform;
}

.xm-trineo {
  display: block;
  width: 100%;
  height: auto;
  animation: xm-flota 1.4s ease-in-out infinite alternate;
  filter: drop-shadow(0 2px 2px rgba(0, 0, 0, 0.25));
}

.xm-reno {
  animation: xm-galope 0.5s ease-in-out infinite alternate;
}

/* Cruza en los primeros 14 s del ciclo y descansa el resto. */
@keyframes xm-cruce {
  0%   { transform: translateX(110vw); }
  35%  { transform: translateX(-180px); }
  100% { transform: translateX(-180px); }
}

@keyframes xm-flota {
  0%   { transform: translateY(0) rotate(-1.5deg); }
  100% { transform: translateY(5px) rotate(1.5deg); }
}

@keyframes xm-galope {
  0%   { transform: translateY(0); }
  100% { transform: translateY(-2px); }
}

@media (prefers-reduced-motion: reduce) {
  .xm-vuelo { display: none; }
}
</style>
