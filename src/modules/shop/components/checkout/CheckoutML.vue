<!-- src/modules/shop/components/checkout/CheckoutML.vue
     Checkout con el flujo de Mercado Libre (pedido del usuario, 2026-12-08):
     una pantalla por paso (Tus datos, Entrega, Pago, Revisá y confirmá), opciones
     en tarjetas con radio y precio a la derecha, "Continuar" abajo a la derecha y
     el resumen de compra al costado. En celular, total y botón en un pie fijo.
     Solo presenta: datos y pedido viven en ShopCheckout.vue. -->
<template>
  <div class="ml">
    <section class="ml-main">
      <button v-if="paso > primerPaso" type="button" class="ml-volver" @click="ir(paso - 1)">
        <v-icon size="20">mdi-chevron-left</v-icon> Volver
      </button>

      <!-- ===================== 1. TUS DATOS ===================== -->
      <template v-if="paso === 1">
        <h1 class="ml-h1">Completá tus datos</h1>
        <p class="ml-bajada">Los usamos para avisarte el estado de tu compra.</p>
        <div class="ml-card ml-form">
          <div class="ml-cmp">
            <label for="ml-nombre">Nombre y apellido</label>
            <input id="ml-nombre" v-model="bName" class="ml-inp" :class="{ err: ver1 && !okNombre }" autocomplete="name" autocapitalize="words" />
            <small v-if="ver1 && !okNombre" class="ml-err-tx">Completá este dato.</small>
          </div>
          <div class="ml-dos">
            <div class="ml-cmp">
              <label for="ml-tel">Teléfono</label>
              <input id="ml-tel" v-model="bPhone" class="ml-inp" :class="{ err: ver1 && !okTel }" type="tel" inputmode="tel" autocomplete="tel" />
              <small v-if="ver1 && !okTel" class="ml-err-tx">Ingresá un teléfono válido.</small>
              <small v-else class="ml-ayuda">Te avisamos por WhatsApp.</small>
            </div>
            <div class="ml-cmp">
              <label for="ml-dni">DNI o CUIT <span>(opcional)</span></label>
              <input id="ml-dni" v-model="bDoc" class="ml-inp" inputmode="numeric" autocomplete="off" />
            </div>
          </div>
          <div class="ml-cmp">
            <label for="ml-mail">E-mail</label>
            <input id="ml-mail" v-model="bEmail" class="ml-inp" :class="{ err: ver1 && !okMail }" type="email" inputmode="email" autocomplete="email" autocapitalize="none" />
            <small v-if="ver1 && !okMail" class="ml-err-tx">Revisá el e-mail.</small>
            <small v-else class="ml-ayuda">Te mandamos el comprobante.</small>
          </div>
        </div>
      </template>

      <!-- ===================== 2. ENTREGA ===================== -->
      <template v-else-if="paso === 2">
        <h1 class="ml-h1">¿Cómo querés recibir tu compra?</h1>

        <div class="ml-card">
          <button type="button" class="ml-op" :class="{ on: modo === 'pickup' }" @click="setModo('pickup')">
            <span class="ml-radio" />
            <span class="ml-ico"><v-icon>mdi-storefront-outline</v-icon></span>
            <span class="ml-op-tx">
              <b>Retirar en un local</b>
              <small>{{ pickupBranches.length ? `${pickupBranches.length} ${pickupBranches.length === 1 ? "local tiene" : "locales tienen"} todo tu carrito` : "Ningún local tiene todo tu carrito" }}</small>
            </span>
            <span class="ml-precio ml-verde">Gratis</span>
          </button>

          <!-- Locales: debajo de la opción, como los puntos de retiro de ML -->
          <div v-if="modo === 'pickup' && pickupBranches.length" class="ml-sub">
            <button
              v-for="b in pickupBranches"
              :key="b.id"
              type="button"
              class="ml-op ml-op--sub"
              :class="{ on: Number(delivery.pickup_branch_id) === Number(b.id) }"
              @click="setDel('pickup_branch_id', Number(b.id))"
            >
              <span class="ml-radio" />
              <span class="ml-op-tx">
                <b>{{ b.name }}</b>
                <small>{{ [b.address, horario(b.hours)].filter(Boolean).join(" · ") }}</small>
              </span>
              <a v-if="mapa(b)" class="ml-link" :href="mapa(b)" target="_blank" rel="noopener" @click.stop>Ver mapa</a>
            </button>
          </div>

          <button type="button" class="ml-op" :class="{ on: modo === 'delivery' }" @click="setModo('delivery')">
            <span class="ml-radio" />
            <span class="ml-ico"><v-icon>mdi-truck-outline</v-icon></span>
            <span class="ml-op-tx">
              <b>Enviar a domicilio</b>
              <small v-if="shippingQuote?.status === 'ok' && shippingQuote.eta">{{ shippingQuote.eta }}</small>
              <small v-else>El costo depende de tu dirección.</small>
            </span>
            <span v-if="shippingQuote?.status === 'ok'" class="ml-precio" :class="{ 'ml-verde': !Number(shippingQuote.amount) }">
              {{ Number(shippingQuote.amount) ? `$ ${fmt(shippingQuote.amount)}` : "Gratis" }}
            </span>
          </button>
        </div>

        <!-- Domicilio: en la misma pantalla, como "Agregá un domicilio" -->
        <template v-if="modo === 'delivery'">
          <h2 class="ml-h2">Domicilio de entrega</h2>
          <div class="ml-card ml-form">
            <div class="ml-cmp">
              <label for="ml-calle">Calle y número</label>
              <input id="ml-calle" v-model="dAddress" class="ml-inp" :class="{ err: ver2 && !s(dAddress) }" autocomplete="address-line1" placeholder="Ej.: Av. Libertador 1234 Oeste" />
            </div>
            <div class="ml-dos">
              <div class="ml-cmp">
                <label for="ml-cp">Código postal</label>
                <input id="ml-cp" v-model="dZip" class="ml-inp" :class="{ err: ver2 && !s(dZip) }" inputmode="numeric" autocomplete="postal-code" />
              </div>
              <div class="ml-cmp">
                <label for="ml-piso">Piso o departamento <span>(opcional)</span></label>
                <input id="ml-piso" v-model="dAddress2" class="ml-inp" autocomplete="address-line2" />
              </div>
            </div>
            <div class="ml-dos">
              <div class="ml-cmp">
                <label for="ml-ciudad">Ciudad</label>
                <input id="ml-ciudad" v-model="dCity" class="ml-inp" :class="{ err: ver2 && !s(dCity) }" autocomplete="address-level2" />
              </div>
              <div class="ml-cmp">
                <label for="ml-prov">Provincia</label>
                <input id="ml-prov" v-model="dProvince" class="ml-inp" :class="{ err: ver2 && !s(dProvince) }" autocomplete="address-level1" />
              </div>
            </div>
            <div class="ml-sep">Datos de contacto de quien recibe</div>
            <div class="ml-dos">
              <div class="ml-cmp">
                <label for="ml-recibe">Nombre y apellido</label>
                <input id="ml-recibe" v-model="dContact" class="ml-inp" :class="{ err: ver2 && !s(dContact) }" autocomplete="name" />
              </div>
              <div class="ml-cmp">
                <label for="ml-telrec">Teléfono</label>
                <input id="ml-telrec" v-model="dPhone" class="ml-inp" :class="{ err: ver2 && !s(dPhone) }" type="tel" inputmode="tel" />
              </div>
            </div>
          </div>
        </template>
        <p v-if="ver2 && !entregaOk" class="ml-err-tx ml-err-bloque">{{ modo === "pickup" ? "Elegí un local para retirar." : "Completá el domicilio para calcular el envío." }}</p>
      </template>

      <!-- ===================== 3. PAGO ===================== -->
      <template v-else-if="paso === 3">
        <h1 class="ml-h1">Elegí cómo pagar</h1>
        <div class="ml-card">
          <template v-for="m in medios" :key="m.code">
            <button type="button" class="ml-op" :class="{ on: payment.method_code === m.code, off: m.off }" :disabled="m.off" @click="setPago(m.code)">
              <span class="ml-radio" />
              <span class="ml-ico"><v-icon>{{ m.icono }}</v-icon></span>
              <span class="ml-op-tx">
                <b>{{ m.titulo }}</b>
                <small>{{ m.off ? "No disponible por ahora" : m.detalle }}</small>
              </span>
            </button>
            <div v-if="m.code === 'transfer' && payment.method_code === 'transfer' && (transferInfo.alias || transferInfo.cbu)" class="ml-transf">
              <div v-if="transferInfo.alias"><span>Alias</span><b>{{ transferInfo.alias }}</b><button type="button" class="ml-link" @click="copiar(transferInfo.alias)">{{ copiado ? "Copiado" : "Copiar" }}</button></div>
              <div v-if="transferInfo.cbu"><span>CBU</span><b>{{ transferInfo.cbu }}</b></div>
              <div v-if="transferInfo.bank"><span>Banco</span><b>{{ transferInfo.bank }}</b></div>
              <div v-if="transferInfo.holder"><span>Titular</span><b>{{ transferInfo.holder }}</b></div>
              <p v-if="transferInfo.instructions">{{ transferInfo.instructions }}</p>
            </div>
          </template>
        </div>
        <p v-if="ver3 && !pagoOk" class="ml-err-tx ml-err-bloque">Elegí un medio de pago.</p>
      </template>

      <!-- ===================== 4. REVISIÓN ===================== -->
      <template v-else>
        <h1 class="ml-h1">Revisá y confirmá tu compra</h1>

        <h2 class="ml-h2">Detalle de la entrega</h2>
        <div class="ml-card">
          <div class="ml-rev">
            <span class="ml-ico"><v-icon>{{ modo === "pickup" ? "mdi-storefront-outline" : "mdi-map-marker-outline" }}</v-icon></span>
            <div class="ml-op-tx">
              <template v-if="modo === 'pickup'">
                <b>Retiro en {{ selectedBranchName || "local" }}</b>
                <small>{{ sucursal?.address || "" }}</small>
                <small>Te avisamos por WhatsApp cuando esté listo.</small>
              </template>
              <template v-else>
                <b>{{ s(delivery.address1) }}{{ s(delivery.address2) ? `, ${s(delivery.address2)}` : "" }}</b>
                <small>{{ s(delivery.city) }}, {{ s(delivery.province) }} · CP {{ s(delivery.zip) }}</small>
                <small>Recibe {{ s(delivery.contact_name) }} · {{ s(delivery.ship_phone) }}</small>
              </template>
            </div>
            <span class="ml-precio" :class="{ 'ml-verde': !Number(shippingAmount) }">{{ Number(shippingAmount) ? `$ ${fmt(shippingAmount)}` : "Gratis" }}</span>
          </div>
          <button type="button" class="ml-mod" @click="ir(2)">Modificar entrega</button>
        </div>

        <h2 class="ml-h2">Detalle del pago</h2>
        <div class="ml-card">
          <div class="ml-rev">
            <span class="ml-ico"><v-icon>{{ medioElegido?.icono || "mdi-cash" }}</v-icon></span>
            <div class="ml-op-tx">
              <b>{{ paymentLabel }}</b>
              <small>{{ medioElegido?.detalle }}</small>
            </div>
            <span class="ml-precio">$ {{ fmt(total) }}</span>
          </div>
          <button type="button" class="ml-mod" @click="ir(3)">Modificar medio de pago</button>
        </div>

        <h2 class="ml-h2">Tus datos</h2>
        <div class="ml-card">
          <div class="ml-rev">
            <span class="ml-ico"><v-icon>mdi-account-outline</v-icon></span>
            <div class="ml-op-tx">
              <b>{{ s(buyer.name) }}</b>
              <small>{{ s(buyer.email) }} · {{ s(buyer.phone) }}<template v-if="s(buyer.doc_number)"> · DNI/CUIT {{ s(buyer.doc_number) }}</template></small>
            </div>
          </div>
          <button type="button" class="ml-mod" @click="ir(1)">Modificar datos</button>
        </div>

        <div class="ml-card ml-prods">
          <div v-for="it in items" :key="it.product_id || it.id" class="ml-prod">
            <div class="ml-foto"><img v-if="it.image_url || it.image" :src="it.image_url || it.image" :alt="it.name || ''" /></div>
            <div class="ml-op-tx">
              <b class="ml-prod-n">{{ it.name || "Producto" }}</b>
              <small>Cantidad: {{ it.qty || 1 }}</small>
            </div>
            <span class="ml-precio">$ {{ fmt(precio(it) * Number(it.qty || 1)) }}</span>
          </div>
        </div>
      </template>

      <!-- Continuar: abajo a la derecha en escritorio -->
      <div v-if="paso < 4" class="ml-acciones">
        <button type="button" class="ml-btn" @click="continuar">Continuar</button>
      </div>
    </section>

    <!-- ===================== RESUMEN DE COMPRA ===================== -->
    <aside class="ml-res">
      <h3>Resumen de compra</h3>
      <div class="ml-res-fila"><span>{{ cantidad === 1 ? "Producto" : `Productos (${cantidad})` }}</span><span>$ {{ fmt(subtotal) }}</span></div>
      <div class="ml-res-fila">
        <span>{{ modo === "pickup" ? "Retiro" : "Envío" }}</span>
        <span v-if="modo === 'pickup' || (shippingQuote?.status === 'ok' && !Number(shippingAmount))" class="ml-verde">Gratis</span>
        <span v-else-if="shippingQuote?.status === 'ok'">$ {{ fmt(shippingAmount) }}</span>
        <span v-else class="ml-gris">A calcular</span>
      </div>
      <div class="ml-res-total"><span>Pagás</span><b>$ {{ fmt(total) }}</b></div>

      <div v-if="submitError && paso === 4" class="ml-error" role="alert">{{ submitError }}</div>

      <!-- Celular: el pie muestra el total y el botón del paso -->
      <div class="ml-pie-tot"><span>Total</span><b>$ {{ fmt(total) }}</b></div>
      <button v-if="paso === 4" type="button" class="ml-btn ml-btn--ancho" :disabled="submitting" @click="emit('submit')">
        <v-progress-circular v-if="submitting" indeterminate size="20" width="2" color="white" />
        <template v-else>Confirmar compra</template>
      </button>
      <button v-else type="button" class="ml-btn ml-btn--ancho ml-solo-movil" @click="continuar">Continuar</button>
    </aside>
  </div>
</template>

<script setup>
import { computed, ref, watch } from "vue";

const props = defineProps({
  items: { type: Array, default: () => [] },
  subtotal: { type: Number, default: 0 },
  shippingAmount: { type: Number, default: 0 },
  total: { type: Number, default: 0 },
  buyer: { type: Object, required: true },
  delivery: { type: Object, required: true },
  payment: { type: Object, required: true },
  shippingQuote: { type: Object, default: () => ({ status: "idle", amount: 0, eta: "" }) },
  pickupBranches: { type: Array, default: () => [] },
  buyerErrors: { type: Array, default: () => [] },
  canQuoteShipping: { type: Boolean, default: false },
  mpEnabled: { type: Boolean, default: false },
  transferInfo: { type: Object, default: () => ({}) },
  selectedBranchName: { type: String, default: "" },
  paymentLabel: { type: String, default: "" },
  canGoPayment: { type: Boolean, default: false },
  canSubmit: { type: Boolean, default: false },
  submitting: { type: Boolean, default: false },
  submitError: { type: String, default: "" },
});
const emit = defineEmits(["update:buyer", "update:delivery", "update:payment", "quote-shipping", "submit"]);

const s = (v) => String(v ?? "").trim();
const fmt = (v) => new Intl.NumberFormat("es-AR").format(Math.round(Number(v || 0)));
function precio(p) {
  const d = Number(p?.price_discount || 0);
  if (d > 0) return d;
  const l = Number(p?.price_list || 0);
  return l > 0 ? l : Number(p?.price || 0);
}
const cantidad = computed(() => props.items.reduce((a, it) => a + Number(it.qty || 1), 0));

// ---------- campos ----------
function setBuyer(k, v) { emit("update:buyer", { ...props.buyer, [k]: v }); }
function setDel(k, v) { emit("update:delivery", { ...props.delivery, [k]: v }); }
const campo = (obj, set, k) => computed({ get: () => String(props[obj]?.[k] ?? ""), set: (v) => set(k, v) });
const bName = campo("buyer", setBuyer, "name");
const bPhone = campo("buyer", setBuyer, "phone");
const bEmail = campo("buyer", setBuyer, "email");
const bDoc = campo("buyer", setBuyer, "doc_number");
const dAddress = campo("delivery", setDel, "address1");
const dAddress2 = campo("delivery", setDel, "address2");
const dZip = campo("delivery", setDel, "zip");
const dCity = campo("delivery", setDel, "city");
const dProvince = campo("delivery", setDel, "province");
const dContact = campo("delivery", setDel, "contact_name");
const dPhone = campo("delivery", setDel, "ship_phone");

const modo = computed(() => (s(props.delivery?.mode).toLowerCase() === "delivery" ? "delivery" : "pickup"));
function setModo(m) {
  const d = { ...props.delivery, mode: m };
  if (m === "delivery") {
    if (!s(d.contact_name)) d.contact_name = s(props.buyer?.name);
    if (!s(d.ship_phone)) d.ship_phone = s(props.buyer?.phone);
  }
  emit("update:delivery", d);
}
function setPago(code) {
  emit("update:payment", { ...props.payment, method_code: code, reference: code === "transfer" ? props.payment?.reference || "" : "" });
}

// ---------- validaciones (mismas reglas que ShopCheckout.vue) ----------
const okNombre = computed(() => !!s(props.buyer?.name));
const okMail = computed(() => { const v = s(props.buyer?.email).toLowerCase(); return !!v && v.includes("@") && v.includes("."); });
const okTel = computed(() => String(props.buyer?.phone || "").replace(/[^\d+]/g, "").length >= 6);
const datosOk = computed(() => props.buyerErrors.length === 0);
const entregaOk = computed(() => {
  if (!props.items.length) return false;
  const d = props.delivery || {};
  if (modo.value === "pickup") return !!d.pickup_branch_id && props.pickupBranches.length > 0;
  return !!(s(d.contact_name) && s(d.ship_phone) && s(d.zip) && s(d.province) && s(d.city) && s(d.address1)) && props.shippingQuote?.status === "ok";
});
const pagoOk = computed(() => {
  const c = s(props.payment?.method_code).toLowerCase();
  return !!c && !(c === "mercadopago" && !props.mpEnabled);
});

// ---------- pasos ----------
const primerPaso = computed(() => 1);
const paso = ref(datosOk.value ? 2 : 1);
const ver1 = ref(false);
const ver2 = ref(false);
const ver3 = ref(false);
function ir(n) {
  paso.value = Math.max(1, Math.min(4, n));
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function continuar() {
  if (paso.value === 1) { ver1.value = true; if (datosOk.value) ir(2); return; }
  if (paso.value === 2) { ver2.value = true; if (entregaOk.value) ir(3); return; }
  if (paso.value === 3) { ver3.value = true; if (pagoOk.value && props.canSubmit) ir(4); return; }
}

// El envío se cotiza solo cuando el domicilio está completo
watch(
  () => [props.canQuoteShipping, props.delivery?.zip, props.delivery?.province, props.delivery?.city, props.delivery?.address1],
  ([ok]) => { if (ok) emit("quote-shipping"); },
  { immediate: true }
);

// ---------- textos ----------
const sucursal = computed(() => props.pickupBranches.find((b) => Number(b.id) === Number(props.delivery?.pickup_branch_id)) || null);
function horario(h) { return s(h).replace(/^lunes:\s*/i, ""); }
function mapa(b) {
  if (b?.maps_url) return b.maps_url;
  if (b?.latitude && b?.longitude) return `https://www.google.com/maps/search/?api=1&query=${b.latitude},${b.longitude}`;
  return "";
}
const medios = computed(() => [
  { code: "mercadopago", titulo: "Mercado Pago", detalle: "Tarjeta de crédito, débito o dinero en cuenta.", icono: "mdi-credit-card-outline", off: !props.mpEnabled },
  { code: "transfer", titulo: "Transferencia bancaria", detalle: "Desde tu banco o billetera virtual.", icono: "mdi-bank-outline" },
  { code: "cash", titulo: modo.value === "pickup" ? "Efectivo al retirar" : "Efectivo al recibir", detalle: modo.value === "pickup" ? "Pagás en el local." : "Solo envíos dentro de San Juan.", icono: "mdi-cash" },
  { code: "credit_sjt", titulo: "Crédito San Juan Tecnología", detalle: "Se tramita en el local.", icono: "mdi-file-document-outline" },
]);
const medioElegido = computed(() => medios.value.find((m) => m.code === s(props.payment?.method_code).toLowerCase()));

const copiado = ref(false);
async function copiar(t) {
  try { await navigator.clipboard.writeText(String(t || "")); copiado.value = true; setTimeout(() => (copiado.value = false), 2000); } catch {}
}
</script>

<style scoped>
.ml {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 340px;
  gap: 32px;
  align-items: start;
  font-family: "Inter", system-ui, sans-serif;
  color: rgba(0, 0, 0, 0.9);
}
.ml-main { min-width: 0; }
.ml-volver { display: inline-flex; align-items: center; gap: 2px; margin: 0 0 8px -6px; color: var(--m-accion-txt); font-size: 15px; font-weight: 600; }
.ml-volver .v-icon { color: var(--m-accion-txt); }
.ml-h1 { font-size: 24px; font-weight: 600; margin: 0 0 24px; letter-spacing: -0.01em; line-height: 1.25; }
.ml-bajada { margin: -16px 0 20px; color: rgba(0, 0, 0, 0.55); font-size: 15px; }
.ml-h2 { font-size: 17px; font-weight: 600; margin: 28px 0 12px; }
.ml-h1 + .ml-h2 { margin-top: 0; }

/* Tarjeta blanca con sombra suave (la pieza base de ML) */
.ml-card {
  background: #fff;
  border-radius: 6px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.12);
  overflow: hidden;
}
.ml-card + .ml-card { margin-top: 12px; }

/* Opción: radio, ícono en círculo, texto y precio a la derecha */
.ml-op {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 22px 24px;
  text-align: left;
  border-top: 1px solid rgba(0, 0, 0, 0.1);
  background: #fff;
  transition: background 0.12s;
}
.ml-card > .ml-op:first-child, .ml-card > .ml-op:first-of-type { border-top: 0; }
.ml-op:hover:not(.off) { background: rgba(0, 0, 0, 0.02); }
.ml-op.off { opacity: 0.5; cursor: default; }
.ml-radio {
  width: 20px; height: 20px; border-radius: 50%; flex: none;
  border: 2px solid rgba(0, 0, 0, 0.25); position: relative; background: #fff;
}
.ml-op.on > .ml-radio { border-color: var(--m-accion); }
.ml-op.on > .ml-radio::after { content: ""; position: absolute; inset: 3px; border-radius: 50%; background: var(--m-accion); }
.ml-ico {
  width: 48px; height: 48px; border-radius: 50%; flex: none; display: grid; place-items: center;
  border: 1px solid rgba(0, 0, 0, 0.1); background: #fff;
}
.ml-ico .v-icon { color: var(--m-accion); font-size: 24px; }
.ml-op-tx { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.ml-op-tx b { font-size: 16px; font-weight: 600; }
.ml-op-tx small { font-size: 14px; color: rgba(0, 0, 0, 0.55); }
.ml-precio { font-size: 16px; font-weight: 600; flex: none; white-space: nowrap; }
.ml-verde { color: #00a650 !important; }
.ml-gris { color: rgba(0, 0, 0, 0.45); }

/* Locales debajo de "Retirar en un local" */
.ml-sub { background: rgba(0, 0, 0, 0.02); border-top: 1px solid rgba(0, 0, 0, 0.1); padding: 4px 0; }
.ml-op--sub { background: transparent; padding: 14px 24px 14px 60px; border-top: 0; }
.ml-op--sub + .ml-op--sub { border-top: 1px solid rgba(0, 0, 0, 0.06); }
.ml-op--sub .ml-op-tx b { font-size: 15px; }
.ml-link { color: var(--m-accion-txt); font-size: 14px; font-weight: 600; text-decoration: none; flex: none; }
.ml-link:hover { text-decoration: underline; }

/* Formularios */
.ml-form { padding: 24px; display: flex; flex-direction: column; gap: 20px; }
.ml-dos { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
.ml-cmp { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.ml-cmp label { font-size: 14px; color: rgba(0, 0, 0, 0.9); }
.ml-cmp label span { color: rgba(0, 0, 0, 0.45); }
.ml-inp {
  height: 48px; border-radius: 6px; border: 1px solid rgba(0, 0, 0, 0.25); padding: 0 14px;
  font-size: 16px; outline: 0; width: 100%; box-sizing: border-box; background: #fff; color: inherit;
}
.ml-inp:hover { border-color: rgba(0, 0, 0, 0.45); }
.ml-inp:focus { border-color: var(--m-accion); box-shadow: 0 0 0 1px var(--m-accion); }
.ml-inp.err { border-color: #f23d4f; }
.ml-ayuda { font-size: 13px; color: rgba(0, 0, 0, 0.55); }
.ml-err-tx { font-size: 13px; color: #f23d4f; }
.ml-err-bloque { margin: 12px 0 0; font-size: 14px; }
.ml-sep { font-size: 15px; font-weight: 600; padding-top: 4px; border-top: 1px solid rgba(0, 0, 0, 0.1); padding-top: 20px; }

/* Transferencia */
.ml-transf { padding: 4px 24px 20px 128px; display: flex; flex-direction: column; gap: 6px; font-size: 14px; }
.ml-transf > div { display: flex; gap: 12px; align-items: baseline; flex-wrap: wrap; }
.ml-transf span { width: 56px; color: rgba(0, 0, 0, 0.55); flex: none; }
.ml-transf p { margin: 6px 0 0; color: rgba(0, 0, 0, 0.55); }

/* Revisión */
.ml-rev { display: flex; align-items: center; gap: 16px; padding: 22px 24px; }
.ml-mod { display: block; width: 100%; text-align: left; padding: 16px 24px; border-top: 1px solid rgba(0, 0, 0, 0.1); color: var(--m-accion-txt); font-size: 14px; font-weight: 600; }
.ml-mod:hover { background: rgba(0, 0, 0, 0.02); }
.ml-prods { margin-top: 28px !important; }
.ml-prod { display: flex; align-items: center; gap: 16px; padding: 18px 24px; }
.ml-prod + .ml-prod { border-top: 1px solid rgba(0, 0, 0, 0.1); }
.ml-foto { width: 56px; height: 56px; flex: none; border-radius: 6px; overflow: hidden; border: 1px solid rgba(0, 0, 0, 0.1); background: #fff; }
.ml-foto img { width: 100%; height: 100%; object-fit: contain; }
.ml-prod-n { font-weight: 400 !important; font-size: 15px !important; }

/* Botón */
.ml-acciones { display: flex; justify-content: flex-end; margin-top: 24px; }
.ml-btn {
  height: 48px; padding: 0 32px; border-radius: 6px; background: var(--m-accion); color: #fff;
  font-size: 16px; font-weight: 600; display: inline-flex; align-items: center; justify-content: center;
}
.ml-btn:hover { background: var(--m-accion-osc); }
.ml-btn[disabled] { opacity: 0.6; }
.ml-btn--ancho { width: 100%; }
.ml-solo-movil { display: none; }

/* Resumen de compra */
.ml-res {
  position: sticky; top: 24px; background: #fff; border-radius: 6px; box-shadow: 0 1px 2px rgba(0, 0, 0, 0.12);
  padding: 24px; display: flex; flex-direction: column; gap: 14px; margin-top: 54px;
}
.ml-res h3 { font-size: 18px; font-weight: 600; margin: 0 0 6px; padding-bottom: 16px; border-bottom: 1px solid rgba(0, 0, 0, 0.1); }
.ml-res-fila { display: flex; justify-content: space-between; gap: 12px; font-size: 15px; }
.ml-res-total { display: flex; justify-content: space-between; align-items: baseline; padding-top: 16px; border-top: 1px solid rgba(0, 0, 0, 0.1); font-size: 17px; font-weight: 600; }
.ml-res-total b { font-size: 22px; font-weight: 600; }
.ml-pie-tot { display: none; }
.ml-error { padding: 12px 14px; border-radius: 6px; background: #fdeceb; color: #c2413a; font-size: 14px; font-weight: 600; }

/* Celular: pantalla por paso y pie fijo */
@media (max-width: 899px) {
  .ml { grid-template-columns: 1fr; gap: 0; padding-bottom: 130px; }
  .ml-h1 { font-size: 21px; margin-bottom: 18px; }
  .ml-acciones { display: none; }
  .ml-res {
    position: fixed; left: 0; right: 0; bottom: 0; top: auto; z-index: 40; margin: 0;
    border-radius: 0; box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.12);
    padding: 12px 16px calc(12px + env(safe-area-inset-bottom, 0px)); gap: 10px;
  }
  .ml-res h3, .ml-res-fila, .ml-res-total { display: none; }
  .ml-pie-tot { display: flex; justify-content: space-between; align-items: baseline; font-size: 15px; }
  .ml-pie-tot b { font-size: 20px; font-weight: 600; }
  .ml-solo-movil { display: inline-flex; }
}
@media (max-width: 599px) {
  .ml-op { padding: 16px; gap: 12px; }
  .ml-ico { width: 40px; height: 40px; }
  .ml-ico .v-icon { font-size: 20px; }
  .ml-op--sub { padding: 12px 16px 12px 48px; }
  .ml-form { padding: 16px; gap: 16px; }
  .ml-dos { grid-template-columns: 1fr; gap: 16px; }
  .ml-transf { padding: 0 16px 16px 48px; }
  .ml-rev { padding: 16px; gap: 12px; }
  .ml-mod { padding: 14px 16px; }
  .ml-prod { padding: 14px 16px; gap: 12px; }
}
</style>
