<!--
  ShopLogin
  ---------
  Login del shop. Por ahora soporta solo Google Identity Services (GIS).
  El password queda almacenado en el backend cuando el usuario completa el
  perfil — más adelante se podrá agregar login email+password reusando ese hash.

  UI: split desktop con hero + login card. Mobile: solo card.
  Usa tokens de Vuetify (`var(--v-theme-*)`) para respetar dark mode.
-->
<template>
  <div class="sl">
    <!-- Diseño aprobado 2026-12-08: "B · Viene del carrito"
         (https://claude.ai/artifact/CtecL6fX2ChQXPVMYUaUFK). Con productos en
         el carrito se muestra el resumen al costado (arriba en el celular). -->
    <div class="sl-shell" :class="{ 'sl-shell--solo': !hayCarrito }">
      <!-- Resumen del carrito: franja arriba en el celular -->
      <section v-if="hayCarrito" class="sl-strip" aria-label="Tu carrito">
        <div class="sl-strip__imgs">
          <img
            v-for="it in itemsMini"
            :key="it.key"
            :src="it.img"
            :alt="it.name"
            class="sl-strip__img"
          />
        </div>
        <span class="sl-strip__count">{{ cantidadTxt }}</span>
        <span class="sl-strip__total">$ {{ fmtMoney(cart.total) }}</span>
      </section>

      <section class="sl-card" aria-labelledby="sl-title">
        <div class="sl-card__head">
          <h1 id="sl-title" class="sl-card__title">{{ titulo }}</h1>
          <p class="sl-card__sub">{{ subtitulo }}</p>
        </div>

        <v-alert
          v-if="error"
          type="error"
          variant="tonal"
          density="compact"
          class="sl-alert"
        >
          {{ error }}
        </v-alert>

        <v-alert
          v-else-if="!googleClientId"
          type="warning"
          variant="tonal"
          density="compact"
          class="sl-alert"
        >
          Falta configurar <b>VITE_GOOGLE_CLIENT_ID</b>.
        </v-alert>

        <!-- Botón oficial de Google Identity Services -->
        <div v-if="googleClientId" class="sl-google">
          <div ref="gisBtnWrap" class="sl-google__wrap">
            <div ref="gisBtn" class="sl-google__btn" />
          </div>
          <v-btn
            v-if="loading"
            block
            variant="text"
            size="small"
            disabled
            loading
            class="sl-google__loading"
          >
            Iniciando sesión…
          </v-btn>
        </div>

        <div class="sl-bn">
          <div class="sl-bn__label">Con tu cuenta</div>
          <div class="sl-bn__row">
            <v-icon size="20" class="sl-bn__ico">mdi-truck-outline</v-icon>
            Seguís el estado del pedido hasta la entrega
          </div>
          <div class="sl-bn__row">
            <v-icon size="20" class="sl-bn__ico">mdi-heart-outline</v-icon>
            Tus favoritos en el celular y en la compu
          </div>
          <div class="sl-bn__row">
            <v-icon size="20" class="sl-bn__ico">mdi-map-marker-outline</v-icon>
            La dirección queda guardada para la próxima
          </div>
        </div>

        <a href="#" class="sl-back" @click.prevent="goBack">{{ volverTxt }}</a>
      </section>

      <!-- Resumen del carrito: columna al costado en escritorio -->
      <aside v-if="hayCarrito" class="sl-cart" aria-label="Tu carrito">
        <div class="sl-cart__title">Tu carrito · {{ cantidadTxt }}</div>
        <div v-for="it in itemsLista" :key="it.key" class="sl-cart__item">
          <img :src="it.img" :alt="it.name" class="sl-cart__img" />
          <div class="sl-cart__name">
            {{ it.name }}
            <span v-if="it.qty > 1" class="sl-cart__qty">{{ it.qty }} u.</span>
          </div>
          <div class="sl-cart__price">$ {{ fmtMoney(it.subtotal) }}</div>
        </div>
        <div v-if="restantes > 0" class="sl-cart__more">y {{ restantes }} más</div>
        <div class="sl-cart__sep" />
        <div class="sl-cart__total">
          <span>Total</span>
          <strong>$ {{ fmtMoney(cart.total) }}</strong>
        </div>
      </aside>
    </div>

    <!-- Dialog: ofrecer activar biometría tras primer login en mobile -->
    <v-dialog v-model="biometricDialog" max-width="400" persistent>
      <v-card rounded="lg">
        <v-card-title class="d-flex align-center ga-2">
          <v-icon color="primary">mdi-fingerprint</v-icon>
          Ingresá con tu huella
        </v-card-title>
        <v-card-text>
          <div class="text-body-2">
            Activá el ingreso con huella o reconocimiento facial para abrir
            la app sin tener que loguearte cada vez. Es más rápido y seguro.
          </div>
        </v-card-text>
        <v-card-actions>
          <v-btn variant="text" :disabled="biometricBusy" @click="skipBiometricAndContinue">
            Ahora no
          </v-btn>
          <v-spacer />
          <v-btn color="primary" variant="flat" :loading="biometricBusy" @click="enableBiometricAndContinue">
            Activar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useShopAuthStore } from "@/modules/shop/service/shopAuth.store";
import { useShopCartStore } from "@/modules/shop/store/shopCart.store";
import { isCapacitor } from "@/app/utils/runtime";
import { checkBiometricAvailability, authenticateBiometric } from "@/app/utils/biometric";
import { isBiometricEnabled, setBiometricEnabled } from "@/app/utils/tokenStorage";

const route = useRoute();
const router = useRouter();
const auth = useShopAuthStore();
const cart = useShopCartStore();

// ── Resumen del carrito ─────────────────────────────────────────────
function toNum(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}
function unitPrice(it) {
  if (toNum(it?.price_discount) > 0) return toNum(it.price_discount);
  return toNum(it?.price_list) || toNum(it?.price);
}
function fmtMoney(v) {
  return new Intl.NumberFormat("es-AR").format(Math.round(Number(v || 0)));
}
const items = computed(() =>
  (cart.items || []).map((it, i) => ({
    key: `${it.product_id || it.id || "p"}-${i}`,
    name: String(it.name || ""),
    img: it.image_url || it.image || it.cover_url || "",
    qty: toNum(it.qty) || 1,
    subtotal: unitPrice(it) * (toNum(it.qty) || 1),
  }))
);
const hayCarrito = computed(() => items.value.length > 0);
const itemsLista = computed(() => items.value.slice(0, 4));
const itemsMini = computed(() => items.value.filter((x) => x.img).slice(0, 3));
const restantes = computed(() => Math.max(0, items.value.length - itemsLista.value.length));
const cantidadTxt = computed(() => {
  const n = toNum(cart.count);
  return n === 1 ? "1 producto" : `${n} productos`;
});

// Viene de comprar si el redirect apunta al carrito o al checkout.
const comprando = computed(() => /\/(checkout|cart|carrito)/.test(String(route.query.redirect || "")));
const titulo = computed(() =>
  comprando.value ? "Ingresá para terminar tu compra" : "Ingresá a tu cuenta"
);
const subtitulo = computed(() =>
  hayCarrito.value
    ? "Tu carrito queda guardado mientras ingresás."
    : "La primera vez te pedimos teléfono y dirección de entrega."
);
const volverTxt = computed(() => (comprando.value ? "Volver al carrito" : "Volver a la tienda"));

const loading = ref(false);
const error = ref(null);

const gisBtn = ref(null);
const gisBtnWrap = ref(null);

const googleClientId = computed(() =>
  String(import.meta.env.VITE_GOOGLE_CLIENT_ID || "").trim()
);
const redirectTo = computed(() => String(route.query.redirect || "/shop"));

function goBack() {
  if (comprando.value) {
    router.replace({ name: "shopCart" }).catch(() => router.replace("/shop").catch(() => {}));
    return;
  }
  const r = redirectTo.value || "/shop";
  router.replace(r).catch(() => router.replace("/shop").catch(() => {}));
}

let scriptEl = null;
let onResize = null;

function loadGisScript() {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.id) return resolve(true);

    const existing = document.querySelector('script[data-gis="1"]');
    if (existing) {
      existing.addEventListener("load", () => resolve(true), { once: true });
      existing.addEventListener("error", reject, { once: true });
      return;
    }

    scriptEl = document.createElement("script");
    scriptEl.src = "https://accounts.google.com/gsi/client";
    scriptEl.async = true;
    scriptEl.defer = true;
    scriptEl.dataset.gis = "1";

    scriptEl.onload = () => resolve(true);
    scriptEl.onerror = reject;

    document.head.appendChild(scriptEl);
  });
}

async function onGoogleCredentialResponse(resp) {
  try {
    loading.value = true;
    error.value = null;

    const credential = resp?.credential;
    if (!credential) throw new Error("No llegó credential de Google.");

    await auth.loginGoogle({ credential });

    // En la app móvil, si hay biometría disponible y todavía no la
    // activó, ofrecemos activarla. Si dice que sí, las próximas
    // entradas pedirán huella en lugar de re-loguear.
    if (isCapacitor()) {
      const already = await isBiometricEnabled();
      if (!already) {
        const avail = await checkBiometricAvailability();
        if (avail.available) {
          biometricDialog.value = true;
          // El dialog decide qué hacer; el redirect lo hace después.
          loading.value = false;
          return;
        }
      }
    }

    const target = redirectTo.value || "/shop";
    router.replace(target).catch(() => router.replace("/shop").catch(() => {}));
  } catch (e) {
    const msg = e?.friendlyMessage || e?.message || String(e);
    error.value = msg;
  } finally {
    loading.value = false;
  }
}

// Dialog "¿Activar huella?" después del primer login en mobile
const biometricDialog = ref(false);
const biometricBusy = ref(false);

async function enableBiometricAndContinue() {
  biometricBusy.value = true;
  try {
    // Pedimos la huella ahora mismo para confirmar que funciona y
    // que el usuario está dispuesto. Si rechaza, no activamos.
    const ok = await authenticateBiometric({
      reason: "Confirmá tu huella para activarla en este dispositivo",
    });
    if (ok) {
      await setBiometricEnabled(true);
    }
  } finally {
    biometricBusy.value = false;
    biometricDialog.value = false;
    const target = redirectTo.value || "/shop";
    router.replace(target).catch(() => router.replace("/shop").catch(() => {}));
  }
}

function skipBiometricAndContinue() {
  biometricDialog.value = false;
  const target = redirectTo.value || "/shop";
  router.replace(target).catch(() => router.replace("/shop").catch(() => {}));
}

function getGisWidth() {
  const el = gisBtnWrap.value || gisBtn.value;
  const w = Math.floor(el?.getBoundingClientRect?.().width || 0);
  return Math.max(240, Math.min(w || 360, 420));
}

function renderGisButton() {
  if (!window.google?.accounts?.id) return;
  if (!gisBtn.value) return;

  gisBtn.value.innerHTML = "";

  window.google.accounts.id.renderButton(gisBtn.value, {
    type: "standard",
    theme: "outline",
    size: "large",
    text: "continue_with",
    shape: "rectangular",
    logo_alignment: "left",
    width: getGisWidth(),
  });
}

async function initGis() {
  if (!googleClientId.value) return;

  await loadGisScript();
  await nextTick();

  window.google.accounts.id.initialize({
    client_id: googleClientId.value,
    callback: onGoogleCredentialResponse,
    auto_select: false,
    cancel_on_tap_outside: true,
  });

  renderGisButton();

  onResize = () => {
    clearTimeout(onResize._t);
    onResize._t = setTimeout(() => renderGisButton(), 120);
  };
  window.addEventListener("resize", onResize, { passive: true });
}

function promptGoogle() {
  if (!window.google?.accounts?.id) return;
  window.google.accounts.id.prompt();
}

onMounted(async () => {
  try {
    await auth.fetchMe?.({ force: true });
    if (auth.isLogged) {
      const target = redirectTo.value || "/shop";
      return router.replace(target).catch(() => router.replace("/shop").catch(() => {}));
    }
    await initGis();
  } catch (e) {
    error.value = e?.message || String(e);
  }
});

onBeforeUnmount(() => {
  try {
    if (onResize) window.removeEventListener("resize", onResize);
  } catch {}
});
</script>

<style scoped>
/* Paleta explícita: el branding del shop pisa --v-theme-surface y
   --v-theme-background con tonos oscuros. Acción #0f6fae (UI kit POS 360). */
.sl {
  min-height: calc(100dvh - 120px);
  display: grid;
  place-items: center;
  padding: 32px 16px;
  font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
  color: #1a1a1a;
  background: #ebebeb;
  box-sizing: border-box;
}

.sl-shell {
  width: min(860px, 100%);
  display: grid;
  grid-template-columns: minmax(0, 460px) minmax(0, 360px);
  gap: 32px;
  align-items: center;
  justify-content: center;
}
.sl-shell--solo {
  grid-template-columns: minmax(0, 420px);
}

/* ── Tarjeta de ingreso ─────────────────────────────────────────── */
.sl-card {
  background: #ffffff;
  border: 1px solid rgba(0, 0, 0, 0.06);
  border-radius: 14px;
  padding: 32px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
}
.sl-card__head { display: flex; flex-direction: column; gap: 6px; }
.sl-card__title {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.01em;
  color: #1a1a1a;
}
.sl-card__sub {
  margin: 0;
  font-size: 15px;
  line-height: 1.4;
  color: #5f6368;
}

.sl-alert { margin: 0; }

.sl-google { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
.sl-google__wrap { width: 100%; min-height: 44px; overflow: hidden; }
.sl-google__btn { width: 100%; display: flex; justify-content: center; }
.sl-google__btn :deep(> div) { width: 100% !important; max-width: 100%; }
.sl-google__loading { margin-top: 4px; text-transform: none; letter-spacing: 0; }

.sl-bn { display: flex; flex-direction: column; gap: 12px; padding-top: 4px; }
.sl-bn__label {
  font-size: 13px;
  font-weight: 600;
  color: #5f6368;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}
.sl-bn__row {
  display: flex;
  gap: 12px;
  align-items: center;
  font-size: 15px;
  line-height: 1.35;
}
.sl-bn__ico { color: #0f6fae !important; flex: 0 0 auto; }

.sl-back {
  align-self: flex-start;
  font-size: 15px;
  font-weight: 600;
  color: #0f6fae;
  text-decoration: none;
  padding: 10px 0;
}
.sl-back:hover { color: #0b5487; text-decoration: underline; }

/* ── Carrito al costado (escritorio) ────────────────────────────── */
.sl-cart {
  background: #ffffff;
  border: 1px solid rgba(0, 0, 0, 0.06);
  border-radius: 14px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}
.sl-cart__title { font-size: 17px; font-weight: 700; }
.sl-cart__item { display: flex; gap: 12px; align-items: center; }
.sl-cart__img {
  width: 56px;
  height: 56px;
  border-radius: 8px;
  object-fit: cover;
  background: #f1f3f5;
  flex: 0 0 auto;
}
.sl-cart__name {
  flex: 1;
  min-width: 0;
  font-size: 14px;
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.sl-cart__qty { color: #5f6368; }
.sl-cart__price { font-size: 15px; font-weight: 600; white-space: nowrap; }
.sl-cart__more { font-size: 14px; color: #5f6368; }
.sl-cart__sep { height: 1px; background: #e6e8eb; }
.sl-cart__total { display: flex; justify-content: space-between; align-items: baseline; }
.sl-cart__total span { font-size: 15px; color: #5f6368; }
.sl-cart__total strong { font-size: 24px; font-weight: 700; }

/* ── Franja del carrito (celular) ───────────────────────────────── */
.sl-strip { display: none; }

@media (max-width: 860px) {
  .sl {
    padding: 0;
    place-items: start stretch;
    background: #ffffff;
  }
  .sl-shell,
  .sl-shell--solo {
    width: 100%;
    grid-template-columns: minmax(0, 1fr);
    gap: 0;
  }
  .sl-cart { display: none; }
  .sl-strip {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 14px 20px;
    background: #f4f7fa;
    border-bottom: 1px solid #e6e8eb;
  }
  .sl-strip__imgs { display: flex; }
  .sl-strip__img {
    width: 40px;
    height: 40px;
    border-radius: 8px;
    object-fit: cover;
    background: #e3e7eb;
    border: 2px solid #f4f7fa;
  }
  .sl-strip__img + .sl-strip__img { margin-left: -12px; }
  .sl-strip__count { flex: 1; font-size: 14px; color: #5f6368; }
  .sl-strip__total { font-size: 18px; font-weight: 700; }
  .sl-card {
    border: 0;
    border-radius: 0;
    padding: 28px 20px 24px;
  }
  .sl-card__title { font-size: 24px; }
  .sl-back { align-self: center; }
}
</style>
