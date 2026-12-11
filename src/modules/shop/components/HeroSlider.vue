<!-- ✅ COPY-PASTE FINAL COMPLETO -->
<!-- src/modules/shop/components/HeroSlider.vue -->
<template>
  <section
    class="ml-hero"
    aria-roledescription="carrusel"
    aria-label="Promociones destacadas"
    @mouseenter="pausar(true)"
    @mouseleave="pausar(false)"
    @focusin="pausar(true)"
    @focusout="pausar(false)"
  >
    <div class="ml-hero-inner">
      <!-- Mientras llega el banner: hueco con la proporción de siempre (sin salto de página) -->
      <div v-if="!fuente" class="ml-window">
        <div class="ml-slide ml-slide--espera" :style="placeholderStyle" aria-hidden="true" />
      </div>

      <v-window v-else v-model="idx" class="ml-window" :show-arrows="false" :touch="true">
        <v-window-item v-for="(s, i) in slidesSafe" :key="s.id || getSlideImage(s)">
          <div
            class="ml-slide"
            :style="slideRatioStyle(s)"
            role="link"
            :tabindex="idx === i ? 0 : -1"
            :aria-label="s.alt || s.title || `Promoción ${i + 1} de ${slidesSafe.length}`"
            @click="emitClick(s)"
            @keydown.enter.prevent="emitClick(s)"
          >
            <img class="ml-bg" :src="getSlideImage(s)" :alt="s.alt || s.title || 'Banner'" loading="eager" />

            <!-- ✅ overlay por slide -->
            <div v-if="showOverlay && !s.noOverlay" class="ml-overlay" />

            <!-- ✅ texto por slide -->
            <div v-if="showText && !s.noText" class="ml-content">
              <div class="ml-pill" v-if="s.pill">{{ s.pill }}</div>
              <h1 v-if="s.title" class="ml-title">{{ s.title }}</h1>

              <p class="ml-subtitle" v-if="s.subtitle">
                {{ s.subtitle }}
              </p>

              <div class="ml-actions" v-if="showCtas">
                <button class="ml-cta primary" type="button" @click.stop="goPrimary(s)">
                  {{ s.primaryCta || "Ver más" }}
                </button>
                <button class="ml-cta ghost" type="button" @click.stop="goSecondary(s)">
                  {{ s.secondaryCta || "Ir al catálogo" }}
                </button>
              </div>
            </div>

            <img v-if="s.art" class="ml-art" :src="s.art" :alt="s.title || 'art'" />
          </div>
        </v-window-item>
      </v-window>

      <!-- ✅ Flechas — mismo estilo que los carruseles del shop
           (círculo blanco 56×56 con icon en color primary, estilo ML) -->
      <button
        v-if="slidesSafe.length > 1"
        class="ml-mlarrow left"
        type="button"
        aria-label="Anterior"
        @click.stop="manual(prev)"
      >
        <v-icon size="28">mdi-chevron-left</v-icon>
      </button>

      <button
        v-if="slidesSafe.length > 1"
        class="ml-mlarrow right"
        type="button"
        aria-label="Siguiente"
        @click.stop="manual(next)"
      >
        <v-icon size="28">mdi-chevron-right</v-icon>
      </button>

      <!-- indicadores: barras, como el carrusel de la Caja -->
      <div class="ml-dots" v-if="slidesSafe.length > 1">
        <button
          v-for="(_, i) in slidesSafe"
          :key="i"
          class="ml-dot"
          :class="{ active: idx === i }"
          :aria-label="`Ver promoción ${i + 1} de ${slidesSafe.length}`"
          :aria-current="idx === i ? 'true' : undefined"
          @click="manual(() => (idx = i))"
        />
      </div>
    </div>
    <!-- Franja de color al pie, como el carrusel de la Caja -->
    <div class="ml-franja" aria-hidden="true" />
  </section>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch, watchEffect } from "vue";
import { useRouter } from "vue-router";
import { useDisplay } from "vuetify";
import { getShopHero } from "@/modules/shop/service/shop.public.api";
import { navidadActiva } from "@/modules/shop/utils/navidad";
import bannerNavidadDesktop from "@/modules/shop/assets/navidad/banner-promos-desktop.webp";
import bannerNavidadMobile from "@/modules/shop/assets/navidad/banner-promos-mobile.webp";

const router = useRouter();

/* ✅ CLAVE: SOLO XS usa mobileImage */
const { xs } = useDisplay();

const props = defineProps({
  slides: { type: Array, default: () => [] }, // (no se usa: los slides salen de la API o del respaldo)
  autoplay: { type: Boolean, default: true },
  interval: { type: Number, default: 8000 },
  branchId: { type: [Number, String], default: 3 },

  showText: { type: Boolean, default: true },
  showCtas: { type: Boolean, default: true },
  showOverlay: { type: Boolean, default: true },
});

const emit = defineEmits(["goShop", "clickSlide"]);

/* ===========================
   RESPALDO: las 8 imágenes de siempre.
   Se usan si la API falla, tarda o no hay slides activos.
   El banner se administra en Tienda > Banner principal (shop_settings.hero).
   =========================== */
const MOBILE_ONLY_SLIDES = [
  "https://storage-files.cingulado.org/pos360/media/1770903361128-e181e4da4c3a662d.webp",
  "https://storage-files.cingulado.org/pos360/media/1770903354672-fc7932f140df70df.webp",
  "https://storage-files.cingulado.org/pos360/media/1770903349299-716cc26c9ef934fa.webp",
  "https://storage-files.cingulado.org/pos360/media/1770903342999-ce655b383b8f5793.webp",
];

const DESKTOP_ONLY_SLIDES = [
  "https://storage-files.cingulado.org/pos360/media/1772940300994-b27df50809df4046.webp",
  "https://storage-files.cingulado.org/pos360/media/1772940323537-24e8ab20edd1d7e2.webp",
  "https://storage-files.cingulado.org/pos360/media/1772940332137-90f5e1e086afaf92.webp",
  "https://storage-files.cingulado.org/pos360/media/1772940340936-8bab7563cfc89e28.webp",
];

const FALLBACK_SLIDES = DESKTOP_ONLY_SLIDES.map((image, i) => ({
  id: `respaldo-${i}`,
  image,
  imageMobile: MOBILE_ONLY_SLIDES[i] || "",
  noText: true,
  noOverlay: true,
  link: { type: "shop" },
}));

/* ===========================
   Fuente: API una sola vez por vista.
   null = todavía no se decidió (se muestra el hueco con la proporción de siempre).
   =========================== */
const fuente = ref(null);
const navidadCargado = ref(false);

onMounted(async () => {
  try {
    const list = await getShopHero();
    navidadCargado.value = !!list.navidadCargado;
    fuente.value = list.length
      ? list.map((s) => ({ ...s, noText: true, noOverlay: true }))
      : FALLBACK_SLIDES;
  } catch {
    fuente.value = FALLBACK_SLIDES;
  }
});

/* rutas */
function goToShopCategory(catId, subId = null, q = null) {
  if (!catId) return;
  router.push({
    path: `/shop/c/${String(catId)}`,
    query: {
      branch_id: String(props.branchId),
      page: "1",
      ...(subId ? { sub: String(subId) } : {}),
      ...(q ? { q: String(q) } : {}),
    },
  });
}

function goToSearch(q) {
  router.push({
    path: "/shop",
    query: { branch_id: String(props.branchId), page: "1", ...(q ? { q: String(q) } : {}) },
  });
}

function goToUrl(url) {
  let u = null;
  try {
    u = new URL(String(url || ""), window.location.origin);
  } catch {
    return;
  }
  if (u.protocol !== "http:" && u.protocol !== "https:") return;

  // Misma tienda: navega sin recargar. Afuera: pestaña nueva.
  if (u.origin === window.location.origin) {
    router.push(`${u.pathname}${u.search}${u.hash}`).catch(() => {});
    return;
  }
  window.open(u.toString(), "_blank", "noopener");
}

function emitClick(slide) {
  emit("clickSlide", slide);
  runAction(slide?.link || slide?.action);
}

/* ✅ Desktop SIEMPRE image, Mobile SOLO XS usa imageMobile */
function getSlideImage(slide) {
  const base = slide?.image || "";
  const mobile = slide?.imageMobile || slide?.mobileImage || "";
  return xs.value ? mobile || base : base;
}

/* Modo navidad: "Promos navideñas" va primero (1920x600 y 1080x900, productos
   reales de la tienda recortados; fuente en
   ~/Documentos/Productos/2026/navidad-sanjuantecnologia-2026-12-03/editables/).
   Sale con el modo navidad (utils/navidad.js: 1/12 al 6/1) delante de lo que
   haya, mientras no esté cargado en el backoffice. Cuando se carga ahí (botón
   "Agregar Promos navideñas" en /admin/shop/banner) manda el backoffice: se
   edita, se pausa o se quita como cualquier slide. */
const SLIDE_NAVIDAD = {
  id: "navidad",
  image: bannerNavidadDesktop,
  imageMobile: bannerNavidadMobile,
  title: "Promos navideñas: regalos en tecnología con descuento",
  noText: true,
  noOverlay: true,
  action: { type: "shop" },
};
const conNavidad = ref(false);
onMounted(() => {
  conNavidad.value = navidadActiva();
});

/* ✅ Fuente de slides: API o respaldo, solo los que tienen imagen para este modo
   (+ navidad primero) */
const slidesSafe = computed(() => {
  const base = (fuente.value || []).filter((s) => !!getSlideImage(s));
  return conNavidad.value && fuente.value && !navidadCargado.value ? [SLIDE_NAVIDAD, ...base] : base;
});

const idx = ref(0);

watch(
  () => slidesSafe.value.length,
  (n) => {
    if (idx.value >= n) idx.value = 0;
  }
);

watch(
  () => xs.value,
  () => {
    idx.value = 0;
  }
);

/* ===========================
   ✅ Aspect Ratio REAL por imagen (clave: URL)
   =========================== */
const ratios = ref({}); // key: url => ratioNumber

function currentMode() {
  return xs.value ? "m" : "d";
}

function fallbackRatio() {
  // mobile 4:5 (0.8) | desktop 1920x600 (3.2)
  return currentMode() === "m" ? 0.8 : 3.2;
}

const placeholderStyle = computed(() => ({ "--ml-ar": String(fallbackRatio()) }));

function ensureRatio(url) {
  if (!url || typeof window === "undefined") return;
  if (ratios.value[url]) return;

  const img = new Image();
  img.decoding = "async";
  img.loading = "eager";
  img.onload = () => {
    const w = Number(img.naturalWidth || 0);
    const h = Number(img.naturalHeight || 0);
    if (w > 0 && h > 0) ratios.value = { ...ratios.value, [url]: w / h };
  };
  img.src = url;
}

watchEffect(() => {
  slidesSafe.value.forEach((s) => ensureRatio(getSlideImage(s)));
});

function slideRatioStyle(slide) {
  const url = getSlideImage(slide);
  const r = Number(ratios.value[url] || 0) || fallbackRatio();
  return {
    "--ml-ar": String(r),
  };
}

/* acciones
   link (API): { type: "shop" | "category" | "product" | "url", ... }
   action (formato viejo): { type: "category" | "search", cat, sub, q } */
function runAction(action) {
  if (!action || typeof action !== "object") {
    emit("goShop");
    return;
  }
  if (action.type === "category") {
    const cat = action.category_id || action.cat;
    if (!cat) return emit("goShop");
    goToShopCategory(cat, action.subcategory_id || action.sub || null, action.q || null);
    return;
  }
  if (action.type === "product" && action.product_id) {
    router.push(`/shop/product/${encodeURIComponent(String(action.product_id))}`);
    return;
  }
  if (action.type === "url" && action.url) {
    goToUrl(action.url);
    return;
  }
  if (action.type === "search") {
    goToSearch(action.q || "");
    return;
  }
  emit("goShop");
}

function goPrimary(slide) {
  runAction(slide?.primaryAction || slide?.link || slide?.action);
}
function goSecondary(slide) {
  runAction(slide?.secondaryAction || slide?.link || slide?.action);
}

/* nav */
function next() {
  const n = slidesSafe.value.length;
  if (!n) return;
  idx.value = (idx.value + 1) % n;
}
function prev() {
  const n = slidesSafe.value.length;
  if (!n) return;
  idx.value = (idx.value - 1 + n) % n;
}

/* autoplay, como el carrusel de la Caja (cajaprev.whitetec.org): se frena
   mientras el puntero o el foco están en el banner y vuelve a andar al salir.
   Tocar una flecha o una barra cambia el banner y reinicia la cuenta: no lo
   deja quieto. Con "reducir movimiento" no pasa solo. */
let t = null;
let pausado = false;
const quieto =
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

function pausar(si) {
  pausado = si;
  if (si) stopAuto();
  else startAuto();
}

function manual(accion) {
  accion();
  startAuto();
}

// Cuánto queda cada slide (pedido del usuario: duraban poco). El navideño,
// más que el resto.
function duracion(slide) {
  const base = Math.max(2500, Number(props.interval) || 8000);
  const navidad = slide?.id === "navidad" || /promos-navidenas/.test(slide?.image || "");
  return navidad ? Math.round(base * 1.5) : base;
}

function startAuto() {
  stopAuto();
  if (pausado || quieto) return;
  if (!props.autoplay || slidesSafe.value.length <= 1) return;
  t = window.setTimeout(() => {
    t = null;
    if (pausado) return;
    next();
    startAuto();
  }, duracion(slidesSafe.value[idx.value]));
}
function stopAuto() {
  if (t) {
    clearTimeout(t);
    t = null;
  }
}

onMounted(() => startAuto());
onBeforeUnmount(() => stopAuto());

watch(
  () => [props.autoplay, props.interval, slidesSafe.value.length],
  () => startAuto()
);
</script>

<style scoped>
/* =========================
   HERO FULL BLEED
   ========================= */
.ml-hero {
  width: 100vw;
  margin-left: calc(50% - 50vw);
  margin-right: calc(50% - 50vw);
  position: relative;
  z-index: 1;
  top: -1px;
  background: transparent;
}

.ml-hero::before {
  display: none !important;
  content: none !important;
}

.ml-hero-inner {
  position: relative;
}

/* =========================
   V-WINDOW FIX (Vuetify)
   ========================= */
.ml-window {
  width: 100%;
  overflow: hidden;
  border-radius: 0 0 22px 22px;
  position: relative;
  display: block;
  background: transparent;
}

.ml-window :deep(.v-window__container),
.ml-window :deep(.v-window-item),
.ml-window :deep(.v-window-item__content) {
  height: auto !important;
  min-height: 0 !important;
}

/* =========================
   SLIDE
   ✅ SIN RECORTE (usa ratio real)
   ========================= */
.ml-slide.ml-slide--espera {
  cursor: default;
  background: rgba(127, 127, 127, 0.08);
}

.ml-slide {
  position: relative;
  width: 100%;
  height: auto;
  aspect-ratio: var(--ml-ar);
  cursor: pointer;
  background: transparent;
  overflow: hidden;
}

/* =========================
   IMAGEN
   ✅ PROHIBIDO RECORTAR => contain
   ========================= */
.ml-bg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
  object-fit: contain;
  object-position: center;
  transform: none;
  background: transparent;
}

/* =========================
   OVERLAY
   ========================= */
.ml-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    rgba(0, 0, 0, 0.28) 0%,
    rgba(0, 0, 0, 0.1) 55%,
    rgba(0, 0, 0, 0.05) 100%
  );
}

/* =========================
   CONTENIDO
   ========================= */
.ml-content {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  z-index: 3;
  color: #fff;
  left: clamp(72px, 5.5vw, 104px);
  right: clamp(72px, 5.5vw, 104px);
  max-width: 860px;
}

/* =========================
   FLECHAS — círculo blanco grande con icon en color primary,
   estilo ML. Aparecen sólo cuando el cursor entra al hero
   (deslizamiento sutil desde el borde lateral).
   ========================= */
.ml-mlarrow {
  position: absolute;
  top: 50%;
  z-index: 20;
  width: 56px;
  height: 56px;
  border-radius: 999px;
  border: 0;
  background: #fff;
  color: rgb(var(--v-theme-primary));
  display: grid;
  place-items: center;
  cursor: pointer;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.16);

  /* hidden por defecto, slide-in en hover */
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition:
    opacity 180ms ease,
    transform 180ms ease,
    box-shadow 0.15s,
    visibility 0ms linear 180ms;
}

/* el hero es full-bleed (100vw) — las flechas se asoman desde el
   borde y deslizan hacia adentro al hacer hover */
.ml-mlarrow.left {
  left: 18px;
  transform: translateY(-50%) translateX(-12px);
}
.ml-mlarrow.right {
  right: 18px;
  transform: translateY(-50%) translateX(12px);
}

.ml-hero-inner:hover .ml-mlarrow,
.ml-hero-inner:focus-within .ml-mlarrow,
.ml-window:hover .ml-mlarrow {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
  transition:
    opacity 180ms ease,
    transform 180ms ease,
    box-shadow 0.15s,
    visibility 0ms;
}
.ml-hero-inner:hover .ml-mlarrow.left,
.ml-hero-inner:focus-within .ml-mlarrow.left,
.ml-window:hover .ml-mlarrow.left {
  transform: translateY(-50%) translateX(0);
}
.ml-hero-inner:hover .ml-mlarrow.right,
.ml-hero-inner:focus-within .ml-mlarrow.right,
.ml-window:hover .ml-mlarrow.right {
  transform: translateY(-50%) translateX(0);
}

.ml-mlarrow:hover {
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.22);
}
.ml-mlarrow.left:hover {
  transform: translateY(-50%) translateX(0) scale(1.04);
}
.ml-mlarrow.right:hover {
  transform: translateY(-50%) translateX(0) scale(1.04);
}
.ml-mlarrow.left:active {
  transform: translateY(-50%) translateX(0) scale(0.94);
}
.ml-mlarrow.right:active {
  transform: translateY(-50%) translateX(0) scale(0.94);
}

/* =========================
   DOTS
   ========================= */
.ml-dots {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  justify-content: center;
  gap: 0;
  z-index: 6;
  /* El contenedor no tapa clics al slide; solo los botones */
  pointer-events: none;
}

/* Botón de 44x44 (zona táctil) con el punto visible dibujado en ::before */
.ml-dot {
  position: relative;
  width: var(--a11y-toque, 44px);
  height: var(--a11y-toque, 44px);
  padding: 0;
  border: 0;
  border-radius: 999px;
  cursor: pointer;
  background: transparent;
  display: grid;
  place-items: center;
  pointer-events: auto;
}

.ml-dot::before {
  content: "";
  display: block;
  width: 8px;
  height: 8px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.6);
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.18);
  transition: width 0.18s ease, background 0.18s ease;
}

.ml-dot.active::before {
  width: 22px;
  background: #fff;
}

.ml-dot:focus-visible {
  outline: 2px solid #fff;
  outline-offset: -6px;
}

/* =========================
   TABLET — flecha un poco más chica y bien dentro del viewport
   ========================= */
@media (max-width: 960px) {
  .ml-mlarrow {
    width: 48px;
    height: 48px;
  }
  .ml-mlarrow.left { left: 12px; }
  .ml-mlarrow.right { right: 12px; }
}

/* =========================
   MOBILE
   ✅ sin hover => no flechas
   ========================= */
@media (max-width: 600px) {
  .ml-mlarrow {
    display: none;
  }
}

/* Foco visible (escala de PSJ): blanco sobre el banner. */
.ml-slide:focus-visible {
  outline: 3px solid #fff;
  outline-offset: -6px;
}
.ml-mlarrow:focus-visible {
  outline: 3px solid #fff;
  outline-offset: 3px;
}

/* Escala de PSJ en los controles del banner (pedido del usuario): flechas de
   64 px con ícono de 34, puntos más grandes y zona de toque de 48 px. */
.ml-mlarrow {
  width: 64px;
  height: 64px;
}
.ml-mlarrow :deep(.v-icon) {
  font-size: 34px !important;
  width: 34px;
  height: 34px;
}
.ml-dot {
  width: 48px;
  height: 48px;
}
.ml-dot::before {
  width: 12px;
  height: 12px;
  background: rgba(255, 255, 255, 0.75);
  box-shadow: none; /* sin contorno oscuro (pedido del usuario) */
}
.ml-dot.active::before {
  width: 36px;
  background: #fff;
}
@media (max-width: 600px) {
  .ml-mlarrow {
    width: 48px;
    height: 48px;
  }
  .ml-mlarrow :deep(.v-icon) {
    font-size: 28px !important;
  }
  /* Teléfono (pedido del usuario): los puntos van debajo de la foto, con
     aire, para no tapar los logos de pago del banner. */
  .ml-dots {
    position: static;
    padding: 6px 0 2px;
  }
  .ml-dot {
    width: 32px;
    height: 32px;
  }
  .ml-dot::before {
    width: 10px;
    height: 10px;
    background: #b9c3cf;
    box-shadow: none;
  }
  .ml-dot.active::before {
    width: 28px;
    background: rgb(var(--v-theme-primary));
  }
}

/* =========================
   ESTILO CAJA (2026-12-10, pedido del usuario): barras en lugar de puntos,
   flechas cuadradas siempre a la vista y franja de dos colores al pie.
   Colores de San Juan Tecnología: rojo #D6052E y azul #005095.
   ========================= */
.ml-hero {
  --sjt-rojo: #d6052e;
  --sjt-azul: #005095;
}
.ml-window {
  border-radius: 0;
}
.ml-franja {
  height: 6px;
  background: linear-gradient(90deg, var(--sjt-rojo) 0 50%, var(--sjt-azul) 50%);
}

.ml-mlarrow,
.ml-hero-inner:hover .ml-mlarrow,
.ml-hero-inner:focus-within .ml-mlarrow,
.ml-window:hover .ml-mlarrow {
  width: 48px;
  height: 48px;
  border-radius: 0;
  background: var(--sjt-azul);
  color: #fff;
  box-shadow: none;
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
  transition: background 0.15s ease;
}
.ml-mlarrow.left,
.ml-mlarrow.right,
.ml-hero-inner:hover .ml-mlarrow.left,
.ml-hero-inner:hover .ml-mlarrow.right,
.ml-mlarrow.left:hover,
.ml-mlarrow.right:hover,
.ml-mlarrow.left:active,
.ml-mlarrow.right:active {
  transform: translateY(-50%);
}
.ml-mlarrow.left { left: 0; }
.ml-mlarrow.right { right: 0; }
.ml-mlarrow:hover {
  background: var(--sjt-rojo);
  box-shadow: none;
}
.ml-mlarrow :deep(.v-icon) {
  font-size: 28px !important;
  width: 28px;
  height: 28px;
}

.ml-dots {
  bottom: 10px;
  gap: 8px;
}
.ml-dot {
  width: 34px;
  height: 24px;
  border-radius: 0;
}
.ml-dot::before,
.ml-dot.active::before {
  width: 34px;
  height: 5px;
  border-radius: 0;
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.12);
  transition: background 0.15s ease;
}
.ml-dot::before {
  background: rgba(255, 255, 255, 0.7);
}
.ml-dot:hover::before {
  background: #fff;
}
.ml-dot.active::before {
  background: var(--sjt-rojo);
}

@media (max-width: 600px) {
  .ml-dots {
    padding: 8px 0 4px;
  }
  .ml-dot,
  .ml-dot::before,
  .ml-dot.active::before {
    width: 28px;
  }
  .ml-dot::before {
    background: rgba(0, 80, 149, 0.25);
    box-shadow: none;
  }
  .ml-dot.active::before {
    background: var(--sjt-rojo);
  }
}
</style>
