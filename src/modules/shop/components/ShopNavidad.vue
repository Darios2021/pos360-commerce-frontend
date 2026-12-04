<!-- src/modules/shop/components/ShopNavidad.vue
     Decoración de navidad del header de la tienda: nieve que cae dentro de la
     franja del header, por detrás del logo y el buscador.
     Se monta como último hijo de <header class="ml-header"> (sticky, z-index 60), así
     que viaja con el header y queda por debajo de diálogos, menús y el carrito.
     No recibe clics. Sin movimiento si el sistema pide reducir animaciones.
     Cuándo se muestra: utils/navidad.js. -->
<template>
  <div class="xm" aria-hidden="true">
    <canvas ref="lienzo" class="xm-nieve" />
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";

const lienzo = ref(null);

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
  overflow: hidden;
  pointer-events: none;
}

.xm-nieve {
  position: absolute;
  inset: 0;
  display: block;
}
</style>
