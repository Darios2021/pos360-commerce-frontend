<!-- src/modules/shop/components/ShopNavidadFlotantes.vue
     Modo navidad: decoración flotante en los márgenes de la tienda.
     - Colgantes dorados 3D (esferas, gota y estrellas) a los costados, saliendo de atrás del header
       (z-index 50, el header es 60) y balanceándose.
     (El Papá Noel fijo del margen izquierdo se quitó: ahora se asoma en el
     banner, ShopNoelAsoma.)
     Esperan escondidos detrás del header y caen después de los fuegos
     artificiales (evento "xm-estallido" de ShopNavidad).
     Fijo a la ventana (se queda al bajar y se tambalea con el scroll), no recibe clics y no toca el diseño de la página. Solo en
     pantallas con margen libre a los costados (>= 1380 px; de 1280 a 1379, uno por lado); en el teléfono no se
     muestra. Lo monta ShopLayout; cuándo se muestra: utils/navidad.js. -->
<template>
  <div ref="raiz" class="xmf" :class="{ 'xmf--caidos': caidos }" aria-hidden="true">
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
          <div class="xmf-columpio" :style="{ animationDelay: `${a.cae + 1.2}s` }">
          <div class="xmf-sacude" :style="{ '--f': a.f }">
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
          <!-- destello que recorre el adorno de vez en cuando -->
          <i
            class="xmf-brillo"
            :style="{ top: `${a.largo + 26 * a.escala}px`, animationDelay: `${a.cae + 2 + a.vaiven}s` }"
          ></i>
          </div>
          </div>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import { alEstallido } from "@/modules/shop/utils/navidad";

// largo: cuánto cuelga el hilo desde el borde superior de la ventana (el header
// mide ~122 px, así que todo lo que cuelga menos queda tapado por él).
// Todo dorado en 3D (pedido del usuario): estrella, esfera lisa, esfera con
// purpurina, gota facetada y esfera con franja roja.
// escala: tamaño sobre el dibujo de 80 px. cae: retraso de la caída en s.
const adornos = {
  izq: [
    { x: 14, largo: 265, tipo: "purpurina", escala: 0.5, vaiven: 4.2, desfase: 0, cae: 0.1, f: 0.9 },
    { x: 54, largo: 345, tipo: "estrella", escala: 0.55, vaiven: 5.1, desfase: -1.3, cae: 0.55, f: 1.25 },
    { x: 94, largo: 290, tipo: "gota", escala: 0.5, vaiven: 4.6, desfase: -2.1, cae: 0.3, f: 1 },
  ],
  der: [
    { x: 8, largo: 300, tipo: "franja", escala: 0.5, vaiven: 4.8, desfase: -0.7, cae: 0.2, f: 1.05 },
    { x: 50, largo: 250, tipo: "estrella", escala: 0.5, vaiven: 4.0, desfase: -1.8, cae: 0.65, f: 0.8 },
    { x: 92, largo: 370, tipo: "oro", escala: 0.54, vaiven: 5.4, desfase: -0.4, cae: 0.4, f: 1.3 },
  ],
};

// Los colgantes esperan escondidos detrás del header y caen después de los tres
// fuegos artificiales y de Papá Noel (utils/navidad.js: alEstallido).
const caidos = ref(false);
const raiz = ref(null);
let cancelar = null;

// Al hacer scroll se tambalean (pedido del usuario): la velocidad del scroll
// empuja un resorte amortiguado y su ángulo va a la variable --sacude, que
// cada adorno multiplica por su factor f. Quietos, el bucle se apaga.
let ang = 0;
let vel = 0;
let yPrev = 0;
let tPrev = 0;
let cuadro = 0;
const quieto =
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

function paso(t) {
  const dt = Math.min(0.05, (t - tPrev) / 1000 || 0.016);
  tPrev = t;
  vel += (-38 * ang - 3.2 * vel) * dt;
  ang = Math.max(-16, Math.min(16, ang + vel * dt));
  raiz.value?.style.setProperty("--sacude", `${ang.toFixed(2)}deg`);
  if (Math.abs(ang) < 0.05 && Math.abs(vel) < 0.1) {
    ang = vel = 0;
    raiz.value?.style.setProperty("--sacude", "0deg");
    cuadro = 0;
    return;
  }
  cuadro = requestAnimationFrame(paso);
}

function alScroll() {
  const y = window.scrollY;
  const dy = y - yPrev;
  yPrev = y;
  // Bajar inclina hacia un lado, subir hacia el otro; con tope para que no
  // den la vuelta en un scroll brusco.
  vel = Math.max(-70, Math.min(70, vel + dy * 0.5));
  if (!cuadro) {
    tPrev = performance.now();
    cuadro = requestAnimationFrame(paso);
  }
}

onMounted(() => {
  cancelar = alEstallido(() => (caidos.value = true));
  yPrev = window.scrollY;
  if (!quieto) window.addEventListener("scroll", alScroll, { passive: true });
});

onBeforeUnmount(() => {
  cancelar?.();
  window.removeEventListener("scroll", alScroll);
  cancelAnimationFrame(cuadro);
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

/* Pantallas de 1280 a 1379 px (pedido del usuario: en su pantalla no se
   veían): queda un colgante por lado, el de más afuera, un poco más chico y
   pegado al borde, para no tapar el contenido. */
@media (min-width: 1280px) and (max-width: 1379px) {
  .xmf {
    display: block;
  }
  .xmf-lado--izq {
    left: 0;
    transform: scale(0.8);
    transform-origin: 0 0;
  }
  .xmf-lado--der {
    right: 0;
    transform: scale(0.8);
    transform-origin: 100% 0;
  }
  .xmf-lado--izq .xmf-adorno:not(:first-of-type),
  .xmf-lado--der .xmf-adorno:not(:last-of-type) {
    display: none;
  }
}

/* Fijos a la ventana: se quedan a la vista al bajar (pedido del usuario) y
   se tambalean con el scroll (--sacude, ver el script). */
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

/* Escondidos arriba de la ventana (detrás del header) hasta que caen: bajan
   de golpe, el hilo se estira de más y rebota como un resorte (pedido del
   usuario: que caigan más abajo y con más animación). */
.xmf-cae {
  transform: translateY(-110%);
}

.xmf--caidos .xmf-cae {
  animation: xmf-cae 1.9s cubic-bezier(0.25, 0, 0.35, 1) both;
}

@keyframes xmf-cae {
  0%   { transform: translateY(-110%); }
  42%  { transform: translateY(16%); }
  56%  { transform: translateY(-8%); }
  68%  { transform: translateY(7%); }
  79%  { transform: translateY(-3%); }
  89%  { transform: translateY(1.5%); }
  100% { transform: translateY(0); }
}

/* Al terminar de caer quedan columpiándose fuerte y se van calmando hasta el
   vaivén suave de siempre. */
.xmf-columpio {
  position: relative;
  transform-origin: 24px 0;
}

.xmf--caidos .xmf-columpio {
  animation: xmf-columpio 3.6s ease-out both;
}

@keyframes xmf-columpio {
  0%   { transform: rotate(0deg); }
  12%  { transform: rotate(16deg); }
  30%  { transform: rotate(-12deg); }
  48%  { transform: rotate(8deg); }
  66%  { transform: rotate(-5deg); }
  82%  { transform: rotate(2.5deg); }
  100% { transform: rotate(0deg); }
}

.xmf-sacude {
  position: relative;
  transform-origin: 24px 0;
  transform: rotate(calc(var(--sacude, 0deg) * var(--f, 1)));
}

/* Destello: una estrellita blanca que aparece sobre el adorno cada tanto. */
.xmf-brillo {
  position: absolute;
  left: 30px;
  width: 16px;
  height: 16px;
  margin: -8px 0 0 -8px;
  background:
    linear-gradient(0deg, transparent 44%, #fff 50%, transparent 56%),
    linear-gradient(90deg, transparent 44%, #fff 50%, transparent 56%),
    radial-gradient(circle, #fff 0 2px, rgba(255, 255, 255, 0) 5px);
  opacity: 0;
  transform: scale(0.2) rotate(0deg);
  pointer-events: none;
}

.xmf--caidos .xmf-brillo {
  animation: xmf-brillo 4.5s ease-in-out infinite;
}

@keyframes xmf-brillo {
  0%, 70%, 100% { opacity: 0; transform: scale(0.2) rotate(0deg); }
  80%           { opacity: 1; transform: scale(1.1) rotate(45deg); }
  90%           { opacity: 0; transform: scale(0.4) rotate(90deg); }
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
  0%   { transform: rotate(-7deg); }
  100% { transform: rotate(7deg); }
}

@media (prefers-reduced-motion: reduce) {
  .xmf-adorno,
  .xmf--caidos .xmf-cae,
  .xmf--caidos .xmf-columpio,
  .xmf--caidos .xmf-brillo {
    animation: none;
  }
  .xmf-cae {
    transform: none;
  }
}
</style>
