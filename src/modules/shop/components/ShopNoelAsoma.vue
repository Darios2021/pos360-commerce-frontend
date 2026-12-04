<!-- src/modules/shop/components/ShopNoelAsoma.vue
     Modo navidad: Papá Noel con un regalo aparece en la esquina inferior
     derecha del banner al final de la secuencia (8,3 s: estrellas fugaces,
     fuegos y caída de los colgantes), entra con un salto y se queda saludando
     (pedido del usuario: no desaparece).
     El saludo es un video de verdad (generado desde el render 3D elegido por
     el usuario, recortado cuadro por cuadro, 248x400, 5 s en loop):
       - assets/navidad/papa-noel-saluda.webm: VP9 con alfa, 200 KB.
       - assets/navidad/papa-noel-saluda.webp: WebP animado a 20 fps, 740 KB,
         para Safari (no muestra VP9 con transparencia).
     El WebP se pide solo si hace falta. Video y original en
     ~/Documentos/Productos/2026/navidad-sanjuantecnologia-2026-12-03/.
     Lo monta ShopNavidad dentro de su zona recortada: no recibe clics. -->
<template>
  <div class="xma" aria-hidden="true">
    <video
      v-if="conVideo"
      ref="elVideo"
      class="xma-figura"
      :src="video"
      autoplay
      muted
      loop
      playsinline
      disablepictureinpicture
      preload="auto"
    ></video>
    <img v-else :src="animacion" class="xma-figura" alt="" draggable="false" />
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import video from "@/modules/shop/assets/navidad/papa-noel-saluda.webm";
import animacion from "@/modules/shop/assets/navidad/papa-noel-saluda.webp";

// Safari dice que reproduce WebM VP9 pero sin el canal alfa: ahí va el WebP.
const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
const esSafari = /safari/i.test(ua) && !/chrome|chromium|crios|android|edg/i.test(ua);
// En iPhone y iPad todos los navegadores son WebKit (también Chrome, CriOS):
// ninguno muestra el alfa del VP9 y el video sale con fondo oscuro.
const esIOS =
  /iphone|ipad|ipod/i.test(ua) ||
  (typeof navigator !== "undefined" && navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const conVideo =
  !esSafari &&
  !esIOS &&
  typeof document !== "undefined" &&
  !!document.createElement("video").canPlayType?.('video/webm; codecs="vp9"');

// Con el banner fuera de la pantalla (página bajada) el video se pausa: no
// gasta batería en el teléfono. Al volver sigue saludando.
const elVideo = ref(null);
let io = null;
onMounted(() => {
  if (!elVideo.value || typeof IntersectionObserver === "undefined") return;
  io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) elVideo.value?.play?.().catch(() => {});
    else elVideo.value?.pause?.();
  });
  io.observe(elVideo.value);
});
onBeforeUnmount(() => io?.disconnect());
</script>

<style scoped>
/* Entra una sola vez al final de la secuencia (8,3 s, cuando ya cayeron los
   colgantes) y se queda saludando (el movimiento viene del video). */
.xma {
  position: absolute;
  right: 6%;
  bottom: 6px;
  height: min(290px, 74%);
  pointer-events: none;
  transform: translateY(110%);
  animation: xma-asoma 1.4s ease-in-out forwards;
  animation-delay: 8.3s;
  filter: drop-shadow(0 6px 10px rgba(0, 0, 0, 0.4));
}

.xma-figura {
  display: block;
  height: 100%;
  width: auto;
  aspect-ratio: 248 / 400;
  user-select: none;
  background: transparent;
}

/* Salto de entrada con rebote y queda a la vista. */
@keyframes xma-asoma {
  0%   { transform: translateY(110%); }
  48%  { transform: translateY(-12%) rotate(-5deg); }
  69%  { transform: translateY(3%) rotate(3deg); }
  86%  { transform: translateY(-3%) rotate(-1deg); }
  100% { transform: translateY(0) rotate(0); }
}

/* Pantallas medianas: un poco más chico y a la izquierda de la flecha del banner. */
@media (min-width: 601px) and (max-width: 1500px) {
  .xma { height: min(250px, 70%); right: 84px; }
}

/* Teléfono (pedido del usuario): más grande y de la cintura para arriba. La
   figura mide 250 px y baja 122 por debajo del borde del banner, donde la
   capa .xm la recorta: se ven cabeza, saludo y regalo. */
@media (max-width: 600px) {
  .xma { height: 250px; right: -3%; bottom: -122px; }
}

@media (prefers-reduced-motion: reduce) {
  .xma { display: none; }
}
</style>
