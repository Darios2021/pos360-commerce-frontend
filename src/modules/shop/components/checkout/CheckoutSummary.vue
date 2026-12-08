<!-- Checkout Summary · estética Inter + jerarquía clara -->

<template>
  <v-card class="cs-summary" elevation="0">
    <v-card-text class="cs-summary-text">
      <div class="cs-summary-kicker">Resumen</div>
      <div class="cs-summary-title">Tu compra</div>

      <!-- Modo de entrega -->
      <div class="cs-summary-mode">
        <div class="cs-summary-mode-ico" :class="modeIconClass">
          <v-icon size="16">{{ modeIcon }}</v-icon>
        </div>
        <div class="cs-summary-mode-text">
          <div class="cs-summary-mode-label">{{ modeLabel }}</div>
          <div class="cs-summary-mode-sub">{{ modeSub }}</div>
        </div>
      </div>

      <!-- Productos: foto, nombre y cantidad -->
      <div class="cs-summary-items">
        <div v-for="it in items.slice(0, 4)" :key="it.product_id || it.id" class="cs-summary-it">
          <div class="cs-summary-ph">
            <img v-if="it.image_url || it.image" :src="it.image_url || it.image" :alt="it.name || ''" />
          </div>
          <div class="cs-summary-nm">{{ it.name || "Producto" }}</div>
          <div class="cs-summary-q">× {{ it.qty || 1 }}</div>
        </div>
        <div v-if="items.length > 4" class="cs-summary-mas">y {{ items.length - 4 }} más</div>
      </div>

      <v-divider class="cs-summary-divider" />

      <!-- Filas -->
      <div class="cs-summary-row">
        <span>Productos ({{ items.length }})</span>
        <span>$ {{ fmtMoney(subtotal) }}</span>
      </div>

      <div class="cs-summary-row">
        <span>Envío</span>
        <span class="cs-summary-row-free" v-if="deliveryMode === 'pickup' || (shippingQuoted && shippingAmount === 0)">Gratis</span>
        <span v-else-if="shippingQuoted">$ {{ fmtMoney(shippingAmount) }}</span>
        <span v-else class="cs-summary-row--muted">Falta tu dirección</span>
      </div>


      <v-divider class="cs-summary-divider" />

      <!-- Total -->
      <div class="cs-summary-total">
        <span>Total</span>
        <span class="cs-summary-total-amount">$ {{ fmtMoney(total) }}</span>
      </div>

      <!-- Link secundario -->
      <RouterLink to="/shop/cart" class="cs-summary-back">
        <v-icon size="14">mdi-arrow-left</v-icon>
        Volver al carrito
      </RouterLink>
    </v-card-text>
  </v-card>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  items: { type: Array, required: true },
  subtotal: { type: Number, required: true },
  shippingAmount: { type: Number, default: 0 },
  total: { type: Number, required: true },
  deliveryMode: { type: String, default: "pickup" },
  shippingQuoted: { type: Boolean, default: false },
});

function fmtMoney(v) {
  return new Intl.NumberFormat("es-AR").format(Math.round(Number(v || 0)));
}


const modeIcon = computed(() =>
  props.deliveryMode === "delivery" ? "mdi-truck-fast-outline" : "mdi-storefront-outline"
);
const modeIconClass = computed(() =>
  props.deliveryMode === "delivery" ? "is-delivery" : "is-pickup"
);
const modeLabel = computed(() =>
  props.deliveryMode === "delivery" ? "Envío a domicilio" : "Retiro en sucursal"
);
const modeSub = computed(() =>
  props.deliveryMode === "delivery" ? "Llega a tu casa" : "Sin costo · te avisamos cuándo retirar"
);
</script>

<style scoped>
.cs-summary,
.cs-summary :deep(*) {
  font-family: "Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
}

.cs-summary {
  border-radius: 14px;
  border: 1px solid rgba(17, 24, 39, 0.08);
  background: #fff;
  position: sticky;
  top: 16px;
  font-feature-settings: "cv02", "cv03", "cv04", "cv11";
  letter-spacing: 0.005em;
}

.cs-summary-text {
  padding: 18px !important;
}

.cs-summary-kicker {
  font-size: var(--a11y-fs-min, 13px);
  font-weight: 460;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--a11y-gris, #5f6368);
  margin-bottom: 4px;
}

.cs-summary-title {
  font-size: 18px;
  font-weight: 540;
  letter-spacing: -0.01em;
  color: rgba(17, 24, 39, 0.92);
}

/* Mode card */
.cs-summary-mode {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  margin-top: 12px;
  background: #f6f7f8;
  border-radius: 10px;
}
.cs-summary-mode-ico {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  flex: 0 0 auto;
}
.cs-summary-mode-ico.is-pickup {
  background: rgba(0, 153, 102, 0.12);
  color: var(--a11y-verde, #00803c);
}
.cs-summary-mode-ico.is-delivery {
  background: rgba(21, 101, 192, 0.10);
  color: rgb(var(--v-theme-primary));
}
.cs-summary-mode-text {
  min-width: 0;
}
.cs-summary-mode-label {
  font-weight: 500;
  font-size: var(--a11y-fs-sec, 14px);
  color: rgba(17, 24, 39, 0.92);
  letter-spacing: -0.005em;
  line-height: 1.2;
}
.cs-summary-mode-sub {
  font-size: var(--a11y-fs-sec, 14px);
  color: var(--a11y-gris, #5f6368);
  font-weight: 400;
  margin-top: 1px;
}

/* Filas */
.cs-summary-divider {
  margin: 14px 0 !important;
  opacity: 0.6;
}

.cs-summary-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  font-size: var(--a11y-fs-body, 15px);
  font-weight: 400;
  color: rgba(17, 24, 39, 0.86);
  margin-bottom: 8px;
}
.cs-summary-row:last-of-type {
  margin-bottom: 0;
}
.cs-summary-row--muted {
  color: var(--a11y-gris, #5f6368);
  font-size: var(--a11y-fs-sec, 14px);
}
.cs-summary-row-free {
  color: var(--a11y-verde, #00803c);
  font-weight: 460;
}

/* Total */
.cs-summary-total {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  font-weight: 540;
  font-size: 18px;
  letter-spacing: -0.01em;
  color: rgba(17, 24, 39, 0.94);
  margin-bottom: 14px;
}
.cs-summary-total-amount {
  font-size: 22px;
  font-weight: 540;
}

.cs-summary-back {
  display: inline-flex;
  align-items: center;
  min-height: var(--a11y-toque, 44px);
  gap: 4px;
  font-size: var(--a11y-fs-body, 15px);
  font-weight: 460;
  color: rgb(var(--v-theme-primary));
  text-decoration: none;
  transition: gap 0.16s ease;
}
.cs-summary-back:hover {
  gap: 7px;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.cs-summary-items { display: flex; flex-direction: column; gap: 10px; margin-top: 14px; }
.cs-summary-it { display: flex; align-items: center; gap: 10px; font-size: 14px; }
.cs-summary-ph {
  width: 40px; height: 40px; flex: none; border-radius: 8px; overflow: hidden;
  background: var(--m-variante); border: 1px solid var(--m-linea2);
}
.cs-summary-ph img { width: 100%; height: 100%; object-fit: contain; background: #fff; }
.cs-summary-nm {
  flex: 1; min-width: 0; color: var(--m-tinta);
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}
.cs-summary-q { color: var(--m-suave); flex: none; }
.cs-summary-mas { font-size: 13px; color: var(--m-suave); }
</style>
