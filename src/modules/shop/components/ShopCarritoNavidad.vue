<!-- src/modules/shop/components/ShopCarritoNavidad.vue
     Modo navidad: carrito de compras cargado de regalos que cruza el banner
     principal de izquierda a derecha cada 30 s, con las ruedas girando y un
     rebote leve. Dibujo SVG propio (ids con prefijo xmc-). Lo monta ShopNavidad
     dentro de su zona recortada (header + hero): no desborda ni recibe clics. -->
<template>
  <div class="xmc-pista" aria-hidden="true">
    <div class="xmc-viaje">
      <svg class="xmc-carro" viewBox="0 0 170 120" focusable="false">
        <defs>
          <linearGradient id="xmc-rojo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#ff4a3d" /><stop offset=".5" stop-color="#d8101c" /><stop offset="1" stop-color="#7a000a" />
          </linearGradient>
          <linearGradient id="xmc-rojoLado" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stop-color="#a8000e" /><stop offset="1" stop-color="#e3101c" />
          </linearGradient>
          <linearGradient id="xmc-oro" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#fff4b8" /><stop offset=".5" stop-color="#f2b705" /><stop offset="1" stop-color="#8a5a00" />
          </linearGradient>
          <linearGradient id="xmc-blanco" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#ffffff" /><stop offset=".6" stop-color="#e9edf2" /><stop offset="1" stop-color="#aeb8c4" />
          </linearGradient>
          <linearGradient id="xmc-metal" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#f4f6f8" /><stop offset=".5" stop-color="#b9c2cc" /><stop offset="1" stop-color="#6b7683" />
          </linearGradient>
          <linearGradient id="xmc-canasto" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#e8ecf1" stop-opacity=".95" /><stop offset="1" stop-color="#9aa6b3" stop-opacity=".95" />
          </linearGradient>
          <radialGradient id="xmc-rueda" cx=".38" cy=".35" r=".7">
            <stop offset="0" stop-color="#5a5a5a" /><stop offset="1" stop-color="#101010" />
          </radialGradient>
          <filter id="xmc-dif"><feGaussianBlur stdDeviation="1.4" /></filter>
        </defs>

        <!-- sombra en el piso -->
        <ellipse cx="88" cy="114" rx="62" ry="4" fill="#000" opacity=".28" filter="url(#xmc-dif)" />

        <!-- regalos (detrás del frente del canasto) -->
        <g class="xmc-regalos">
          <!-- regalo rojo con cinta dorada -->
          <g transform="translate(46 22)">
            <path d="M0 6 L8 0 L42 0 L34 6 Z" fill="#ff6b5f" />
            <path d="M34 6 L42 0 L42 34 L34 40 Z" fill="url(#xmc-rojoLado)" />
            <rect x="0" y="6" width="34" height="34" fill="url(#xmc-rojo)" />
            <rect x="14" y="6" width="6" height="34" fill="url(#xmc-oro)" />
            <rect x="0" y="20" width="34" height="6" fill="url(#xmc-oro)" />
            <path d="M17 6 C 8 -8 -2 0 10 4 Z M17 6 C 26 -8 36 0 24 4 Z" fill="url(#xmc-oro)" />
          </g>
          <!-- regalo dorado con cinta roja, más alto -->
          <g transform="translate(84 4)">
            <path d="M0 6 L7 0 L35 0 L28 6 Z" fill="#fff1a8" />
            <path d="M28 6 L35 0 L35 52 L28 58 Z" fill="#b07a00" />
            <rect x="0" y="6" width="28" height="52" fill="url(#xmc-oro)" />
            <rect x="11" y="6" width="6" height="52" fill="url(#xmc-rojo)" />
            <path d="M14 6 C 4 -8 -4 2 8 4 Z M14 6 C 24 -8 32 2 20 4 Z" fill="url(#xmc-rojo)" />
          </g>
          <!-- regalo blanco con cinta roja -->
          <g transform="translate(112 30)">
            <path d="M0 5 L6 0 L30 0 L24 5 Z" fill="#ffffff" />
            <path d="M24 5 L30 0 L30 28 L24 33 Z" fill="#c3ccd6" />
            <rect x="0" y="5" width="24" height="28" fill="url(#xmc-blanco)" />
            <rect x="9.5" y="5" width="5" height="28" fill="url(#xmc-rojo)" />
            <rect x="0" y="16" width="24" height="5" fill="url(#xmc-rojo)" />
          </g>
        </g>

        <!-- canasto -->
        <path d="M30 52 L150 52 L138 92 L44 92 Z" fill="url(#xmc-canasto)" />
        <g stroke="#7d8896" stroke-width="1.2" opacity=".7">
          <path d="M52 52 L56 92 M74 52 L76 92 M96 52 L96 92 M118 52 L116 92 M138 52 L130 92" />
          <path d="M33 62 L147 62 M36 72 L144 72 M39 82 L141 82" />
        </g>
        <rect x="27" y="48" width="126" height="7" rx="3.5" fill="url(#xmc-metal)" />
        <path d="M34 50 L146 50" stroke="#fff" stroke-width="1.2" opacity=".8" />

        <!-- manija (atrás, a la izquierda: el carrito avanza a la derecha) -->
        <path d="M30 52 L18 26 L6 26" stroke="url(#xmc-metal)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none" />
        <rect x="0" y="22" width="14" height="8" rx="4" fill="url(#xmc-rojo)" />

        <!-- chasis -->
        <path d="M44 92 L40 100 L140 100 M138 92 L136 100" stroke="url(#xmc-metal)" stroke-width="4" stroke-linecap="round" fill="none" />

        <!-- ruedas -->
        <g class="xmc-rueda" style="transform-origin: 54px 106px">
          <circle cx="54" cy="106" r="8" fill="url(#xmc-rueda)" />
          <path d="M54 99 V113 M47 106 H61" stroke="#9aa6b3" stroke-width="1.6" />
          <circle cx="54" cy="106" r="2.4" fill="#d7dde5" />
        </g>
        <g class="xmc-rueda" style="transform-origin: 126px 106px">
          <circle cx="126" cy="106" r="8" fill="url(#xmc-rueda)" />
          <path d="M126 99 V113 M119 106 H133" stroke="#9aa6b3" stroke-width="1.6" />
          <circle cx="126" cy="106" r="2.4" fill="#d7dde5" />
        </g>
      </svg>
    </div>
  </div>
</template>

<style scoped>
/* Franja inferior de la zona: el carrito anda por el borde de abajo del banner. */
.xmc-pista {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 14px;
  height: 90px;
  pointer-events: none;
}

/* Cruza en los primeros 14 s de cada ciclo de 30 s y espera fuera de vista. */
.xmc-viaje {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 128px;
  transform: translateX(-160px);
  animation: xmc-cruce 30s linear infinite;
  animation-delay: 2s;
  will-change: transform;
}

@keyframes xmc-cruce {
  0%   { transform: translateX(-160px); }
  47%  { transform: translateX(calc(100vw + 20px)); }
  100% { transform: translateX(calc(100vw + 20px)); }
}

.xmc-carro {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
  animation: xmc-rebote 0.42s ease-in-out infinite alternate;
  filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.35));
}

@keyframes xmc-rebote {
  0%   { transform: translateY(0) rotate(0deg); }
  100% { transform: translateY(-2px) rotate(-0.8deg); }
}

.xmc-regalos {
  animation: xmc-sacude 0.42s ease-in-out infinite alternate;
  transform-origin: 90px 60px;
}

@keyframes xmc-sacude {
  0%   { transform: translateY(0); }
  100% { transform: translateY(-1.5px); }
}

.xmc-rueda {
  animation: xmc-gira 0.6s linear infinite;
}

@keyframes xmc-gira {
  to { transform: rotate(360deg); }
}

@media (max-width: 600px) {
  .xmc-pista { bottom: 8px; height: 64px; }
  .xmc-viaje { width: 88px; }
}

@media (prefers-reduced-motion: reduce) {
  .xmc-pista { display: none; }
}
</style>
