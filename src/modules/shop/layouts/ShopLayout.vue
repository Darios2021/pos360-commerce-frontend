<!-- ✅ COPY-PASTE FINAL COMPLETO -->
<!-- src/modules/shop/layouts/ShopLayout.vue -->
<template>
  <div class="scope-shop" data-scope="shop">
    <!-- ✅ Tema SOLO del shop: evita que botones tomen adminLight -->
    <v-theme-provider theme="shopLight">
      <v-layout class="shop-shell d-flex flex-column" data-layout="shop">
        <!-- ✅ Overlay GLOBAL para transiciones de ruta del shop.
             Se activa desde el router (beforeEach) cuando hay scroll
             que restaurar, y se cierra con el evento "shop:scroll-restored"
             o por kill-switch interno. Una sola instancia para toda la app. -->
        <ShopRouteRestoreOverlay :model-value="routeOverlayActive" />

        <div class="shop-header">
          <ShopCheckoutHeader v-if="enCheckout" />
          <ShopHeader v-else />
        </div>

        <v-main class="shop-main" :class="{ 'has-bottom-nav': conBarra }">
          <router-view />
        </v-main>

        <!-- ✅ Bottom nav SOLO acá (NO en páginas) -->
        <ShopBottomNav v-if="conBarra" />

        <!-- Modal bloqueante: aparece si el cliente está logueado pero no
             completó su perfil. Hasta que no complete (o cierre sesión)
             no puede operar normalmente con el shop. -->
        <ShopCompleteProfileDialog v-model="showCompleteProfile" />

        <!-- Modo navidad: adornos flotantes en los márgenes (1/12 al 6/1) -->
        <ShopNavidadFlotantes v-if="navidad" />
        <!-- Papá Noel en la esquina cuando se baja en la home -->
        <ShopNoelEsquina v-if="navidad" />
      </v-layout>
    </v-theme-provider>
  </div>
</template>

<script setup>
import { computed, onMounted, onBeforeUnmount, nextTick, ref, watch } from "vue";
import { useDisplay } from "vuetify";

import ShopHeader from "@/modules/shop/components/ShopHeader.vue";
import { useRoute } from "vue-router";
import ShopCheckoutHeader from "@/modules/shop/components/ShopCheckoutHeader.vue";
import ShopBottomNav from "@/modules/shop/components/ShopBottomNav.vue";
import ShopRouteRestoreOverlay from "@/modules/shop/components/ShopRouteRestoreOverlay.vue";
import ShopCompleteProfileDialog from "@/modules/shop/components/auth/ShopCompleteProfileDialog.vue";
import ShopNavidadFlotantes from "@/modules/shop/components/ShopNavidadFlotantes.vue";
import ShopNoelEsquina from "@/modules/shop/components/ShopNoelEsquina.vue";
import { navidadActiva } from "@/modules/shop/utils/navidad";
import { routeOverlayActive } from "@/modules/shop/service/routeOverlay.state";
import { useShopAuthStore } from "@/modules/shop/service/shopAuth.store";
import { useShopFavoritesStore } from "@/modules/shop/service/shopFavorites.store";

import { getShopThemePublic } from "@/modules/shop/service/shopTheme.public.api";
import { applyRuntimeTheme, normalizeTheme } from "@/modules/shop/utils/runtimeTheme";
import { setVuetifyThemeColors } from "@/modules/shop/utils/setVuetifyThemeColors";

import "@/modules/shop/styles/shop.css";

const route = useRoute();
const { xs } = useDisplay();
const isMobile = computed(() => !!xs.value);
// El checkout es un flujo cerrado: sin barra inferior, el paso lleva su propio
// pie con el total y el botón (rediseño 2026-12-08). El carrito la conserva
// (es una pestaña de la barra) y pone su pie encima.
const RUTAS_COMPRA = new Set(["shopCheckout"]);
const enCheckout = computed(() => String(route.name || "") === "shopCheckout");
const conBarra = computed(() => isMobile.value && !RUTAS_COMPRA.has(String(route.name || "")));

/* ── Bloqueo por perfil incompleto ──────────────────────────────────────
   El dialog se abre apenas detectamos que hay sesión activa con
   profile_completed=false. Persistente (no se cierra con ESC ni clic
   afuera). El propio dialog ofrece "Cerrar sesión" como única salida. */
const auth = useShopAuthStore();
const favs = useShopFavoritesStore();
const showCompleteProfile = ref(false);

watch(
  () => auth.needsProfile,
  (needs) => { showCompleteProfile.value = !!needs; },
  { immediate: true }
);

/* Sincroniza la cache de favoritos con la sesión:
   - login con perfil completo → fetch
   - logout → reset */
watch(
  () => [auth.isLogged, auth.isProfileComplete],
  ([logged, complete]) => {
    if (logged && complete) {
      favs.fetch({ force: true });
    } else if (!logged) {
      favs.reset();
    }
  },
  { immediate: true }
);

function normHex(v, fallback) {
  const s = String(v || "").trim();
  if (!s) return fallback;
  const h = s.startsWith("#") ? s : `#${s}`;
  return /^#[0-9a-fA-F]{6}$/.test(h) ? h.toLowerCase() : fallback;
}

// Tema de la tienda. Antes, mientras llegaba /public/theme el encabezado y el pie
// salían con el celeste por defecto de Vuetify, y si la llamada fallaba con un
// azul casi negro. Ahora se pinta de entrada con el último tema guardado (o el
// de la marca) y la respuesta del servidor solo lo confirma o lo actualiza.
const TEMA_KEY = "pos360_shop_theme_v1";
const TEMA_MARCA = { primary: "#02498b", secondary: "#02498b" };

function leerTemaGuardado() {
  try {
    const t = JSON.parse(localStorage.getItem(TEMA_KEY) || "null");
    return t && normHex(t.primary, "") ? t : null;
  } catch {
    return null;
  }
}

function pintarTema(t) {
  const payload = normalizeTheme(t);
  // 1) CSS vars solo en .scope-shop (para footer y helpers CSS)
  applyRuntimeTheme(payload, { scope: ".scope-shop", strict: true });
  // 2) Vuetify theme runtime (para botones, chips, inputs, etc.)
  setVuetifyThemeColors("shopLight", payload);
}

// Antes del primer pintado: Vuetify ya toma el color correcto.
setVuetifyThemeColors("shopLight", normalizeTheme(leerTemaGuardado() || TEMA_MARCA));

async function applyShopThemeFromServer() {
  await nextTick();
  const guardado = leerTemaGuardado() || TEMA_MARCA;
  pintarTema(guardado);

  try {
    const th = await getShopThemePublic();
    if (!th) return;
    const t = {
      primary: normHex(th?.primary, guardado.primary),
      secondary: normHex(th?.secondary, guardado.secondary || guardado.primary),
      ...(th?.background ? { background: normHex(th.background, "") } : {}),
      ...(th?.surface ? { surface: normHex(th.surface, "") } : {}),
      ...(th?.error ? { error: normHex(th.error, "") } : {}),
      ...(th?.success ? { success: normHex(th.success, "") } : {}),
      ...(th?.warning ? { warning: normHex(th.warning, "") } : {}),
    };
    pintarTema(t);
    try { localStorage.setItem(TEMA_KEY, JSON.stringify(t)); } catch {}
  } catch {
    // Sin respuesta: queda el tema guardado o el de la marca.
  }
}

/* ── Burbuja del chatbot (productos/mostrador, chat.cingulado.org) ─────────
   Sólo en la tienda pública: /app es la misma SPA y ahí no va. Si la ficha del
   comercio en la consola no la activa para este dominio, el servicio contesta
   404/403 y no aparece nada. Sólo ve el catálogo público. Va a la izquierda
   porque a la derecha está el botón de WhatsApp, y en el teléfono por encima
   de la barra inferior. */
const CHAT_URL = import.meta.env.VITE_MOSTRADOR_URL || "https://chat.cingulado.org";
const CHAT_COMERCIO = import.meta.env.VITE_MOSTRADOR_COMERCIO || "sjt.sanjuantecnologia";
function montarBurbuja() {
  if (document.getElementById("mostrador-burbuja-script")) return;
  const s = document.createElement("script");
  s.id = "mostrador-burbuja-script";
  s.src = `${CHAT_URL}/burbuja.js`;
  s.defer = true;
  s.dataset.comercio = CHAT_COMERCIO;
  s.dataset.lado = "izquierda";
  s.dataset.abajo = isMobile.value ? "84" : "16";
  document.body.appendChild(s);
}
function desmontarBurbuja() {
  document.getElementById("mostrador-burbuja-script")?.remove();
  document.getElementById("mostrador-burbuja")?.remove();
  try { delete window.__mostrador; } catch { window.__mostrador = undefined; }
}

// Solo en el navegador (el prerender no la hornea): ver utils/navidad.js
const navidad = ref(false);

onMounted(() => {
  navidad.value = navidadActiva();
  applyShopThemeFromServer();
  // Burbuja del asistente apagada en la tienda (pedido del usuario, 2026-12-04):
  // en el teléfono tapaba contenido junto a la barra inferior. Para volver a
  // prenderla, llamar montarBurbuja() acá.
  desmontarBurbuja();
});
// Al salir de la tienda (por ejemplo a /app) la burbuja se va con ella.
onBeforeUnmount(desmontarBurbuja);
</script>

<style scoped>
.shop-shell {
  min-height: 100dvh;
  background: transparent;
  width: 100%;
}

.shop-header {
  width: 100%;
  flex: 0 0 auto;
}

.shop-main {
  width: 100%;
  flex: 1 1 auto;
  min-height: 0;
  padding-bottom: 0 !important;
}

/* ✅ deja espacio real para la barra inferior SOLO si existe */
.shop-main.has-bottom-nav {
  padding-bottom: calc(var(--ml-bottom-nav-h, 64px) + env(safe-area-inset-bottom)) !important;
}
</style>

<!-- Variable global para que componentes externos al layout (FAB de WhatsApp,
     burbujas de chat, etc.) puedan despejar el espacio del bottom nav. -->
<style>
.scope-shop {
  /* 84 px: barra inferior más grande (pedido del usuario, 2026-12-04) */
  --ml-bottom-nav-h: 84px;
}
</style>