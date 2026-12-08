<!--
  ShopRouteRestoreOverlay
  Loader con esqueleto (elegido por el usuario, 2026-12-08, entre 5 alternativas):
  - Tapa el contenido durante el restore de scroll con tarjetas vacías que brillan
  - El encabezado de la tienda queda a la vista: el velo arranca debajo de él
  - variante "grilla" (inicio, categorías) o "producto" (ficha)
  - Auto-cierre por timeout de seguridad y al cambiar la ruta (popstate)
-->

<template>
  <transition name="srl-fade">
    <div v-if="visible" class="srl-mask" :style="{ top: `${tope}px` }" aria-hidden="true">
      <div v-if="variante === 'producto'" class="srl-wrap srl-prod">
        <div class="srl-card srl-galeria"><span class="sk srl-foto" /></div>
        <div class="srl-card srl-info">
          <span class="sk srl-l" style="width: 35%" />
          <span class="sk srl-t" />
          <span class="sk srl-t" style="width: 70%" />
          <span class="sk srl-precio" />
          <span class="sk srl-l" style="width: 55%" />
          <span class="sk srl-btn" />
          <span class="sk srl-btn" style="opacity: 0.6" />
        </div>
      </div>
      <div v-else class="srl-wrap">
        <span class="sk srl-titulo" />
        <div class="srl-grid">
          <div v-for="n in 20" :key="n" class="srl-card srl-item">
            <span class="sk srl-img" />
            <span class="sk srl-l" />
            <span class="sk srl-l" style="width: 65%" />
            <span class="sk srl-precio-ch" />
          </div>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  /** Tiempo máximo (ms) que el overlay puede estar visible antes de auto-cerrarse. */
  maxVisibleMs: { type: Number, default: 5000 },
  /** Tiempo MÍNIMO (ms) que el overlay debe quedar visible una vez mostrado.
   *  Evita que aparezca-desaparezca tan rápido que el spinner no se llegue a ver. */
  minVisibleMs: { type: Number, default: 280 },
  /** "grilla" (inicio, categorías) o "producto" (ficha). */
  variante: { type: String, default: "grilla" },
});
const emit = defineEmits(["update:modelValue"]);

const internal = ref(false);
// El velo arranca debajo del encabezado de la tienda, si está a la vista.
const tope = ref(0);
function medirTope() {
  try {
    const h = document.querySelector(".shop-header");
    tope.value = h ? Math.max(0, Math.round(h.getBoundingClientRect().bottom)) : 0;
  } catch {
    tope.value = 0;
  }
}
// Flag de "muerto": cuando el kill-switch dispara, sobreescribe a modelValue
// hasta que el padre baje el prop. Evita que la pantalla quede en blanco
// si el padre se olvidó de bajar modelValue.
const killed = ref(false);
const visible = computed(() => !killed.value && (props.modelValue || internal.value));

// Mientras está visible, el velo sigue al encabezado: si la página se mueve
// (scroll del usuario o restore), el encabezado sube y el velo sube con él.
let rafTope = 0;
function seguirTope() {
  if (rafTope) return;
  rafTope = requestAnimationFrame(() => {
    rafTope = 0;
    medirTope();
  });
}
function escucharScroll(on) {
  const fn = on ? "addEventListener" : "removeEventListener";
  window[fn]("scroll", seguirTope, { passive: true, capture: true });
  window[fn]("resize", seguirTope, { passive: true });
  if (!on && rafTope) { cancelAnimationFrame(rafTope); rafTope = 0; }
}
watch(visible, (v) => { if (v) medirTope(); escucharScroll(v); }, { immediate: true });

let killTimer = null;
let pendingHideTimer = null;
let shownAt = 0;

function showOverlay() {
  medirTope();
  internal.value = true;
  killed.value = false;
  shownAt = Date.now();
  clearPendingHide();
  // Kill-switch: si por alguna razón no se cierra solo en maxVisibleMs,
  // forzamos cierre para evitar que la pantalla quede en blanco.
  clearKillTimer();
  killTimer = setTimeout(() => {
    forceHide();
  }, Math.max(500, props.maxVisibleMs));
}

/** Cierre "amable": respeta el tiempo mínimo de visualización. */
function gracefulHide() {
  const elapsed = Date.now() - shownAt;
  const remaining = Math.max(0, props.minVisibleMs - elapsed);
  clearPendingHide();
  if (remaining <= 0) {
    forceHide();
    return;
  }
  pendingHideTimer = setTimeout(forceHide, remaining);
}

function forceHide() {
  internal.value = false;
  killed.value = true;
  emit("update:modelValue", false);
  clearKillTimer();
  clearPendingHide();
}

function clearKillTimer() {
  if (killTimer) {
    clearTimeout(killTimer);
    killTimer = null;
  }
}

function clearPendingHide() {
  if (pendingHideTimer) {
    clearTimeout(pendingHideTimer);
    pendingHideTimer = null;
  }
}

function onScrollRestoring() {
  showOverlay();
}

function onScrollRestored() {
  // Cierre amable: respeta minVisibleMs para que se vea el spinner.
  gracefulHide();
}

watch(
  () => props.modelValue,
  (v) => {
    if (v) {
      // Nueva navegación: reset killed para permitir mostrar de nuevo.
      killed.value = false;
      showOverlay();
    } else {
      // Cuando el padre baja modelValue, hacemos cierre amable
      // para respetar minVisibleMs y que el spinner se llegue a ver.
      gracefulHide();
    }
  }
);

onMounted(() => {
  if (props.modelValue) showOverlay();
  window.addEventListener("shop:scroll-restoring", onScrollRestoring);
  window.addEventListener("shop:scroll-restored", onScrollRestored);

  // Si el browser dispara navegación nativa (back/forward sin pasar por
  // scrollBehavior), también cerramos el overlay después de un breve delay.
  window.addEventListener("popstate", () => setTimeout(forceHide, 1500));
});

onBeforeUnmount(() => {
  escucharScroll(false);
  clearKillTimer();
  clearPendingHide();
  window.removeEventListener("shop:scroll-restoring", onScrollRestoring);
  window.removeEventListener("shop:scroll-restored", onScrollRestored);
});
</script>

<style scoped>
.srl-mask {
  position: fixed;
  inset: 0;
  z-index: 4000;
  background: var(--ml-bg, #ebebeb);
  pointer-events: all;
  overflow: hidden;
}
.srl-wrap { max-width: 1200px; margin: 0 auto; padding: 24px 16px; display: flex; flex-direction: column; gap: 16px; }
.srl-card { background: #fff; border-radius: 8px; box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08); }
.sk {
  display: block;
  border-radius: 4px;
  background: linear-gradient(90deg, #e6e8eb 0px, #f3f4f6 160px, #e6e8eb 320px);
  background-size: 800px 100%;
  animation: srl-brillo 1.3s linear infinite;
}
@keyframes srl-brillo {
  0% { background-position: -400px 0; }
  100% { background-position: 400px 0; }
}

/* Grilla: inicio y categorías */
.srl-titulo { width: 220px; height: 22px; }
.srl-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 16px; }
.srl-item { padding: 12px; display: flex; flex-direction: column; gap: 10px; }
.srl-img { width: 100%; aspect-ratio: 1 / 1; border-radius: 6px; }
.srl-l { height: 12px; width: 100%; }
.srl-precio-ch { height: 20px; width: 45%; margin-top: 4px; }

/* Ficha de producto */
.srl-prod { flex-direction: row; align-items: flex-start; }
.srl-galeria { flex: 1 1 60%; padding: 24px; }
.srl-foto { width: 100%; aspect-ratio: 4 / 3; border-radius: 6px; }
.srl-info { flex: 1 1 40%; padding: 24px; display: flex; flex-direction: column; gap: 14px; }
.srl-t { height: 22px; width: 100%; }
.srl-precio { height: 34px; width: 50%; margin-top: 8px; }
.srl-btn { height: 48px; width: 100%; border-radius: 8px; margin-top: 4px; }

.srl-fade-enter-active,
.srl-fade-leave-active { transition: opacity 0.2s ease; }
.srl-fade-enter-from,
.srl-fade-leave-to { opacity: 0; }

@media (max-width: 899px) {
  .srl-prod { flex-direction: column; align-items: stretch; }
}
@media (max-width: 600px) {
  .srl-wrap { padding: 16px 12px; gap: 12px; }
  .srl-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  .srl-item { padding: 8px; gap: 8px; }
  .srl-galeria, .srl-info { padding: 16px; }
}
@media (prefers-reduced-motion: reduce) {
  .sk { animation: none; }
}
</style>
