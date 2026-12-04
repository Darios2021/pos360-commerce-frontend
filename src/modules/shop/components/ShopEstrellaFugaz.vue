<!-- src/modules/shop/components/ShopEstrellaFugaz.vue
     Modo navidad: estrella fugaz dorada que entra por la izquierda con una cola
     de chispas, cruza en curva hasta el 62 % del ancho y explota (destello y
     esquirlas). Cada vez que explota avisa con el evento "explota" y la posición
     del estallido en la página: ShopNavidad hace salir de ahí la lluvia de
     estrellitas (la primera vez la enciende). Sale a los 0,5 s y se repite cada 20 s.
     La curva sale de combinar dos animaciones: x lineal (envoltorio) e y
     acelerando (interior); cada chispa de la cola repite el recorrido con un
     retraso. Arranca debajo del header (--xm-header, lo publica ShopNavidad).
     Lo monta ShopNavidad dentro de su zona recortada: no recibe clics. -->
<template>
  <div class="xmz" aria-hidden="true">
    <div class="xmz-x" style="animation-delay: 0.5s" @animationstart="programar" @animationiteration="programar">
      <div class="xmz-y" style="animation-delay: 0.5s">
        <svg class="xmz-estrella" viewBox="-12 -12 24 24" focusable="false">
          <path d="M0 -11 Q 1.2 -1.2 11 0 Q 1.2 1.2 0 11 Q -1.2 1.2 -11 0 Q -1.2 -1.2 0 -11 Z" fill="#fff6d0" />
          <circle r="3" fill="#ffffff" />
        </svg>
      </div>
    </div>
    <div class="xmz-x" style="animation-delay: 0.535s">
      <div class="xmz-y" style="animation-delay: 0.535s">
        <i class="xmz-chispa" style="--o: 1.00; --t: 6.0px"></i>
      </div>
    </div>
    <div class="xmz-x" style="animation-delay: 0.570s">
      <div class="xmz-y" style="animation-delay: 0.570s">
        <i class="xmz-chispa" style="--o: 0.93; --t: 5.7px"></i>
      </div>
    </div>
    <div class="xmz-x" style="animation-delay: 0.605s">
      <div class="xmz-y" style="animation-delay: 0.605s">
        <i class="xmz-chispa" style="--o: 0.87; --t: 5.4px"></i>
      </div>
    </div>
    <div class="xmz-x" style="animation-delay: 0.640s">
      <div class="xmz-y" style="animation-delay: 0.640s">
        <i class="xmz-chispa" style="--o: 0.80; --t: 5.0px"></i>
      </div>
    </div>
    <div class="xmz-x" style="animation-delay: 0.675s">
      <div class="xmz-y" style="animation-delay: 0.675s">
        <i class="xmz-chispa" style="--o: 0.73; --t: 4.7px"></i>
      </div>
    </div>
    <div class="xmz-x" style="animation-delay: 0.710s">
      <div class="xmz-y" style="animation-delay: 0.710s">
        <i class="xmz-chispa" style="--o: 0.67; --t: 4.4px"></i>
      </div>
    </div>
    <div class="xmz-x" style="animation-delay: 0.745s">
      <div class="xmz-y" style="animation-delay: 0.745s">
        <i class="xmz-chispa" style="--o: 0.60; --t: 4.1px"></i>
      </div>
    </div>
    <div class="xmz-x" style="animation-delay: 0.780s">
      <div class="xmz-y" style="animation-delay: 0.780s">
        <i class="xmz-chispa" style="--o: 0.53; --t: 3.8px"></i>
      </div>
    </div>
    <div class="xmz-x" style="animation-delay: 0.815s">
      <div class="xmz-y" style="animation-delay: 0.815s">
        <i class="xmz-chispa" style="--o: 0.47; --t: 3.4px"></i>
      </div>
    </div>
    <div class="xmz-x" style="animation-delay: 0.850s">
      <div class="xmz-y" style="animation-delay: 0.850s">
        <i class="xmz-chispa" style="--o: 0.40; --t: 3.1px"></i>
      </div>
    </div>
    <div class="xmz-x" style="animation-delay: 0.885s">
      <div class="xmz-y" style="animation-delay: 0.885s">
        <i class="xmz-chispa" style="--o: 0.33; --t: 2.8px"></i>
      </div>
    </div>
    <div class="xmz-x" style="animation-delay: 0.920s">
      <div class="xmz-y" style="animation-delay: 0.920s">
        <i class="xmz-chispa" style="--o: 0.27; --t: 2.5px"></i>
      </div>
    </div>
    <div class="xmz-x" style="animation-delay: 0.955s">
      <div class="xmz-y" style="animation-delay: 0.955s">
        <i class="xmz-chispa" style="--o: 0.20; --t: 2.2px"></i>
      </div>
    </div>
    <div class="xmz-x" style="animation-delay: 0.990s">
      <div class="xmz-y" style="animation-delay: 0.990s">
        <i class="xmz-chispa" style="--o: 0.13; --t: 1.8px"></i>
      </div>
    </div>

    <!-- estallido, en el punto donde termina el recorrido -->
    <div ref="boom" class="xmz-boom">
      <i class="xmz-destello"></i>
      <i class="xmz-esquirla" style="--dx: 55px; --dy: 0px"></i>
      <i class="xmz-esquirla" style="--dx: 64px; --dy: 43px"></i>
      <i class="xmz-esquirla" style="--dx: 70px; --dy: 70px"></i>
      <i class="xmz-esquirla" style="--dx: 11px; --dy: 54px"></i>
      <i class="xmz-esquirla" style="--dx: 0px; --dy: 77px"></i>
      <i class="xmz-esquirla" style="--dx: -55px; --dy: 82px"></i>
      <i class="xmz-esquirla" style="--dx: -39px; --dy: 39px"></i>
      <i class="xmz-esquirla" style="--dx: -76px; --dy: 15px"></i>
      <i class="xmz-esquirla" style="--dx: -99px; --dy: 0px"></i>
      <i class="xmz-esquirla" style="--dx: -46px; --dy: -31px"></i>
      <i class="xmz-esquirla" style="--dx: -54px; --dy: -54px"></i>
      <i class="xmz-esquirla" style="--dx: -19px; --dy: -97px"></i>
      <i class="xmz-esquirla" style="--dx: -0px; --dy: -55px"></i>
      <i class="xmz-esquirla" style="--dx: 43px; --dy: -64px"></i>
      <i class="xmz-esquirla" style="--dx: 70px; --dy: -70px"></i>
      <i class="xmz-esquirla" style="--dx: 54px; --dy: -11px"></i>
    </div>
  </div>
</template>

<script setup>
import { ref, onBeforeUnmount } from "vue";

const emit = defineEmits(["explota"]);
const boom = ref(null);
const CRUCE_MS = 2500; // 12,5 % del ciclo de 20 s
let espera = 0;

// La animación avisa cuando arranca cada vuelta; el estallido llega al terminar el cruce.
function programar(e) {
  if (e.animationName && !/xmz-x/.test(e.animationName)) return;
  clearTimeout(espera);
  espera = setTimeout(() => {
    const r = boom.value?.getBoundingClientRect();
    if (r) emit("explota", { x: r.left + r.width / 2, y: r.top + r.height / 2 });
  }, CRUCE_MS);
}

onBeforeUnmount(() => clearTimeout(espera));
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

/* Ancho completo: translateX en % recorre el ancho de la zona. */
.xmz-x {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  transform: translateX(-60px);
  animation: xmz-x 20s linear infinite;
}

.xmz-y {
  animation: xmz-y 20s ease-in infinite;
}

/* Cruza en 2,5 s (12,5 % del ciclo) y desaparece en el estallido. */
@keyframes xmz-x {
  0%   { transform: translateX(-60px); opacity: 1; }
  12.5% { transform: translateX(62%); opacity: 1; }
  12.6%, 100% { transform: translateX(62%); opacity: 0; }
}

@keyframes xmz-y {
  0%   { transform: translateY(0); }
  12.5% { transform: translateY(150px); }
  100% { transform: translateY(150px); }
}

.xmz-estrella {
  display: block;
  width: 26px;
  height: 26px;
  margin: -13px 0 0 -13px;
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
  box-shadow: 0 0 8px 2px #ffd76a;
}

/* Estallido: mismo punto final que el recorrido. */
.xmz-boom {
  position: absolute;
  left: 62%;
  top: 150px;
  width: 0;
  height: 0;
}

.xmz-destello {
  position: absolute;
  left: -40px;
  top: -40px;
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: radial-gradient(circle, #fffef5 0%, rgba(255, 233, 168, 0.75) 25%, rgba(255, 215, 106, 0.25) 50%, rgba(255, 215, 106, 0) 70%);
  opacity: 0;
  transform: scale(0.2);
  animation: xmz-destello 20s ease-out infinite;
  animation-delay: 0.5s;
}

@keyframes xmz-destello {
  0%, 12.4% { opacity: 0; transform: scale(0.2); }
  13%  { opacity: 1; transform: scale(1.1); }
  17%  { opacity: 0; transform: scale(2.2); }
  100% { opacity: 0; transform: scale(2.2); }
}

.xmz-esquirla {
  position: absolute;
  left: -2.5px;
  top: -2.5px;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #fff3c4;
  box-shadow: 0 0 6px 2px #ffd76a;
  opacity: 0;
  animation: xmz-esquirla 20s cubic-bezier(0.1, 0.8, 0.3, 1) infinite;
  animation-delay: 0.5s;
}

@keyframes xmz-esquirla {
  0%, 12.4% { opacity: 0; transform: translate(0, 0) scale(1); }
  12.6% { opacity: 1; }
  18%  { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(0.4); }
  100% { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(0.4); }
}

@media (max-width: 600px) {
  @keyframes xmz-y {
    0%   { transform: translateY(0); }
    12.5% { transform: translateY(90px); }
    100% { transform: translateY(90px); }
  }
  .xmz-boom { top: 90px; }
}

@media (prefers-reduced-motion: reduce) {
  .xmz { display: none; }
}
</style>
