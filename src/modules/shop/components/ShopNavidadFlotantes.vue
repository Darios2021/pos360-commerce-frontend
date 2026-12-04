<!-- src/modules/shop/components/ShopNavidadFlotantes.vue
     Modo navidad: decoración flotante en los márgenes de la tienda.
     - Colgantes dorados 3D (esferas, gota y estrellas) a los costados, saliendo de atrás del header
       (z-index 50, el header es 60) y balanceándose.
     (El Papá Noel fijo del margen izquierdo se quitó: ahora se asoma en el
     banner, ShopNoelAsoma.)
     Esperan escondidos detrás del header y caen después de los fuegos
     artificiales (evento "xm-estallido" de ShopNavidad).
     Fijo a la ventana, no recibe clics y no toca el diseño de la página. Solo en
     pantallas con margen libre a los costados (>= 1380 px); en el teléfono no se
     muestra. Lo monta ShopLayout; cuándo se muestra: utils/navidad.js. -->
<template>
  <div class="xmf" :class="{ 'xmf--caidos': caidos }" aria-hidden="true">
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
        <div class="xmf-cae" :style="{ animationDelay: `${a.cae}s` }">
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
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";

// largo: cuánto cuelga el hilo desde el borde superior de la ventana (el header
// mide ~122 px, así que todo lo que cuelga menos queda tapado por él).
// Todo dorado en 3D (pedido del usuario): estrella, esfera lisa, esfera con
// purpurina, gota facetada y esfera con franja roja.
// escala: tamaño sobre el dibujo de 80 px. cae: retraso de la caída en s.
const adornos = {
  izq: [
    { x: 14, largo: 175, tipo: "purpurina", escala: 0.5, vaiven: 4.2, desfase: 0, cae: 0.1 },
    { x: 54, largo: 250, tipo: "estrella", escala: 0.55, vaiven: 5.1, desfase: -1.3, cae: 0.55 },
    { x: 94, largo: 195, tipo: "gota", escala: 0.5, vaiven: 4.6, desfase: -2.1, cae: 0.3 },
  ],
  der: [
    { x: 8, largo: 210, tipo: "franja", escala: 0.5, vaiven: 4.8, desfase: -0.7, cae: 0.2 },
    { x: 50, largo: 160, tipo: "estrella", escala: 0.5, vaiven: 4.0, desfase: -1.8, cae: 0.65 },
    { x: 92, largo: 270, tipo: "oro", escala: 0.54, vaiven: 5.4, desfase: -0.4, cae: 0.4 },
  ],
};

// Los colgantes esperan escondidos detrás del header y caen después de los tres
// fuegos artificiales y de Papá Noel (evento "xm-estallido" de ShopNavidad, ~6,5 s). En páginas
// sin banner no hay fuegos: caen enseguida. Respaldo: a los 11 s caen igual.
const caidos = ref(false);
let respaldo = 0;
let mirar = 0;

function caer() {
  caidos.value = true;
  clearTimeout(respaldo);
  clearTimeout(mirar);
  window.removeEventListener("xm-estallido", caer);
}

onMounted(() => {
  window.addEventListener("xm-estallido", caer);
  mirar = setTimeout(() => {
    if (!document.querySelector(".scope-shop .ml-hero")) caer();
  }, 2000);
  respaldo = setTimeout(caer, 11000);
});

onBeforeUnmount(() => {
  clearTimeout(respaldo);
  clearTimeout(mirar);
  window.removeEventListener("xm-estallido", caer);
});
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

/* Escondidos arriba de la ventana (detrás del header) hasta que caen, con rebote. */
.xmf-cae {
  transform: translateY(-110%);
}

.xmf--caidos .xmf-cae {
  animation: xmf-cae 1.3s cubic-bezier(0.3, 0, 0.4, 1) both;
}

@keyframes xmf-cae {
  0%   { transform: translateY(-110%); }
  60%  { transform: translateY(6%); }
  78%  { transform: translateY(-3%); }
  90%  { transform: translateY(1.5%); }
  100% { transform: translateY(0); }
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

@media (prefers-reduced-motion: reduce) {
  .xmf-adorno,
  .xmf--caidos .xmf-cae {
    animation: none;
  }
  .xmf-cae {
    transform: none;
  }
}
</style>
