<!-- src/modules/shop/components/ShopNavidad.vue
     Decoración de navidad del header de la tienda: tres estrellas fugaces
     (ShopEstrellaFugaz) cruzan el banner principal (.ml-hero) y cada una estalla
     en un fuego artificial blanco, fino y abierto, que se abre durante unos
     30 s; los fuegos se dibujan en un lienzo, por debajo del borde del header.
     Ahí también se asoma Papá Noel (ShopNoelAsoma).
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

let ctx = null;
let raf = 0;
let ro = null;
let ultimo = 0;
let ancho = 0;
let alto = 0;
let altoHeader = 0; // los fuegos solo se ven por debajo: nada se dibuja sobre el header
let hero = null;
let ultimaBusqueda = 0;
const quieto =
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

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
  dibujar(0);
}

/* ── Fuegos artificiales ──────────────────────────────────────────────
   Cada estallido es una esfera que se abre despacio durante unos 30 s (pedido
   del usuario): rápido al principio y cada vez más lento, hasta llegar a su
   tamaño en todas las direcciones; recién ahí se apaga. La dirección de cada
   chispa se toma al azar sobre una esfera y se proyecta al plano, así el borde
   queda más denso, como un fuego real visto de frente. Cada chispa deja una
   estela (larga al principio, corta al final), cae un poco con el tiempo,
   titila al final (chisporroteo) y se apaga. Un núcleo claro chico se abre y
   se apaga en el primer segundo. Mezcla aditiva ("lighter"): las luces se suman. */
// Blanco puro, con un halo apenas azulado (pedido del usuario: bien blancos,
// que se luzcan sobre el azul del banner, igual que la estrella fugaz).
const PALETAS = [
  { borde: "#ffffff", luz: "#ffffff", halo: "#dce9ff" },
  { borde: "#ffffff", luz: "#ffffff", halo: "#ffffff" },
];
const POR_FUEGO = 64; // chispas de la esfera: más llena y más grande, sin cargarla
const NUCLEO = 16; // chispas claras del centro
const DURA = 30; // s que tarda en abrirse del todo y apagarse
let chispas = [];
let fuegos = 0;

// Revienta rápido y frena, como un fuego de verdad: 1 - (1 - k)^7.
// Al segundo ya cubre un cuarto del radio, a los 3 s más de la mitad, y
// sigue abriéndose despacio hasta los 30 s.
function abre(k) {
  const q = 1 - Math.min(1, Math.max(0, k));
  return 1 - q ** 7;
}

function chispa(cx, cy, radio, dura, caida, color, luz, grosor, halo = color) {
  // dirección al azar sobre la esfera, proyectada: alcance en el plano = sen(θ)
  const fi = Math.random() * Math.PI * 2;
  const cosT = Math.random() * 2 - 1;
  const alcance = radio * Math.sqrt(1 - cosT * cosT) * (0.94 + Math.random() * 0.1);
  return {
    cx,
    cy,
    dx: Math.cos(fi) * alcance,
    dy: Math.sin(fi) * alcance,
    caida,
    edad: 0,
    dura: dura * (0.9 + Math.random() * 0.15),
    color,
    luz,
    halo,
    grosor,
    chispea: Math.random() < 0.5,
  };
}

function posicion(c, edad) {
  const k = edad / c.dura;
  const e = abre(k);
  return [c.cx + c.dx * e, c.cy + c.dy * e + c.caida * k * k];
}

function dibujar(dt) {
  if (!ctx) return;
  ctx.clearRect(0, 0, ancho, alto);
  if (!chispas.length) return;
  ctx.save();
  // Recorte en el borde inferior del header: nada se dibuja encima de él.
  ctx.beginPath();
  ctx.rect(0, altoHeader, ancho, Math.max(0, alto - altoHeader));
  ctx.clip();
  ctx.globalCompositeOperation = "lighter";
  ctx.lineCap = "round";
  for (const c of chispas) {
    c.edad += dt;
    const k = c.edad / c.dura;
    if (k >= 1) continue;
    let a = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3; // se apaga en el último 30 %
    if (c.chispea && k > 0.55) a *= Math.random() < 0.4 ? 0.2 : 1; // chisporroteo
    const [x, y] = posicion(c, c.edad);
    const [x0, y0] = posicion(c, Math.max(0, c.edad - 0.4)); // estela: lo recorrido en 0,4 s (larga al reventar, un punto al final)
    // estela: resplandor ancho y tenue, y encima el trazo blanco
    ctx.globalAlpha = a * 0.18;
    ctx.strokeStyle = c.halo;
    ctx.lineWidth = c.grosor * 3.2;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.globalAlpha = a * 0.85;
    ctx.strokeStyle = c.color;
    ctx.lineWidth = c.grosor;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x, y);
    ctx.stroke();
    // cabeza: halo y punto blanco
    ctx.globalAlpha = a * 0.35;
    ctx.fillStyle = c.halo;
    ctx.beginPath();
    ctx.arc(x, y, c.grosor * 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = a;
    ctx.fillStyle = c.luz;
    ctx.beginPath();
    ctx.arc(x, y, c.grosor * 0.9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.globalAlpha = 1;
  chispas = chispas.filter((c) => c.edad < c.dura);
}

// Estallido de una estrella fugaz (coordenadas de la ventana).
function explosion({ x, y }) {
  if (!zona.value) return;
  const r = zona.value.getBoundingClientRect();
  const cx = x - r.left;
  const cy = y - r.top;
  const escala = Math.min(1, Math.max(0.55, ancho / 1200)); // más chico en el teléfono
  const radio = (390 + Math.random() * 80) * escala; // grandes y abiertas
  // Tras el tercer estallido de la primera vuelta (y Papá Noel ya arriba), los
  // colgantes de los márgenes (ShopNavidadFlotantes) caen.
  if (fuegos === 2) setTimeout(() => window.dispatchEvent(new CustomEvent("xm-estallido")), 1100);
  const pal = PALETAS[fuegos++ % PALETAS.length];
  for (let i = 0; i < POR_FUEGO; i++) {
    chispas.push(chispa(cx, cy, radio, DURA, 50 * escala, pal.borde, pal.luz, 1.5, pal.halo));
  }
  for (let i = 0; i < NUCLEO; i++) {
    chispas.push(chispa(cx, cy, radio * 0.3, 1.6, 0, "#ffffff", "#ffffff", 1.3, "#ffffff"));
  }
  arrancar();
}

function cuadro(t) {
  const dt = ultimo ? Math.min((t - ultimo) / 1000, 0.05) : 0;
  ultimo = t;
  ajustarRecorte(t);
  dibujar(dt);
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
