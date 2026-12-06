<!-- src/modules/shop/components/papaNoel/PapaNoel3D.vue
     El Papá Noel 3D de la tienda, encuadrado como videollamada (de la cintura para arriba),
     con clips de expresiones. Archivos en assets/navidad/papa-noel-3d/ (656x544, alfa):
       reposo.webp      pose de reposo: mano en la panza, regalo en el brazo (cuadro de partida
                        y de llegada de todos los clips, así no saltan)
       saludo           entrada al conectar (el video del saludo de la tienda, e039600)
       hablando1/2      boca y manos, dos variantes          (ida y vuelta, 12 s)
       escuchando       asiente, inclina la cabeza, sonríe   (6 s)
       risa             "jo jo jo" con la panza              (ida y vuelta, 12 s)
       pensando         mano en la barba, mira arriba        (ida y vuelta, 12 s)
       sorpresa         alegría, "¡oh!"                      (ida y vuelta, 12 s)
       despedida        saluda con la mano                   (6 s)
     Cada clip en .webm VP9 con alfa y en .webp animado para Safari/iOS (no muestran el alfa
     del VP9). Generados con gemini-omni-1.2-flash desde el render 3D; crudos y costo en
     ~/Documentos/Productos/2026/papa-noel-habla-2026-12-06/.
     Dos capas que se alternan con un fundido corto: la nueva aparece cuando ya arrancó.
     - `modo` speaking: rota al azar hablando1/hablando2 (sin repetir seguido).
     - `modo` listening: escuchando, con pausas de reposo entre medio.
     - `gesto` { tipo, n }: risa, pensando, sorpresa o despedida, una vez, con prioridad;
       pensando se corta si Papá Noel empieza a hablar.
     Encima, microgestos con requestAnimationFrame: respiración, balanceo leve y un pulso
     según el volumen de salida (`leerVolumen`, 0..1). -->
<template>
  <div class="p3">
    <div ref="elHalo" class="p3-halo"></div>
    <div ref="elCuerpo" class="p3-cuerpo">
      <img
        :src="reposo"
        class="p3-img p3-reposo"
        :class="{ 'p3-reposo--tapado': hayClip }"
        alt="Papá Noel"
        draggable="false"
      />
      <template v-for="(c, i) in capas" :key="c.key">
        <video
          v-if="c.src && conVideo"
          :ref="(el) => (elCapas[i] = el)"
          class="p3-img p3-clip"
          :class="{ 'p3-clip--on': c.on }"
          :src="c.src"
          muted
          playsinline
          disablepictureinpicture
          preload="auto"
          @playing="mostrar(i)"
          @ended="alTerminar(i)"
          @error="alTerminar(i)"
        ></video>
        <img
          v-else-if="c.src"
          class="p3-img p3-clip"
          :class="{ 'p3-clip--on': c.on }"
          :src="c.src"
          alt=""
          draggable="false"
          @load="mostrar(i)"
          @error="alTerminar(i)"
        />
      </template>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, watch, nextTick, onMounted, onBeforeUnmount } from "vue";
import reposo from "@/modules/shop/assets/navidad/papa-noel-3d/reposo.webp";

const props = defineProps({
  modo: { type: String, default: "idle" }, // idle | speaking | listening
  leerVolumen: { type: Function, default: null },
  saludar: { type: Boolean, default: false },
  gesto: { type: Object, default: null }, // { tipo, n }: n cambia en cada disparo
});

// Igual que ShopNoelEsquina: Safari y todo iOS no muestran el alfa del VP9.
const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
const esSafari = /safari/i.test(ua) && !/chrome|chromium|crios|android|edg/i.test(ua);
const esIOS =
  /iphone|ipad|ipod/i.test(ua) ||
  (typeof navigator !== "undefined" && navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const conVideo =
  !esSafari &&
  !esIOS &&
  typeof document !== "undefined" &&
  !!document.createElement("video").canPlayType?.('video/webm; codecs="vp9"');

const webm = import.meta.glob("@/modules/shop/assets/navidad/papa-noel-3d/*.webm", { eager: true, import: "default" });
const webp = import.meta.glob("@/modules/shop/assets/navidad/papa-noel-3d/*.webp", { eager: true, import: "default" });
function archivo(nombre) {
  const ext = conVideo ? "webm" : "webp";
  const tabla = conVideo ? webm : webp;
  const k = Object.keys(tabla).find((x) => x.endsWith(`/${nombre}.${ext}`));
  return k ? tabla[k] : "";
}

// Duración en ms (para el WebP, que no avisa cuándo termina; en video es respaldo).
const DURACION = {
  saludo: 6000,
  hablando1: 12070,
  hablando2: 12070,
  escuchando: 6040,
  risa: 12070,
  pensando: 12070,
  sorpresa: 12070,
  despedida: 6040,
};
const GESTOS = ["risa", "pensando", "sorpresa", "despedida"];

const elCuerpo = ref(null);
const elHalo = ref(null);
const elCapas = [];
const hayClip = ref(false); // con un clip a la vista el reposo se oculta (si no, se ve detrás)
const capas = reactive([
  { key: "a0", src: "", nombre: "", on: false },
  { key: "b0", src: "", nombre: "", on: false },
]);
let siguienteCapa = 0;
let corte = 0;
let pausa = 0;
let actual = ""; // clip que se ve o está por verse
let ultimoHablando = "";
let pendienteGesto = "";
let vivo = true;

const quieto =
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

function azar(a, b) {
  return a + Math.random() * (b - a);
}

async function poner(nombre) {
  clearTimeout(pausa);
  const src = archivo(nombre);
  if (!src || !vivo) return;
  actual = nombre;
  const i = siguienteCapa;
  siguienteCapa = 1 - i;
  const c = capas[i];
  // key nueva: el WebP animado arranca de cero y el video se recrea limpio
  c.key = `${i}-${nombre}-${Date.now()}`;
  c.src = src;
  c.nombre = nombre;
  c.on = false;
  clearTimeout(corte);
  corte = setTimeout(() => alTerminar(i), (DURACION[nombre] || 6000) + 400);
  await nextTick();
  const v = elCapas[i];
  if (conVideo && v && v.play) {
    try {
      v.currentTime = 0;
      await v.play();
    } catch {
      alTerminar(i);
    }
  }
}

function mostrar(i) {
  if (capas[i].nombre !== actual) return;
  capas[i].on = true;
  hayClip.value = true;
  const otra = 1 - i;
  capas[otra].on = false;
  // la otra capa se vacía después del fundido
  const k = capas[otra].key;
  setTimeout(() => {
    if (capas[otra].key === k && !capas[otra].on) {
      capas[otra].src = "";
      capas[otra].nombre = "";
    }
  }, 400);
}

function soloReposo() {
  clearTimeout(corte);
  actual = "";
  hayClip.value = false;
  capas.forEach((c) => (c.on = false));
}

function alTerminar(i) {
  if (capas[i].nombre !== actual) return;
  clearTimeout(corte);
  elegir();
}

// Qué toca ahora, según el gesto pendiente y el modo del SDK.
function elegir() {
  if (!vivo) return;
  if (pendienteGesto) {
    const g = pendienteGesto;
    pendienteGesto = "";
    return poner(g);
  }
  if (props.modo === "speaking") {
    let n;
    if (ultimoHablando === "hablando1") n = "hablando2";
    else if (ultimoHablando === "hablando2") n = "hablando1";
    else n = Math.random() < 0.5 ? "hablando1" : "hablando2";
    ultimoHablando = n;
    return poner(n);
  }
  if (props.modo === "listening") {
    // escuchando con pausas de reposo, para que no sea un loop fijo
    if (actual === "escuchando" || Math.random() < 0.35) {
      soloReposo();
      pausa = setTimeout(() => {
        if (props.modo === "listening" && !actual) poner("escuchando");
      }, azar(1500, 3500));
      return;
    }
    return poner("escuchando");
  }
  soloReposo();
}

watch(
  () => props.modo,
  (m, antes) => {
    if (!vivo || m === antes) return;
    // un gesto en curso sigue, salvo "pensando" cuando Papá Noel empieza a hablar
    if (GESTOS.includes(actual) && !(actual === "pensando" && m === "speaking")) return;
    if (m === "speaking" && actual.startsWith("hablando")) return;
    if (actual === "saludo") return;
    elegir();
  }
);

watch(
  () => props.gesto?.n,
  () => {
    const g = props.gesto?.tipo;
    if (!g || !vivo) return;
    if (actual === "saludo" && g !== "despedida") {
      pendienteGesto = g;
      return;
    }
    if (g === "pensando" && props.modo === "speaking") return;
    if (actual === g) return;
    poner(g);
  }
);

watch(
  () => props.saludar,
  (si) => {
    if (si) poner("saludo");
  }
);

// Precarga de los clips después de la entrada, para que el cambio sea inmediato.
function precargar() {
  const nombres = ["hablando1", "escuchando", "hablando2", "risa", "pensando", "sorpresa", "despedida"];
  nombres.forEach((n, k) => {
    setTimeout(() => {
      const src = archivo(n);
      if (src && vivo) fetch(src).catch(() => {});
    }, 600 * k);
  });
}

// ---- microgestos ----
let raf = 0;
let t0 = 0;
let pulso = 0;
let energia = 0;

function cuadro(ahora) {
  if (!t0) t0 = ahora;
  const t = (ahora - t0) / 1000;
  const habla = props.modo === "speaking";

  let vol = 0;
  if (habla && props.leerVolumen) {
    try {
      vol = Math.min(1, Math.max(0, Number(props.leerVolumen()) || 0));
    } catch {
      vol = 0;
    }
  }
  const obj = habla ? Math.min(1, vol * 2.2) : 0;
  pulso += (obj - pulso) * (obj > pulso ? 0.5 : 0.18);
  energia += ((habla ? 1 : 0) - energia) * 0.05;

  const resp = Math.sin((t * 2 * Math.PI) / 4);
  const escala = 1 + resp * 0.006 + pulso * 0.014;
  const dy = -resp * 3 - pulso * 3;
  const rot = Math.sin(t * 0.6) * 0.35 + (Math.sin(t * 2.3) * 0.5 + Math.sin(t * 3.7) * 0.25) * energia;
  const dx = Math.sin(t * 1.7) * 2 * energia;

  if (elCuerpo.value) {
    elCuerpo.value.style.transform = `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) rotate(${rot.toFixed(3)}deg) scale(${escala.toFixed(4)})`;
  }
  if (elHalo.value) {
    elHalo.value.style.opacity = (0.35 + pulso * 0.65).toFixed(3);
    elHalo.value.style.transform = `translateX(-50%) scale(${(1 + pulso * 0.12).toFixed(3)})`;
  }
  raf = requestAnimationFrame(cuadro);
}

onMounted(() => {
  if (props.saludar) poner("saludo");
  if (!quieto) raf = requestAnimationFrame(cuadro);
  setTimeout(precargar, 2500);
});

onBeforeUnmount(() => {
  vivo = false;
  cancelAnimationFrame(raf);
  clearTimeout(corte);
  clearTimeout(pausa);
});
</script>

<style scoped>
.p3 {
  position: relative;
  width: 100%;
  height: 100%;
}
.p3-halo {
  position: absolute;
  left: 50%;
  top: 4%;
  width: 70%;
  aspect-ratio: 1;
  transform: translateX(-50%);
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 196, 120, 0.45), rgba(255, 160, 60, 0) 68%);
  opacity: 0.35;
  pointer-events: none;
}
.p3-cuerpo {
  position: absolute;
  inset: 0;
  /* el recorte a la cintura se funde, en vez de terminar en un borde recto */
  -webkit-mask-image: linear-gradient(to bottom, #000 84%, transparent 99%);
  mask-image: linear-gradient(to bottom, #000 84%, transparent 99%);
  transform-origin: 50% 100%;
  will-change: transform;
}
.p3-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: 50% 100%;
  user-select: none;
}
/* fundidos cortos: entre clips y entre el reposo y un clip */
.p3-reposo {
  transition: opacity 0.25s ease;
}
.p3-reposo--tapado {
  opacity: 0;
}
.p3-clip {
  opacity: 0;
  transition: opacity 0.25s ease;
}
.p3-clip--on {
  opacity: 1;
}
</style>
