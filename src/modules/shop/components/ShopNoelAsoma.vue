<!-- src/modules/shop/components/ShopNoelAsoma.vue
     Modo navidad: Papá Noel aparece en la esquina inferior derecha del banner,
     saluda unos segundos y se vuelve a esconder. Entra al final de la
     secuencia (8,3 s: estrellas fugaces, fuegos y caída de los colgantes),
     se muestra entero, se balancea con saltitos y saluda; se repite cada 32 s. Es el dibujo que antes flotaba en el margen izquierdo, con ids
     propios (prefijo xma).
     Lo monta ShopNavidad dentro de su zona recortada: no recibe clics. -->
<template>
  <div class="xma" aria-hidden="true">
    <svg class="xma-baila" viewBox="0 0 170 210" focusable="false">
  <defs>
    <linearGradient id="xmaRojo" x1="0.1" y1="0" x2="0.9" y2="1">
      <stop offset="0" stop-color="#ff4a3d"/><stop offset=".4" stop-color="#ec0f1c"/>
      <stop offset=".75" stop-color="#b8000f"/><stop offset="1" stop-color="#6a0008"/>
    </linearGradient>
    <radialGradient id="xmaVolumen" cx=".42" cy=".4" r=".7">
      <stop offset=".4" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#3a0004" stop-opacity=".65"/>
    </radialGradient>
    <radialGradient id="xmaLuz" cx=".33" cy=".28" r=".45">
      <stop offset="0" stop-color="#ff9a8a" stop-opacity=".7"/><stop offset="1" stop-color="#ff5a4a" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="xmaBrazo" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#8e000c"/><stop offset=".45" stop-color="#f0222c"/><stop offset="1" stop-color="#8e000c"/>
    </linearGradient>
    <radialGradient id="xmaPiel" cx=".42" cy=".38" r=".65">
      <stop offset="0" stop-color="#ffe2cc"/><stop offset=".7" stop-color="#f6c3a2"/><stop offset="1" stop-color="#d9927a"/>
    </radialGradient>
    <linearGradient id="xmaPielBlanca" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#f3f5f9"/>
      <stop offset=".85" stop-color="#cdd6e0"/><stop offset="1" stop-color="#a3b0bf"/>
    </linearGradient>
    <radialGradient id="xmaBarba" cx=".45" cy=".3" r=".8">
      <stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#eef2f6"/><stop offset="1" stop-color="#b9c4d1"/>
    </radialGradient>
    <radialGradient id="xmaPompon" cx=".36" cy=".32" r=".75">
      <stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#eef2f6"/><stop offset="1" stop-color="#94a2b3"/>
    </radialGradient>
    <radialGradient id="xmaNariz" cx=".38" cy=".35" r=".7">
      <stop offset="0" stop-color="#ffc2b0"/><stop offset="1" stop-color="#d46a55"/>
    </radialGradient>
    <radialGradient id="xmaMejilla" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#ff7d7d" stop-opacity=".55"/><stop offset="1" stop-color="#ff7d7d" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="xmaCinto" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4a4a4a"/><stop offset=".35" stop-color="#1c1c1c"/><stop offset="1" stop-color="#050505"/>
    </linearGradient>
    <linearGradient id="xmaOro" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff1a8"/><stop offset=".45" stop-color="#f2b705"/><stop offset="1" stop-color="#a87400"/>
    </linearGradient>
    <radialGradient id="xmaGuante" cx=".35" cy=".3" r=".75">
      <stop offset="0" stop-color="#5a5a5a"/><stop offset="1" stop-color="#0d0d0d"/>
    </radialGradient>
    <filter id="xmaEsponja" x="-20%" y="-20%" width="140%" height="140%">
      <feTurbulence type="fractalNoise" baseFrequency=".3" numOctaves="3" seed="7" result="r"/>
      <feDisplacementMap in="SourceGraphic" in2="r" scale="5" xChannelSelector="R" yChannelSelector="G" result="d"/>
      <feGaussianBlur in="d" stdDeviation=".35"/>
    </filter>
    <filter id="xmaTerciopelo" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="1.5" numOctaves="2" seed="3" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .14 0" result="g"/>
      <feComposite in="g" in2="SourceGraphic" operator="in"/>
    </filter>
    <filter id="xmaDifuso" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.5"/></filter>
    <filter id="xmaSombra" x="-25%" y="-20%" width="150%" height="150%">
      <feDropShadow dx="1" dy="5" stdDeviation="4" flood-color="#000" flood-opacity=".35"/>
    </filter>
    <clipPath id="xmaCuerpoClip"><path id="xmaCuerpo" d="M38 196 C 30 140 50 108 85 104 C 120 108 140 140 132 196 Z"/></clipPath>
    <clipPath id="xmaGorroClip"><path id="xmaGorro" d="M52 58 C 54 26 78 10 104 14 C 126 18 140 38 142 66 C 132 50 120 44 108 46 Z"/></clipPath>
  </defs>

  <g filter="url(#xmaSombra)">
    <!-- botas -->
    <ellipse cx="64" cy="200" rx="17" ry="7" fill="url(#xmaGuante)"/>
    <ellipse cx="106" cy="200" rx="17" ry="7" fill="url(#xmaGuante)"/>

    <!-- brazo que saluda (detrás del cuerpo) -->
    <g class="xma-saludo">
      <path d="M116 124 Q 142 120 152 102" stroke="#5a0008" stroke-width="22" stroke-linecap="round" fill="none" opacity=".55"/>
      <path d="M116 124 Q 142 120 152 102" stroke="url(#xmaBrazo)" stroke-width="18" stroke-linecap="round" fill="none"/>
      <g filter="url(#xmaEsponja)"><rect x="141" y="97" width="24" height="11" rx="5.5" fill="url(#xmaPielBlanca)" transform="rotate(-40 153 102)"/></g>
      <circle cx="158" cy="91" r="10.5" fill="url(#xmaGuante)"/>
      <ellipse cx="164" cy="96" rx="4" ry="5.5" fill="url(#xmaGuante)" transform="rotate(30 164 96)"/>
    </g>

    <!-- cuerpo -->
    <use href="#xmaCuerpo" fill="url(#xmaRojo)"/>
    <g clip-path="url(#xmaCuerpoClip)">
      <rect width="170" height="210" fill="url(#xmaVolumen)"/>
      <rect width="170" height="210" fill="url(#xmaLuz)"/>
      <rect width="170" height="210" filter="url(#xmaTerciopelo)" fill="#000"/>
    </g>
    <!-- franja central de piel -->
    <g filter="url(#xmaEsponja)"><rect x="77" y="110" width="16" height="80" rx="7" fill="url(#xmaPielBlanca)"/></g>
    <!-- cinturón -->
    <path d="M36 154 Q 85 162 134 154 L 134 168 Q 85 176 36 168 Z" fill="url(#xmaCinto)"/>
    <rect x="73" y="153" width="24" height="21" rx="3" fill="none" stroke="url(#xmaOro)" stroke-width="4"/>
    <!-- borde inferior de piel -->
    <g filter="url(#xmaEsponja)" fill="url(#xmaPielBlanca)">
      <rect x="32" y="182" width="106" height="18" rx="9"/>
      <circle cx="42" cy="190" r="10"/><circle cx="62" cy="189" r="10.5"/><circle cx="85" cy="189" r="10.5"/>
      <circle cx="108" cy="189" r="10.5"/><circle cx="128" cy="190" r="10"/>
    </g>

    <!-- brazo quieto -->
    <path d="M52 124 Q 38 142 36 164" stroke="#5a0008" stroke-width="22" stroke-linecap="round" fill="none" opacity=".55"/>
    <path d="M52 124 Q 38 142 36 164" stroke="url(#xmaBrazo)" stroke-width="18" stroke-linecap="round" fill="none"/>
    <g filter="url(#xmaEsponja)"><rect x="24" y="164" width="24" height="11" rx="5.5" fill="url(#xmaPielBlanca)"/></g>
    <circle cx="36" cy="182" r="10.5" fill="url(#xmaGuante)"/>

    <!-- cabeza -->
    <circle cx="85" cy="74" r="28" fill="url(#xmaPiel)"/>
    <circle cx="66" cy="81" r="8" fill="url(#xmaMejilla)"/>
    <circle cx="104" cy="81" r="8" fill="url(#xmaMejilla)"/>
    <!-- ojos -->
    <ellipse cx="74" cy="70" rx="3" ry="3.8" fill="#2a1d18"/><circle cx="75" cy="68.6" r="1.1" fill="#fff"/>
    <ellipse cx="96" cy="70" rx="3" ry="3.8" fill="#2a1d18"/><circle cx="97" cy="68.6" r="1.1" fill="#fff"/>
    <!-- cejas -->
    <g filter="url(#xmaEsponja)" fill="url(#xmaBarba)">
      <path d="M66 63 Q 74 56 81 62 Q 74 61 66 63 Z"/><path d="M89 62 Q 96 56 104 63 Q 96 61 89 62 Z"/>
    </g>
    <!-- barba -->
    <g filter="url(#xmaEsponja)">
      <path d="M56 74 C 52 116 72 132 85 134 C 98 132 118 116 114 74 C 106 92 96 90 85 90 C 74 90 64 92 56 74 Z" fill="url(#xmaBarba)"/>
    </g>
    <path d="M72 120 Q 85 128 98 120" stroke="#b9c4d1" stroke-width="2" fill="none" opacity=".6"/>
    <!-- bigote -->
    <g filter="url(#xmaEsponja)" fill="url(#xmaBarba)">
      <path d="M85 86 C 78 80 66 80 62 90 C 70 88 78 92 85 90 Z"/>
      <path d="M85 86 C 92 80 104 80 108 90 C 100 88 92 92 85 90 Z"/>
    </g>
    <circle cx="85" cy="82" r="6" fill="url(#xmaNariz)"/>
    <circle cx="83" cy="80" r="1.6" fill="#fff" opacity=".7"/>

    <!-- gorro -->
    <use href="#xmaGorro" fill="url(#xmaRojo)"/>
    <g clip-path="url(#xmaGorroClip)">
      <rect width="170" height="210" fill="url(#xmaVolumen)"/>
      <path d="M104 14 C 126 18 140 38 142 66 C 132 50 120 44 108 46 C 108 34 106 22 104 14 Z" fill="#3a0004" opacity=".45"/>
      <rect width="170" height="210" filter="url(#xmaTerciopelo)" fill="#000"/>
    </g>
    <circle cx="142" cy="68" r="11" fill="url(#xmaPompon)" filter="url(#xmaEsponja)"/>
    <g filter="url(#xmaEsponja)" fill="url(#xmaPielBlanca)">
      <rect x="50" y="48" width="72" height="18" rx="9"/>
      <circle cx="58" cy="57" r="9.5"/><circle cx="74" cy="55" r="10"/><circle cx="90" cy="55" r="10"/><circle cx="106" cy="55" r="10"/><circle cx="117" cy="57" r="9"/>
    </g>
  </g>
      </svg>
  </div>
</template>

<style scoped>
/* Entra al final de la secuencia (8,3 s, cuando ya cayeron los colgantes),
   se muestra entero, se balancea dando saltitos y saluda. Ciclo de 32 s, el
   mismo de las estrellas fugaces. */
.xma {
  position: absolute;
  right: 6%;
  bottom: 6px;
  width: 140px;
  pointer-events: none;
  transform: translateY(110%);
  animation: xma-asoma 32s ease-in-out infinite;
  animation-delay: 8.3s;
  filter: drop-shadow(0 6px 10px rgba(0, 0, 0, 0.4));
}

.xma svg {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
}

/* Salto de entrada con rebote, unos 7 s a la vista y baja. */
@keyframes xma-asoma {
  0%    { transform: translateY(110%); }
  2%    { transform: translateY(-12%) rotate(-5deg); }
  2.9%  { transform: translateY(3%) rotate(3deg); }
  3.6%  { transform: translateY(-3%) rotate(-1deg); }
  4.2%  { transform: translateY(0) rotate(0); }
  23%   { transform: translateY(0) rotate(0); }
  24%   { transform: translateY(-6%) rotate(3deg); }
  26.5% { transform: translateY(110%) rotate(0); }
  100%  { transform: translateY(110%); }
}

/* Se balancea de lado a lado dando saltitos. */
.xma-baila {
  transform-origin: 50% 100%;
  animation: xma-baila 1.1s ease-in-out infinite;
}

@keyframes xma-baila {
  0%   { transform: rotate(-4deg) translateY(0); }
  25%  { transform: rotate(0deg) translateY(-7px); }
  50%  { transform: rotate(4deg) translateY(0); }
  75%  { transform: rotate(0deg) translateY(-7px); }
  100% { transform: rotate(-4deg) translateY(0); }
}

.xma-saludo {
  transform-origin: 116px 124px;
  animation: xma-saluda 0.45s ease-in-out infinite alternate;
}

@keyframes xma-saluda {
  0%   { transform: rotate(-14deg); }
  100% { transform: rotate(14deg); }
}

@media (max-width: 600px) {
  .xma { width: 90px; right: 4%; bottom: 4px; }
}

@media (prefers-reduced-motion: reduce) {
  .xma { display: none; }
}
</style>
