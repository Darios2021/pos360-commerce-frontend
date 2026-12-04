<!-- src/modules/shop/components/ShopTrineoNavidad.vue
     Modo navidad: Papá Noel en su trineo con regalos, tirado por dos renos
     (Rudolph adelante), volando sobre el banner de izquierda a derecha cada
     30 s. Las patas galopan y el trineo se mece. Dibujo SVG propio con volumen
     (ids con prefijo xmt-). Lo monta ShopNavidad dentro de su zona (header +
     hero), justo debajo del header: no desborda ni recibe clics. -->
<template>
  <div class="xmt-pista" aria-hidden="true">
    <div class="xmt-viaje">
      <svg class="xmt-vuelo" viewBox="-6 -24 300 110" focusable="false">
        <defs>
          <linearGradient id="xmt-rojo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#ff4a3d" /><stop offset=".5" stop-color="#d8101c" /><stop offset="1" stop-color="#7a000a" />
          </linearGradient>
          <linearGradient id="xmt-oro" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#fff4b8" /><stop offset=".5" stop-color="#f2b705" /><stop offset="1" stop-color="#8a5a00" />
          </linearGradient>
          <linearGradient id="xmt-pelo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#b47a50" /><stop offset=".6" stop-color="#8a5634" /><stop offset="1" stop-color="#5c361e" />
          </linearGradient>
          <linearGradient id="xmt-asta" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#f3dfb8" /><stop offset="1" stop-color="#b8915c" />
          </linearGradient>
          <radialGradient id="xmt-piel" cx=".4" cy=".35" r=".65">
            <stop offset="0" stop-color="#ffe2cc" /><stop offset="1" stop-color="#e0a084" />
          </radialGradient>
          <linearGradient id="xmt-blanco" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#ffffff" /><stop offset=".7" stop-color="#eef2f6" /><stop offset="1" stop-color="#b9c4d1" />
          </linearGradient>
          <linearGradient id="xmt-bolsa" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#a5764c" /><stop offset="1" stop-color="#5e3d22" />
          </linearGradient>
          <radialGradient id="xmt-nariz" cx=".4" cy=".35" r=".7">
            <stop offset="0" stop-color="#ff8a80" /><stop offset=".6" stop-color="#ff1a1a" /><stop offset="1" stop-color="#a80000" />
          </radialGradient>
          <filter id="xmt-brillo" x="-200%" y="-200%" width="500%" height="500%">
            <feGaussianBlur stdDeviation="2.4" />
          </filter>
        </defs>

        <!-- riendas -->
        <path d="M96 32 Q 132 30 166 26 Q 200 24 234 24" stroke="url(#xmt-oro)" stroke-width="1.6" fill="none" />

        <!-- trineo -->
        <g class="xmt-trineo">
          <!-- bolsa con regalos (atrás) -->
          <path d="M6 40 Q 2 14 22 10 Q 38 12 36 40 Z" fill="url(#xmt-bolsa)" />
          <rect x="10" y="2" width="12" height="12" rx="1.5" fill="url(#xmt-rojo)" />
          <rect x="15" y="2" width="2.4" height="12" fill="url(#xmt-oro)" />
          <rect x="22" y="-2" width="11" height="14" rx="1.5" fill="url(#xmt-oro)" />
          <rect x="26.5" y="-2" width="2.2" height="14" fill="url(#xmt-rojo)" />

          <!-- Papá Noel -->
          <path d="M40 50 Q 40 26 58 24 Q 74 26 74 50 Z" fill="url(#xmt-rojo)" />
          <path d="M66 34 Q 80 36 94 31" stroke="url(#xmt-rojo)" stroke-width="7" stroke-linecap="round" fill="none" />
          <circle cx="96" cy="31" r="4.2" fill="#1c1c1c" />
          <circle cx="60" cy="16" r="9" fill="url(#xmt-piel)" />
          <path d="M51 16 Q 51 30 60 32 Q 69 30 69 16 Q 65 22 60 21 Q 55 22 51 16 Z" fill="url(#xmt-blanco)" />
          <circle cx="63" cy="18" r="1.8" fill="#ef9f86" />
          <circle cx="62" cy="13" r="1" fill="#2a1d18" />
          <path d="M51 10 Q 46 -2 34 2 Q 28 4 26 10 Q 36 6 42 12 Z" fill="url(#xmt-rojo)" />
          <circle cx="26" cy="11" r="3.2" fill="url(#xmt-blanco)" />
          <rect x="49" y="7" width="22" height="5" rx="2.5" fill="url(#xmt-blanco)" />

          <!-- caja del trineo -->
          <path d="M2 30 Q 0 62 18 64 L 86 64 Q 100 62 104 44 Q 106 36 98 38 Q 92 48 80 48 L 30 48 Q 22 34 24 22 Q 10 18 2 30 Z" fill="url(#xmt-rojo)" />
          <path d="M2 30 Q 10 18 24 22 Q 22 34 30 48 L 80 48 Q 92 48 98 38 Q 106 36 104 44" stroke="url(#xmt-oro)" stroke-width="2.6" fill="none" stroke-linejoin="round" />
          <path d="M18 56 Q 30 50 42 56 Q 54 62 66 56 Q 76 51 86 56" stroke="url(#xmt-oro)" stroke-width="1.6" fill="none" opacity=".9" />
          <path d="M8 34 Q 10 52 22 58" stroke="#ff8a80" stroke-width="2" fill="none" opacity=".45" stroke-linecap="round" />

          <!-- patín -->
          <path d="M24 64 L22 74 M76 64 L78 74" stroke="url(#xmt-oro)" stroke-width="2.6" />
          <path d="M2 74 L96 74 Q 112 74 112 62 Q 112 55 105 57" stroke="url(#xmt-oro)" stroke-width="3.4" fill="none" stroke-linecap="round" />
        </g>

        <!-- renos: el segundo es Rudolph, adelante -->
        <g v-for="r in renos" :key="r.x" :transform="`translate(${r.x} ${r.y})`">
          <g class="xmt-reno" :style="{ animationDelay: `${r.d}s` }">
            <!-- patas traseras -->
            <g class="xmt-patas xmt-patas--atras" :style="{ animationDelay: `${r.d}s` }">
              <path d="M12 34 L6 48 L1 56 M18 36 L16 50 L21 58" stroke="#5c361e" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none" />
            </g>
            <!-- patas delanteras -->
            <g class="xmt-patas xmt-patas--adelante" :style="{ animationDelay: `${r.d}s` }">
              <path d="M44 34 L51 46 L59 50 M50 33 L53 48 L49 58" stroke="#5c361e" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none" />
            </g>
            <!-- cuerpo -->
            <circle cx="7" cy="26" r="3.4" fill="#f3e6d6" />
            <ellipse cx="30" cy="30" rx="23" ry="11" fill="url(#xmt-pelo)" />
            <ellipse cx="30" cy="36" rx="15" ry="4.5" fill="#e2c19c" opacity=".55" />
            <ellipse cx="24" cy="24" rx="12" ry="3" fill="#fff" opacity=".15" />
            <!-- arnés -->
            <path d="M26 19 Q 30 30 27 41" stroke="url(#xmt-rojo)" stroke-width="4.5" fill="none" />
            <circle cx="28" cy="31" r="2.4" fill="url(#xmt-oro)" />
            <!-- cuello y cabeza -->
            <path d="M44 26 Q 52 18 54 8" stroke="url(#xmt-pelo)" stroke-width="10" stroke-linecap="round" fill="none" />
            <path d="M47 24 Q 54 26 56 16" stroke="url(#xmt-rojo)" stroke-width="3.2" fill="none" />
            <circle cx="52" cy="25" r="2.4" fill="url(#xmt-oro)" />
            <ellipse cx="60" cy="7" rx="9.5" ry="6.5" fill="url(#xmt-pelo)" transform="rotate(14 60 7)" />
            <ellipse cx="67" cy="10" rx="5.5" ry="4.2" fill="#c99467" />
            <path d="M53 2 L46 -3 L51 5 Z" fill="#8a5634" />
            <circle cx="59.5" cy="4" r="1.5" fill="#1a1a1a" /><circle cx="60" cy="3.5" r=".5" fill="#fff" />
            <!-- astas -->
            <path d="M56 0 L54 -10 L50 -15 M54 -10 L58 -17 M60 0 L64 -9 L62 -16 M64 -9 L70 -12" stroke="url(#xmt-asta)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none" />
            <!-- nariz -->
            <template v-if="r.rudolph">
              <circle cx="72" cy="10" r="6" fill="#ff2b2b" opacity=".7" filter="url(#xmt-brillo)" class="xmt-luz" />
              <circle cx="72" cy="10" r="3.2" fill="url(#xmt-nariz)" />
            </template>
            <circle v-else cx="72" cy="10" r="2.6" fill="#3b2416" />
          </g>
        </g>
      </svg>
    </div>
  </div>
</template>

<script setup>
const renos = [
  { x: 132, y: -4, d: 0, rudolph: false },
  { x: 200, y: -6, d: 0.16, rudolph: true },
];
</script>

<style scoped>
/* Arranca justo debajo del header (ShopNavidad publica su alto en --xm-header). */
.xmt-pista {
  position: absolute;
  left: 0;
  right: 0;
  top: calc(var(--xm-header, 120px) + 18px);
  height: 120px;
  pointer-events: none;
}

/* Cruza en los primeros 13 s de cada ciclo de 30 s, subiendo un poco. */
.xmt-viaje {
  position: absolute;
  top: 30px;
  left: 0;
  width: 240px;
  transform: translate(-280px, 30px);
  animation: xmt-cruce 30s linear infinite;
  animation-delay: 2s;
  will-change: transform;
}

@keyframes xmt-cruce {
  0%   { transform: translate(-280px, 34px); }
  43%  { transform: translate(calc(100vw + 30px), -18px); }
  100% { transform: translate(calc(100vw + 30px), -18px); }
}

.xmt-vuelo {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
  filter: drop-shadow(0 6px 8px rgba(0, 0, 0, 0.35));
  animation: xmt-mece 1.6s ease-in-out infinite alternate;
}

@keyframes xmt-mece {
  0%   { transform: translateY(0) rotate(-2deg); }
  100% { transform: translateY(-6px) rotate(1deg); }
}

.xmt-trineo {
  animation: xmt-mece-trineo 1.6s ease-in-out infinite alternate;
  transform-origin: 60px 50px;
}

@keyframes xmt-mece-trineo {
  0%   { transform: rotate(1.5deg); }
  100% { transform: rotate(-1.5deg); }
}

.xmt-reno {
  animation: xmt-salto 0.5s ease-in-out infinite alternate;
}

@keyframes xmt-salto {
  0%   { transform: translateY(0); }
  100% { transform: translateY(-3px); }
}

.xmt-patas {
  animation: xmt-galope 0.5s ease-in-out infinite alternate;
}
.xmt-patas--atras    { transform-origin: 15px 34px; }
.xmt-patas--adelante { transform-origin: 47px 34px; animation-direction: alternate-reverse; }

@keyframes xmt-galope {
  0%   { transform: rotate(-16deg); }
  100% { transform: rotate(16deg); }
}

.xmt-luz {
  animation: xmt-titila 0.9s ease-in-out infinite alternate;
}

@keyframes xmt-titila {
  0%   { opacity: 0.35; }
  100% { opacity: 0.9; }
}

@media (max-width: 600px) {
  .xmt-pista { top: calc(var(--xm-header, 100px) + 8px); height: 90px; }
  .xmt-viaje { width: 160px; top: 20px; }
}

@media (prefers-reduced-motion: reduce) {
  .xmt-pista { display: none; }
}
</style>
