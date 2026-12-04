<!-- src/modules/shop/components/ShopNavidadFlotantes.vue
     Modo navidad: decoración flotante en los márgenes de la tienda.
     - Colgantes dorados 3D (esferas, gota y estrellas) a los costados, saliendo de atrás del header
       (z-index 50, el header es 60) y balanceándose.
     - Papá Noel saludando, flotando en el margen izquierdo, por encima de la
       burbuja del chat.
     Fijo a la ventana, no recibe clics y no toca el diseño de la página. Solo en
     pantallas con margen libre a los costados (>= 1380 px); en el teléfono no se
     muestra. Lo monta ShopLayout; cuándo se muestra: utils/navidad.js. -->
<template>
  <div class="xmf" aria-hidden="true">
    <!-- Degradés y filtros compartidos por los colgantes (ids con prefijo xmf-) -->
    <svg class="xmf-defs" width="0" height="0" focusable="false">
      <defs>
        <radialGradient id="xmf-oro" cx=".35" cy=".3" r=".8">
          <stop offset="0" stop-color="#fff4b8" /><stop offset=".35" stop-color="#f2b705" />
          <stop offset=".8" stop-color="#a06c00" /><stop offset="1" stop-color="#5e3d00" />
        </radialGradient>
        <linearGradient id="xmf-tapa" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#8a6a1c" /><stop offset=".45" stop-color="#ffe9a0" />
          <stop offset=".6" stop-color="#e0b13a" /><stop offset="1" stop-color="#6e5212" />
        </linearGradient>
        <linearGradient id="xmf-oroLin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#fff4b8" /><stop offset=".5" stop-color="#f2b705" /><stop offset="1" stop-color="#8a5a00" />
        </linearGradient>
        <filter id="xmf-glitter" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="2.2" numOctaves="1" seed="5" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 .9  0 0 0 9 -6.2" result="p" />
          <feComposite in="p" in2="SourceGraphic" operator="in" />
        </filter>
        <filter id="xmf-dif"><feGaussianBlur stdDeviation="1.6" /></filter>
        <clipPath id="xmf-clip"><circle cx="40" cy="58" r="30" /></clipPath>
      </defs>
    </svg>

    <div v-for="lado in ['izq', 'der']" :key="lado" class="xmf-lado" :class="`xmf-lado--${lado}`">
      <div
        v-for="a in adornos[lado]"
        :key="a.x"
        class="xmf-adorno"
        :style="{ left: `${a.x}px`, animationDuration: `${a.vaiven}s`, animationDelay: `${a.desfase}s` }"
      >
        <svg :width="48" :height="a.largo + 60" :viewBox="`0 0 48 ${a.largo + 60}`" focusable="false">
          <line x1="24" y1="0" x2="24" :y2="a.largo" class="xmf-hilo" />

          <!-- El dibujo va en coordenadas 80 x 92; la argolla queda en el extremo del hilo -->
          <g :transform="`translate(${24 - 40 * a.escala} ${a.largo - 13.5 * a.escala}) scale(${a.escala})`">
            <!-- estrella dorada 3D -->
            <template v-if="a.tipo === 'estrella'">
              <circle cx="40" cy="13.5" r="3.5" fill="none" stroke="url(#xmf-tapa)" stroke-width="1.6" />
              <g transform="translate(40 52)">
                <path d="M0 -36 L10.6 -11.7 L34.2 -11.1 L17.1 5.4 L21.2 29 L0 17.1 L-21.2 29 L-17.1 5.4 L-34.2 -11.1 L-10.6 -11.7 Z" fill="url(#xmf-oroLin)" />
                <g opacity=".9">
                  <path d="M0 -36 L0 0 L10.6 -11.7 Z" fill="#fff6c8" />
                  <path d="M34.2 -11.1 L0 0 L17.1 5.4 Z" fill="#c98f00" />
                  <path d="M21.2 29 L0 0 L0 17.1 Z" fill="#a87400" />
                  <path d="M-21.2 29 L0 0 L-17.1 5.4 Z" fill="#d9a10a" />
                  <path d="M-34.2 -11.1 L0 0 L-10.6 -11.7 Z" fill="#ffe27a" />
                </g>
                <circle cx="-6" cy="-12" r="2" fill="#fff" />
              </g>
            </template>

            <!-- gota dorada facetada -->
            <template v-else-if="a.tipo === 'gota'">
              <rect x="31" y="20" width="18" height="10" rx="2" fill="url(#xmf-tapa)" />
              <circle cx="40" cy="17" r="3.5" fill="none" stroke="url(#xmf-tapa)" stroke-width="1.6" />
              <path d="M40 30 C 62 40 66 62 40 96 C 14 62 18 40 40 30 Z" fill="url(#xmf-oro)" />
              <path d="M40 30 C 30 44 30 70 40 96 C 50 70 50 44 40 30 Z" fill="#fff6c8" opacity=".28" />
              <path d="M40 30 C 62 40 66 62 40 96 C 50 70 52 46 40 30 Z" fill="#6e4a00" opacity=".28" />
              <path d="M22 50 Q 40 58 58 50 M20 64 Q 40 74 60 64 M26 80 Q 40 88 54 80" stroke="#fff6c8" stroke-width="1.1" opacity=".55" fill="none" />
              <ellipse cx="31" cy="50" rx="4.5" ry="9" fill="#fff" opacity=".6" filter="url(#xmf-dif)" />
              <circle cx="31" cy="46" r="1.8" fill="#fff" />
            </template>

            <!-- esferas doradas: lisa, con purpurina o con franja roja -->
            <template v-else>
              <rect x="31" y="20" width="18" height="10" rx="2" fill="url(#xmf-tapa)" />
              <path d="M33 23 H47 M33 26 H47" stroke="#6e5212" stroke-width=".7" opacity=".6" />
              <circle cx="40" cy="17" r="3.5" fill="none" stroke="url(#xmf-tapa)" stroke-width="1.6" />
              <circle cx="40" cy="58" r="30" fill="url(#xmf-oro)" />
              <circle v-if="a.tipo === 'purpurina'" cx="40" cy="58" r="30" fill="#fffbe6" filter="url(#xmf-glitter)" opacity=".95" />
              <g v-if="a.tipo === 'franja'" clip-path="url(#xmf-clip)">
                <rect x="8" y="52" width="64" height="12" fill="#c8101c" />
                <rect x="8" y="52" width="64" height="12" fill="#fff" filter="url(#xmf-glitter)" opacity=".8" />
                <path d="M8 52 H72 M8 64 H72" stroke="#fff1a8" stroke-width="1.4" />
              </g>
              <ellipse cx="30" cy="44" rx="9" ry="6" fill="#fff" opacity=".6" filter="url(#xmf-dif)" transform="rotate(-30 30 44)" />
              <circle cx="28" cy="42" r="2.4" fill="#fff" opacity=".9" />
              <path d="M14 66 Q 24 84 44 86" stroke="#fff" stroke-width="2" fill="none" opacity=".25" stroke-linecap="round" />
            </template>
          </g>
        </svg>
      </div>
    </div>

    <!-- Papá Noel saludando (ids con prefijo xmn: el SVG va en línea para animar el brazo) -->
    <div class="xmf-noel">
      <svg viewBox="0 0 170 210" focusable="false">
  <defs>
    <linearGradient id="xmnRojo" x1="0.1" y1="0" x2="0.9" y2="1">
      <stop offset="0" stop-color="#ff4a3d"/><stop offset=".4" stop-color="#ec0f1c"/>
      <stop offset=".75" stop-color="#b8000f"/><stop offset="1" stop-color="#6a0008"/>
    </linearGradient>
    <radialGradient id="xmnVolumen" cx=".42" cy=".4" r=".7">
      <stop offset=".4" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#3a0004" stop-opacity=".65"/>
    </radialGradient>
    <radialGradient id="xmnLuz" cx=".33" cy=".28" r=".45">
      <stop offset="0" stop-color="#ff9a8a" stop-opacity=".7"/><stop offset="1" stop-color="#ff5a4a" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="xmnBrazo" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#8e000c"/><stop offset=".45" stop-color="#f0222c"/><stop offset="1" stop-color="#8e000c"/>
    </linearGradient>
    <radialGradient id="xmnPiel" cx=".42" cy=".38" r=".65">
      <stop offset="0" stop-color="#ffe2cc"/><stop offset=".7" stop-color="#f6c3a2"/><stop offset="1" stop-color="#d9927a"/>
    </radialGradient>
    <linearGradient id="xmnPielBlanca" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#f3f5f9"/>
      <stop offset=".85" stop-color="#cdd6e0"/><stop offset="1" stop-color="#a3b0bf"/>
    </linearGradient>
    <radialGradient id="xmnBarba" cx=".45" cy=".3" r=".8">
      <stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#eef2f6"/><stop offset="1" stop-color="#b9c4d1"/>
    </radialGradient>
    <radialGradient id="xmnPompon" cx=".36" cy=".32" r=".75">
      <stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#eef2f6"/><stop offset="1" stop-color="#94a2b3"/>
    </radialGradient>
    <radialGradient id="xmnNariz" cx=".38" cy=".35" r=".7">
      <stop offset="0" stop-color="#ffc2b0"/><stop offset="1" stop-color="#d46a55"/>
    </radialGradient>
    <radialGradient id="xmnMejilla" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#ff7d7d" stop-opacity=".55"/><stop offset="1" stop-color="#ff7d7d" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="xmnCinto" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4a4a4a"/><stop offset=".35" stop-color="#1c1c1c"/><stop offset="1" stop-color="#050505"/>
    </linearGradient>
    <linearGradient id="xmnOro" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff1a8"/><stop offset=".45" stop-color="#f2b705"/><stop offset="1" stop-color="#a87400"/>
    </linearGradient>
    <radialGradient id="xmnGuante" cx=".35" cy=".3" r=".75">
      <stop offset="0" stop-color="#5a5a5a"/><stop offset="1" stop-color="#0d0d0d"/>
    </radialGradient>
    <filter id="xmnEsponja" x="-20%" y="-20%" width="140%" height="140%">
      <feTurbulence type="fractalNoise" baseFrequency=".3" numOctaves="3" seed="7" result="r"/>
      <feDisplacementMap in="SourceGraphic" in2="r" scale="5" xChannelSelector="R" yChannelSelector="G" result="d"/>
      <feGaussianBlur in="d" stdDeviation=".35"/>
    </filter>
    <filter id="xmnTerciopelo" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="1.5" numOctaves="2" seed="3" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .14 0" result="g"/>
      <feComposite in="g" in2="SourceGraphic" operator="in"/>
    </filter>
    <filter id="xmnDifuso" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.5"/></filter>
    <filter id="xmnSombra" x="-25%" y="-20%" width="150%" height="150%">
      <feDropShadow dx="1" dy="5" stdDeviation="4" flood-color="#000" flood-opacity=".35"/>
    </filter>
    <clipPath id="xmnCuerpoClip"><path id="xmnCuerpo" d="M38 196 C 30 140 50 108 85 104 C 120 108 140 140 132 196 Z"/></clipPath>
    <clipPath id="xmnGorroClip"><path id="xmnGorro" d="M52 58 C 54 26 78 10 104 14 C 126 18 140 38 142 66 C 132 50 120 44 108 46 Z"/></clipPath>
  </defs>

  <g filter="url(#xmnSombra)">
    <!-- botas -->
    <ellipse cx="64" cy="200" rx="17" ry="7" fill="url(#xmnGuante)"/>
    <ellipse cx="106" cy="200" rx="17" ry="7" fill="url(#xmnGuante)"/>

    <!-- brazo que saluda (detrás del cuerpo) -->
    <g class="xmn-saludo">
      <path d="M116 124 Q 142 120 152 102" stroke="#5a0008" stroke-width="22" stroke-linecap="round" fill="none" opacity=".55"/>
      <path d="M116 124 Q 142 120 152 102" stroke="url(#xmnBrazo)" stroke-width="18" stroke-linecap="round" fill="none"/>
      <g filter="url(#xmnEsponja)"><rect x="141" y="97" width="24" height="11" rx="5.5" fill="url(#xmnPielBlanca)" transform="rotate(-40 153 102)"/></g>
      <circle cx="158" cy="91" r="10.5" fill="url(#xmnGuante)"/>
      <ellipse cx="164" cy="96" rx="4" ry="5.5" fill="url(#xmnGuante)" transform="rotate(30 164 96)"/>
    </g>

    <!-- cuerpo -->
    <use href="#xmnCuerpo" fill="url(#xmnRojo)"/>
    <g clip-path="url(#xmnCuerpoClip)">
      <rect width="170" height="210" fill="url(#xmnVolumen)"/>
      <rect width="170" height="210" fill="url(#xmnLuz)"/>
      <rect width="170" height="210" filter="url(#xmnTerciopelo)" fill="#000"/>
    </g>
    <!-- franja central de piel -->
    <g filter="url(#xmnEsponja)"><rect x="77" y="110" width="16" height="80" rx="7" fill="url(#xmnPielBlanca)"/></g>
    <!-- cinturón -->
    <path d="M36 154 Q 85 162 134 154 L 134 168 Q 85 176 36 168 Z" fill="url(#xmnCinto)"/>
    <rect x="73" y="153" width="24" height="21" rx="3" fill="none" stroke="url(#xmnOro)" stroke-width="4"/>
    <!-- borde inferior de piel -->
    <g filter="url(#xmnEsponja)" fill="url(#xmnPielBlanca)">
      <rect x="32" y="182" width="106" height="18" rx="9"/>
      <circle cx="42" cy="190" r="10"/><circle cx="62" cy="189" r="10.5"/><circle cx="85" cy="189" r="10.5"/>
      <circle cx="108" cy="189" r="10.5"/><circle cx="128" cy="190" r="10"/>
    </g>

    <!-- brazo quieto -->
    <path d="M52 124 Q 38 142 36 164" stroke="#5a0008" stroke-width="22" stroke-linecap="round" fill="none" opacity=".55"/>
    <path d="M52 124 Q 38 142 36 164" stroke="url(#xmnBrazo)" stroke-width="18" stroke-linecap="round" fill="none"/>
    <g filter="url(#xmnEsponja)"><rect x="24" y="164" width="24" height="11" rx="5.5" fill="url(#xmnPielBlanca)"/></g>
    <circle cx="36" cy="182" r="10.5" fill="url(#xmnGuante)"/>

    <!-- cabeza -->
    <circle cx="85" cy="74" r="28" fill="url(#xmnPiel)"/>
    <circle cx="66" cy="81" r="8" fill="url(#xmnMejilla)"/>
    <circle cx="104" cy="81" r="8" fill="url(#xmnMejilla)"/>
    <!-- ojos -->
    <ellipse cx="74" cy="70" rx="3" ry="3.8" fill="#2a1d18"/><circle cx="75" cy="68.6" r="1.1" fill="#fff"/>
    <ellipse cx="96" cy="70" rx="3" ry="3.8" fill="#2a1d18"/><circle cx="97" cy="68.6" r="1.1" fill="#fff"/>
    <!-- cejas -->
    <g filter="url(#xmnEsponja)" fill="url(#xmnBarba)">
      <path d="M66 63 Q 74 56 81 62 Q 74 61 66 63 Z"/><path d="M89 62 Q 96 56 104 63 Q 96 61 89 62 Z"/>
    </g>
    <!-- barba -->
    <g filter="url(#xmnEsponja)">
      <path d="M56 74 C 52 116 72 132 85 134 C 98 132 118 116 114 74 C 106 92 96 90 85 90 C 74 90 64 92 56 74 Z" fill="url(#xmnBarba)"/>
    </g>
    <path d="M72 120 Q 85 128 98 120" stroke="#b9c4d1" stroke-width="2" fill="none" opacity=".6"/>
    <!-- bigote -->
    <g filter="url(#xmnEsponja)" fill="url(#xmnBarba)">
      <path d="M85 86 C 78 80 66 80 62 90 C 70 88 78 92 85 90 Z"/>
      <path d="M85 86 C 92 80 104 80 108 90 C 100 88 92 92 85 90 Z"/>
    </g>
    <circle cx="85" cy="82" r="6" fill="url(#xmnNariz)"/>
    <circle cx="83" cy="80" r="1.6" fill="#fff" opacity=".7"/>

    <!-- gorro -->
    <use href="#xmnGorro" fill="url(#xmnRojo)"/>
    <g clip-path="url(#xmnGorroClip)">
      <rect width="170" height="210" fill="url(#xmnVolumen)"/>
      <path d="M104 14 C 126 18 140 38 142 66 C 132 50 120 44 108 46 C 108 34 106 22 104 14 Z" fill="#3a0004" opacity=".45"/>
      <rect width="170" height="210" filter="url(#xmnTerciopelo)" fill="#000"/>
    </g>
    <circle cx="142" cy="68" r="11" fill="url(#xmnPompon)" filter="url(#xmnEsponja)"/>
    <g filter="url(#xmnEsponja)" fill="url(#xmnPielBlanca)">
      <rect x="50" y="48" width="72" height="18" rx="9"/>
      <circle cx="58" cy="57" r="9.5"/><circle cx="74" cy="55" r="10"/><circle cx="90" cy="55" r="10"/><circle cx="106" cy="55" r="10"/><circle cx="117" cy="57" r="9"/>
    </g>
  </g>
      </svg>
    </div>
  </div>
</template>

<script setup>
// largo: cuánto cuelga el hilo desde el borde superior de la ventana (el header
// mide ~122 px, así que todo lo que cuelga menos queda tapado por él).
// Todo dorado en 3D (pedido del usuario): estrella, esfera lisa, esfera con
// purpurina, gota facetada y esfera con franja roja.
// escala: tamaño sobre el dibujo de 80 px.
const adornos = {
  izq: [
    { x: 14, largo: 175, tipo: "purpurina", escala: 0.5, vaiven: 4.2, desfase: 0 },
    { x: 54, largo: 250, tipo: "estrella", escala: 0.55, vaiven: 5.1, desfase: -1.3 },
    { x: 94, largo: 195, tipo: "gota", escala: 0.5, vaiven: 4.6, desfase: -2.1 },
  ],
  der: [
    { x: 8, largo: 210, tipo: "franja", escala: 0.5, vaiven: 4.8, desfase: -0.7 },
    { x: 50, largo: 160, tipo: "estrella", escala: 0.5, vaiven: 4.0, desfase: -1.8 },
    { x: 92, largo: 270, tipo: "oro", escala: 0.54, vaiven: 5.4, desfase: -0.4 },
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

.xmf-defs {
  position: absolute;
  width: 0;
  height: 0;
  overflow: hidden;
}

.xmf-adorno {
  position: absolute;
  top: 0;
  transform-origin: 24px 0;
  animation-name: xmf-vaiven;
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
  animation-direction: alternate;
  filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.3));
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
  width: 116px;
  z-index: 50;
  pointer-events: none;
  animation: xmf-flota 3.2s ease-in-out infinite alternate;
}

.xmf-noel svg {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
}

.xmn-saludo {
  transform-origin: 116px 124px;
  animation: xmf-saluda 0.9s ease-in-out infinite alternate;
}

@keyframes xmf-flota {
  0%   { transform: translateY(0) rotate(-2deg); }
  100% { transform: translateY(-10px) rotate(2deg); }
}

@keyframes xmf-saluda {
  0%   { transform: rotate(-8deg); }
  100% { transform: rotate(10deg); }
}

@media (prefers-reduced-motion: reduce) {
  .xmf-adorno,
  .xmf-noel,
  .xmn-saludo {
    animation: none;
  }
}
</style>
