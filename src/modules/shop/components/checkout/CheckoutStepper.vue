<!-- src/modules/shop/components/checkout/CheckoutStepper.vue -->
<!-- ✅ COPY-PASTE FINAL COMPLETO (DB-first + compat)
     FIXES:
     - ✅ Evita “contenido contraído” en mobile/desktop: mata paddings internos del stepper
     - ✅ Cada step ocupa ancho real con padding controlado (cs-step-pad)
     - delivery.mode => 'pickup' | 'delivery'
     - payment.method_code => 'mercadopago' | 'transfer' | 'cash' | 'credit_sjt' | 'seller'
     - buyer => añade first_name/last_name derivados desde name
-->

<template>
  <v-card class="cs-card" variant="flat">
    <v-card-text class="cs-card-text">
      <v-stepper v-model="localStep" :alt-labels="true">
        <!-- v-stepper necesita sus items para manejar la ventana: quedan ocultos
             y el progreso visible es el de abajo -->
        <v-stepper-header class="cs-oculto" aria-hidden="true">
          <v-stepper-item :value="1" />
          <v-stepper-item :value="2" />
          <v-stepper-item :value="3" />
        </v-stepper-header>

        <!-- Progreso compacto: reemplaza al encabezado de v-stepper -->
        <ol class="cs-prog" aria-label="Pasos de la compra">
          <li
            v-for="(p, i) in PASOS"
            :key="p"
            class="cs-prog-i"
            :class="{ 'is-on': step === i + 1, 'is-done': step > i + 1 }"
            :aria-current="step === i + 1 ? 'step' : undefined"
          >
            <span class="cs-prog-n">
              <v-icon v-if="step > i + 1" size="14">mdi-check</v-icon>
              <template v-else>{{ i + 1 }}</template>
            </span>
            <span class="cs-prog-t">{{ p }}</span>
          </li>
        </ol>

        <!-- Celular: el resumen va plegado arriba (en escritorio está al costado) -->
        <div v-if="cartItems.length" class="cs-mini">
          <button type="button" class="cs-mini-h" :aria-expanded="miniAbierto" @click="miniAbierto = !miniAbierto">
            <span>Tu compra · {{ cartItems.length }} {{ cartItems.length === 1 ? "producto" : "productos" }}</span>
            <b class="m-num">$ {{ fmtMoney(grandTotal) }}</b>
            <v-icon size="20">{{ miniAbierto ? "mdi-chevron-up" : "mdi-chevron-down" }}</v-icon>
          </button>
          <div v-if="miniAbierto" class="cs-mini-b">
            <div v-for="it in cartItems" :key="itKey(it)" class="cs-line">
              <div class="cs-line-thumb">
                <img v-if="it.image_url || it.image" :src="it.image_url || it.image" :alt="it.name || ''" />
                <v-icon v-else size="18" color="grey-lighten-1">mdi-image-off-outline</v-icon>
              </div>
              <div class="cs-line-info">
                <div class="cs-line-title">{{ it.name || it.title || "Producto" }}</div>
                <div class="cs-line-sub">{{ toNum(it.qty, 1) }} × $ {{ fmtMoney(unitPrice(it)) }}</div>
              </div>
              <div class="cs-line-right">$ {{ fmtMoney(lineTotal(it)) }}</div>
            </div>
            <div class="cs-mini-tot">
              <span>Envío</span>
              <span v-if="delivery?.mode === 'pickup'" class="cs-total-free">Gratis</span>
              <span v-else-if="shippingQuote?.status === 'ok'">$ {{ fmtMoney(shippingAmount) }}</span>
              <span v-else>Se calcula con tu dirección</span>
            </div>
          </div>
        </div>

        <v-stepper-window>
          <!-- =========================
               STEP 1: ENTREGA + COMPRADOR
               ========================= -->
          <v-stepper-window-item :value="1">
            <div class="cs-step-pad">
              <div class="cs-title">¿Cómo querés recibir tu pedido?</div>
              <div class="cs-sub">Retirá gratis en sucursal o pedí envío a tu domicilio.</div>

              <!-- ✅ Cards visuales en vez de radio plano -->
              <div class="cs-mode-grid mt-3">
                <button
                  type="button"
                  class="cs-mode"
                  :class="{ 'is-active': deliveryMode === 'pickup' }"
                  @click="deliveryMode = 'pickup'"
                >
                  <div class="cs-mode-head">
                    <div class="cs-mode-ico cs-mode-ico--pickup">
                      <v-icon size="22">mdi-storefront-outline</v-icon>
                    </div>
                    <span class="cs-mode-badge">Sin costo</span>
                  </div>
                  <div class="cs-mode-title">Retiro en sucursal</div>
                  <div class="cs-mode-sub">
                    Te avisamos cuando esté listo. Lo retirás en el día.
                  </div>
                  <div class="cs-mode-check" v-if="deliveryMode === 'pickup'">
                    <v-icon size="16">mdi-check-circle</v-icon>
                    Seleccionado
                  </div>
                </button>

                <button
                  type="button"
                  class="cs-mode"
                  :class="{ 'is-active': deliveryMode === 'delivery' }"
                  @click="deliveryMode = 'delivery'"
                >
                  <div class="cs-mode-head">
                    <div class="cs-mode-ico cs-mode-ico--delivery">
                      <v-icon size="22">mdi-truck-fast-outline</v-icon>
                    </div>
                    <span class="cs-mode-badge cs-mode-badge--alt">Cotizá tu envío</span>
                  </div>
                  <div class="cs-mode-title">Envío a domicilio</div>
                  <div class="cs-mode-sub">
                    Llega a tu casa. Calculamos costo según tu zona.
                  </div>
                  <div class="cs-mode-check" v-if="deliveryMode === 'delivery'">
                    <v-icon size="16">mdi-check-circle</v-icon>
                    Seleccionado
                  </div>
                </button>
              </div>

              <!-- PICKUP -->
              <div v-if="deliveryMode === 'pickup'" class="cs-box mt-4">
                <div class="cs-box-head">
                  <div>
                    <div class="cs-box-title">Elegí tu sucursal de retiro</div>
                    <div class="cs-box-sub">Solo mostramos sucursales con stock completo del carrito.</div>
                  </div>
                </div>

                <v-alert
                  v-if="pickupBranches.length === 0"
                  type="warning"
                  variant="tonal"
                  class="rounded-lg mt-3"
                >
                  No encontramos una sucursal con stock para <b>todos</b> los productos.
                  Probá con <b>envío a domicilio</b> o revisá el carrito.
                </v-alert>

                <div v-else class="mt-3">
                  <BranchPickerCards
                    v-model="deliveryPickupBranchId"
                    :branches="pickupBranches"
                  />
                </div>

                <div v-if="deliveryPickupBranchId" class="cs-hint cs-hint--ok">
                  <v-icon size="14">mdi-check</v-icon>
                  Retiro gratis · te avisamos cuando esté listo.
                </div>
              </div>

              <!-- DELIVERY -->
              <div v-else class="cs-box mt-4">
                <div class="cs-box-head">
                  <div>
                    <div class="cs-box-title">Dirección de envío</div>
                    <div class="cs-box-sub">Completá la dirección y calculamos el costo del envío.</div>
                  </div>
                </div>

                <v-row class="mt-1" dense>
                  <v-col cols="12" md="6">
                    <v-text-field
                      v-model="deliveryContactName"
                      label="Nombre del receptor"
                      variant="outlined"
                      density="comfortable"
                      class="cs-input"
                      prepend-inner-icon="mdi-account-outline"
                      autocomplete="name"
                      autocapitalize="words"
                      spellcheck="false"
                    />
                  </v-col>
                  <v-col cols="12" md="6">
                    <v-text-field
                      v-model="deliveryShipPhone"
                      label="Teléfono del receptor"
                      variant="outlined"
                      density="comfortable"
                      class="cs-input"
                      prepend-inner-icon="mdi-phone-outline"
                      type="tel"
                      autocomplete="tel"
                      inputmode="tel"
                    />
                  </v-col>

                  <v-col cols="12">
                    <v-text-field
                      v-model="deliveryAddress1"
                      label="Calle y número"
                      placeholder="Ej. Av. Libertador 1234"
                      variant="outlined"
                      density="comfortable"
                      class="cs-input"
                      :class="{ 'is-valid': isValid(deliveryAddress1, deliveryAddressRules) }"
                      prepend-inner-icon="mdi-home-outline"
                      :rules="deliveryAddressRules"
                      validate-on="input lazy"
                      autocomplete="street-address"
                      autocapitalize="words"
                    />
                  </v-col>

                  <v-col cols="12" md="4">
                    <v-text-field
                      v-model="deliveryZip"
                      label="Código postal"
                      variant="outlined"
                      density="comfortable"
                      class="cs-input"
                      :class="{ 'is-valid': isValid(deliveryZip, deliveryZipRules) }"
                      :rules="deliveryZipRules"
                      validate-on="input lazy"
                      autocomplete="postal-code"
                      inputmode="numeric"
                    />
                  </v-col>
                  <v-col cols="12" md="4">
                    <v-text-field
                      v-model="deliveryCity"
                      label="Ciudad"
                      variant="outlined"
                      density="comfortable"
                      class="cs-input"
                      :class="{ 'is-valid': isValid(deliveryCity, deliveryCityRules) }"
                      :rules="deliveryCityRules"
                      validate-on="input lazy"
                      autocomplete="address-level2"
                      autocapitalize="words"
                    />
                  </v-col>
                  <v-col cols="12" md="4">
                    <v-text-field
                      v-model="deliveryProvince"
                      label="Provincia"
                      variant="outlined"
                      density="comfortable"
                      class="cs-input"
                      :class="{ 'is-valid': isValid(deliveryProvince, deliveryProvinceRules) }"
                      :rules="deliveryProvinceRules"
                      validate-on="input lazy"
                      autocomplete="address-level1"
                      autocapitalize="words"
                    />
                  </v-col>
                </v-row>

                <v-alert
                  v-if="shippingQuote?.status === 'ok'"
                  type="success"
                  variant="tonal"
                  class="rounded-lg mt-2 cs-quote-alert"
                >
                  <div class="cs-quote-row">
                    <div>
                      <div class="cs-quote-title">Envío: $ {{ fmtMoney(shippingQuote.amount) }}</div>
                      <div v-if="shippingQuote.eta" class="cs-quote-eta">{{ shippingQuote.eta }}</div>
                    </div>
                  </div>
                </v-alert>

                <div v-if="shippingQuote?.status !== 'ok'" class="cs-hint">
                  <v-icon size="14">mdi-truck-fast-outline</v-icon>
                  El costo del envío aparece al completar calle, código postal, ciudad y provincia.
                </div>
              </div>

              <!-- BUYER -->
              <div class="cs-box mt-4">
                <div class="cs-box-head">
                  <div>
                    <div class="cs-box-title">Datos de contacto</div>
                    <div class="cs-box-sub">Para generar el pedido y avisarte cuando esté listo.</div>
                  </div>
                </div>

                <v-row class="mt-1" dense>
                  <v-col cols="12" md="6">
                    <v-text-field
                      v-model="buyerName"
                      label="Nombre y apellido"
                      variant="outlined"
                      density="comfortable"
                      class="cs-input"
                      :class="{ 'is-valid': isValid(buyerName, buyerNameRules) }"
                      prepend-inner-icon="mdi-account-outline"
                      :rules="buyerNameRules"
                      validate-on="input lazy"
                      autocomplete="name"
                      autocapitalize="words"
                      spellcheck="false"
                    />
                  </v-col>
                  <v-col cols="12" md="6">
                    <v-text-field
                      v-model="buyerEmail"
                      label="Email"
                      type="email"
                      variant="outlined"
                      density="comfortable"
                      class="cs-input"
                      :class="{ 'is-valid': isValid(buyerEmail, buyerEmailRules) }"
                      prepend-inner-icon="mdi-email-outline"
                      :rules="buyerEmailRules"
                      validate-on="input lazy"
                      autocomplete="email"
                      inputmode="email"
                      autocapitalize="none"
                      spellcheck="false"
                    />
                  </v-col>
                  <v-col cols="12" md="6">
                    <v-text-field
                      v-model="buyerPhone"
                      label="Teléfono"
                      variant="outlined"
                      density="comfortable"
                      class="cs-input"
                      :class="{ 'is-valid': isValid(buyerPhone, buyerPhoneRules) }"
                      prepend-inner-icon="mdi-phone-outline"
                      :rules="buyerPhoneRules"
                      validate-on="input lazy"
                      type="tel"
                      autocomplete="tel"
                      inputmode="tel"
                    />
                  </v-col>
                  <v-col cols="12" md="6">
                    <v-text-field
                      v-model="buyerDocNumber"
                      label="DNI / CUIT (opcional)"
                      variant="outlined"
                      density="comfortable"
                      class="cs-input"
                      :class="{ 'is-valid': buyerDocNumber && isValid(buyerDocNumber, buyerDocRules) }"
                      prepend-inner-icon="mdi-card-account-details-outline"
                      :rules="buyerDocRules"
                      validate-on="input lazy"
                      inputmode="numeric"
                      autocomplete="off"
                    />
                  </v-col>
                </v-row>

              </div>

              <div class="cs-actions">
                <div class="cs-pie-tot">
                  <span>Total</span>
                  <b class="m-num">$ {{ fmtMoney(grandTotal) }}</b>
                </div>
                <div v-if="!canGoPayment && faltanPaso1.length" class="cs-falta">
                  Falta: {{ faltanPaso1.join(", ") }}
                </div>
                <v-btn color="primary" class="cs-cta" size="large" :disabled="!canGoPayment" @click="$emit('next-from-delivery')">
                  Continuar a pago
                  <v-icon end>mdi-arrow-right</v-icon>
                </v-btn>
              </div>
            </div>
          </v-stepper-window-item>

          <!-- =========================
               STEP 2: PAGO
               ========================= -->
          <v-stepper-window-item :value="2">
            <div class="cs-step-pad">
              <CheckoutPaymentStep
                v-model="paymentModel"
                :mp-enabled="mpEnabled"
                :transfer="transferInfo"
                :total="grandTotal"
                :entrega="delivery?.mode === 'pickup' ? 'pickup' : 'delivery'"
                @prev="$emit('prev')"
                @next="$emit('next-from-payment')"
              />

              <v-alert v-if="!canGoReview" type="warning" variant="tonal" class="rounded-lg mt-3">
                Elegí un método de pago válido para continuar.
              </v-alert>
            </div>
          </v-stepper-window-item>

          <!-- =========================
               STEP 3: REVISIÓN
               ========================= -->
          <v-stepper-window-item :value="3">
            <div class="cs-step-pad">
              <button type="button" class="cs-volver" @click="$emit('prev')">
                <v-icon size="18">mdi-arrow-left</v-icon>
                Volver al pago
              </button>
              <div class="cs-title">Revisá tu compra</div>
              <div class="cs-sub">Verificá los datos antes de confirmar.</div>

              <div class="cs-review">
                <!-- PRODUCTOS -->
                <section class="cs-section">
                  <header class="cs-section-row">
                    <h4 class="cs-section-title">Productos</h4>
                    <span class="cs-section-meta">
                      {{ cartItems.length }} {{ cartItems.length === 1 ? "ítem" : "ítems" }}
                    </span>
                  </header>

                  <v-alert v-if="cartItems.length === 0" type="warning" variant="tonal" class="rounded-lg mt-2" density="compact">
                    No hay productos en el carrito.
                  </v-alert>

                  <div v-else class="cs-lines">
                    <div v-for="it in cartItems" :key="itKey(it)" class="cs-line">
                      <div class="cs-line-thumb">
                        <img v-if="it.image_url || it.image" :src="it.image_url || it.image" :alt="it.name || ''" />
                        <v-icon v-else size="18" color="grey-lighten-1">mdi-image-off-outline</v-icon>
                      </div>
                      <div class="cs-line-info">
                        <div class="cs-line-title">{{ it.name || it.title || "Producto" }}</div>
                        <div class="cs-line-sub">{{ toNum(it.qty, 1) }} × $ {{ fmtMoney(unitPrice(it)) }}</div>
                      </div>
                      <div class="cs-line-right">$ {{ fmtMoney(lineTotal(it)) }}</div>
                    </div>
                  </div>
                </section>

                <!-- COMPRADOR -->
                <section class="cs-section">
                  <header class="cs-section-row">
                    <h4 class="cs-section-title">Comprador</h4>
                    <button type="button" class="cs-edit-link" @click="$emit('go', 1)">
                      <v-icon size="14">mdi-pencil-outline</v-icon>
                      Editar
                    </button>
                  </header>

                  <dl class="cs-kv">
                    <div class="cs-kv-row">
                      <dt>Nombre</dt>
                      <dd>{{ buyer?.name || "Sin dato" }}</dd>
                    </div>
                    <div class="cs-kv-row">
                      <dt>Email</dt>
                      <dd>{{ buyer?.email || "Sin dato" }}</dd>
                    </div>
                    <div class="cs-kv-row">
                      <dt>Teléfono</dt>
                      <dd>{{ buyer?.phone || "Sin dato" }}</dd>
                    </div>
                    <div v-if="buyer?.doc_number" class="cs-kv-row">
                      <dt>DNI / CUIT</dt>
                      <dd>{{ buyer.doc_number }}</dd>
                    </div>
                  </dl>
                </section>

                <!-- ENTREGA -->
                <section class="cs-section">
                  <header class="cs-section-row">
                    <h4 class="cs-section-title">Entrega</h4>
                    <button type="button" class="cs-edit-link" @click="$emit('go', 1)">
                      <v-icon size="14">mdi-pencil-outline</v-icon>
                      Editar
                    </button>
                  </header>

                  <dl v-if="delivery?.mode === 'pickup'" class="cs-kv">
                    <div class="cs-kv-row">
                      <dt>Modalidad</dt>
                      <dd>Retiro en sucursal</dd>
                    </div>
                    <div class="cs-kv-row">
                      <dt>Sucursal</dt>
                      <dd>{{ selectedBranchName || pickupBranchName || "Sin dato" }}</dd>
                    </div>
                    <div class="cs-kv-row">
                      <dt>Costo</dt>
                      <dd class="cs-ok">Gratis · te avisamos cuando esté listo</dd>
                    </div>
                  </dl>

                  <dl v-else class="cs-kv">
                    <div class="cs-kv-row">
                      <dt>Modalidad</dt>
                      <dd>Envío a domicilio</dd>
                    </div>
                    <div class="cs-kv-row">
                      <dt>Domicilio</dt>
                      <dd>
                        {{ delivery?.address1 || "Sin dato" }}<br>
                        {{ delivery?.city || "Sin dato" }}, {{ delivery?.province || "Sin dato" }} · CP {{ delivery?.zip || "Sin dato" }}
                      </dd>
                    </div>
                    <div class="cs-kv-row">
                      <dt>Contacto</dt>
                      <dd>{{ delivery?.contact_name || buyer?.name || "Sin dato" }} · {{ delivery?.ship_phone || buyer?.phone || "Sin dato" }}</dd>
                    </div>
                    <div v-if="shippingQuote?.status === 'ok'" class="cs-kv-row">
                      <dt>Estimado</dt>
                      <dd>
                        $ {{ fmtMoney(shippingQuote.amount) }}<span v-if="shippingQuote.eta"> · {{ shippingQuote.eta }}</span>
                      </dd>
                    </div>
                  </dl>
                </section>

                <!-- PAGO -->
                <section class="cs-section">
                  <header class="cs-section-row">
                    <h4 class="cs-section-title">Pago</h4>
                    <button type="button" class="cs-edit-link" @click="$emit('prev')">
                      <v-icon size="14">mdi-pencil-outline</v-icon>
                      Editar
                    </button>
                  </header>

                  <dl class="cs-kv">
                    <div class="cs-kv-row">
                      <dt>Método</dt>
                      <dd>{{ paymentLabel || paymentMethodFallback }}</dd>
                    </div>
                    <div v-if="payment?.method_code === 'transfer' && payment?.reference" class="cs-kv-row">
                      <dt>Referencia</dt>
                      <dd>{{ payment.reference }}</dd>
                    </div>
                    <div
                      v-if="paymentNote"
                      class="cs-kv-row"
                    >
                      <dt>Detalle</dt>
                      <dd class="cs-muted">{{ paymentNote }}</dd>
                    </div>
                  </dl>
                </section>

                <!-- TOTALES -->
                <section class="cs-totals-section">
                  <div class="cs-total-row">
                    <span class="cs-total-label">Subtotal</span>
                    <span class="cs-total-value">$ {{ fmtMoney(subtotalProducts) }}</span>
                  </div>

                  <div class="cs-total-row">
                    <span class="cs-total-label">Envío</span>
                    <span class="cs-total-value">
                      <span v-if="delivery?.mode === 'pickup'" class="cs-total-free">Gratis</span>
                      <template v-else>$ {{ fmtMoney(shippingAmount) }}</template>
                    </span>
                  </div>

                  <div class="cs-total-row cs-grand">
                    <span>Total</span>
                    <span class="cs-grand-amount">$ {{ fmtMoney(grandTotal) }}</span>
                  </div>
                </section>
              </div>

              <div class="cs-actions">
                <div class="cs-pie-tot">
                  <span>Total</span>
                  <b class="m-num">$ {{ fmtMoney(grandTotal) }}</b>
                </div>
                <!-- El error va junto al botón: en celular el pie es fijo y abajo no se veía -->
                <div v-if="submitError" class="cs-err" role="alert">
                  <v-icon size="18">mdi-alert-circle-outline</v-icon>
                  {{ submitError }}
                </div>
                <v-btn
                  color="primary"
                  variant="flat"
                  class="cs-cta"
                  size="large"
                  :loading="submitting"
                  :disabled="submitting || !canSubmit"
                  @click="$emit('submit')"
                >
                  Confirmar compra
                  <v-icon end>mdi-check</v-icon>
                </v-btn>
              </div>
            </div>
          </v-stepper-window-item>
        </v-stepper-window>
      </v-stepper>
    </v-card-text>
  </v-card>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import CheckoutPaymentStep from "@/modules/shop/components/checkout/CheckoutPaymentStep.vue";
import BranchPickerCards from "@/modules/shop/components/checkout/BranchPickerCards.vue";
import { useShopCartStore } from "@/modules/shop/store/shopCart.store";

const cart = useShopCartStore();

const props = defineProps({
  step: { type: Number, default: 1 },

  buyer: { type: Object, required: true },
  delivery: { type: Object, required: true },
  payment: { type: Object, required: true },

  shippingQuote: { type: Object, default: () => ({ status: "idle", amount: 0, eta: "" }) },
  pickupBranches: { type: Array, default: () => [] },
  buyerErrors: { type: Array, default: () => [] },
  canQuoteShipping: { type: Boolean, default: false },

  mpEnabled: { type: Boolean, default: false },
  transferInfo: { type: Object, default: () => ({ alias: "", cbu: "", holder: "" }) },

  selectedBranchName: { type: String, default: "" },
  paymentLabel: { type: String, default: "" },

  canGoReview: { type: Boolean, default: false },
  canGoPayment: { type: Boolean, default: false },
  canSubmit: { type: Boolean, default: false },

  submitting: { type: Boolean, default: false },
  submitError: { type: String, default: "" },
});

const emit = defineEmits([
  "update:buyer",
  "update:delivery",
  "update:payment",
  "quote-shipping",
  "next-from-delivery",
  "next-from-payment",
  "prev",
  "go",
  "submit",
]);

const localStep = computed({
  get: () => props.step,
  set: () => {}, // step lo maneja el padre
});

function toStr(v) {
  return String(v ?? "").trim();
}

function normalizePayment(p) {
  const x = { ...(p || {}) };
  let code = toStr(x.method_code).toLowerCase();

  const legacy = toStr(x.method).toUpperCase();
  if (!code) {
    if (legacy === "MERCADO_PAGO") code = "mercadopago";
    else if (legacy === "TRANSFER") code = "transfer";
    else if (legacy === "CASH") code = "cash";
    else if (legacy === "AGREE") code = "seller";
    else if (legacy === "CREDIT_SJT") code = "credit_sjt";
  }

  const prov = toStr(x.provider).toLowerCase();
  if (!code && prov) code = prov;

  const allowed = new Set(["mercadopago", "transfer", "cash", "credit_sjt", "seller"]);
  if (!allowed.has(code)) code = "";

  x.method_code = code;
  return x;
}

// IMPORTANTE: nunca normalizar el buyer en cada keystroke. Si lowercasamos
// el email o splitamos el nombre mientras el usuario tipea, el v-model se
// re-evalúa con un valor distinto al que está en el input → Vue actualiza
// el DOM, pierde el foco y el cursor salta. La normalización (lowercase
// email, split first/last) ya la hace el backend (ecomCheckout.controller).

function setBuyerField(key, val) {
  // Set directo sin normalizar — preservamos lo que el usuario tipea.
  emit("update:buyer", { ...(props.buyer || {}), [key]: val });
}
function setDeliveryField(key, val) {
  // Set directo. Si la propiedad afecta el modo (pickup/delivery), el
  // setter del modo lo normaliza explícitamente; los demás campos no.
  emit("update:delivery", { ...(props.delivery || {}), [key]: val });
}

const buyerName = computed({
  get: () => toStr(props.buyer?.name),
  set: (v) => setBuyerField("name", v),
});
const buyerEmail = computed({
  get: () => toStr(props.buyer?.email),
  set: (v) => setBuyerField("email", v),
});
const buyerPhone = computed({
  get: () => toStr(props.buyer?.phone),
  set: (v) => setBuyerField("phone", v),
});
const buyerDocNumber = computed({
  get: () => toStr(props.buyer?.doc_number),
  set: (v) => setBuyerField("doc_number", v),
});

/* =========================
   Reglas de validación reactivas (Vuetify v-text-field :rules)
   - Las reglas devuelven true si pasa, o un string con el error.
   - Vuetify las corre automáticamente al tipear y al blur, mostrando
     el mensaje debajo del input (sin necesidad de v-form/submit).
========================= */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_MIN = 7; // mínimo razonable de dígitos para AR

const ruleRequired = (label) => (v) =>
  (toStr(v).length > 0) || `${label} requerido`;

const ruleMin = (n, label) => (v) =>
  toStr(v).length === 0 || toStr(v).length >= n || `${label} muy corto`;

const ruleEmail = (v) =>
  toStr(v).length === 0 || EMAIL_RE.test(toStr(v)) || "Email inválido";

const rulePhone = (v) => {
  const digits = toStr(v).replace(/\D/g, "");
  return digits.length === 0 || digits.length >= PHONE_MIN || "Teléfono inválido";
};

const buyerNameRules = [ruleRequired("Nombre"), ruleMin(2, "Nombre")];
const buyerEmailRules = [ruleRequired("Email"), ruleEmail];
const buyerPhoneRules = [ruleRequired("Teléfono"), rulePhone];
// DNI/CUIT es opcional — sólo valida si hay valor
const buyerDocRules = [
  (v) => {
    const s = toStr(v);
    if (!s) return true;
    const digits = s.replace(/\D/g, "");
    return digits.length >= 7 || "Documento muy corto";
  },
];

// Reglas de envío (sólo se renderizan si delivery.mode === 'delivery')
const deliveryAddressRules = [ruleRequired("Dirección"), ruleMin(4, "Dirección")];
const deliveryCityRules = [ruleRequired("Ciudad")];
const deliveryProvinceRules = [ruleRequired("Provincia")];
const deliveryZipRules = [
  (v) => {
    const s = toStr(v);
    if (!s) return "CP requerido";
    return /^\d{4,8}$/.test(s.replace(/\D/g, "")) || "CP inválido";
  },
];

// Helpers para marcar los .cs-input como válidos visualmente
function isValid(value, rules) {
  const v = toStr(value);
  if (!v) return false;
  for (const r of rules) {
    const res = r(v);
    if (res !== true) return false;
  }
  return true;
}

const deliveryMode = computed({
  get: () => {
    const m = toStr(props.delivery?.mode).toLowerCase();
    if (m === "shipping") return "delivery";
    if (m !== "pickup" && m !== "delivery") return "pickup";
    return m;
  },
  set: (v) => setDeliveryField("mode", v),
});

const deliveryPickupBranchId = computed({
  get: () => props.delivery?.pickup_branch_id ?? null,
  set: (v) => setDeliveryField("pickup_branch_id", v),
});

const deliveryContactName = computed({
  get: () => toStr(props.delivery?.contact_name),
  set: (v) => setDeliveryField("contact_name", v),
});
const deliveryShipPhone = computed({
  get: () => toStr(props.delivery?.ship_phone),
  set: (v) => setDeliveryField("ship_phone", v),
});
const deliveryAddress1 = computed({
  get: () => toStr(props.delivery?.address1),
  set: (v) => setDeliveryField("address1", v),
});
const deliveryZip = computed({
  get: () => toStr(props.delivery?.zip),
  set: (v) => setDeliveryField("zip", v),
});
const deliveryCity = computed({
  get: () => toStr(props.delivery?.city),
  set: (v) => setDeliveryField("city", v),
});
const deliveryProvince = computed({
  get: () => toStr(props.delivery?.province),
  set: (v) => setDeliveryField("province", v),
});

const paymentModel = computed({
  get: () => normalizePayment(props.payment),
  set: (v) => emit("update:payment", normalizePayment(v)),
});

// IMPORTANTE: NO se ponen watchers deep que re-emitan props.delivery /
// props.payment / props.buyer normalizados. Esos watchers creaban un
// ciclo: input → setter → emit → parent prop update → watcher → re-emit
// normalizado → re-render del input → cursor salta / pierde foco.
// La normalización (modo, método de pago, lowercase email) la hacemos al
// momento de submit (buildBackendPayload en ShopCheckout.vue + backend).
//
// Si necesitás canonicalizar el modo de delivery al montar (porque el
// padre pueda mandar "shipping" en vez de "delivery"), se hace una sola
// vez con immediate: true SIN deep:
watch(
  () => toStr(props.delivery?.mode).toLowerCase(),
  (m) => {
    if (m === "shipping" && props.delivery?.mode !== "delivery") {
      emit("update:delivery", { ...(props.delivery || {}), mode: "delivery" });
    }
  },
  { immediate: true }
);

const cartItems = computed(() => (Array.isArray(cart.items) ? cart.items : []));

const PASOS = ["Entrega", "Pago", "Confirmar"];
const miniAbierto = ref(false);

// Lo que falta para habilitar "Continuar a pago", dicho en el pie
const faltanPaso1 = computed(() => {
  const f = [];
  if (deliveryMode.value === "pickup") {
    if (!props.delivery?.pickup_branch_id) f.push("sucursal");
  } else {
    const d = props.delivery || {};
    if (!toStr(d.contact_name)) f.push("quién recibe");
    if (!toStr(d.ship_phone)) f.push("teléfono de quien recibe");
    if (!toStr(d.address1) || !toStr(d.zip) || !toStr(d.city) || !toStr(d.province)) f.push("dirección");
  }
  for (const e of props.buyerErrors || []) f.push(e.toLowerCase());
  return f;
});

// El envío se cotiza solo cuando la dirección está completa (antes había que tocar "Calcular envío")
watch(
  () => [
    props.canQuoteShipping,
    props.delivery?.zip,
    props.delivery?.province,
    props.delivery?.city,
    props.delivery?.address1,
  ],
  ([ok]) => {
    if (ok) emit("quote-shipping");
  },
  { immediate: true }
);

function toNum(v, d = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : d;
}
function itKey(it) {
  return `${it.product_id || it.id || it.code || it.sku || it.name}-${it.branch_id || ""}`;
}
function unitPrice(it) {
  const p =
    toNum(it.price_discount, NaN) ||
    toNum(it.price_list, NaN) ||
    toNum(it.price, NaN) ||
    toNum(it.unit_price, NaN);
  return Number.isFinite(p) ? p : 0;
}
function lineTotal(it) {
  return unitPrice(it) * toNum(it.qty, 1);
}

const subtotalProducts = computed(() => cartItems.value.reduce((acc, it) => acc + lineTotal(it), 0));

const shippingAmount = computed(() => {
  if (props.delivery?.mode === "pickup") return 0;
  if (props.shippingQuote?.status === "ok") return toNum(props.shippingQuote.amount, 0);
  return 0;
});

const grandTotal = computed(() => subtotalProducts.value + shippingAmount.value);

const pickupBranchName = computed(() => {
  const id = props.delivery?.pickup_branch_id;
  const b = (props.pickupBranches || []).find((x) => Number(x.id) === Number(id));
  return b?.name || "";
});

const paymentIcon = computed(() => {
  const code = String(props.payment?.method_code || "").toLowerCase();
  if (code === "mercadopago") return "mdi-credit-card-outline";
  if (code === "transfer") return "mdi-bank-outline";
  if (code === "cash") return "mdi-cash-multiple";
  if (code === "credit_sjt") return "mdi-file-document-outline";
  if (code === "seller") return "mdi-account-tie-outline";
  return "mdi-credit-card-outline";
});

const paymentNote = computed(() => {
  const code = toStr(props.payment?.method_code).toLowerCase();
  if (code === "mercadopago") return "Te redirigimos a Mercado Pago al confirmar.";
  if (code === "credit_sjt") return "Reservás el pedido y completás el crédito en tienda.";
  if (code === "cash") return "Pagás en efectivo al retirar o recibir.";
  if (code === "transfer" && !props.payment?.reference) return "Te enviaremos los datos para transferir.";
  return "";
});

const paymentMethodFallback = computed(() => {
  const code = toStr(props.payment?.method_code).toLowerCase();
  if (code === "mercadopago") return "Mercado Pago";
  if (code === "transfer") return "Transferencia";
  if (code === "cash") return "Efectivo";
  if (code === "credit_sjt") return "Crédito San Juan Tecnología";
  if (code === "seller") return "Acordar pago con el vendedor";

  const m = toStr(props.payment?.method).toUpperCase();
  if (m === "TRANSFER") return "Transferencia";
  if (m === "MERCADO_PAGO") return "Mercado Pago";
  if (m === "CASH") return "Efectivo";
  if (m === "AGREE") return "A coordinar";
  return "Sin elegir";
});

function fmtMoney(v) {
  return new Intl.NumberFormat("es-AR").format(Math.round(Number(v || 0)));
}
</script>

<style scoped>
/* Accesibilidad: números del paso y avisos tonales con contraste */
.cs-card :deep(.v-stepper-item__avatar.v-avatar) {
  font-size: var(--a11y-fs-sec, 14px);
  width: 28px !important;
  height: 28px !important;
}
/* pasos no activos: sin la transparencia de Vuetify, número blanco sobre gris oscuro */
.cs-card :deep(.v-stepper-item) {
  opacity: 1 !important;
}
.cs-card :deep(.v-stepper-item:not(.v-stepper-item--selected) .v-stepper-item__avatar.v-avatar) {
  background: #6b7280 !important;
  color: #fff !important;
}
.cs-card :deep(.v-stepper-item:not(.v-stepper-item--selected) .v-stepper-item__title) {
  color: var(--a11y-gris, #5f6368);
}
.cs-card :deep(.v-alert--variant-tonal.text-warning) { color: #8a4b00 !important; }
.cs-card :deep(.v-alert--variant-tonal.text-success) { color: #1b5e20 !important; }
.cs-card :deep(.v-alert--variant-tonal.text-info) { color: #0d47a1 !important; }
.cs-card :deep(.v-alert--variant-tonal.text-error) { color: #8e0019 !important; }
/* Mensajes de ayuda/error de los campos: no bajan de 13px y sin atenuar */
.cs-input :deep(.v-messages) {
  font-size: var(--a11y-fs-min, 13px);
  opacity: 1;
}
/* =========================
   INTER + base
========================= */
.cs-card,
.cs-card :deep(*) {
  font-family: "Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
}
.cs-card {
  font-feature-settings: "cv02", "cv03", "cv04", "cv11";
  letter-spacing: 0.005em;
  border-radius: 14px !important;
  /* Card real: fondo blanco + borde sutil + sombra suave para que el
     stepper deje de sentirse "en el aire" como pidió el cliente */
  background: #fff !important;
  border: 1px solid rgba(17, 24, 39, 0.08) !important;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04) !important;
  overflow: hidden;
}

/* ✅ clave: el v-card-text default mete padding; lo anulamos acá */
.cs-card-text {
  padding: 0 !important;
}

.cs-kicker {
  font-size: var(--a11y-fs-min, 13px);
  font-weight: 460;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--a11y-gris, #5f6368);
  margin-bottom: 6px;
}

.cs-title {
  font-weight: 540;
  font-size: 22px;
  line-height: 1.18;
  letter-spacing: -0.01em;
  color: rgba(17, 24, 39, 0.92);
}
.cs-sub {
  margin-top: 4px;
  color: var(--a11y-gris, #5f6368);
  font-size: var(--a11y-fs-sec, 14px);
  font-weight: 400;
}
.cs-muted {
  color: var(--a11y-gris, #5f6368);
  font-size: var(--a11y-fs-sec, 14px);
}

/* =========================
   Cards de modo (pickup / delivery)
========================= */
.cs-mode-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.cs-mode {
  appearance: none;
  cursor: pointer;
  text-align: left;
  background: #fff;
  border: 1.5px solid rgba(17, 24, 39, 0.10);
  border-radius: 12px;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  transition: border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease, background 0.18s ease;
}
.cs-mode:hover {
  border-color: rgba(21, 101, 192, 0.32);
  box-shadow: 0 4px 10px rgba(15, 23, 42, 0.05);
}
.cs-mode.is-active {
  border-color: rgb(var(--v-theme-primary));
  background: linear-gradient(180deg, rgba(21, 101, 192, 0.04) 0%, rgba(21, 101, 192, 0.08) 100%);
  box-shadow: 0 0 0 2px rgba(21, 101, 192, 0.12);
}

.cs-mode-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 2px;
}
.cs-mode-ico {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  color: rgb(var(--v-theme-primary));
  background: rgba(21, 101, 192, 0.10);
}
.cs-mode-ico .v-icon {
  font-size: 17px !important;
  width: 17px !important;
  height: 17px !important;
}
.cs-mode-ico--pickup {
  background: rgba(0, 153, 102, 0.10);
  color: var(--a11y-verde, #00803c);
}
.cs-mode-ico--delivery {
  background: rgba(21, 101, 192, 0.10);
  color: rgb(var(--v-theme-primary));
}
.cs-mode-badge {
  font-size: var(--a11y-fs-min, 13px);
  font-weight: 500;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  padding: 3px 7px;
  border-radius: 999px;
  background: #e0ede7;
  color: #00692f;
  white-space: nowrap;
}
.cs-mode-badge--alt {
  background: #e8f0f9;
  color: rgb(var(--v-theme-primary));
}
.cs-mode-title {
  font-weight: 520;
  font-size: var(--a11y-fs-body, 15px);
  color: rgba(17, 24, 39, 0.9);
  letter-spacing: -0.005em;
  line-height: 1.2;
}
.cs-mode-sub {
  font-size: var(--a11y-fs-sec, 14px);
  font-weight: 400;
  color: var(--a11y-gris, #5f6368);
  line-height: 1.35;
  /* sin recorte: la frase completa, la tarjeta crece */
}
/* "Seleccionado" pill — el borde + fondo ya comunican el estado activo,
   pero dejamos un check sutil en mobile escondiendo el texto */
.cs-mode-check {
  margin-top: 4px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: var(--a11y-fs-sec, 14px);
  font-weight: 460;
  color: rgb(var(--v-theme-primary));
}

/* =========================
   Cajas internas
========================= */
.cs-box {
  border: 1px solid rgba(17, 24, 39, 0.08);
  background: #fff;
  border-radius: 14px;
  padding: 18px;
}
.cs-box-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 4px;
}
.cs-box-title {
  font-weight: 520;
  font-size: 15px;
  color: rgba(17, 24, 39, 0.92);
  letter-spacing: -0.005em;
}
.cs-box-sub {
  color: var(--a11y-gris, #5f6368);
  font-size: var(--a11y-fs-sec, 14px);
  margin-top: 3px;
  font-weight: 400;
}
.cs-hint {
  margin-top: 10px;
  color: var(--a11y-gris, #5f6368);
  font-size: var(--a11y-fs-sec, 14px);
  font-weight: 400;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.cs-hint--ok {
  color: var(--a11y-verde, #00803c);
  font-weight: 460;
}

/* =========================
   Inputs Vuetify — refuerzo de contraste en bordes/labels/iconos.
   IMPORTANTE: NO tocar border-width; Vuetify ya define los borders
   correctos en cada pieza del outline (start/notch::before/notch::after/
   end). Tocar border-width agrega bordes laterales no deseados que se
   ven como "líneas verticales internas" en el input.
========================= */
.cs-input :deep(.v-field) {
  border-radius: 10px;
  background: #fff;
  /* opacidad full para que el color del border se respete */
  --v-field-border-opacity: 1;
  /* La opacidad del color elegido por Vuetify cuando NO está focused */
  --v-medium-emphasis-opacity: 0.62;
}
/* Color del borde idle — Vuetify lo aplica como currentColor de
   .v-field, así que cambiando el color general cambian las 4 piezas
   del outline sin romper sus border-widths individuales. */
.cs-input :deep(.v-field--variant-outlined) {
  color: var(--a11y-gris, #5f6368);
}
.cs-input :deep(.v-field--variant-outlined:hover) {
  color: rgba(17, 24, 39, 0.78);
}
.cs-input :deep(.v-field--focused) {
  color: rgb(var(--v-theme-primary));
}

/* Label más visible (prop independiente del color del field) */
.cs-input :deep(.v-field__label) {
  color: var(--a11y-gris, #5f6368);
  font-weight: 460;
}
.cs-input :deep(.v-field--focused .v-field__label),
.cs-input :deep(.v-field--active .v-field__label) {
  color: rgb(var(--v-theme-primary));
}
/* Etiqueta de Vuetify (clase real .v-field-label): opaca y, cuando flota,
   no baja de 13px */
.cs-input :deep(.v-field-label) {
  color: var(--a11y-gris, #5f6368);
  opacity: 1;
}
.cs-input :deep(.v-field-label--floating) {
  font-size: var(--a11y-fs-min, 13px);
  --v-field-label-scale: var(--a11y-fs-min, 13px);
}
.cs-input :deep(.v-field--focused .v-field-label) {
  color: rgb(var(--v-theme-primary));
}

/* Estado válido (campo lleno y sin error): borde verde sutil */
.cs-input.is-valid :deep(.v-field--variant-outlined) {
  color: rgba(0, 153, 102, 0.7);
}
.cs-input.is-valid :deep(.v-field--variant-outlined.v-field--focused) {
  color: var(--a11y-verde, #00803c);
}

/* Iconos un toque más oscuros para que se vean */
.cs-input :deep(.v-field__prepend-inner .v-icon) {
  color: var(--a11y-gris, #5f6368) !important;
  opacity: 1;
}
.cs-input :deep(.v-field--focused .v-field__prepend-inner .v-icon) {
  color: rgb(var(--v-theme-primary)) !important;
}

/* Quote alert */
.cs-quote-alert {
  border-radius: 12px !important;
}
.cs-quote-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.cs-quote-title {
  font-weight: 520;
  font-size: var(--a11y-fs-body, 15px);
}
.cs-quote-eta {
  font-size: var(--a11y-fs-sec, 14px);
  color: var(--a11y-gris, #5f6368);
  font-weight: 400;
  margin-top: 1px;
}
.cs-quote-btn {
  border-radius: 10px;
  text-transform: none;
  font-weight: 500;
  letter-spacing: 0.005em;
  min-height: var(--a11y-cta-h, 44px);
  font-size: var(--a11y-fs-cta, 15px);
}

.cs-alert-title {
  font-weight: 500;
  margin-bottom: 4px;
  font-size: var(--a11y-fs-body, 15px);
}
.cs-alert-list {
  font-size: var(--a11y-fs-body, 15px);
  font-weight: 400;
}

.cs-actions {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  margin-top: 20px;
  align-items: center;
}
/* Ambos botones (volver / continuar / confirmar) comparten el patrón
   sober: radius chico, peso medio, sin sombra, alturas medidas.
   El primario es flat (azul lleno) — peso 500 para mantener jerarquía.
   El secundario tonal: azul muy suave en vez de gris pesado. */
.cs-cta {
  border-radius: 6px;
  text-transform: none;
  font-weight: 500;
  letter-spacing: 0.005em;
  padding: 0 22px !important;
  min-width: 170px;
  min-height: 44px;
  font-size: var(--a11y-fs-body, 15px) !important;
  box-shadow: none !important;
}
.cs-cta :deep(.v-btn__overlay) { opacity: 0; }
.cs-cta:not(.cs-cta--back):hover :deep(.v-btn__overlay) {
  opacity: 0.08;
  background: #000;
}

.cs-cta--back {
  font-weight: 460;
  background: #e8f0f8 !important;
}
.cs-cta--back :deep(.v-btn__content),
.cs-cta--back :deep(.v-icon) {
  color: rgb(var(--v-theme-primary)) !important;
}
.cs-cta--back:hover {
  background: #dbe6f2 !important;
}

/* =========================
   FIX BORDES / PADDINGS STEPPER (la causa del “contraído”)
   ========================= */
:deep(.v-stepper) {
  background: transparent !important;
  box-shadow: none !important;
  border: none !important;
}
/* Header del stepper — separado del contenido del paso por un borde
   sutil debajo + padding propio (queda como "navegación" arriba del
   card grande) */
:deep(.v-stepper-header) {
  background: transparent !important;
  box-shadow: none !important;
  border-bottom: 1px solid rgba(17, 24, 39, 0.06) !important;
  padding: 16px 12px 14px !important;
}
:deep(.v-stepper-window) {
  background: transparent !important;
  box-shadow: none !important;
  border: none !important;
  padding: 0 !important;
}
:deep(.v-stepper-window-item) {
  padding: 0 !important;
}
:deep(.v-stepper__content) {
  padding: 0 !important;
}
:deep(.v-stepper-item) {
  background: transparent !important;
}
:deep(.v-stepper-header .v-divider) {
  border-color: #e6e6e6;
  opacity: 0.6;
}

/* ✅ padding controlado por nosotros, full width en todos los steps */
.cs-step-pad {
  width: 100%;
  padding: 16px;
}

/* =========================
   Review (Paso 3) — secciones con icono + tarjeta interna
========================= */
.cs-review {
  margin-top: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  background: #fff;
  border: 1px solid rgba(17, 24, 39, 0.08);
  border-radius: 16px;
  padding: 20px;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
}

/* =========================
   Review (paso 3) — diseño limpio sin cajas anidadas
========================= */

.cs-section + .cs-section {
  padding-top: 14px;
  border-top: 1px solid rgba(0, 0, 0, 0.06);
}

.cs-section-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
}
.cs-section-title {
  font-weight: 500;
  font-size: 15px;
  color: rgba(17, 24, 39, 0.92);
  letter-spacing: -0.005em;
  margin: 0;
  text-transform: none;
}
.cs-section-meta {
  font-size: var(--a11y-fs-sec, 14px);
  color: var(--a11y-gris, #5f6368);
  font-weight: 400;
}
.cs-edit-link {
  appearance: none;
  background: transparent;
  border: 0;
  cursor: pointer;
  font-size: var(--a11y-fs-sec, 14px);
  font-weight: 460;
  color: rgb(var(--v-theme-primary));
  padding: 2px 6px;
  border-radius: 6px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  transition: background 0.14s ease;
}
.cs-edit-link:hover {
  background: rgba(21, 101, 192, 0.08);
}

/* ✅ Definition list — label izquierda, valor derecha. Layout
   tabular: rápido de scanear, todo alineado, sin íconos decorativos. */
.cs-kv {
  margin: 0;
  display: grid;
  grid-template-columns: 110px 1fr;
  gap: 6px 14px;
}
.cs-kv-row {
  display: contents;
}
.cs-kv dt {
  font-size: var(--a11y-fs-sec, 14px);
  font-weight: 400;
  color: var(--a11y-gris, #5f6368);
  letter-spacing: 0;
}
.cs-kv dd {
  margin: 0;
  font-size: var(--a11y-fs-body, 15px);
  font-weight: 460;
  color: rgba(17, 24, 39, 0.92);
  line-height: 1.4;
  word-break: break-word;
}
.cs-kv .cs-ok {
  color: var(--a11y-verde, #00803c);
  font-weight: 500;
}
.cs-kv .cs-muted {
  color: var(--a11y-gris, #5f6368);
  font-weight: 400;
}

@media (max-width: 480px) {
  .cs-kv {
    grid-template-columns: 1fr;
    gap: 2px 0;
  }
  .cs-kv-row {
    display: block;
    margin-bottom: 8px;
  }
  .cs-kv dt {
    margin-bottom: 1px;
  }
}

/* Items de productos — fila inline, sin caja gris */
.cs-lines {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.cs-line {
  display: flex;
  align-items: center;
  gap: 12px;
}
.cs-line-thumb {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  background: #fff;
  border: 1px solid rgba(17, 24, 39, 0.08);
  display: grid;
  place-items: center;
  overflow: hidden;
  flex: 0 0 auto;
}
.cs-line-thumb img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.cs-line-info {
  min-width: 0;
  flex: 1 1 auto;
}
.cs-line-title {
  font-weight: 500;
  font-size: var(--a11y-fs-body, 15px);
  line-height: 1.3;
  color: rgba(17, 24, 39, 0.94);
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}
.cs-line-sub {
  color: var(--a11y-gris, #5f6368);
  font-size: var(--a11y-fs-sec, 14px);
  margin-top: 2px;
  font-weight: 400;
}
.cs-line-right {
  text-align: right;
  flex: 0 0 auto;
  font-weight: 540;
  font-size: var(--a11y-fs-body, 15px);
  color: rgba(17, 24, 39, 0.94);
  white-space: nowrap;
  letter-spacing: -0.005em;
}

/* Info — sin background, sólo líneas con jerarquía tipográfica */
.cs-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.cs-info-line {
  font-size: var(--a11y-fs-body, 15px);
  font-weight: 400;
  color: var(--a11y-gris, #5f6368);
  line-height: 1.4;
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.cs-info-line--strong {
  font-size: var(--a11y-fs-body, 15px);
  font-weight: 540;
  color: rgba(17, 24, 39, 0.94);
  letter-spacing: -0.005em;
}
.cs-info-line--ok {
  color: var(--a11y-verde, #00803c);
  font-weight: 460;
  font-size: var(--a11y-fs-sec, 14px);
  margin-top: 2px;
}
.cs-info-line--muted {
  color: var(--a11y-gris, #5f6368);
  font-size: var(--a11y-fs-sec, 14px);
}
.cs-info-line strong {
  font-weight: 540;
  color: rgba(17, 24, 39, 0.92);
}
.cs-info-ico {
  color: var(--a11y-gris, #5f6368);
  flex: 0 0 auto;
}
.cs-info-line--ok .v-icon {
  color: var(--a11y-verde, #00803c);
}

/* Totales — bloque resumen final, más respiración + total destacado */
.cs-totals-section {
  margin-top: 8px;
  padding: 16px 0 0;
  border-top: 1px solid rgba(0, 0, 0, 0.06);
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.cs-total-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
}
.cs-total-label {
  font-size: var(--a11y-fs-sec, 14px);
  font-weight: 400;
  color: var(--a11y-gris, #5f6368);
}
.cs-total-value {
  font-size: var(--a11y-fs-body, 15px);
  font-weight: 460;
  color: rgba(17, 24, 39, 0.92);
}
.cs-total-free {
  color: var(--a11y-verde, #00803c);
  font-weight: 500;
}
.cs-grand {
  margin-top: 8px;
  padding-top: 12px;
  border-top: 1px solid rgba(0, 0, 0, 0.06);
  font-weight: 500;
  font-size: 15px;
  color: rgba(17, 24, 39, 0.94);
  letter-spacing: -0.005em;
}
.cs-grand-amount {
  font-weight: 600;
  font-size: 24px;
  letter-spacing: -0.015em;
  color: rgba(17, 24, 39, 0.96);
}

@media (max-width: 700px) {
  /* En mobile, mantenemos las 2 cards lado a lado (más rápido decidir
     que un radio en columna) — pero más compactas. */
  .cs-mode-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }
  .cs-mode {
    padding: 10px;
    gap: 2px;
  }
  .cs-mode-head {
    margin-bottom: 0;
  }
  .cs-mode-ico {
    width: 28px;
    height: 28px;
    border-radius: 7px;
  }
  .cs-mode-ico .v-icon {
    font-size: 16px !important;
    width: 16px !important;
    height: 16px !important;
  }
  .cs-mode-badge {
    font-size: var(--a11y-fs-min, 13px);
    padding: 2px 6px;
  }
  .cs-mode-title {
    font-size: var(--a11y-fs-body, 15px);
  }
  .cs-mode-sub {
    font-size: var(--a11y-fs-sec, 14px);
  }
  /* "Seleccionado" se sobreentiende por el borde — esconder en mobile
     ahorra una línea entera y la card queda más compacta */
  .cs-mode-check {
    display: none;
  }
}

@media (max-width: 600px) {
  .cs-actions {
    flex-direction: column;
    align-items: stretch;
  }

  /* mobile: padding más justo para no comer ancho del viewport.
     Antes el chain (shell 10 + step-pad 12 + box 14 = 36px/lado) dejaba
     todas las cards visualmente "encajonadas" con margen lateral grande. */
  .cs-step-pad {
    padding: 10px 6px;
  }
  .cs-box {
    padding: 12px;
    border-radius: 12px;
  }
  .cs-title {
    font-size: 19px;
  }
  .cs-sub {
    font-size: var(--a11y-fs-sec, 14px);
  }

  /* títulos de los steps (Envío / Pago / Revisión): más compactos
     y permitimos wrap para que no se solapen */
  :deep(.v-stepper-item__title) {
    font-size: var(--a11y-fs-sec, 14px) !important;
    white-space: normal !important;
    text-align: center;
    line-height: 1.15;
  }
  :deep(.v-stepper-item__avatar) {
    margin-bottom: 4px !important;
  }
  :deep(.v-stepper-header) {
    padding: 4px 0 !important;
  }

  /* CTA full-width en mobile para que quede bien grande y al pulgar */
  .cs-cta {
    width: 100%;
  }
  .cs-quote-btn {
    width: 100%;
  }

  /* secciones del review más compactas */
  .cs-review {
    padding: 14px;
    gap: 12px;
  }
  .cs-section-head {
    margin-bottom: 8px;
  }
}

@media (max-width: 420px) {
  .cs-step-pad {
    padding: 8px 4px;
  }
  .cs-box {
    padding: 10px;
    border-radius: 10px;
  }
  .cs-title {
    font-size: 17px;
  }
  /* mode cards: aún más compactas en pantallas chicas */
  .cs-mode {
    padding: 8px 10px;
  }
  /* a 420px o menos el subtítulo ya no se recorta: cortarlo dejaba la frase a medias */
  /* esconder la badge en pantallas muy chicas: el ícono y título alcanzan */
  .cs-mode-badge {
    display: none;
  }
}

/* =========================
   Rediseño 2026-12-08: progreso, resumen plegable, pie fijo en celular
========================= */
.cs-prog {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  margin: 0;
  padding: 18px 24px 0;
}
.cs-prog-i {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-bottom: 12px;
  border-bottom: 3px solid var(--m-linea2);
  color: var(--m-suave);
  font-size: 14px;
  font-weight: 600;
  min-width: 0;
}
.cs-prog-i.is-on { border-bottom-color: var(--m-accion); color: var(--m-tinta); }
.cs-prog-i.is-done { border-bottom-color: var(--m-r3); color: var(--m-tinta); }
.cs-prog-n {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  flex: none;
  display: grid;
  place-items: center;
  font-size: 13px;
  font-weight: 700;
  background: var(--m-variante);
  color: var(--m-suave);
}
.cs-prog-i.is-on .cs-prog-n { background: var(--m-accion); color: #fff; }
.cs-prog-i.is-done .cs-prog-n { background: var(--m-accion-tinte); color: var(--m-accion-txt); }
.cs-prog-i.is-done .cs-prog-n .v-icon { color: var(--m-accion-txt); }
.cs-prog-t { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.cs-mini { display: none; }
.cs-mini-h {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 14px;
  border-radius: 10px;
  background: var(--m-accion-tinte);
  color: var(--m-tinta);
  font-size: 14px;
  font-weight: 600;
  text-align: left;
}
.cs-mini-h span { flex: 1; min-width: 0; }
.cs-mini-h b { font-size: 16px; font-weight: 800; }
.cs-mini-h .v-icon { color: var(--m-accion-txt); }
.cs-mini-b { display: flex; flex-direction: column; gap: 10px; padding: 12px 4px 4px; }
.cs-mini-tot {
  display: flex;
  justify-content: space-between;
  padding-top: 10px;
  border-top: 1px solid var(--m-linea2);
  font-size: 14px;
  color: var(--m-suave);
}

.cs-volver {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin: 0 0 10px;
  padding: 6px 0;
  color: var(--m-accion-txt);
  font-size: 15px;
  font-weight: 600;
}
.cs-volver .v-icon { color: var(--m-accion-txt); }

.cs-actions { justify-content: flex-end; flex-wrap: wrap; }
.cs-pie-tot { display: none; }
.cs-falta {
  flex: 1 1 100%;
  text-align: right;
  font-size: 13px;
  color: var(--m-suave);
}
.cs-cta {
  min-height: 52px !important;
  border-radius: 10px !important;
  font-weight: 700 !important;
  background: var(--m-accion) !important;
  color: #fff !important;
}
.cs-cta.v-btn--disabled { opacity: 0.45; }

@media (max-width: 959px) {
  .cs-mini { display: block; padding: 14px 16px 0; }
}

@media (max-width: 599px) {
  .cs-prog { padding: 12px 12px 0; gap: 6px; }
  .cs-prog-i { font-size: 13px; gap: 6px; padding-bottom: 10px; }
  .cs-prog-n { width: 22px; height: 22px; font-size: 12px; }
  .cs-mini { padding: 12px 6px 0; }

  /* Pie fijo: total + lo que falta + un botón. La tienda no muestra barra
     inferior ni WhatsApp en el checkout, así que nada lo tapa. */
  .cs-step-pad { padding-bottom: 170px !important; }
  .cs-actions {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 30;
    margin: 0;
    display: block;
    background: var(--m-pieza);
    border-top: 1px solid var(--m-linea);
    box-shadow: 0 -4px 16px rgba(15, 23, 42, 0.08);
    padding: 10px 16px calc(12px + env(safe-area-inset-bottom, 0px));
  }
  .cs-pie-tot {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin-bottom: 6px;
  }
  .cs-pie-tot span { font-size: 14px; color: var(--m-suave); }
  .cs-pie-tot b { font-size: 22px; font-weight: 800; color: var(--m-tinta); }
  .cs-falta { text-align: left; margin-bottom: 8px; }
  .cs-cta { width: 100%; }
}
.cs-card :deep(.cs-oculto) { display: none !important; }
.cs-err {
  flex: 1 1 100%;
  display: flex;
  gap: 8px;
  align-items: flex-start;
  padding: 10px 12px;
  margin-bottom: 8px;
  border-radius: 10px;
  background: var(--m-rojo-tinte);
  color: var(--m-rojo);
  font-size: 14px;
  font-weight: 600;
}
.cs-err .v-icon { color: var(--m-rojo); flex: none; }
</style>
