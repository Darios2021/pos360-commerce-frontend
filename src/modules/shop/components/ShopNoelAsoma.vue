<!-- src/modules/shop/components/ShopNoelAsoma.vue
     Modo navidad: Papá Noel con un regalo aparece en la esquina inferior
     derecha del banner al final de la secuencia (8,3 s: estrellas fugaces,
     fuegos y caída de los colgantes), entra con un salto, saluda y se vuelve
     a esconder; se repite cada 32 s.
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
import video from "@/modules/shop/assets/navidad/papa-noel-saluda.webm";
import animacion from "@/modules/shop/assets/navidad/papa-noel-saluda.webp";

// Safari dice que reproduce WebM VP9 pero sin el canal alfa: ahí va el WebP.
const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
const esSafari = /safari/i.test(ua) && !/chrome|chromium|crios|android|edg/i.test(ua);
const conVideo =
  !esSafari &&
  typeof document !== "undefined" &&
  !!document.createElement("video").canPlayType?.('video/webm; codecs="vp9"');
</script>

<style scoped>
/* Entra al final de la secuencia (8,3 s, cuando ya cayeron los colgantes),
   se muestra entero y saluda (el movimiento viene del video). Ciclo de 32 s, el
   mismo de las estrellas fugaces. */
.xma {
  position: absolute;
  right: 6%;
  bottom: 6px;
  height: 200px;
  pointer-events: none;
  transform: translateY(110%);
  animation: xma-asoma 32s ease-in-out infinite;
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

/* Salto de entrada con rebote, unos 7 s a la vista y baja. */
@keyframes xma-asoma {
  0%    { transform: translateY(110%); }
  2%    { transform: translateY(-12%) rotate(-5deg); }
  2.9%  { transform: translateY(3%) rotate(3deg); }
  3.6%  { transform: translateY(-3%) rotate(-1deg); }
  4.2%  { transform: translateY(0) rotate(0); }
  23%   { transform: translateY(0) rotate(0); }
  24%   { transform: translateY(-6%) rotate(3deg); }
  26.5% { transform: translateY(110%) rotate(0); }
  100%  { transform: translateY(110%); }
}

@media (max-width: 600px) {
  .xma { height: 130px; right: 4%; bottom: 4px; }
}

@media (prefers-reduced-motion: reduce) {
  .xma { display: none; }
}
</style>
