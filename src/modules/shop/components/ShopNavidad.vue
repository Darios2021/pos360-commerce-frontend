<!-- src/modules/shop/components/ShopNavidad.vue
     Decoración de navidad del header de la tienda:
     - nieve que cae dentro de la franja del header, por detrás del logo y el buscador;
     - Papá Noel en trineo cruzando la franja cada 40 s (ShopTrineoNavidad);
     - guirnalda de luces colgando del borde inferior del header.
     Se monta como último hijo de <header class="ml-header"> (sticky, z-index 60), así
     que viaja con el header y queda por debajo de diálogos, menús y el carrito.
     No recibe clics. Sin movimiento si el sistema pide reducir animaciones.
     Cuándo se muestra: utils/navidad.js. -->
<template>
  <div class="xm-raiz" aria-hidden="true">
  <!-- Por delante del contenido del header: el trineo (no recibe clics) -->
  <div class="xm-frente">
    <ShopTrineoNavidad />
  </div>

  <div class="xm">
    <!-- Franja recortada al header: la nieve no desborda la página -->
    <div class="xm-cielo">
      <canvas ref="lienzo" class="xm-nieve" />
    </div>

    <svg
      class="xm-guirnalda"
      :width="ancho"
      :height="ALTO"
      :viewBox="`0 0 ${ancho} ${ALTO}`"
      focusable="false"
    >
      <path :d="cable" class="xm-cable" />
      <g
        v-for="f in focos"
        :key="f.i"
        :transform="`translate(${f.x} ${f.y}) rotate(${f.giro})`"
      >
        <rect x="-3" y="0" width="6" height="5" rx="1.2" class="xm-zocalo" />
        <ellipse
          cx="0"
          cy="11"
          rx="5"
          ry="7"
          class="xm-foco"
          :class="`xm-foco--${f.color}`"
          :style="{ animationDelay: `${f.retardo}s` }"
        />
      </g>
    </svg>
  </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from "vue";
import ShopTrineoNavidad from "@/modules/shop/components/ShopTrineoNavidad.vue";

const ALTO = 26;       // alto de la guirnalda, cuelga por debajo del header
const PASO = 46;       // distancia entre focos
const COLORES = ["rojo", "verde", "oro", "azul"];

const lienzo = ref(null);
const ancho = ref(0);

// Cable: una comba entre cada par de enganches; el foco cuelga del punto más bajo.
const focos = computed(() => {
  const n = Math.max(0, Math.ceil(ancho.value / PASO));
  return Array.from({ length: n }, (_, i) => ({
    i,
    x: i * PASO + PASO / 2,
    y: 6,
    giro: i % 2 ? 8 : -8,
    color: COLORES[i % COLORES.length],
    retardo: ((i * 7) % 11) / 10,
  }));
});

const cable = computed(() => {
  const n = Math.ceil(ancho.value / PASO);
  let d = "M 0 1";
  for (let i = 0; i < n; i++) {
    const x0 = i * PASO;
    // Bézier cuadrática con control a 2x la flecha: pasa por y=6 en el medio
    d += ` Q ${x0 + PASO / 2} 11 ${x0 + PASO} 1`;
  }
  return d;
});

/* ── Nieve ─────────────────────────────────────────────────────────────── */
let ctx = null;
let copos = [];
let raf = 0;
let ro = null;
let ultimo = 0;
const quieto =
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

function sembrar(w, h) {
  // Pocos copos: uno cada ~28 px de ancho, con techo para pantallas grandes.
  const n = Math.min(70, Math.max(14, Math.round(w / 28)));
  copos = Array.from({ length: n }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: 0.8 + Math.random() * 1.7,
    v: 10 + Math.random() * 18,        // px por segundo
    fase: Math.random() * Math.PI * 2,
    a: 0.45 + Math.random() * 0.45,
  }));
}

function medir() {
  const c = lienzo.value;
  if (!c) return;
  const caja = c.parentElement.getBoundingClientRect();
  ancho.value = Math.round(caja.width);

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.round(caja.width);
  const h = Math.round(caja.height);
  c.width = w * dpr;
  c.height = h * dpr;
  c.style.width = `${w}px`;
  c.style.height = `${h}px`;
  ctx = c.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  sembrar(w, h);
  dibujar(0);
}

function dibujar(dt) {
  if (!ctx || !lienzo.value) return;
  const w = lienzo.value.width / Math.min(window.devicePixelRatio || 1, 2);
  const h = lienzo.value.height / Math.min(window.devicePixelRatio || 1, 2);
  ctx.clearRect(0, 0, w, h);
  for (const p of copos) {
    p.y += p.v * dt;
    p.fase += dt * 0.9;
    p.x += Math.sin(p.fase) * 6 * dt;
    if (p.y - p.r > h) {
      p.y = -p.r;
      p.x = Math.random() * w;
    }
    if (p.x < -4) p.x = w + 4;
    if (p.x > w + 4) p.x = -4;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${p.a})`;
    ctx.fill();
  }
}

function cuadro(t) {
  const dt = ultimo ? Math.min((t - ultimo) / 1000, 0.05) : 0;
  ultimo = t;
  dibujar(dt);
  raf = requestAnimationFrame(cuadro);
}

function arrancar() {
  if (quieto || raf) return;
  ultimo = 0;
  raf = requestAnimationFrame(cuadro);
}

function parar() {
  if (raf) cancelAnimationFrame(raf);
  raf = 0;
}

function alCambiarVisibilidad() {
  if (document.hidden) parar();
  else arrancar();
}

onMounted(() => {
  medir();
  ro = new ResizeObserver(() => medir());
  ro.observe(lienzo.value.parentElement);
  document.addEventListener("visibilitychange", alCambiarVisibilidad);
  arrancar();
});

onBeforeUnmount(() => {
  parar();
  ro?.disconnect();
  document.removeEventListener("visibilitychange", alCambiarVisibilidad);
});
</script>

<style scoped>
/* Ocupa el header entero; z-index -1 dentro del contexto del header (z 60):
   queda sobre su fondo y debajo de logo, buscador y menús. */
.xm {
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
}

/* Sin caja propia: no crea contexto de apilado, así .xm y .xm-frente
   se ordenan dentro del header. */
.xm-raiz {
  display: contents;
}

.xm-frente {
  position: absolute;
  inset: 0;
  z-index: 2;
  overflow: hidden;
  pointer-events: none;
}

.xm-cielo {
  position: absolute;
  inset: 0;
  overflow: hidden;
}

.xm-nieve {
  position: absolute;
  inset: 0;
  display: block;
}

.xm-guirnalda {
  position: absolute;
  left: 0;
  top: 100%;
  margin-top: -2px;
  display: block;
  overflow: visible;
  pointer-events: none;
}

.xm-cable {
  fill: none;
  stroke: #1c3a26;
  stroke-width: 1.6;
}

.xm-zocalo {
  fill: #3d4a42;
}

.xm-foco {
  animation: xm-titila 1.6s ease-in-out infinite alternate;
}
.xm-foco--rojo  { fill: #e53935; filter: drop-shadow(0 0 4px rgba(229, 57, 53, 0.85)); }
.xm-foco--verde { fill: #2bb24c; filter: drop-shadow(0 0 4px rgba(43, 178, 76, 0.85)); }
.xm-foco--oro   { fill: #ffc21a; filter: drop-shadow(0 0 4px rgba(255, 194, 26, 0.9)); }
.xm-foco--azul  { fill: #4fa3ff; filter: drop-shadow(0 0 4px rgba(79, 163, 255, 0.85)); }

@keyframes xm-titila {
  0%   { opacity: 1; }
  100% { opacity: 0.45; }
}

@media (prefers-reduced-motion: reduce) {
  .xm-foco { animation: none; }
}
</style>
