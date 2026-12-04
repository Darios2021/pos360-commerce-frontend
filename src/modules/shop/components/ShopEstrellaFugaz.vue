<!-- src/modules/shop/components/ShopEstrellaFugaz.vue
     Modo navidad: tres estrellas fugaces doradas entran por la izquierda, una
     detrás de otra, con cola de chispas, y cada una estalla (destello y
     esquirlas) en una zona distinta del banner: izquierda, arriba al centro y
     derecha. Cada estallido avisa con el evento "explota" y su posición en la
     página: ShopNavidad hace salir de ahí las estrellitas que flotan y caen.
     Primera a los 0,5 s, se repite cada 20 s.
     La curva sale de combinar dos animaciones: x lineal (envoltorio) e y
     acelerando (interior); cada chispa de la cola repite el recorrido con un
     retraso. Arranca debajo del header (--xm-header, lo publica ShopNavidad).
     Lo monta ShopNavidad dentro de su zona recortada: no recibe clics. -->
<template>
  <div class="xmz" aria-hidden="true">
    <div
      v-for="(e, i) in estrellas"
      :key="i"
      class="xmz-una"
      :style="{ '--fx': e.fx, '--fy': e.fy, '--d': `${e.d}s` }"
    >
      <div class="xmz-x" @animationstart="programar(i, $event)" @animationiteration="programar(i, $event)">
        <div class="xmz-y">
          <svg class="xmz-estrella" viewBox="-12 -12 24 24" focusable="false">
            <path d="M0 -11 Q 1.2 -1.2 11 0 Q 1.2 1.2 0 11 Q -1.2 1.2 -11 0 Q -1.2 -1.2 0 -11 Z" fill="#fff6d0" />
            <circle r="3" fill="#ffffff" />
          </svg>
        </div>
      </div>
      <div
        v-for="k in COLA"
        :key="k"
        class="xmz-x xmz-x--cola"
        :style="{ '--d': `${e.d + k * 0.035}s` }"
      >
        <div class="xmz-y">
          <i class="xmz-chispa" :style="{ '--o': 1 - k / (COLA + 1), '--t': `${5.5 - k * 0.35}px` }"></i>
        </div>
      </div>

      <!-- estallido, donde termina el recorrido de esta estrella -->
      <div :ref="(el) => (booms[i] = el)" class="xmz-boom">
        <i class="xmz-destello"></i>
        <i
          v-for="(q, j) in ESQUIRLAS"
          :key="j"
          class="xmz-esquirla"
          :style="{ '--dx': `${q.dx}px`, '--dy': `${q.dy}px` }"
        ></i>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onBeforeUnmount } from "vue";

const emit = defineEmits(["explota"]);

// fx: dónde estalla, en % del ancho; fy: px bajo el header; d: salida en s.
const estrellas = [
  { fx: "16%", fy: 120, d: 0.5 },
  { fx: "47%", fy: 36, d: 1.1 },
  { fx: "82%", fy: 150, d: 1.7 },
];
const COLA = 10;
const ESQUIRLAS = Array.from({ length: 8 }, (_, j) => {
  const a = (j / 8) * Math.PI * 2 + 0.3 * (j % 2);
  const d = 34 + (j % 3) * 14;
  return { dx: Math.round(Math.cos(a) * d), dy: Math.round(Math.sin(a) * d) };
});
const CRUCE_MS = 2500; // 12,5 % del ciclo de 20 s
const booms = [];
const esperas = [];

// La animación avisa cuando arranca cada vuelta; el estallido llega al terminar el cruce.
function programar(i, e) {
  if (e.target !== e.currentTarget) return;
  clearTimeout(esperas[i]);
  esperas[i] = setTimeout(() => {
    const r = booms[i]?.getBoundingClientRect();
    if (r) emit("explota", { x: r.left + r.width / 2, y: r.top + r.height / 2 });
  }, CRUCE_MS);
}

onBeforeUnmount(() => esperas.forEach(clearTimeout));
</script>

<style scoped>
.xmz {
  position: absolute;
  left: 0;
  right: 0;
  top: calc(var(--xm-header, 120px) + 10px);
  height: 0;
  pointer-events: none;
}

.xmz-una {
  --fy-px: calc(var(--fy) * 1px);
}

/* Ancho completo: translateX en % recorre el ancho de la zona. */
.xmz-x {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  transform: translateX(-60px);
  animation: xmz-x 20s linear infinite;
  animation-delay: var(--d);
}

.xmz-y {
  animation: xmz-y 20s ease-in infinite;
  animation-delay: var(--d);
}

/* Cruza en 2,5 s (12,5 % del ciclo) y desaparece en el estallido. */
@keyframes xmz-x {
  0%   { transform: translateX(-60px); opacity: 1; }
  12.5% { transform: translateX(var(--fx)); opacity: 1; }
  12.6%, 100% { transform: translateX(var(--fx)); opacity: 0; }
}

@keyframes xmz-y {
  0%   { transform: translateY(calc(var(--fy-px) - 70px)); }
  12.5% { transform: translateY(var(--fy-px)); }
  100% { transform: translateY(var(--fy-px)); }
}

.xmz-estrella {
  display: block;
  width: 22px;
  height: 22px;
  margin: -11px 0 0 -11px;
  filter: drop-shadow(0 0 6px #ffd76a);
}

.xmz-chispa {
  display: block;
  width: var(--t);
  height: var(--t);
  margin: calc(var(--t) / -2) 0 0 calc(var(--t) / -2);
  border-radius: 50%;
  background: #ffe9a8;
  opacity: var(--o);
  box-shadow: 0 0 7px 2px #ffd76a;
}

.xmz-boom {
  position: absolute;
  left: var(--fx);
  top: var(--fy-px);
  width: 0;
  height: 0;
}

.xmz-destello {
  position: absolute;
  left: -32px;
  top: -32px;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: radial-gradient(circle, #fffef5 0%, rgba(255, 233, 168, 0.7) 25%, rgba(255, 215, 106, 0.2) 50%, rgba(255, 215, 106, 0) 70%);
  opacity: 0;
  transform: scale(0.2);
  animation: xmz-destello 20s ease-out infinite;
  animation-delay: var(--d);
}

@keyframes xmz-destello {
  0%, 12.4% { opacity: 0; transform: scale(0.2); }
  13%  { opacity: 1; transform: scale(1); }
  16%  { opacity: 0; transform: scale(2); }
  100% { opacity: 0; transform: scale(2); }
}

.xmz-esquirla {
  position: absolute;
  left: -2px;
  top: -2px;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: #fff3c4;
  box-shadow: 0 0 5px 2px #ffd76a;
  opacity: 0;
  animation: xmz-esquirla 20s cubic-bezier(0.1, 0.8, 0.3, 1) infinite;
  animation-delay: var(--d);
}

@keyframes xmz-esquirla {
  0%, 12.4% { opacity: 0; transform: translate(0, 0) scale(1); }
  12.6% { opacity: 1; }
  17%  { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(0.4); }
  100% { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(0.4); }
}

@media (max-width: 600px) {
  .xmz-una { --fy-px: calc(var(--fy) * 0.55px); }
}

@media (prefers-reduced-motion: reduce) {
  .xmz { display: none; }
}
</style>
