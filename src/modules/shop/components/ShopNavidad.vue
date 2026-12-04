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
    // El área de la imagen (.ml-window): en el teléfono los puntos del banner
    // van debajo, fuera de la zona, y Papá Noel se recorta en el borde de la foto.
    hero =
      document.querySelector(".scope-shop .ml-hero .ml-window") ||
      document.querySelector(".scope-shop .ml-hero");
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
  // Las máscaras de todas las imágenes del banner se preparan de antemano: si
  // no, el primer fuego de atrás se vería adelante y desaparecería de golpe
  // sobre los productos al terminar de cargar la máscara.
  hero?.querySelectorAll("img.ml-bg").forEach((im) => {
    const url = im.currentSrc || im.src;
    if (url) mascara(url);
  });
  if (nuevoAncho === ancho && nuevoAlto === alto && ctx) return;
  ancho = nuevoAncho;
  alto = nuevoAlto;
  c.width = ancho * dpr;
  c.height = alto * dpr;
  c.style.width = `${ancho}px`;
  c.style.height = `${alto}px`;
  ctx = c.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  lienzoAtras = lienzoAtras || document.createElement("canvas");
  lienzoAtras.width = c.width;
  lienzoAtras.height = c.height;
  ctxAtras = lienzoAtras.getContext("2d");
  ctxAtras.setTransform(dpr, 0, 0, dpr, 0, 0);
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
   titila al final (chisporroteo) y, con los segundos, se achica y pierde
   intensidad hasta apagarse. Un núcleo claro chico se abre y
   se apaga en el primer segundo. Mezcla aditiva ("lighter"): las luces se suman. */
// Blanco puro, con un halo apenas azulado (pedido del usuario: bien blancos,
// que se luzcan sobre el azul del banner, igual que la estrella fugaz).
const PALETAS = [
  { borde: "#ffffff", luz: "#ffffff", halo: "#dce9ff" },
  { borde: "#ffffff", luz: "#ffffff", halo: "#ffffff" },
];
const POR_FUEGO = 50; // chispas de la esfera
const NUCLEO = 16; // chispas claras del centro
const DURA = 12; // s que vive la chispa más larga (las demás se apagan antes)
let chispas = [];
let fuegos = 0;

/* ── Profundidad: fuegos detrás de lo que muestra el banner ───────────────
   El banner es una sola imagen por slide (productos y textos van dentro de la
   imagen). Para que algunos fuegos queden "detrás" de los productos y los
   textos, se arma una máscara de cada imagen: todo lo que no es el fondo azul
   oscuro tapa. Los fuegos de atrás se dibujan en un lienzo aparte, se les
   recorta esa máscara y recién ahí se suman al lienzo principal.
   Las imágenes vienen de storage-files con CORS; si no se pudieran leer, el
   fuego se dibuja adelante, como los demás. */
let lienzoAtras = null;
let ctxAtras = null;
const mascaras = new Map(); // url -> canvas | null (cargando) | false (no se pudo)
let imgBanner = null;
let ultimaImg = 0;

function mascara(url) {
  if (mascaras.has(url)) return mascaras.get(url);
  mascaras.set(url, null);
  const im = new Image();
  im.crossOrigin = "anonymous";
  im.onload = () => {
    try {
      const w = 320;
      const h = Math.max(1, Math.round((w * im.naturalHeight) / im.naturalWidth));
      const cv = document.createElement("canvas");
      cv.width = w;
      cv.height = h;
      const cx = cv.getContext("2d", { willReadFrequently: true });
      cx.drawImage(im, 0, 0, w, h);
      const d = cx.getImageData(0, 0, w, h);
      const px = d.data;
      for (let i = 0; i < px.length; i += 4) {
        const r = px[i];
        const g = px[i + 1];
        const b = px[i + 2];
        // fondo: azul dominante y oscuro (el degradé del banner)
        const fondo = b > r + 30 && b >= g && (r + g + b) / 3 < 120;
        px[i] = px[i + 1] = px[i + 2] = 0;
        px[i + 3] = fondo ? 0 : 255;
      }
      cx.putImageData(d, 0, 0);
      // borde apenas ensanchado y suave
      const out = document.createElement("canvas");
      out.width = w;
      out.height = h;
      const ox = out.getContext("2d");
      ox.filter = "blur(1.5px)";
      ox.drawImage(cv, 0, 0);
      ox.filter = "none";
      ox.drawImage(cv, 0, 0);
      mascaras.set(url, out);
    } catch {
      mascaras.set(url, false);
    }
  };
  im.onerror = () => mascaras.set(url, false);
  im.src = url;
  return null;
}

// Imagen del slide que se ve ahora (se busca cada 300 ms).
function imagenVisible(t) {
  if (t - ultimaImg < 300 && imgBanner?.isConnected) return imgBanner;
  ultimaImg = t;
  const he = buscarHero(t);
  imgBanner = null;
  if (!he) return null;
  const rh = he.getBoundingClientRect();
  let mejor = Infinity;
  for (const im of he.querySelectorAll("img.ml-bg")) {
    const r = im.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    const dist = Math.abs(r.left - rh.left);
    if (dist < mejor) {
      mejor = dist;
      imgBanner = im;
    }
  }
  return imgBanner;
}

// Recorta de los fuegos de atrás lo que tapa la imagen visible.
function taparConBanner(t) {
  const im = imagenVisible(t);
  if (!im || !im.naturalWidth || !zona.value) return;
  const m = mascara(im.currentSrc || im.src);
  if (!m) return;
  const z = zona.value.getBoundingClientRect();
  const r = im.getBoundingClientRect();
  // object-fit: contain
  const ar = im.naturalWidth / im.naturalHeight;
  let dw = r.width;
  let dh = r.height;
  if (r.width / r.height > ar) dw = r.height * ar;
  else dh = r.width / ar;
  const dx = r.left + (r.width - dw) / 2 - z.left;
  const dy = r.top + (r.height - dh) / 2 - z.top;
  ctxAtras.globalCompositeOperation = "destination-out";
  ctxAtras.globalAlpha = 1;
  ctxAtras.drawImage(m, dx, dy, dw, dh);
  ctxAtras.globalCompositeOperation = "lighter";
}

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
  // Vida de cada chispa: la mayoría corta y unas pocas largas, así la cantidad
  // baja de a poco después del estallido (pedido del usuario: que no termine
  // invadiendo el banner). Las que viven poco tampoco llegan tan lejos.
  const vidaRel = 0.2 + 0.8 * Math.random() ** 1.8;
  const alcance =
    radio * Math.sqrt(1 - cosT * cosT) * (0.94 + Math.random() * 0.1) * (0.55 + 0.45 * vidaRel);
  return {
    cx,
    cy,
    dx: Math.cos(fi) * alcance,
    dy: Math.sin(fi) * alcance,
    caida,
    edad: 0,
    dura: dura * vidaRel,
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

function trazar(g, c, x0, y0, x, y, a, grosor) {
  // estela: resplandor ancho y tenue, y encima el trazo blanco
  g.globalAlpha = a * 0.18;
  g.strokeStyle = c.halo;
  g.lineWidth = grosor * 3.2;
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x, y);
  g.stroke();
  g.globalAlpha = a * 0.85;
  g.strokeStyle = c.color;
  g.lineWidth = grosor;
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x, y);
  g.stroke();
  // cabeza: halo y punto blanco
  g.globalAlpha = a * 0.35;
  g.fillStyle = c.halo;
  g.beginPath();
  g.arc(x, y, grosor * 2.6, 0, Math.PI * 2);
  g.fill();
  g.globalAlpha = a;
  g.fillStyle = c.luz;
  g.beginPath();
  g.arc(x, y, grosor * 0.9, 0, Math.PI * 2);
  g.fill();
}

function dibujar(dt) {
  if (!ctx) return;
  ctx.clearRect(0, 0, ancho, alto);
  if (!chispas.length) return;
  let hayAtras = false;
  if (ctxAtras) {
    ctxAtras.clearRect(0, 0, ancho, alto);
    ctxAtras.globalCompositeOperation = "lighter";
    ctxAtras.lineCap = "round";
  }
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
    // Con los segundos cada chispa se achica (del 100 % al 30 % del grosor) y
    // pierde intensidad de a poco, hasta apagarse.
    const vida = 1 - k;
    let a = vida * vida * vida; // se difumina rápido después del estallido
    if (c.chispea && k > 0.45) a *= Math.random() < 0.4 ? 0.25 : 1; // chisporroteo
    const grosor = c.grosor * (0.15 + 0.85 * vida * vida); // se achica
    const [x, y] = posicion(c, c.edad);
    // estela: lo recorrido en 0,4 s (larga al reventar, un punto al final)
    const [x0, y0] = posicion(c, Math.max(0, c.edad - 0.4));
    const g = c.atras && ctxAtras ? ctxAtras : ctx;
    if (g === ctxAtras) hayAtras = true;
    trazar(g, c, x0, y0, x, y, a, grosor);
  }
  if (hayAtras) {
    taparConBanner(performance.now());
    ctx.globalAlpha = 1;
    ctx.drawImage(lienzoAtras, 0, 0, ancho, alto);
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
  // Más chico en el teléfono (pedido del usuario): a 390 px de ancho queda en 0,33,
  // un radio de unos 95 px en vez de 150.
  const escala = Math.min(1, Math.max(0.3, ancho / 1200));
  const radio = (260 + Math.random() * 60) * escala; // abarca menos del banner (pedido del usuario)
  // Tras el tercer estallido de la primera vuelta (y Papá Noel ya arriba), los
  // colgantes de los márgenes (ShopNavidadFlotantes) caen.
  if (fuegos === 2) setTimeout(() => window.dispatchEvent(new CustomEvent("xm-estallido")), 1100);
  // Uno sí y uno no queda detrás de los productos y textos del banner
  // (el segundo de cada vuelta, y así alternando), para que no parezcan
  // todos pegados encima.
  const atras = fuegos % 2 === 1;
  const pal = PALETAS[fuegos++ % PALETAS.length];
  for (let i = 0; i < POR_FUEGO; i++) {
    const c = chispa(cx, cy, radio, DURA, 50 * escala, pal.borde, pal.luz, 1.5, pal.halo);
    c.atras = atras;
    chispas.push(c);
  }
  for (let i = 0; i < NUCLEO; i++) {
    const c = chispa(cx, cy, radio * 0.3, 1.6, 0, "#ffffff", "#ffffff", 1.3, "#ffffff");
    c.atras = atras;
    chispas.push(c);
  }
  arrancar();
}

// Con la zona fuera de la pantalla (página bajada) las chispas siguen
// envejeciendo pero no se dibujan: al volver arriba están donde corresponde.
function avanzar(dt) {
  for (const c of chispas) c.edad += dt;
  chispas = chispas.filter((c) => c.edad < c.dura);
}

function cuadro(t) {
  const dt = ultimo ? Math.min((t - ultimo) / 1000, 0.05) : 0;
  ultimo = t;
  const fuera = (header()?.getBoundingClientRect().top ?? 0) + alto < 0;
  if (fuera && chispas.length) {
    avanzar(dt);
  } else {
    ajustarRecorte(t);
    dibujar(dt);
  }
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
