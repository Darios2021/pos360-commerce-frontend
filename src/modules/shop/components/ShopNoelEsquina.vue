<!-- src/modules/shop/components/ShopNoelEsquina.vue
     Modo navidad: cuando el usuario baja en la home y el banner principal sale
     de la pantalla, Papá Noel (el mismo video que en el banner, ShopNoelAsoma)
     sube saludando en la esquina inferior izquierda; al volver al banner se
     esconde, porque ahí ya está el otro. Pedido del usuario.
     A la izquierda porque a la derecha está el botón de WhatsApp; en el
     teléfono queda arriba de la barra inferior. No recibe clics (los toques
     pasan al contenido de abajo). Solo en la home: en producto, carrito o
     checkout taparía contenido. Lo monta ShopLayout con el modo navidad. -->
<template>
  <div class="xme" :class="{ 'xme--arriba': visible }" aria-hidden="true">
    <video
      v-if="conVideo"
      ref="elVideo"
      class="xme-figura"
      :src="video"
      muted
      loop
      playsinline
      disablepictureinpicture
      preload="none"
    ></video>
    <img v-else-if="cargar" :src="animacion" class="xme-figura" alt="" draggable="false" />
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from "vue";
import { useRoute } from "vue-router";
import video from "@/modules/shop/assets/navidad/papa-noel-saluda.webm";
import animacion from "@/modules/shop/assets/navidad/papa-noel-saluda.webp";

// Igual que ShopNoelAsoma: Safari no muestra el alfa de VP9.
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

const route = useRoute();
const elVideo = ref(null);
const visible = ref(false);
const cargar = ref(false); // el WebP de Safari (740 KB) se pide recién la primera vez que sube

let io = null;
let observado = null;
let busqueda = 0;

const esHome = () => /^\/shop\/?$/.test(route.path);

function mostrar(si) {
  visible.value = si;
  if (si) cargar.value = true;
  const v = elVideo.value;
  if (!v) return;
  if (si) v.play?.().catch(() => {});
  else setTimeout(() => !visible.value && v.pause?.(), 700); // pausa al terminar de bajar
}

function observar() {
  clearInterval(busqueda);
  io?.disconnect();
  observado = null;
  mostrar(false);
  if (!esHome() || typeof IntersectionObserver === "undefined") return;
  // El banner se monta después que el layout: se busca hasta encontrarlo.
  busqueda = setInterval(() => {
    const hero = document.querySelector(".scope-shop .ml-hero");
    if (!hero) return;
    clearInterval(busqueda);
    observado = hero;
    io = new IntersectionObserver(([e]) => {
      // Sube solo cuando el banner quedó arriba, fuera de la pantalla.
      mostrar(!e.isIntersecting && e.boundingClientRect.bottom < 0);
    });
    io.observe(hero);
  }, 300);
}

watch(() => route.path, observar);
onMounted(observar);
onBeforeUnmount(() => {
  clearInterval(busqueda);
  io?.disconnect();
  observado = null;
});
</script>

<style scoped>
.xme {
  position: fixed;
  left: 18px;
  bottom: 0;
  height: 190px;
  z-index: 40;
  pointer-events: none;
  transform: translateY(110%);
  transition: transform 0.55s cubic-bezier(0.5, 0, 0.75, 0);
  filter: drop-shadow(0 6px 12px rgba(0, 0, 0, 0.35));
}

/* Sube con un rebote corto. */
.xme--arriba {
  transform: translateY(0);
  transition: transform 0.7s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.xme-figura {
  display: block;
  height: 100%;
  width: auto;
  aspect-ratio: 248 / 400;
  user-select: none;
  background: transparent;
}

/* Teléfono: más chico y arriba de la barra inferior. */
/* Teléfono (pedido del usuario, como quedamos): asoma de la cintura para
   arriba sobre la barra inferior. La caja muestra 110 px y recorta la figura
   de 210; a la izquierda, lejos del botón de WhatsApp. */
@media (max-width: 600px) {
  .xme {
    left: 4px;
    height: 110px;
    bottom: calc(var(--ml-bottom-nav-h, 84px) + env(safe-area-inset-bottom));
    overflow: hidden;
  }
  .xme-figura {
    height: 210px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .xme {
    display: none;
  }
}
</style>
