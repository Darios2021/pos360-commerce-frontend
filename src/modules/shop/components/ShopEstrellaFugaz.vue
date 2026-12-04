<!-- src/modules/shop/components/ShopEstrellaFugaz.vue
     Modo navidad: estrella fugaz dorada que cruza el banner en curva, de
     izquierda a derecha, con una cola de chispas. Una vez cada 30 s.
     La curva sale de combinar dos animaciones: x lineal (envoltorio) e y
     acelerando (interior). Cada chispa de la cola repite el recorrido con un
     retraso. Arranca debajo del header (--xm-header, lo publica ShopNavidad).
     Lo monta ShopNavidad dentro de su zona recortada: no recibe clics. -->
<template>
  <div class="xmz" aria-hidden="true">
    <div class="xmz-x" style="animation-delay: 2s">
      <div class="xmz-y" style="animation-delay: 2s">
        <svg class="xmz-estrella" viewBox="-12 -12 24 24" focusable="false">
          <path d="M0 -11 Q 1.2 -1.2 11 0 Q 1.2 1.2 0 11 Q -1.2 1.2 -11 0 Q -1.2 -1.2 0 -11 Z" fill="#fff6d0" />
          <circle r="3" fill="#ffffff" />
        </svg>
      </div>
    </div>
    <div class="xmz-x" style="animation-delay: 2.035s">
      <div class="xmz-y" style="animation-delay: 2.035s">
        <i class="xmz-chispa" style="--o: 1.00; --t: 6.0px"></i>
      </div>
    </div>
    <div class="xmz-x" style="animation-delay: 2.070s">
      <div class="xmz-y" style="animation-delay: 2.070s">
        <i class="xmz-chispa" style="--o: 0.93; --t: 5.7px"></i>
      </div>
    </div>
    <div class="xmz-x" style="animation-delay: 2.105s">
      <div class="xmz-y" style="animation-delay: 2.105s">
        <i class="xmz-chispa" style="--o: 0.87; --t: 5.4px"></i>
      </div>
    </div>
    <div class="xmz-x" style="animation-delay: 2.140s">
      <div class="xmz-y" style="animation-delay: 2.140s">
        <i class="xmz-chispa" style="--o: 0.80; --t: 5.0px"></i>
      </div>
    </div>
    <div class="xmz-x" style="animation-delay: 2.175s">
      <div class="xmz-y" style="animation-delay: 2.175s">
        <i class="xmz-chispa" style="--o: 0.73; --t: 4.7px"></i>
      </div>
    </div>
    <div class="xmz-x" style="animation-delay: 2.210s">
      <div class="xmz-y" style="animation-delay: 2.210s">
        <i class="xmz-chispa" style="--o: 0.67; --t: 4.4px"></i>
      </div>
    </div>
    <div class="xmz-x" style="animation-delay: 2.245s">
      <div class="xmz-y" style="animation-delay: 2.245s">
        <i class="xmz-chispa" style="--o: 0.60; --t: 4.1px"></i>
      </div>
    </div>
    <div class="xmz-x" style="animation-delay: 2.280s">
      <div class="xmz-y" style="animation-delay: 2.280s">
        <i class="xmz-chispa" style="--o: 0.53; --t: 3.8px"></i>
      </div>
    </div>
    <div class="xmz-x" style="animation-delay: 2.315s">
      <div class="xmz-y" style="animation-delay: 2.315s">
        <i class="xmz-chispa" style="--o: 0.47; --t: 3.4px"></i>
      </div>
    </div>
    <div class="xmz-x" style="animation-delay: 2.350s">
      <div class="xmz-y" style="animation-delay: 2.350s">
        <i class="xmz-chispa" style="--o: 0.40; --t: 3.1px"></i>
      </div>
    </div>
    <div class="xmz-x" style="animation-delay: 2.385s">
      <div class="xmz-y" style="animation-delay: 2.385s">
        <i class="xmz-chispa" style="--o: 0.33; --t: 2.8px"></i>
      </div>
    </div>
    <div class="xmz-x" style="animation-delay: 2.420s">
      <div class="xmz-y" style="animation-delay: 2.420s">
        <i class="xmz-chispa" style="--o: 0.27; --t: 2.5px"></i>
      </div>
    </div>
    <div class="xmz-x" style="animation-delay: 2.455s">
      <div class="xmz-y" style="animation-delay: 2.455s">
        <i class="xmz-chispa" style="--o: 0.20; --t: 2.2px"></i>
      </div>
    </div>
    <div class="xmz-x" style="animation-delay: 2.490s">
      <div class="xmz-y" style="animation-delay: 2.490s">
        <i class="xmz-chispa" style="--o: 0.13; --t: 1.8px"></i>
      </div>
    </div>
  </div>
</template>

<style scoped>
.xmz {
  position: absolute;
  left: 0;
  right: 0;
  top: calc(var(--xm-header, 120px) + 10px);
  height: 0;
  pointer-events: none;
}

.xmz-x {
  position: absolute;
  left: 0;
  top: 0;
  transform: translateX(-60px);
  animation: xmz-x 30s linear infinite;
}

.xmz-y {
  animation: xmz-y 30s ease-in infinite;
}

/* Cruza en 3 s (10 % del ciclo) y espera. */
@keyframes xmz-x {
  0%   { transform: translateX(-60px); opacity: 1; }
  10%  { transform: translateX(calc(100vw + 60px)); opacity: 1; }
  10.1%, 100% { transform: translateX(calc(100vw + 60px)); opacity: 0; }
}

@keyframes xmz-y {
  0%   { transform: translateY(0); }
  10%  { transform: translateY(190px); }
  100% { transform: translateY(190px); }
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

@media (max-width: 600px) {
  @keyframes xmz-y {
    0%   { transform: translateY(0); }
    10%  { transform: translateY(110px); }
    100% { transform: translateY(110px); }
  }
}

@media (prefers-reduced-motion: reduce) {
  .xmz { display: none; }
}
</style>
