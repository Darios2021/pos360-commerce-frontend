<!-- src/modules/shop/components/ShopNavidad.vue
     Decoración de navidad del header de la tienda: estrellitas de luz blancas que
     nacen del estallido de la estrella fugaz (ShopEstrellaFugaz) y después
     caen por detrás del header y aparecen al salir por su borde inferior, sobre
     el banner principal
     (.ml-hero) que tiene debajo; ahí también cruza la estrella fugaz
     (ShopEstrellaFugaz) y se asoma Papá Noel (ShopNoelAsoma).
     Se monta como último hijo de <header class="ml-header"> (sticky, z-index 60).
     La capa va con z-index -1 dentro del header: en la franja del header queda
     por detrás de logo y buscador, y la parte que baja sobre el hero queda por
     encima de él (todo el header está por encima del contenido). Hoy el header se
     va con la página y la zona baja junto con el hero; si quedara fijo (sticky),
     la zona se recorta hasta el borde inferior del hero. Sin hero, solo el header.
     No recibe clics. Sin movimiento si el sistema pide reducir animaciones.
     Cuándo se muestra: utils/navidad.js. -->
<template>
  <div ref="zona" class="xm" aria-hidden="true">
    <canvas ref="lienzo" class="xm-luces" />
    <!-- Estrella fugaz y Papá Noel que se asoma: solo donde hay banner (home) -->
    <template v-if="hayHero && listo">
      <ShopEstrellaFugaz @explota="explosion" />
      <ShopNoelAsoma />
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import ShopEstrellaFugaz from "@/modules/shop/components/ShopEstrellaFugaz.vue";
import ShopNoelAsoma from "@/modules/shop/components/ShopNoelAsoma.vue";

const zona = ref(null);
const lienzo = ref(null);
const hayHero = ref(false);
// La estrella fugaz y Papá Noel esperan a que se vaya el cargador de la tienda
// (.srl-mask, ShopRouteRestoreOverlay): si no, cruzan y explotan detrás de él.
const listo = ref(false);
let esperaCargador = 0;

// Colores de las estrellitas: blancos (pedido del usuario: ni rojo ni amarillo).
const COLORES = ["#ffffff", "#f4f8ff", "#eef4ff"];
const SPRITE = 48; // px del sprite de cada color (estrella + halo)

let ctx = null;
let sprites = [];
let luces = [];
let raf = 0;
let ro = null;
let ultimo = 0;
let ancho = 0;
let alto = 0;
let altoHeader = 0; // las estrellas solo se ven por debajo: salen de atrás del header
let hero = null;
// La lluvia arranca apagada: la enciende el estallido de la estrella fugaz.
let encendida = false;
let respaldo = 0;
let ultimaBusqueda = 0;
const quieto =
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/* ── Sprites: una estrella de cuatro puntas con halo, por color ─────────── */
function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

function hacerSprite(color) {
  const c = document.createElement("canvas");
  c.width = c.height = SPRITE;
  const g = c.getContext("2d");
  const m = SPRITE / 2;

  // halo
  const halo = g.createRadialGradient(m, m, 0, m, m, m);
  halo.addColorStop(0, hexA(color, 0.45));
  halo.addColorStop(0.35, hexA(color, 0.14));
  halo.addColorStop(1, hexA(color, 0));
  g.fillStyle = halo;
  g.fillRect(0, 0, SPRITE, SPRITE);

  // estrella de cuatro puntas, lados curvos
  const r = SPRITE * 0.34;
  const k = SPRITE * 0.05;
  g.beginPath();
  g.moveTo(m, m - r);
  g.quadraticCurveTo(m + k, m - k, m + r, m);
  g.quadraticCurveTo(m + k, m + k, m, m + r);
  g.quadraticCurveTo(m - k, m + k, m - r, m);
  g.quadraticCurveTo(m - k, m - k, m, m - r);
  g.closePath();
  g.shadowColor = color;
  g.shadowBlur = 6;
  g.fillStyle = color;
  g.fill();

  // centro blanco
  const centro = g.createRadialGradient(m, m, 0, m, m, SPRITE * 0.09);
  centro.addColorStop(0, "rgba(255,255,255,1)");
  centro.addColorStop(1, "rgba(255,255,255,0)");
  g.shadowBlur = 0;
  g.fillStyle = centro;
  g.fillRect(0, 0, SPRITE, SPRITE);
  return c;
}

/* ── Zona: header + hero ──────────────────────────────────────────────── */
function header() {
  return zona.value?.parentElement || null;
}

function buscarHero(t) {
  // Cambia con la ruta: se vuelve a buscar cada segundo.
  if (!hero || !hero.isConnected || t - ultimaBusqueda > 1000) {
    hero = document.querySelector(".scope-shop .ml-hero");
    ultimaBusqueda = t;
  }
  return hero;
}

// Alto de la zona completa: del borde superior del header al inferior del hero.
function altoCompleto() {
  const h = header();
  if (!h) return 0;
  const rh = h.getBoundingClientRect();
  const he = buscarHero(performance.now());
  if (!he) return Math.round(rh.height);
  const re = he.getBoundingClientRect();
  // El header arranca en el borde superior de la página: el alto completo es
  // dónde termina el hero en la página, no en la ventana.
  return Math.round(Math.max(rh.height, re.bottom + window.scrollY));
}

// Alto visible ahora: hasta el borde inferior del hero, nunca menos que el header.
function ajustarRecorte(t) {
  const h = header();
  if (!h || !zona.value) return;
  const rh = h.getBoundingClientRect();
  const he = buscarHero(t);
  let visible = rh.height;
  if (he) {
    const re = he.getBoundingClientRect();
    visible = Math.max(rh.height, Math.min(alto, re.bottom - rh.top));
  }
  zona.value.style.height = `${Math.round(visible)}px`;
}

function nueva(enCualquierAltura) {
  return {
    x: Math.random() * ancho,
    y: enCualquierAltura ? Math.random() * alto : -12,
    t: 4 + Math.random() * 5.5,          // tamaño en px
    v: 8 + Math.random() * 12,           // caída, px por segundo
    fase: Math.random() * Math.PI * 2,   // titileo
    ritmo: 0.8 + Math.random() * 1.4,
    giro: Math.random() * Math.PI,
    vg: (Math.random() - 0.5) * 0.4,
    deriva: Math.random() * Math.PI * 2,
    vx: 0, // empuje del estallido, se frena solo
    vy: 0,
    aparece: 1, // 0 a 1: fundido de entrada
    s: sprites[Math.floor(Math.random() * sprites.length)],
  };
}

function sembrar() {
  // Una estrellita cada ~16000 px² de zona, con techo.
  const n = Math.min(50, Math.max(10, Math.round((ancho * alto) / 16000)));
  luces = Array.from({ length: n }, () => nueva(true));
}

function medir() {
  const c = lienzo.value;
  const h = header();
  if (!c || !h) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const nuevoAncho = Math.round(h.getBoundingClientRect().width);
  const nuevoAlto = altoCompleto();
  altoHeader = Math.round(h.getBoundingClientRect().height);
  zona.value?.style.setProperty("--xm-header", `${altoHeader}px`);
  hayHero.value = !!buscarHero(performance.now());
  if (nuevoAncho === ancho && nuevoAlto === alto && ctx) return;
  ancho = nuevoAncho;
  alto = nuevoAlto;
  c.width = ancho * dpr;
  c.height = alto * dpr;
  c.style.width = `${ancho}px`;
  c.style.height = `${alto}px`;
  ctx = c.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  sembrar();
  ajustarRecorte(performance.now());
  dibujar(0, performance.now());
}

function dibujar(dt, t) {
  if (!ctx) return;
  ctx.clearRect(0, 0, ancho, alto);
  if (!encendida) return;
  // Recorte en el borde inferior del header: caen por detrás y aparecen al salir.
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, altoHeader, ancho, Math.max(0, alto - altoHeader));
  ctx.clip();
  for (const p of luces) {
    if (p.vx || p.vy) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const freno = Math.exp(-2.4 * dt);
      p.vx *= freno;
      p.vy *= freno;
      if (Math.abs(p.vx) + Math.abs(p.vy) < 2) p.vx = p.vy = 0;
    }
    if (p.aparece < 1) p.aparece = Math.min(1, p.aparece + dt * 3);
    p.y += p.v * dt;
    p.deriva += dt * 0.7;
    p.x += Math.sin(p.deriva) * 5 * dt;
    p.giro += p.vg * dt;
    if (p.y - p.t > alto) Object.assign(p, nueva(false));
    if (p.x < -10) p.x = ancho + 10;
    if (p.x > ancho + 10) p.x = -10;

    const brillo = 0.3 + 0.65 * Math.abs(Math.sin(p.fase + (t / 1000) * p.ritmo));
    const tam = p.t * (0.8 + 0.35 * brillo) * 2.2; // el sprite incluye el halo
    ctx.globalAlpha = brillo * p.aparece;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.giro);
    ctx.drawImage(p.s, -tam / 2, -tam / 2, tam, tam);
    ctx.restore();
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

// Estallido de la estrella fugaz (coordenadas de la ventana). La primera vez
// salen de ahí todas las estrellitas; las siguientes, una tanda de 12.
function explosion({ x, y }) {
  if (!zona.value || !luces.length) return;
  const r = zona.value.getBoundingClientRect();
  const cx = x - r.left;
  const cy = y - r.top;
  const tanda = encendida ? luces.slice().sort(() => Math.random() - 0.5).slice(0, 12) : luces;
  for (const p of tanda) {
    const ang = Math.random() * Math.PI * 2;
    const vel = 60 + Math.random() * (encendida ? 180 : 340);
    p.x = cx;
    p.y = cy;
    p.vx = Math.cos(ang) * vel * 1.4; // más abierto a los costados
    p.vy = Math.sin(ang) * vel;
    p.aparece = 0;
  }
  encendida = true;
  clearTimeout(respaldo);
}

function cuadro(t) {
  const dt = ultimo ? Math.min((t - ultimo) / 1000, 0.05) : 0;
  ultimo = t;
  ajustarRecorte(t);
  dibujar(dt, t);
  raf = requestAnimationFrame(cuadro);
}

function arrancar() {
  if (raf) return;
  if (quieto) {
    ajustarRecorte(performance.now());
    return;
  }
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

// El hero carga su imagen después y cambia con la ruta: se vuelve a medir
// cada 1,5 s (sin costo si nada cambió) y al cambiar el tamaño de la ventana.
let remedir = 0;

onMounted(() => {
  sprites = COLORES.map(hacerSprite);
  // Sin animaciones o si el estallido no llega (pestaña oculta, sin banner): se enciende igual.
  if (quieto) encendida = true;
  esperaCargador = setInterval(() => {
    if (document.querySelector(".srl-mask")) return;
    clearInterval(esperaCargador);
    listo.value = true;
    if (!encendida) respaldo = setTimeout(() => (encendida = true), 8000);
  }, 150);
  medir();
  remedir = setInterval(medir, 1500);
  ro = new ResizeObserver(() => medir());
  ro.observe(header());
  window.addEventListener("resize", medir, { passive: true });
  document.addEventListener("visibilitychange", alCambiarVisibilidad);
  arrancar();
});

onBeforeUnmount(() => {
  parar();
  ro?.disconnect();
  clearInterval(remedir);
  clearTimeout(respaldo);
  clearInterval(esperaCargador);
  window.removeEventListener("resize", medir);
  document.removeEventListener("visibilitychange", alCambiarVisibilidad);
});
</script>

<style scoped>
/* Arranca arriba del header y baja hasta el final del hero (alto por JS).
   z-index -1 dentro del contexto del header (z 60): sobre su fondo y debajo
   de logo, buscador y menús; lo que sobresale queda por encima del hero. */
.xm {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 100%;
  z-index: -1;
  overflow: hidden;
  pointer-events: none;
}

.xm-luces {
  position: absolute;
  top: 0;
  left: 0;
  display: block;
}
</style>
