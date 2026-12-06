<!-- src/modules/shop/components/papaNoel/PapaNoel3D.vue
     El Papá Noel 3D de la tienda (el mismo render y video del modo navidad, e039600),
     encuadrado como videollamada: de la cintura para arriba.
     Archivos (sacados de los originales en ~/Documentos/Productos/2026/
     navidad-sanjuantecnologia-2026-12-03/editables/, sin generar nada nuevo):
       papa-noel-3d-busto.webp           render recortado (1280x1120, alfa)
       papa-noel-3d-saluda-busto.webm    saludo, mismo recorte, VP9 con alfa
       papa-noel-3d-saluda-busto.webp    saludo animado para iPhone/iPad y Safari
     El primer y el último cuadro del saludo son el render: el cambio no salta.
     - `saludar` en true: el saludo se reproduce una vez como entrada.
     - Reposo: render quieto con respiración leve.
     - Hablando: leve movimiento de cabeza y cuerpo y un pulso según el volumen de
       salida (`leerVolumen`, 0..1). Escuchando: un asentimiento suave de vez en cuando.
     Movimiento en requestAnimationFrame, tocando el estilo directo (sin re-render). -->
<template>
  <div class="p3">
    <div ref="elHalo" class="p3-halo"></div>
    <div ref="elCuerpo" class="p3-cuerpo">
      <img :src="busto" class="p3-img" :class="{ 'p3-img--oculta': tapado }" alt="Papá Noel" draggable="false" />
      <video
        v-if="conVideo && mostrandoSaludo"
        ref="elVideo"
        class="p3-img p3-saludo"
        :src="saludoVideo"
        muted
        playsinline
        disablepictureinpicture
        @playing="tapado = true"
        @ended="finSaludo"
        @error="finSaludo"
      ></video>
      <img
        v-else-if="mostrandoSaludo"
        :src="saludoAnim"
        class="p3-img p3-saludo"
        alt=""
        draggable="false"
        @load="tapado = true"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, watch, nextTick, onMounted, onBeforeUnmount } from "vue";
import busto from "@/modules/shop/assets/navidad/papa-noel-3d-busto.webp";
import saludoVideo from "@/modules/shop/assets/navidad/papa-noel-3d-saluda-busto.webm";
import saludoAnim from "@/modules/shop/assets/navidad/papa-noel-3d-saluda-busto.webp";

const props = defineProps({
  modo: { type: String, default: "idle" }, // idle | speaking | listening
  leerVolumen: { type: Function, default: null },
  saludar: { type: Boolean, default: false },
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

const DURACION_SALUDO_MS = 6000; // el clip dura 6 s

const elCuerpo = ref(null);
const elHalo = ref(null);
const elVideo = ref(null);
const mostrandoSaludo = ref(false);
const tapado = ref(false); // el render se oculta mientras se ve el saludo

const quieto =
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

let raf = 0;
let t0 = 0;
let pulso = 0;
let energia = 0; // cuánto "habla" (suavizado), para el vaivén
let asiente = -1e9;
let proximoAsentir = 0;
let corteSaludo = 0;

function azar(a, b) {
  return a + Math.random() * (b - a);
}

async function empezarSaludo() {
  mostrandoSaludo.value = true;
  clearTimeout(corteSaludo);
  corteSaludo = setTimeout(finSaludo, DURACION_SALUDO_MS + 500); // respaldo (el WebP no avisa el fin)
  await nextTick();
  if (conVideo && elVideo.value) {
    elVideo.value.currentTime = 0;
    elVideo.value.play?.().catch(finSaludo);
  }
}

function finSaludo() {
  clearTimeout(corteSaludo);
  tapado.value = false;
  mostrandoSaludo.value = false;
}

function cuadro(ahora) {
  if (!t0) {
    t0 = ahora;
    proximoAsentir = ahora + azar(2000, 4000);
  }
  const t = (ahora - t0) / 1000;
  const habla = props.modo === "speaking";
  const escucha = props.modo === "listening";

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

  // Respiración (siempre)
  const resp = Math.sin((t * 2 * Math.PI) / 4);
  let escala = 1 + resp * 0.006 + pulso * 0.018;
  let dy = -resp * 3 - pulso * 4;
  let rot = Math.sin(t * 0.6) * 0.4;
  let dx = 0;

  // Hablando: vaivén de cabeza y cuerpo
  if (energia > 0.01) {
    rot += (Math.sin(t * 2.3) * 1.3 + Math.sin(t * 3.7) * 0.6) * energia;
    dx += Math.sin(t * 1.7) * 4 * energia;
  }

  // Escuchando: asentimiento suave
  if (escucha && ahora > proximoAsentir) {
    asiente = ahora;
    proximoAsentir = ahora + azar(3000, 6000);
  }
  const fa = (ahora - asiente) / 900;
  if (fa >= 0 && fa < 1) {
    const n = Math.sin(fa * Math.PI * 2) * (1 - fa);
    dy += n * 6;
    rot += n * 1.2;
  }

  if (elCuerpo.value) {
    elCuerpo.value.style.transform = `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) rotate(${rot.toFixed(3)}deg) scale(${escala.toFixed(4)})`;
  }
  if (elHalo.value) {
    elHalo.value.style.opacity = (0.35 + pulso * 0.65).toFixed(3);
    elHalo.value.style.transform = `translateX(-50%) scale(${(1 + pulso * 0.12).toFixed(3)})`;
  }
  raf = requestAnimationFrame(cuadro);
}

watch(
  () => props.saludar,
  (si) => {
    if (si) empezarSaludo();
  }
);

watch(
  () => props.modo,
  (m) => {
    if (m === "listening") proximoAsentir = performance.now() + 800;
  }
);

onMounted(() => {
  if (props.saludar) empezarSaludo();
  if (!quieto) raf = requestAnimationFrame(cuadro);
});

onBeforeUnmount(() => {
  cancelAnimationFrame(raf);
  clearTimeout(corteSaludo);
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
.p3-img--oculta {
  visibility: hidden;
}
.p3-saludo {
  z-index: 1;
}
</style>
