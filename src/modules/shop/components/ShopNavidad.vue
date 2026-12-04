<!-- src/modules/shop/components/ShopNavidad.vue
     Decoración de navidad del header de la tienda: tres estrellas fugaces
     (ShopEstrellaFugaz) estallan en zonas del banner y de cada estallido salen
     estrellitas blancas que flotan, caen de a poco y se apagan antes de 10 s;
     se dibujan por debajo del header y aparecen al salir por su borde inferior, sobre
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
// No hay lluvia fija: las estrellitas nacen de los estallidos de las estrellas
// fugaces, flotan, caen de a poco y se apagan antes de los 10 s.
const POR_ESTALLIDO = 10;
// Chispas doradas del fuego artificial: anillo que se expande y se apaga en ~2 s.
const CHISPAS = 26;
let chispas = [];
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
  ajustarRecorte(performance.now());
  dibujar(0, performance.now());
}

// Movimiento de cada chispa, progresivo como un fuego artificial:
// 1) sale disparada y frena (freno exponencial);
// 2) flota un rato propio (1,5 a 4 s) meciéndose;
// 3) la gravedad entra de a poco (suavizado) y cae cada vez más rápido;
// 4) se achica y se apaga a su ritmo, entre los 7 y los 10 s.
function suave(x) {
  const k = Math.min(1, Math.max(0, x));
  return k * k * (3 - 2 * k);
}

function dibujar(dt, t) {
  if (!ctx) return;
  ctx.clearRect(0, 0, ancho, alto);
  if (!luces.length && !chispas.length) return;
  // Recorte en el borde inferior del header: nada se dibuja encima de él.
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, altoHeader, ancho, Math.max(0, alto - altoHeader));
  ctx.clip();
  for (const p of luces) {
    p.edad += dt;
    const freno = Math.exp(-2.4 * dt);
    p.vx *= freno;
    p.vy *= freno;
    // gravedad: 0 mientras flota, sube suave durante 2,5 s hasta su máximo
    const g = p.gravedad * suave((p.edad - p.flota) / 2.5);
    p.cae = Math.min(p.cae + g * dt, 90);
    p.x += (p.vx + Math.sin(p.deriva) * 6) * dt;
    p.y += (p.vy + p.cae + Math.sin(p.deriva * 1.3) * 2) * dt;
    p.deriva += dt * 0.9;
    p.giro += p.vg * dt;

    const entra = Math.min(1, p.edad * 4);
    const vida = 1 - suave((p.edad - (p.vida - 3)) / 3); // se apaga en sus últimos 3 s
    const brillo = 0.45 + 0.55 * Math.abs(Math.sin(p.fase + (t / 1000) * p.ritmo));
    const tam = p.t * (0.55 + 0.45 * vida) * (0.85 + 0.3 * brillo) * 2.2; // el sprite incluye el halo
    ctx.globalAlpha = brillo * entra * vida;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.giro);
    ctx.drawImage(p.s, -tam / 2, -tam / 2, tam, tam);
    ctx.restore();
  }
  dibujarChispas(dt);
  ctx.restore();
  ctx.globalAlpha = 1;
  luces = luces.filter((p) => p.edad < p.vida && p.y - p.t < alto);
}

// Fuego artificial: las chispas salen todas casi a la misma velocidad desde el
// punto, así forman un anillo que se expande; frenan, la gravedad las curva y
// se apagan. Se dibujan como trazos en la dirección del movimiento (estela).
function dibujarChispas(dt) {
  if (!chispas.length) return;
  ctx.lineCap = "round";
  for (const c of chispas) {
    c.edad += dt;
    const freno = Math.exp(-2.3 * dt);
    c.vx *= freno;
    c.vy = c.vy * freno + 55 * dt; // gravedad
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    const vida = 1 - c.edad / c.vida;
    if (vida <= 0) continue;
    const largo = 0.07; // s de estela
    const x0 = c.x - c.vx * largo;
    const y0 = c.y - c.vy * largo;
    // halo y núcleo
    ctx.globalAlpha = vida * 0.35;
    ctx.strokeStyle = "#ffcf4d";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(c.x, c.y);
    ctx.stroke();
    ctx.globalAlpha = Math.min(1, vida * 1.4) * (c.titila ? 0.6 + 0.4 * Math.sin(c.edad * 40) : 1);
    ctx.strokeStyle = vida > 0.55 ? "#fffbe6" : "#ffe08a";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(c.x, c.y);
    ctx.stroke();
  }
  chispas = chispas.filter((c) => c.edad < c.vida);
}

// Estallido de una estrella fugaz (coordenadas de la ventana): un anillo de
// chispas doradas y 10 estrellitas blancas que quedan flotando donde termina.
function explosion({ x, y }) {
  if (!zona.value || !sprites.length) return;
  const r = zona.value.getBoundingClientRect();
  const cx = x - r.left;
  const cy = y - r.top;
  // radio final ≈ fuerza / 2,3: ~115 px en escritorio, menos en el teléfono
  const fuerza = (240 + Math.random() * 50) * Math.min(1, Math.max(0.55, ancho / 1100));
  for (let i = 0; i < CHISPAS; i++) {
    const ang = (i / CHISPAS) * Math.PI * 2 + (Math.random() - 0.5) * 0.15;
    const vel = fuerza * (0.9 + Math.random() * 0.15);
    chispas.push({
      x: cx,
      y: cy,
      vx: Math.cos(ang) * vel,
      vy: Math.sin(ang) * vel,
      edad: 0,
      vida: 1.5 + Math.random() * 0.7,
      titila: Math.random() < 0.4,
    });
  }
  for (let i = 0; i < POR_ESTALLIDO; i++) {
    const ang = (i / POR_ESTALLIDO) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
    const vel = fuerza * (0.55 + Math.random() * 0.4);
    luces.push({
      x: cx,
      y: cy,
      vx: Math.cos(ang) * vel,
      vy: Math.sin(ang) * vel,
      cae: 0,
      edad: 0,
      flota: 1.5 + Math.random() * 2.5,
      gravedad: 14 + Math.random() * 16,
      vida: 7 + Math.random() * 3,
      t: 3.5 + Math.random() * 4.5, // tamaño en px
      fase: Math.random() * Math.PI * 2,
      ritmo: 1 + Math.random() * 1.6,
      giro: Math.random() * Math.PI,
      vg: (Math.random() - 0.5) * 0.6,
      deriva: Math.random() * Math.PI * 2,
      s: sprites[Math.floor(Math.random() * sprites.length)],
    });
  }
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
  esperaCargador = setInterval(() => {
    if (document.querySelector(".srl-mask")) return;
    clearInterval(esperaCargador);
    listo.value = true;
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
