<!-- src/modules/shop/components/checkout/CheckoutUnaPagina.vue
     Checkout en una sola página (maqueta B aprobada para el rediseño, 2026-12-08).
     Tres bloques: Contacto, Entrega y Pago. Cada uno se cierra en una línea con
     "Cambiar" al completarlo. El resumen va al costado en escritorio y en un pie
     fijo en celular, con el único botón: "Confirmar compra".
     Solo presenta: los datos y el pedido que se manda viven en ShopCheckout.vue. -->
<template>
  <div class="ck">
    <section class="ck-main">
      <h1 class="ck-h1">Finalizar compra</h1>

      <!-- ============ 1. CONTACTO ============ -->
      <article class="ck-blq" :class="{ 'is-open': abierta === 'contacto', 'is-ok': contactoOk && abierta !== 'contacto' }">
        <header v-if="abierta !== 'contacto'" class="ck-cerrado" @click="abrir('contacto')">
          <span class="ck-num" :class="{ ok: contactoOk }">
            <v-icon v-if="contactoOk" size="18">mdi-check</v-icon><template v-else>1</template>
          </span>
          <div class="ck-cerrado-tx">
            <small>Contacto</small>
            <b v-if="contactoOk">{{ buyer.name }} · {{ buyer.phone }} · {{ buyer.email }}</b>
            <b v-else class="ck-pend">Falta completar</b>
          </div>
          <button type="button" class="ck-cambiar">{{ contactoOk ? "Cambiar" : "Completar" }}</button>
        </header>

        <div v-else class="ck-abierto">
          <div class="ck-tit"><span class="ck-num on">1</span><h2>Tus datos</h2></div>
          <div class="ck-grid">
            <div class="ck-cmp">
              <label for="ck-nombre">Nombre y apellido</label>
              <input id="ck-nombre" v-model="bName" class="m-inp" :class="{ err: ver.contacto && !okNombre }" autocomplete="name" autocapitalize="words" />
              <small v-if="ver.contacto && !okNombre" class="ck-error">Escribí tu nombre y apellido</small>
            </div>
            <div class="ck-cmp">
              <label for="ck-tel">WhatsApp o teléfono</label>
              <input id="ck-tel" v-model="bPhone" class="m-inp" :class="{ err: ver.contacto && !okTel }" type="tel" inputmode="tel" autocomplete="tel" placeholder="264 ..." />
              <small v-if="ver.contacto && !okTel" class="ck-error">Falta un teléfono válido</small>
            </div>
            <div class="ck-cmp">
              <label for="ck-mail">Email</label>
              <input id="ck-mail" v-model="bEmail" class="m-inp" :class="{ err: ver.contacto && !okMail }" type="email" inputmode="email" autocomplete="email" autocapitalize="none" />
              <small v-if="ver.contacto && !okMail" class="ck-error">Revisá el email</small>
            </div>
            <div class="ck-cmp">
              <label for="ck-doc">DNI o CUIT <span class="ck-opc">opcional, para la factura</span></label>
              <input id="ck-doc" v-model="bDoc" class="m-inp" inputmode="numeric" autocomplete="off" />
            </div>
          </div>
          <div class="ck-sig">
            <button type="button" class="ck-btn2" @click="seguir('contacto')">Continuar</button>
          </div>
        </div>
      </article>

      <!-- ============ 2. ENTREGA ============ -->
      <article class="ck-blq" :class="{ 'is-open': abierta === 'entrega' }">
        <header v-if="abierta !== 'entrega'" class="ck-cerrado" @click="abrir('entrega')">
          <span class="ck-num" :class="{ ok: entregaOk }">
            <v-icon v-if="entregaOk" size="18">mdi-check</v-icon><template v-else>2</template>
          </span>
          <div class="ck-cerrado-tx">
            <small>Entrega</small>
            <b v-if="entregaOk">{{ resumenEntrega }}</b>
            <b v-else class="ck-pend">Elegí cómo la recibís</b>
          </div>
          <button type="button" class="ck-cambiar">{{ entregaOk ? "Cambiar" : "Elegir" }}</button>
        </header>

        <div v-else class="ck-abierto">
          <div class="ck-tit"><span class="ck-num on">2</span><h2>¿Cómo la recibís?</h2></div>

          <div class="ck-ops ck-ops--dos">
            <button type="button" class="ck-op" :class="{ on: modo === 'pickup' }" @click="setModo('pickup')">
              <span class="ck-radio" />
              <span class="ck-op-tx">
                <b>Retiro en sucursal</b>
                <small>Te avisamos por WhatsApp cuando esté listo.</small>
                <em class="ck-verde">Gratis</em>
              </span>
            </button>
            <button type="button" class="ck-op" :class="{ on: modo === 'delivery' }" @click="setModo('delivery')">
              <span class="ck-radio" />
              <span class="ck-op-tx">
                <b>Envío a domicilio</b>
                <small>Calculamos el costo con tu dirección.</small>
                <em v-if="shippingQuote?.status === 'ok'">{{ Number(shippingQuote.amount) ? `$ ${fmt(shippingQuote.amount)}` : "Gratis" }}</em>
              </span>
            </button>
          </div>

          <!-- Retiro: sucursales con todo el carrito en stock -->
          <template v-if="modo === 'pickup'">
            <div class="ck-sub">Sucursal con todo tu carrito en stock</div>
            <div v-if="!pickupBranches.length" class="ck-aviso">
              Ninguna sucursal tiene stock de todos los productos juntos. Elegí envío a domicilio o revisá el carrito.
            </div>
            <div v-else class="ck-ops">
              <button
                v-for="b in pickupBranches"
                :key="b.id"
                type="button"
                class="ck-op ck-op--suc"
                :class="{ on: Number(delivery.pickup_branch_id) === Number(b.id) }"
                @click="setDel('pickup_branch_id', Number(b.id))"
              >
                <span class="ck-radio" />
                <span class="ck-op-tx">
                  <b>{{ b.name }}</b>
                  <small>{{ [b.address, horario(b.hours)].filter(Boolean).join(" · ") }}</small>
                </span>
                <a v-if="mapa(b)" class="ck-lnk" :href="mapa(b)" target="_blank" rel="noopener" @click.stop>Cómo llegar</a>
              </button>
            </div>
          </template>

          <!-- Envío: dirección -->
          <template v-else>
            <div class="ck-grid ck-dir">
              <div class="ck-cmp ck-ancho">
                <label for="ck-calle">Calle y número</label>
                <input id="ck-calle" v-model="dAddress" class="m-inp" :class="{ err: ver.entrega && !dAddress.trim() }" autocomplete="address-line1" />
              </div>
              <div class="ck-cmp">
                <label for="ck-cp">Código postal</label>
                <input id="ck-cp" v-model="dZip" class="m-inp" :class="{ err: ver.entrega && !dZip.trim() }" inputmode="numeric" autocomplete="postal-code" />
              </div>
              <div class="ck-cmp">
                <label for="ck-ciudad">Ciudad</label>
                <input id="ck-ciudad" v-model="dCity" class="m-inp" :class="{ err: ver.entrega && !dCity.trim() }" autocomplete="address-level2" />
              </div>
              <div class="ck-cmp">
                <label for="ck-prov">Provincia</label>
                <input id="ck-prov" v-model="dProvince" class="m-inp" :class="{ err: ver.entrega && !dProvince.trim() }" autocomplete="address-level1" />
              </div>
              <div class="ck-cmp">
                <label for="ck-piso">Piso, depto o referencia <span class="ck-opc">opcional</span></label>
                <input id="ck-piso" v-model="dAddress2" class="m-inp" autocomplete="address-line2" />
              </div>
              <div class="ck-cmp">
                <label for="ck-recibe">Quién recibe</label>
                <input id="ck-recibe" v-model="dContact" class="m-inp" :class="{ err: ver.entrega && !dContact.trim() }" autocomplete="name" />
              </div>
              <div class="ck-cmp">
                <label for="ck-telrec">Teléfono de quien recibe</label>
                <input id="ck-telrec" v-model="dPhone" class="m-inp" :class="{ err: ver.entrega && !dPhone.trim() }" type="tel" inputmode="tel" />
              </div>
            </div>
            <div v-if="shippingQuote?.status === 'ok'" class="ck-cotiz">
              <v-icon size="18">mdi-truck-fast-outline</v-icon>
              <span>Envío {{ Number(shippingQuote.amount) ? `$ ${fmt(shippingQuote.amount)}` : "gratis" }}<template v-if="shippingQuote.eta"> · {{ shippingQuote.eta }}</template></span>
            </div>
          </template>

          <div class="ck-sig">
            <button type="button" class="ck-btn2" @click="seguir('entrega')">Continuar</button>
          </div>
        </div>
      </article>

      <!-- ============ 3. PAGO ============ -->
      <article class="ck-blq" :class="{ 'is-open': abierta === 'pago' }">
        <header v-if="abierta !== 'pago'" class="ck-cerrado" @click="abrir('pago')">
          <span class="ck-num" :class="{ ok: pagoElegido }">
            <v-icon v-if="pagoElegido" size="18">mdi-check</v-icon><template v-else>3</template>
          </span>
          <div class="ck-cerrado-tx">
            <small>Pago</small>
            <b>{{ pagoElegido ? paymentLabel : "Elegí cómo pagás" }}</b>
          </div>
          <button type="button" class="ck-cambiar">{{ pagoElegido ? "Cambiar" : "Elegir" }}</button>
        </header>

        <div v-else class="ck-abierto">
          <div class="ck-tit"><span class="ck-num on">3</span><h2>¿Cómo pagás?</h2></div>
          <div class="ck-ops">
            <template v-for="m in medios" :key="m.code">
              <button
                type="button"
                class="ck-op"
                :class="{ on: payment.method_code === m.code, off: m.off }"
                :disabled="m.off"
                @click="setPago(m.code)"
              >
                <span class="ck-radio" />
                <span class="ck-op-tx">
                  <b>{{ m.titulo }}</b>
                  <small>{{ m.off ? "No disponible por ahora" : m.detalle }}</small>
                </span>
              </button>
              <div v-if="m.code === 'transfer' && payment.method_code === 'transfer' && (transferInfo.alias || transferInfo.cbu)" class="ck-transf">
                <div v-if="transferInfo.bank"><span>Banco</span><b>{{ transferInfo.bank }}</b></div>
                <div v-if="transferInfo.alias">
                  <span>Alias</span><b>{{ transferInfo.alias }}</b>
                  <button type="button" class="ck-lnk" @click="copiar(transferInfo.alias)">{{ copiado ? "Copiado" : "Copiar" }}</button>
                </div>
                <div v-if="transferInfo.cbu"><span>CBU</span><b>{{ transferInfo.cbu }}</b></div>
                <div v-if="transferInfo.holder"><span>Titular</span><b>{{ transferInfo.holder }}</b></div>
                <p v-if="transferInfo.instructions">{{ transferInfo.instructions }}</p>
              </div>
            </template>
          </div>
        </div>
      </article>
    </section>

    <!-- ============ RESUMEN (escritorio) / PIE (celular) ============ -->
    <aside class="ck-res" :class="{ 'ver-items': verItems }">
      <h3 class="ck-res-h">Resumen</h3>
      <div class="ck-items">
        <div v-for="it in items" :key="it.product_id || it.id" class="ck-it">
          <div class="ck-foto">
            <img v-if="it.image_url || it.image" :src="it.image_url || it.image" :alt="it.name || ''" />
          </div>
          <div class="ck-it-tx">
            <span>{{ it.name || "Producto" }}</span>
            <small>{{ it.qty || 1 }} u.</small>
          </div>
          <b class="m-num">$ {{ fmt(precio(it) * Number(it.qty || 1)) }}</b>
        </div>
      </div>
      <div class="ck-filas">
        <div><span>Productos ({{ cantidad }})</span><span class="m-num">$ {{ fmt(subtotal) }}</span></div>
        <div>
          <span>{{ modo === "pickup" ? (selectedBranchName ? `Retiro en ${selectedBranchName}` : "Retiro") : "Envío" }}</span>
          <span v-if="modo === 'pickup' || (shippingQuote?.status === 'ok' && !Number(shippingAmount))" class="ck-verde">Gratis</span>
          <span v-else-if="shippingQuote?.status === 'ok'" class="m-num">$ {{ fmt(shippingAmount) }}</span>
          <span v-else class="ck-gris">Falta tu dirección</span>
        </div>
      </div>
      <div class="ck-total">
        <span>Total</span>
        <b class="m-num">$ {{ fmt(total) }}</b>
      </div>

      <div v-if="submitError" class="ck-err" role="alert">
        <v-icon size="18">mdi-alert-circle-outline</v-icon>
        <span>{{ submitError }}</span>
      </div>
      <div v-else-if="intentoConfirmar && faltan.length" class="ck-falta">Falta: {{ faltan.join(", ") }}</div>

      <!-- Celular: el pie muestra "Ver N productos" y el total arriba del botón -->
      <div class="ck-pie-h">
        <button type="button" class="ck-lnk" @click="verItems = !verItems">
          {{ verItems ? "Ocultar productos" : `Ver ${cantidad} ${cantidad === 1 ? "producto" : "productos"}` }}
        </button>
        <b class="m-num">$ {{ fmt(total) }}</b>
      </div>

      <button type="button" class="m-btn ck-confirmar" :disabled="submitting" @click="confirmar">
        <v-progress-circular v-if="submitting" indeterminate size="20" width="2" color="white" />
        <template v-else>{{ botonTxt }}</template>
      </button>
      <RouterLink to="/shop/cart" class="ck-volver">Volver al carrito</RouterLink>
    </aside>
  </div>
</template>

<script setup>
import { computed, reactive, ref, watch } from "vue";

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

// ---------- campos (escriben en el objeto del padre) ----------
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
  // quien recibe = el comprador, salvo que lo cambie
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
const contactoOk = computed(() => props.buyerErrors.length === 0);
const entregaOk = computed(() => {
  if (!props.items.length) return false;
  const d = props.delivery || {};
  if (modo.value === "pickup") return !!d.pickup_branch_id && props.pickupBranches.length > 0;
  return !!(s(d.contact_name) && s(d.ship_phone) && s(d.zip) && s(d.province) && s(d.city) && s(d.address1)) && props.shippingQuote?.status === "ok";
});
const pagoElegido = computed(() => {
  const c = s(props.payment?.method_code).toLowerCase();
  if (!c) return false;
  return !(c === "mercadopago" && !props.mpEnabled);
});

const faltan = computed(() => {
  const f = [];
  if (!contactoOk.value) f.push("tus datos");
  if (!entregaOk.value) f.push(modo.value === "pickup" ? "la sucursal" : "la dirección de envío");
  if (!pagoElegido.value) f.push("el medio de pago");
  return f;
});

// ---------- bloques ----------
function primeraIncompleta() {
  if (!contactoOk.value) return "contacto";
  if (!entregaOk.value) return "entrega";
  return "pago";
}
const abierta = ref(primeraIncompleta());
const ver = reactive({ contacto: false, entrega: false });
function abrir(b) { abierta.value = b; }
function seguir(b) {
  ver[b] = true;
  const ok = b === "contacto" ? contactoOk.value : entregaOk.value;
  if (!ok) return;
  abierta.value = primeraIncompleta();
  if (abierta.value === b) abierta.value = b === "contacto" ? "entrega" : "pago";
  requestAnimationFrame(() => document.querySelector(".ck-blq.is-open")?.scrollIntoView({ behavior: "smooth", block: "start" }));
}

const intentoConfirmar = ref(false);
const botonTxt = computed(() => {
  const c = s(props.payment?.method_code).toLowerCase();
  if (c === "mercadopago") return `Pagar $ ${fmt(props.total)}`;
  return "Confirmar compra";
});
function confirmar() {
  intentoConfirmar.value = true;
  if (props.canSubmit) return emit("submit");
  ver.contacto = true;
  ver.entrega = true;
  abierta.value = primeraIncompleta();
  requestAnimationFrame(() => document.querySelector(".ck-blq.is-open")?.scrollIntoView({ behavior: "smooth", block: "start" }));
}

const verItems = ref(false);

// El envío se cotiza solo cuando la dirección está completa
watch(
  () => [props.canQuoteShipping, props.delivery?.zip, props.delivery?.province, props.delivery?.city, props.delivery?.address1],
  ([ok]) => { if (ok) emit("quote-shipping"); },
  { immediate: true }
);

// ---------- textos ----------
const resumenEntrega = computed(() => {
  if (modo.value === "pickup") return `Retiro gratis en ${props.selectedBranchName || "sucursal"}`;
  const d = props.delivery || {};
  const costo = Number(props.shippingAmount) ? `$ ${fmt(props.shippingAmount)}` : "gratis";
  return `Envío a ${s(d.address1)}, ${s(d.city)} · ${costo}`;
});
function horario(h) { return s(h).replace(/^lunes:\s*/i, "Lun a sáb "); }
function mapa(b) {
  if (b?.maps_url) return b.maps_url;
  if (b?.latitude && b?.longitude) return `https://www.google.com/maps/search/?api=1&query=${b.latitude},${b.longitude}`;
  return "";
}
const medios = computed(() => [
  { code: "mercadopago", titulo: "Mercado Pago", detalle: "Tarjeta de crédito, débito o dinero en cuenta.", off: !props.mpEnabled },
  { code: "transfer", titulo: "Transferencia", detalle: "Desde tu banco o billetera, al alias de la tienda." },
  { code: "cash", titulo: modo.value === "pickup" ? "Efectivo al retirar" : "Efectivo al recibir", detalle: modo.value === "pickup" ? "Pagás en la sucursal." : "Solo envíos dentro de San Juan." },
  { code: "credit_sjt", titulo: "Crédito San Juan Tecnología", detalle: "Se tramita en la sucursal." },
]);

const copiado = ref(false);
async function copiar(t) {
  try { await navigator.clipboard.writeText(String(t || "")); copiado.value = true; setTimeout(() => (copiado.value = false), 2000); } catch {}
}
</script>

<style scoped>
.ck {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 360px;
  gap: 24px;
  align-items: start;
  font-family: "Inter", system-ui, sans-serif;
  color: var(--m-tinta);
}
.ck-main { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
.ck-h1 { font-size: 24px; font-weight: 800; margin: 0 0 4px; letter-spacing: -0.01em; }

/* ---- bloques ---- */
.ck-blq { background: var(--m-pieza); border-radius: 12px; border: 1px solid var(--m-linea2); }
.ck-blq.is-open { border: 2px solid var(--m-accion); }
.ck-cerrado { display: flex; align-items: center; gap: 14px; padding: 16px 20px; cursor: pointer; }
.ck-cerrado:hover .ck-cambiar { text-decoration: underline; }
.ck-cerrado-tx { flex: 1; min-width: 0; }
.ck-cerrado-tx small { display: block; font-size: 13px; color: var(--m-suave); }
.ck-cerrado-tx b { display: block; font-size: 15px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ck-cerrado-tx .ck-pend { color: var(--m-suave); font-weight: 600; }
.ck-cambiar { color: var(--m-accion-txt); font-size: 15px; font-weight: 700; flex: none; }
.ck-abierto { padding: 20px; }
.ck-tit { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }
.ck-tit h2 { font-size: 19px; font-weight: 800; margin: 0; }
.ck-num {
  width: 30px; height: 30px; border-radius: 50%; flex: none; display: grid; place-items: center;
  font-size: 14px; font-weight: 800; background: var(--m-variante); color: var(--m-suave);
}
.ck-num.on { background: var(--m-accion); color: #fff; }
.ck-num.ok { background: var(--m-verde); color: #fff; }
.ck-num.ok .v-icon { color: #fff; }

/* ---- campos ---- */
.ck-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px 16px; }
.ck-ancho { grid-column: 1 / -1; }
.ck-dir { margin-top: 20px; }
.ck-cmp { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.ck-cmp label { font-size: 14px; font-weight: 600; color: var(--m-suave); }
.ck-opc { font-weight: 400; }
.ck-cmp .m-inp.err { border-color: var(--m-rojo); }
.ck-error { color: var(--m-rojo); font-size: 13px; font-weight: 600; }
.ck-sig { display: flex; justify-content: flex-end; margin-top: 18px; }
.ck-btn2 {
  height: 48px; padding: 0 28px; border-radius: 10px; font-size: 16px; font-weight: 700;
  background: var(--m-accion-tinte); color: var(--m-accion-txt); border: 1px solid var(--m-accion-hover);
}
.ck-btn2:hover { background: var(--m-accion-hover); }

/* ---- opciones ---- */
.ck-ops { display: flex; flex-direction: column; gap: 10px; }
.ck-ops--dos { display: grid; grid-template-columns: 1fr 1fr; }
.ck-op {
  display: flex; align-items: flex-start; gap: 12px; width: 100%; text-align: left;
  padding: 14px 16px; border-radius: 12px; border: 1px solid var(--m-linea); background: var(--m-pieza);
  transition: border-color 0.15s, box-shadow 0.15s;
}
.ck-op:hover:not(.off) { border-color: var(--m-r3); box-shadow: 0 2px 8px rgba(15, 23, 42, 0.06); }
.ck-op.on { border: 2px solid var(--m-accion); padding: 13px 15px; background: var(--m-accion-tinte); }
.ck-op.off { opacity: 0.5; cursor: default; }
.ck-radio { width: 20px; height: 20px; border-radius: 50%; border: 2px solid var(--m-gris); flex: none; margin-top: 2px; position: relative; }
.ck-op.on .ck-radio { border-color: var(--m-accion); }
.ck-op.on .ck-radio::after { content: ""; position: absolute; inset: 3px; border-radius: 50%; background: var(--m-accion); }
.ck-op-tx { flex: 1; min-width: 0; }
.ck-op-tx b { display: block; font-size: 16px; font-weight: 700; }
.ck-op-tx small { display: block; font-size: 14px; color: var(--m-suave); margin-top: 2px; }
.ck-op-tx em { display: block; font-style: normal; font-size: 14px; font-weight: 700; margin-top: 4px; }
.ck-op--suc { align-items: center; }
.ck-verde { color: var(--m-verde) !important; font-weight: 700; }
.ck-gris { color: var(--m-suave); }
.ck-sub { font-size: 15px; font-weight: 700; margin: 20px 0 10px; }
.ck-aviso { padding: 14px 16px; border-radius: 10px; background: var(--m-ocre-tinte); color: var(--m-tinta); font-size: 14px; }
.ck-lnk { color: var(--m-accion-txt); font-weight: 700; font-size: 14px; flex: none; text-decoration: none; }
.ck-lnk:hover { text-decoration: underline; }
.ck-cotiz {
  display: flex; align-items: center; gap: 8px; margin-top: 14px; padding: 12px 14px; border-radius: 10px;
  background: var(--m-verde-tinte); color: var(--m-tinta); font-size: 15px; font-weight: 600;
}
.ck-cotiz .v-icon { color: var(--m-verde); }
.ck-transf {
  margin: -2px 0 2px 32px; padding: 14px 16px; border-radius: 10px; background: var(--m-variante);
  display: flex; flex-direction: column; gap: 6px; font-size: 14px;
}
.ck-transf > div { display: flex; gap: 12px; align-items: baseline; flex-wrap: wrap; }
.ck-transf span { width: 60px; color: var(--m-suave); flex: none; }
.ck-transf p { margin: 6px 0 0; color: var(--m-suave); }

/* ---- resumen ---- */
.ck-res {
  position: sticky; top: 16px; background: var(--m-pieza); border-radius: 12px; border: 1px solid var(--m-linea2);
  padding: 20px; display: flex; flex-direction: column; gap: 14px; margin-top: 44px;
}
.ck-res-h { font-size: 17px; font-weight: 800; margin: 0; }
.ck-items { display: flex; flex-direction: column; gap: 12px; max-height: 260px; overflow: auto; }
.ck-it { display: flex; align-items: center; gap: 10px; font-size: 14px; }
.ck-foto { width: 44px; height: 44px; flex: none; border-radius: 8px; overflow: hidden; background: var(--m-variante); border: 1px solid var(--m-linea2); }
.ck-foto img { width: 100%; height: 100%; object-fit: contain; background: #fff; }
.ck-it-tx { flex: 1; min-width: 0; }
.ck-it-tx span { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.ck-it-tx small { color: var(--m-suave); }
.ck-it b { font-weight: 700; flex: none; }
.ck-filas { display: flex; flex-direction: column; gap: 8px; padding-top: 14px; border-top: 1px solid var(--m-linea2); font-size: 14px; }
.ck-filas > div { display: flex; justify-content: space-between; gap: 10px; }
.ck-filas > div > span:first-child { color: var(--m-suave); }
.ck-total { display: flex; justify-content: space-between; align-items: baseline; padding-top: 12px; border-top: 1px solid var(--m-linea2); }
.ck-total span { font-size: 16px; font-weight: 700; }
.ck-total b { font-size: 28px; font-weight: 800; letter-spacing: -0.01em; }
.ck-pie-h { display: none; }
.ck-confirmar[disabled] { opacity: 0.6; }
.ck-volver { text-align: center; font-size: 14px; font-weight: 600; color: var(--m-accion-txt); text-decoration: none; }
.ck-err {
  display: flex; gap: 8px; align-items: flex-start; padding: 10px 12px; border-radius: 10px;
  background: var(--m-rojo-tinte); color: var(--m-rojo); font-size: 14px; font-weight: 600;
}
.ck-err .v-icon { color: var(--m-rojo); flex: none; }
.ck-falta { font-size: 14px; color: var(--m-rojo); font-weight: 600; }

/* ---- celular ---- */
@media (max-width: 899px) {
  .ck { grid-template-columns: 1fr; gap: 0; padding-bottom: 150px; }
  .ck-h1 { font-size: 21px; }
  .ck-res {
    position: fixed; left: 0; right: 0; bottom: 0; top: auto; z-index: 40; margin: 0;
    border-radius: 16px 16px 0 0; border: 0; border-top: 1px solid var(--m-linea);
    box-shadow: 0 -6px 20px rgba(15, 23, 42, 0.1);
    padding: 12px 16px calc(12px + env(safe-area-inset-bottom, 0px)); gap: 10px;
    max-height: 80vh; overflow: auto;
  }
  .ck-res-h, .ck-filas, .ck-total, .ck-items, .ck-volver { display: none; }
  .ck-res.ver-items .ck-items, .ck-res.ver-items .ck-filas { display: flex; }
  .ck-pie-h { display: flex; justify-content: space-between; align-items: baseline; }
  .ck-pie-h b { font-size: 22px; font-weight: 800; }
}
@media (max-width: 599px) {
  .ck-abierto { padding: 16px; }
  .ck-cerrado { padding: 14px 16px; gap: 12px; }
  .ck-grid { grid-template-columns: 1fr; gap: 12px; }
  .ck-ops--dos { grid-template-columns: 1fr 1fr; gap: 8px; }
  .ck-ops--dos .ck-op { flex-direction: column; gap: 8px; padding: 12px; }
  .ck-ops--dos .ck-op.on { padding: 11px; }
  .ck-sig .ck-btn2 { width: 100%; }
  .ck-transf { margin-left: 0; }
}
</style>
