<!-- src/modules/shop/components/ShopEstrellaFugaz.vue
     Modo navidad: tres estrellas fugaces blancas entran por la izquierda, una
     detrás de otra, con cola de chispas, y cada una estalla (destello; el
     anillo de chispas lo dibuja ShopNavidad) en una zona distinta del banner: izquierda, arriba al centro y
     derecha. Cada estallido avisa con el evento "explota" y su posición en la
     página: ShopNavidad hace salir de ahí las estrellitas que flotan y caen.
     Primera a los 0,5 s, se repite cada 32 s (cada fuego dura unos 30 s).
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
            <path d="M0 -11 Q 1.2 -1.2 11 0 Q 1.2 1.2 0 11 Q -1.2 1.2 -11 0 Q -1.2 -1.2 0 -11 Z" fill="#ffffff" />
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
      </div>
    </div>
  </div>
</template>

<script setup>
import { onBeforeUnmount } from "vue";

const emit = defineEmits(["explota"]);

// fx: dónde estalla, en % del ancho; fy: px bajo el header; d: salida en s.
// Salen cada 1,2 s para que cada estallido se vea solo: 3,0 / 4,2 / 5,4 s.
const estrellas = [
  { fx: "16%", fy: 130, d: 0.5 },
  { fx: "47%", fy: 95, d: 1.7 },
  { fx: "82%", fy: 160, d: 2.9 },
];
const COLA = 10;
const CRUCE_MS = 2500; // 7,8 % del ciclo de 32 s
const booms = [];
const esperas = [];

const CICLO_MS = 32000;

// La animación avisa cuando arranca cada vuelta; el estallido llega al terminar
// el cruce. La espera se calcula con el reloj de la propia animación (el evento
// puede llegar tarde y un setTimeout fijo se iría corriendo respecto del dibujo).
// Con la pestaña oculta no se estalla: el navegador frena los temporizadores y
// al volver se juntarían varios fuegos de golpe; la vuelta siguiente sale bien.
function programar(i, e) {
  if (e.target !== e.currentTarget) return;
  clearTimeout(esperas[i]);
  let espera = CRUCE_MS;
  const anim = e.target.getAnimations?.().find((a) => String(a.animationName || "").startsWith("xmz-x"));
  if (anim && typeof anim.currentTime === "number") {
    const retraso = estrellas[i].d * 1000;
    const enVuelta = (((anim.currentTime - retraso) % CICLO_MS) + CICLO_MS) % CICLO_MS;
    if (enVuelta > CRUCE_MS) return; // ya pasó el estallido de esta vuelta
    espera = CRUCE_MS - enVuelta;
  }
  esperas[i] = setTimeout(() => {
    if (document.hidden) return;
    const r = booms[i]?.getBoundingClientRect();
    if (r) emit("explota", { x: r.left + r.width / 2, y: r.top + r.height / 2 });
  }, espera);
}

onBeforeUnmount(() => esperas.forEach(clearTimeout));
</script>

<style scoped>
/* Todas pasan por debajo del header (pedido del usuario): la capa arranca en
   su borde inferior y recorta, así una estrella que viene de arriba aparece
   saliendo de abajo del header y nunca se dibuja encima de él. */
.xmz {
  position: absolute;
  left: 0;
  right: 0;
  top: var(--xm-header, 120px);
  bottom: 0;
  overflow: hidden;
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
  animation: xmz-x 32s linear infinite;
  animation-delay: var(--d);
}

.xmz-y {
  animation: xmz-y 32s ease-in infinite;
  animation-delay: var(--d);
}

/* Cruza en 2,5 s (7,8 % del ciclo de 32 s) y desaparece en el estallido. */
@keyframes xmz-x {
  0%   { transform: translateX(-60px); opacity: 1; }
  7.8% { transform: translateX(var(--fx)); opacity: 1; }
  7.9%, 100% { transform: translateX(var(--fx)); opacity: 0; }
}

@keyframes xmz-y {
  0%   { transform: translateY(calc(var(--fy-px) - 70px)); }
  7.8% { transform: translateY(var(--fy-px)); }
  100% { transform: translateY(var(--fy-px)); }
}

.xmz-estrella {
  display: block;
  width: 28px;
  height: 28px;
  margin: -14px 0 0 -14px;
  filter: drop-shadow(0 0 4px #ffffff) drop-shadow(0 0 10px rgba(200, 225, 255, 0.9));
}

.xmz-chispa {
  display: block;
  width: var(--t);
  height: var(--t);
  margin: calc(var(--t) / -2) 0 0 calc(var(--t) / -2);
  border-radius: 50%;
  background: #ffffff;
  opacity: var(--o);
  box-shadow: 0 0 8px 2px rgba(220, 235, 255, 0.95);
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
  left: -60px;
  top: -60px;
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: radial-gradient(circle, #ffffff 0%, rgba(255, 255, 255, 0.85) 18%, rgba(215, 232, 255, 0.35) 42%, rgba(215, 232, 255, 0) 70%);
  opacity: 0;
  transform: scale(0.2);
  animation: xmz-destello 32s ease-out infinite;
  animation-delay: var(--d);
}

@keyframes xmz-destello {
  0%, 7.7% { opacity: 0; transform: scale(0.2); }
  8% { opacity: 1; transform: scale(0.8); }
  9.1% { opacity: 0; transform: scale(1.6); }
  100% { opacity: 0; transform: scale(2); }
}

@media (max-width: 600px) {
  .xmz-una { --fy-px: calc(var(--fy) * 0.55px); }
}

@media (prefers-reduced-motion: reduce) {
  .xmz { display: none; }
}
</style>
