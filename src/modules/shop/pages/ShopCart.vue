<!-- src/modules/shop/pages/ShopCart.vue -->
<!-- ✅ COPY-PASTE FINAL COMPLETO · Carrito estilo Mercado Libre + control de stock
     FIX CLAVE:
     - Usa actions REALES del store: cart.inc / cart.dec / cart.remove
     - NO usa cart.removeItem / cart.increaseQty / cart.persist (no existen)
-->

<template>
  <v-container class="py-6">
    <div class="cart-shell">
      <!-- Header -->
      <div class="d-flex align-center justify-space-between flex-wrap ga-3 mb-4">
        <div class="text-h5 font-weight-bold">Carrito</div>

        <v-btn
          v-if="items.length"
          color="primary"
          variant="tonal"
          :elevation="0"
          class="ml-btn ml-btn-cart"
          to="/shop"
        >
          Seguir comprando
        </v-btn>
      </div>

      <!-- Empty: ocupa todo el ancho, sin Resumen al lado (no aporta con $0) -->
      <v-card v-if="!items.length" class="ml-card ml-empty-card" elevation="0">
        <v-card-text class="ml-empty">
          <div class="ml-empty-ico">
            <v-icon size="48">mdi-cart-outline</v-icon>
          </div>
          <div class="ml-empty-title">Tu carrito está vacío</div>
          <div class="ml-empty-sub">
            Agregá productos para continuar con la compra.<br>
            Te esperan ofertas en toda la tienda.
          </div>
          <v-btn
            color="primary"
            variant="flat"
            size="small"
            :elevation="0"
            class="ml-btn ml-btn--sm ml-btn-buy mt-2"
            to="/shop"
          >
            Ver productos
          </v-btn>
        </v-card-text>
      </v-card>

      <v-row v-else>
        <!-- LEFT: Items (toolbar + items en UN SOLO bloque con hairlines) -->
        <v-col cols="12" md="8">

          <!-- Items + toolbar en UN SOLO bloque, separados por hairlines -->
          <v-card class="ml-card" elevation="0">
            <v-card-text class="pa-0">
              <!-- Toolbar -->
              <div class="ml-toolbar">
                <div class="d-flex align-center ga-2">
                  <v-checkbox
                    v-model="selectAll"
                    aria-label="Seleccionar todos los productos"
                    hide-details
                    density="compact"
                    class="ml-check"
                    @update:modelValue="toggleAll"
                  />
                  <div class="ml-muted">Todos los productos</div>
                </div>

                <div class="ml-muted ml-count">
                  {{ items.length }} producto{{ items.length === 1 ? "" : "s" }}
                </div>
              </div>

              <div v-for="(it, idx) in items" :key="itKey(it)" class="ml-item">
                <div class="ml-rule" />
                <div class="ml-item-row">
                  <!-- select -->
                  <v-checkbox
                    v-model="selectedMap[itKey(it)]"
                    :aria-label="`Seleccionar ${it.name || 'producto'}`"
                    hide-details
                    density="compact"
                    class="ml-check"
                  />

                  <!-- image -->
                  <div class="ml-img">
                    <v-img
                      :src="imgSrc(it)"
                      width="72"
                      height="72"
                      cover
                      class="rounded-lg"
                    />
                  </div>

                  <!-- title + meta -->
                  <div class="ml-info">
                    <div class="ml-name" :title="it.name">
                      {{ it.name }}
                    </div>
                    <div class="ml-meta">
                      <span v-if="it.brand">{{ it.brand }}</span>
                      <span v-if="it.model">· {{ it.model }}</span>
                    </div>

                    <div class="ml-actions-inline">
                      <button
                        class="ml-link-btn"
                        type="button"
                        :aria-label="`Eliminar ${it.name || 'producto'} del carrito`"
                        @click="removeItem(it)"
                      >
                        Eliminar
                      </button>
                    </div>

                    <div v-if="stockBlockedMsg[itKey(it)]" class="ml-warn">
                      {{ stockBlockedMsg[itKey(it)] }}
                    </div>
                  </div>

                  <!-- qty control -->
                  <div class="ml-qty">
                    <div class="ml-qtybox">
                      <button
                        class="ml-qtybtn"
                        type="button"
                        :disabled="qty(it) <= 1"
                        @click="dec(it)"
                        aria-label="Disminuir"
                      >−</button>

                      <div class="ml-qtyval">{{ qty(it) }}</div>

                      <button
                        class="ml-qtybtn"
                        type="button"
                        :disabled="!canInc(it)"
                        @click="inc(it)"
                        aria-label="Aumentar"
                      >+</button>
                    </div>

                    <div class="ml-stock" v-if="hasStockInfo(it)">
                      <template v-if="isUnlimitedStock(it)">
                        Stock sin límite
                      </template>
                      <template v-else>
                        {{ Math.max(0, maxQty(it)) }} disponibles
                      </template>
                    </div>
                  </div>

                  <!-- price -->
                  <div class="ml-price">
                    <div class="ml-price-main">$ {{ fmtMoney(unitPrice(it)) }}</div>
                    <div class="ml-price-sub ml-muted" v-if="qty(it) > 1">
                      $ {{ fmtMoney(unitPrice(it) * qty(it)) }} total
                    </div>
                  </div>
                </div>
              </div>
            </v-card-text>
          </v-card>
        </v-col>

        <!-- RIGHT: Summary -->
        <v-col cols="12" md="4">
          <v-card class="ml-card ml-summary" elevation="0">
            <v-card-text>
              <div class="ml-title">Resumen</div>

              <div class="ml-row">
                <span class="ml-muted">Subtotal</span>
                <span>$ {{ fmtMoney(subtotalSelected) }}</span>
              </div>

              <div class="ml-rule my-3" />

              <v-btn
                block
                size="large"
                color="primary"
                variant="flat"
                :elevation="0"
                class="ml-btn ml-btn-buy"
                :disabled="!canCheckout"
                @click="goCheckout"
              >
                Continuar compra
              </v-btn>

              <div class="ml-hint ml-muted">
                Envío y pago se eligen en el paso siguiente.
              </div>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </div>

    <!-- Celular: total y botón fijos sobre la barra inferior -->
    <div v-if="items.length" class="cart-pie m-pie">
      <div class="res">
        <span>Subtotal ({{ selectedItems.length }} {{ selectedItems.length === 1 ? "producto" : "productos" }})</span>
        <b class="m-num">$ {{ fmtMoney(subtotalSelected) }}</b>
      </div>
      <button type="button" class="m-btn" :disabled="!canCheckout" @click="goCheckout">
        Continuar compra
      </button>
    </div>
  </v-container>
</template>

<script setup>
import { computed, reactive, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { useShopCartStore } from "@/modules/shop/store/shopCart.store";

const router = useRouter();
const cart = useShopCartStore();

const items = computed(() => cart.items || []);

function itKey(it) {
  // clave estable: NUNCA Math.random acá (te rompe selección + reactividad)
  const pid = it?.product_id ?? it?.id ?? null;
  if (pid) return String(pid);
  if (it?.sku) return String(it.sku);
  if (it?.code) return String(it.code);
  return String(it?.name || "item");
}

function fmtMoney(v) {
  return new Intl.NumberFormat("es-AR").format(Math.round(Number(v || 0)));
}

function unitPrice(p) {
  const d = Number(p.price_discount || 0);
  if (d > 0) return d;
  const l = Number(p.price_list || 0);
  if (l > 0) return l;
  return Number(p.price || 0);
}

function imgSrc(it) {
  return it?.image_url || it?.image || it?.cover_url || "";
}

function qty(it) {
  return Math.max(1, Number(it?.qty || 1));
}

// -------------------------
// ✅ Stock helpers
function toInt(v, d = 0) {
  const n = parseInt(String(v ?? ""), 10);
  return Number.isFinite(n) ? n : d;
}

function trackStock(it) {
  const v = it?.track_stock ?? it?.trackStock ?? it?.track ?? 1;
  return String(v) === "0" ? 0 : 1;
}

function hasStockInfo(it) {
  return (
    it?.stock_qty !== undefined ||
    it?.available_qty !== undefined ||
    it?.stock !== undefined ||
    it?.qty_available !== undefined
  );
}

function isUnlimitedStock(it) {
  return trackStock(it) === 0;
}

function rawStock(it) {
  if (it?.stock_qty !== undefined) return toInt(it.stock_qty, 0);
  if (it?.available_qty !== undefined) return toInt(it.available_qty, 0);
  if (it?.qty_available !== undefined) return toInt(it.qty_available, 0);
  if (it?.stock !== undefined) return toInt(it.stock, 0);
  return 0;
}

function maxQty(it) {
  if (isUnlimitedStock(it)) return 999999;
  if (!hasStockInfo(it)) return 999999; // fallback (backend valida igual)
  return Math.max(0, rawStock(it));
}

function canInc(it) {
  if (isUnlimitedStock(it)) return true;
  if (!hasStockInfo(it)) return true;
  return qty(it) < maxQty(it);
}

// Mensajito por item cuando intenta pasarse
const stockBlockedMsg = reactive({});
function flashStockMsg(it, msg) {
  const k = itKey(it);
  stockBlockedMsg[k] = msg;
  window.clearTimeout(flashStockMsg._t?.[k]);
  flashStockMsg._t = flashStockMsg._t || {};
  flashStockMsg._t[k] = window.setTimeout(() => {
    stockBlockedMsg[k] = "";
  }, 1500);
}

// -------------------------
// ✅ selección tipo ML
const selectedMap = reactive({});
const selectAll = ref(true);

function syncSelectionDefaults() {
  const map = selectedMap;
  const keys = items.value.map(itKey);

  for (const k of keys) {
    if (map[k] === undefined) map[k] = true;
  }
  for (const k of Object.keys(map)) {
    if (!keys.includes(k)) delete map[k];
  }
  selectAll.value = keys.length ? keys.every((k) => !!map[k]) : false;
}

watch(items, syncSelectionDefaults, { immediate: true });

function toggleAll(v) {
  const keys = items.value.map(itKey);
  for (const k of keys) selectedMap[k] = !!v;
  selectAll.value = !!v;
}

const selectedItems = computed(() => {
  return (items.value || []).filter((it) => !!selectedMap[itKey(it)]);
});

const subtotalSelected = computed(() => {
  return selectedItems.value.reduce((acc, it) => acc + unitPrice(it) * qty(it), 0);
});

const canCheckout = computed(() => selectedItems.value.length > 0);

// -------------------------
// ✅ qty actions usando el STORE REAL
function inc(it) {
  if (!canInc(it)) {
    flashStockMsg(it, `Máximo disponible: ${maxQty(it)}`);
    return;
  }
  cart.inc(it.product_id ?? it.id);
}

function dec(it) {
  const q = qty(it);
  if (q <= 1) return;
  cart.dec(it.product_id ?? it.id);
}

function removeItem(it) {
  cart.remove(it.product_id ?? it.id);
}

function goCheckout() {
  // Nota: hoy tu checkout toma cart.items completo (no “selectedItems”)
  // Si querés checkout solo con seleccionados, se agrega una acción tipo cart.setItems(selectedItems)
  router.push("/shop/checkout");
}
</script>

<style scoped>
.cart-shell {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
}

.ml-card {
  border-radius: 18px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  background: #fff;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
  overflow: hidden;
}

/* ===== Empty state ===== */
.ml-empty-card {
  max-width: 720px;
  margin: 0 auto;
}
.ml-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 56px 24px !important;
  gap: 6px;
}
.ml-empty-ico {
  width: 88px;
  height: 88px;
  border-radius: 50%;
  background: rgba(21, 101, 192, 0.06);
  color: rgb(var(--v-theme-primary));
  display: grid;
  place-items: center;
  margin-bottom: 14px;
}
.ml-empty-ico :deep(.v-icon) {
  color: rgb(var(--v-theme-primary));
  opacity: 0.7;
}
.ml-empty-title {
  font-size: 20px;
  font-weight: 500;
  color: rgba(17, 24, 39, 0.94);
  letter-spacing: -0.01em;
}
.ml-empty-sub {
  font-size: var(--a11y-fs-body, 15px);
  color: var(--a11y-gris, #5f6368);
  line-height: 1.5;
  max-width: 440px;
  margin: 4px 0 16px;
}

.ml-summary {
  position: sticky;
  top: 96px;
}

.ml-muted {
  color: var(--a11y-gris, #5f6368);
}
.ml-count {
  font-size: var(--a11y-fs-sec, 14px);
}

.ml-title {
  font-size: 17px;
  font-weight: 600;
  margin-bottom: 12px;
}

.ml-row {
  display: flex;
  justify-content: space-between;
  font-size: var(--a11y-fs-body, 15px);
}

/* ✅ Hairline tenue para separar apartados dentro del mismo bloque */
.ml-rule {
  height: 1px;
  width: 100%;
  background: rgba(0, 0, 0, 0.06);
}

/* ✅ Toolbar dentro del bloque de items */
.ml-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  padding: 12px 14px;
}

/* ✅ Botones sobrios — mismo patrón que ProductPurchasePanel */
.ml-btn {
  border-radius: 6px;
  font-weight: 460;
  letter-spacing: 0.005em;
  text-transform: none;
  font-size: var(--a11y-fs-cta, 15px);
  min-height: var(--a11y-cta-h, 44px);
  box-shadow: none !important;
}

/* ✅ Variante compacta — para empty states, secondary actions, chips */
.ml-btn--sm {
  min-height: var(--a11y-cta-h, 44px) !important;
  height: var(--a11y-cta-h, 44px) !important;
  font-size: var(--a11y-fs-cta, 15px) !important;
  padding: 0 16px !important;
  border-radius: 6px;
}

.ml-btn-buy {
  font-weight: 500;
}
.ml-btn-buy :deep(.v-btn__overlay) { opacity: 0; }
.ml-btn-buy:hover :deep(.v-btn__overlay) {
  opacity: 0.08;
  background: #000;
}

.ml-btn-cart {
  background: #e8f0f8 !important;
  color: rgb(var(--v-theme-primary)) !important;
}
.ml-btn-cart :deep(.v-btn__overlay) { opacity: 0; }
.ml-btn-cart:hover {
  background: #dbe6f2 !important;
}

.ml-item-row {
  display: grid;
  grid-template-columns: 32px 84px 1fr 170px 140px;
  gap: 10px;
  align-items: center;
  padding: 14px 14px;
}

.ml-img {
  width: 84px;
  display: flex;
  justify-content: center;
}

.ml-info {
  min-width: 0;
}

.ml-name {
  font-size: var(--a11y-fs-body, 15px);
  font-weight: 500;
  color: #111;
  line-height: 1.3;
  /* dos renglones en vez de cortar con "..." en un renglón */
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  overflow-wrap: anywhere;
}

.ml-meta {
  margin-top: 4px;
  font-size: var(--a11y-fs-sec, 14px);
  color: var(--a11y-gris, #5f6368);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ml-actions-inline {
  margin-top: 2px;
}

.ml-link-btn {
  background: transparent;
  border: 0;
  padding: 0;
  color: rgb(var(--v-theme-primary));
  font-size: var(--a11y-fs-sec, 14px);
  font-weight: 500;
  min-height: var(--a11y-toque, 44px);
  cursor: pointer;
}
.ml-link-btn:hover {
  text-decoration: underline;
}

.ml-warn {
  margin-top: 6px;
  font-size: var(--a11y-fs-sec, 14px);
  color: #b45309;
}

.ml-qty {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
}

.ml-qtybox {
  display: grid;
  grid-template-columns: 44px 48px 44px;
  border: 1px solid #b8bcc2;
  border-radius: 8px;
  overflow: hidden;
  background: #fff;
}

.ml-qtybtn {
  border: 0;
  background: #f5f5f5;
  font-size: 20px;
  line-height: 1;
  color: #1a1a1a;
  cursor: pointer;
  height: var(--a11y-toque, 44px);
}
.ml-qtybtn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.ml-qtyval {
  display: grid;
  place-items: center;
  height: var(--a11y-toque, 44px);
  font-weight: 600;
  font-size: var(--a11y-fs-body, 15px);
}

.ml-stock {
  font-size: var(--a11y-fs-sec, 14px);
  color: var(--a11y-gris, #5f6368);
}

.ml-price {
  text-align: right;
}
.ml-price-main {
  font-size: 18px;
  font-weight: 600;
  color: #111;
}
.ml-price-sub {
  font-size: var(--a11y-fs-sec, 14px);
  margin-top: 4px;
}

.ml-check :deep(.v-selection-control__wrapper) {
  margin: 0;
}

.ml-hint {
  text-align: center;
  font-size: var(--a11y-fs-sec, 14px);
  margin-top: 10px;
}

@media (max-width: 960px) {
  .ml-summary {
    position: static;
  }
  .ml-item-row {
    grid-template-columns: 32px 84px 1fr;
    grid-auto-rows: auto;
  }
  .ml-qty {
    grid-column: 2 / 4;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    padding: 0 14px 14px;
  }
  .ml-price {
    grid-column: 3 / 4;
    text-align: right;
    padding-right: 14px;
  }
}

/* Pie fijo del celular: reemplaza al botón del resumen */
.cart-pie { display: none; }
@media (max-width: 599px) {
  .cart-pie {
    display: block;
    position: fixed;
    left: 0;
    right: 0;
    /* encima de la barra inferior de la tienda */
    bottom: calc(var(--ml-bottom-nav-h, 84px) + env(safe-area-inset-bottom, 0px));
    padding-bottom: 10px;
    z-index: 30;
    box-shadow: 0 -4px 16px rgba(15, 23, 42, 0.08);
  }
  .ml-summary { display: none; }
  .cart-shell { padding-bottom: 130px; }
}
</style>
