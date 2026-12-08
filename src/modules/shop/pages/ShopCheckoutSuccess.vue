<!-- src/modules/shop/pages/ShopCheckoutSuccess.vue -->
<!-- ✅ COPY-PASTE FINAL COMPLETO
     - PDF REAL (jsPDF) ✅
     - Compartir compra (Web Share + fallback copiar) ✅
     - WhatsApp ✅
     - ✅ Maps: card limpia + botón con icono + mini preview (NO feo / no gigante)
     - ✅ FIX: preview producto NO se estira en desktop
     REQUIERE: npm i jspdf
-->

<template>
  <div class="ok-page">
    <!-- Banda verde: confirmación y número de pedido -->
    <section class="ok-banda">
      <div class="ok-banda-in">
        <span class="ok-check"><v-icon size="30">mdi-check</v-icon></span>
        <div>
          <h1>Compra confirmada</h1>
          <p>
            <template v-if="receipt.order_id">Pedido N° {{ receipt.order_id }}<template v-if="receipt.code"> · código {{ receipt.code }}</template>. </template>
            Te mandamos el comprobante por mail<template v-if="receipt.buyer_email"> a {{ receipt.buyer_email }}</template>.
          </p>
        </div>
      </div>
    </section>

    <div class="ok-cuerpo">
      <div class="ok-col">
        <div v-if="isPartial" class="ok-pz ok-parcial">
          <b>Comprobante limitado</b>
          <p>Este enlace trae solo el código del pedido. Pedile al comprador el enlace completo o escribinos por WhatsApp.</p>
        </div>

        <!-- Qué sigue: depende del medio de pago y la entrega -->
        <section class="ok-pz">
          <h2>Qué sigue</h2>
          <ol class="ok-pasos">
            <li v-for="(p, i) in pasos" :key="i" :class="{ hecho: p.hecho }">
              <span class="ok-n"><v-icon v-if="p.hecho" size="16">mdi-check</v-icon><template v-else>{{ i + 1 }}</template></span>
              <div>
                <b>{{ p.t }}</b>
                <small v-if="p.d">{{ p.d }}</small>
                <div v-if="p.alias" class="ok-alias">
                  <span>Alias <b>{{ p.alias }}</b></span>
                  <button type="button" class="ok-lnk" @click="copiarAlias(p.alias)">{{ aliasCopiado ? "Copiado" : "Copiar" }}</button>
                </div>
                <a v-if="p.wa" class="ok-lnk" :href="whatsAppLink" target="_blank" rel="noopener">Mandar comprobante por WhatsApp</a>
              </div>
            </li>
          </ol>
        </section>

        <!-- Dónde retirar / a dónde llega -->
        <section v-if="isPickup" class="ok-pz">
          <h2>Dónde retirar</h2>
          <div class="ok-suc">
            <b>{{ receipt.pickup_branch_name || "Sucursal" }}</b>
            <span v-if="receipt.pickup_address">{{ receipt.pickup_address }}</span>
            <span v-if="receipt.pickup_hours">Horario: {{ receipt.pickup_hours }}</span>
            <span v-if="receipt.pickup_phone">Teléfono: {{ receipt.pickup_phone }}</span>
            <a v-if="pickupMapLink" class="ok-lnk" :href="pickupMapLink" target="_blank" rel="noopener">Cómo llegar</a>
          </div>
          <a v-if="pickupMapEmbedSrc" class="ok-mapa" :href="pickupMapLink" target="_blank" rel="noopener">
            <iframe :src="pickupMapEmbedSrc" loading="eager" referrerpolicy="no-referrer-when-downgrade" :title="`Mapa ${receipt.pickup_branch_name || ''}`" />
          </a>
        </section>
        <section v-else class="ok-pz">
          <h2>A dónde llega</h2>
          <div class="ok-suc"><span>{{ receipt.shipping_address || "Sin dato" }}</span></div>
        </section>
      </div>

      <div class="ok-col">
        <!-- Lo que compró -->
        <section class="ok-pz">
          <h2>Tu compra</h2>
          <div v-if="!safeItems.length" class="ok-gris">
            {{ isPartial ? "El detalle no viene en este enlace." : "No hay productos para mostrar." }}
          </div>
          <div v-else class="ok-items">
            <div v-for="(it, idx) in safeItems" :key="idx" class="ok-it">
              <div class="ok-foto">
                <img v-if="it.image_url || it.image || it.cover_url" :src="it.image_url || it.image || it.cover_url" :alt="it.name || ''" />
              </div>
              <div class="ok-it-tx">
                <span>{{ it.name || "Producto" }}</span>
                <small>{{ toNum(it.qty, 0) }} u. × $ {{ fmtMoney(unitPrice(it)) }}</small>
              </div>
              <b class="m-num">$ {{ fmtMoney(lineTotal(it)) }}</b>
            </div>
          </div>
          <div class="ok-filas">
            <div><span>Subtotal</span><span class="m-num">$ {{ fmtMoney(subtotalComputed) }}</span></div>
            <div>
              <span>{{ isPickup ? "Retiro" : "Envío" }}</span>
              <span v-if="Number(shippingComputed) === 0" class="ok-verde">Gratis</span>
              <span v-else class="m-num">$ {{ fmtMoney(shippingComputed) }}</span>
            </div>
            <div><span>Pago</span><span>{{ receipt.payment_label || "Sin dato" }}</span></div>
          </div>
          <div class="ok-total"><span>Total</span><b class="m-num">$ {{ fmtMoney(totalComputed) }}</b></div>
        </section>

        <button type="button" class="m-btn" @click="goHome">Seguir comprando</button>
        <div class="ok-acc">
          <button type="button" class="ok-lnk" :disabled="pdfLoading" @click="downloadPdf">
            <v-icon size="18">mdi-download</v-icon> Descargar comprobante
          </button>
          <button type="button" class="ok-lnk" @click="sharePurchase">
            <v-icon size="18">mdi-share-variant</v-icon> Compartir
          </button>
          <a class="ok-lnk" :href="whatsAppLink" target="_blank" rel="noopener">
            <v-icon size="18">mdi-whatsapp</v-icon> Ayuda por WhatsApp
          </a>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { decodeReceiptToken, encodeReceiptToken } from "@/modules/shop/utils/receiptToken";
import { loadReceiptLocal, loadLastReceipt, saveReceiptLocal } from "@/modules/shop/utils/receiptStorage";
import httpPublic from "@/app/api/httpPublic";
import { getBranches, getShopPaymentConfig } from "@/modules/shop/service/shop.public.api";

const route = useRoute();
const router = useRouter();

const pdfLoading = ref(false);
const hydrationSource = ref(""); // 'token' | 'local' | 'session' | 'last' | 'partial'
const isPartial = ref(false);    // true si solo tenemos código/order_id sin items

// Mapa de la sucursal elegida, con los datos que viajan en el comprobante.
// Sin coordenadas no se dibuja (antes mostraba Rivadavia para cualquier sucursal).
const pickupCoords = computed(() => {
  const lat = Number(receipt.value.pickup_lat);
  const lng = Number(receipt.value.pickup_lng);
  return Number.isFinite(lat) && Number.isFinite(lng) && (lat || lng) ? `${lat},${lng}` : "";
});
const pickupMapLink = computed(() => {
  if (receipt.value.pickup_maps_url) return receipt.value.pickup_maps_url;
  if (pickupCoords.value) return `https://www.google.com/maps/search/?api=1&query=${pickupCoords.value}`;
  return "";
});
const pickupMapEmbedSrc = computed(() =>
  pickupCoords.value ? `https://www.google.com/maps?q=${pickupCoords.value}&z=16&output=embed` : ""
);

const receipt = ref({
  order_id: null,
  code: null,
  created_at: null,
  created_at_fmt: null,

  status_label: "Pago pendiente",
  status_color: "info",

  payment_method: null,
  payment_label: null,

  fulfillment_type: "pickup",
  pickup_branch_name: "",
  shipping_address: null,

  items: [],
  subtotal: 0,
  shipping_total: 0,
  total: 0,
});

function fmtMoney(v) {
  return new Intl.NumberFormat("es-AR").format(Math.round(Number(v || 0)));
}

function toNum(v, d = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : d;
}

function unitPrice(it) {
  return (
    toNum(it.unit_price, NaN) ||
    toNum(it.price, NaN) ||
    toNum(it.price_list, NaN) ||
    toNum(it.price_discount, NaN) ||
    0
  );
}

function lineTotal(it) {
  return unitPrice(it) * toNum(it.qty, 0);
}

function safeParseJSON(s) {
  try {
    return JSON.parse(s);
  } catch {
    return null;
  }
}

function formatDateTime(v) {
  if (!v) return "";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return String(v);
  return d.toLocaleString("es-AR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

const isPickup = computed(() => String(receipt.value.fulfillment_type || "").toLowerCase() === "pickup");
const safeItems = computed(() => (Array.isArray(receipt.value.items) ? receipt.value.items : []));

const subtotalComputed = computed(() => {
  const s = toNum(receipt.value.subtotal, NaN);
  if (Number.isFinite(s) && s > 0) return s;
  return safeItems.value.reduce((acc, it) => acc + lineTotal(it), 0);
});

const shippingComputed = computed(() => {
  const sh = toNum(receipt.value.shipping_total, NaN);
  return Number.isFinite(sh) ? sh : 0;
});

const totalComputed = computed(() => {
  const t = toNum(receipt.value.total, NaN);
  if (Number.isFinite(t) && t > 0) return t;
  return subtotalComputed.value + shippingComputed.value;
});

const shareLink = computed(() => {
  // Reutilizamos la URL actual si vino con token (ya es compartible y autocontenida).
  // Si no, construimos una con order_id + code + (token si tenemos receipt).
  if (route.query.t) {
    return `${window.location.origin}${route.fullPath}`;
  }

  const oid = receipt.value.order_id;
  const code = receipt.value.code;

  const base = `${window.location.origin}/shop/checkout/success`;
  const q = new URLSearchParams();
  if (oid) q.set("o", String(oid));
  if (code) q.set("c", String(code));

  // Intentamos generar token con lo que tenemos para que el link sea autocontenido
  try {
    if (receipt.value && (receipt.value.items?.length || receipt.value.total)) {
      const t = encodeReceiptToken(receipt.value);
      if (t) q.set("t", t);
    }
  } catch {}

  const qs = q.toString();
  return qs ? `${base}?${qs}` : base;
});

const whatsAppLink = computed(() => {
  const phone = "5492644392150";
  const oid = receipt.value.order_id ? `Pedido #${receipt.value.order_id}` : "Pedido";
  const code = receipt.value.code ? ` (código ${receipt.value.code})` : "";
  const total = totalComputed.value ? ` Total $${fmtMoney(totalComputed.value)}.` : "";
  const msg = encodeURIComponent(`Hola! ${oid}${code}.${total} ¿Me ayudan con mi compra?`);
  return `https://wa.me/${phone}?text=${msg}`;
});

function goHome() {
  router.push("/shop");
}

async function copyShareLink() {
  try {
    await navigator.clipboard.writeText(shareLink.value);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = shareLink.value;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
  }
}

async function sharePurchase() {
  const title = "Compra San Juan Tecnología";
  const text = receipt.value.order_id
    ? `Pedido #${receipt.value.order_id}${receipt.value.code ? ` (código ${receipt.value.code})` : ""}`
    : "Compra confirmada";
  const url = shareLink.value;

  try {
    if (navigator.share) {
      await navigator.share({ title, text, url });
      return;
    }
  } catch {
    // user cancel
  }

  await copyShareLink();
}

/* =========================
   ✅ PDF REAL (jsPDF)
   ========================= */
async function downloadPdf() {
  if (pdfLoading.value) return;
  pdfLoading.value = true;

  try {
    const mod = await import("jspdf");
    const jsPDF = mod.jsPDF || mod.default;

    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const margin = 14;
    let y = 16;

    const line = (yy) => {
      doc.setDrawColor(230, 230, 230);
      doc.setLineWidth(0.3);
      doc.line(margin, yy, pageW - margin, yy);
    };

    const wrapText = (text, maxWidthMm) => doc.splitTextToSize(String(text || ""), maxWidthMm);

    const ensureSpace = (needed = 12) => {
      if (y + needed > pageH - margin) {
        doc.addPage();
        y = 16;
      }
    };

    const addTitle = (t) => {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.text(t, margin, y);
      y += 7;
    };

    const addSmall = (t) => {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      const lines = wrapText(t, pageW - margin * 2);
      doc.text(lines, margin, y);
      y += lines.length * 5;
    };

    const kv = (k, v) => {
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.text(String(k), margin, y);
      doc.setFont("helvetica", "bold");
      doc.text(String(v ?? "—"), margin + 55, y);
      doc.setFont("helvetica", "normal");
      y += 5.5;
    };

    addTitle("Comprobante de compra");
    addSmall("San Juan Tecnología · comprobante generado automáticamente.");

    line(y);
    y += 6;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Datos del pedido", margin, y);
    y += 7;

    kv("ID de pedido", receipt.value.order_id || "—");
    kv("Código", receipt.value.code || "—");
    kv("Fecha", receipt.value.created_at_fmt || "—");
    kv("Método de pago", receipt.value.payment_label || "—");
    if (receipt.value.status_label) kv("Estado", receipt.value.status_label);

    y += 2;
    line(y);
    y += 6;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Entrega", margin, y);
    y += 7;

    if (isPickup.value) {
      kv("Tipo", "Retiro en sucursal");
      kv("Sucursal", receipt.value.pickup_branch_name || "—");
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      if (receipt.value.pickup_address) {
        const addrLines = wrapText(`Dirección: ${receipt.value.pickup_address}`, pageW - margin * 2);
        doc.text(addrLines, margin, y);
        y += addrLines.length * 5;
      }
    } else {
      kv("Tipo", "Envío a domicilio");
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      const addrLines = wrapText(`Dirección: ${receipt.value.shipping_address || "—"}`, pageW - margin * 2);
      doc.text(addrLines, margin, y);
      y += addrLines.length * 5;
    }

    y += 1;
    line(y);
    y += 6;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Productos", margin, y);
    y += 7;

    const colNameW = pageW - margin * 2 - 18 - 30 - 30;
    const startX = margin;
    const xQty = startX + colNameW;
    const xUnit = xQty + 18;
    const xTot = xUnit + 30;

    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text("Producto", startX, y);
    doc.text("Cant.", xQty, y, { align: "right" });
    doc.text("Unit.", xUnit, y, { align: "right" });
    doc.text("Total", xTot, y, { align: "right" });
    y += 4;
    line(y);
    y += 5;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);

    const items = safeItems.value.length ? safeItems.value : [];
    if (!items.length) {
      doc.text("No hay productos para mostrar.", margin, y);
      y += 6;
    } else {
      for (const it of items) {
        ensureSpace(14);

        const name = String(it.name || "Producto");
        const qty = toNum(it.qty, 0);
        const unit = unitPrice(it);
        const tot = lineTotal(it);

        const nameLines = wrapText(name, colNameW);
        const rowH = Math.max(6, nameLines.length * 5);

        doc.text(nameLines, startX, y);
        doc.text(String(qty), xQty, y, { align: "right" });
        doc.text(`$ ${fmtMoney(unit)}`, xUnit, y, { align: "right" });
        doc.text(`$ ${fmtMoney(tot)}`, xTot, y, { align: "right" });

        y += rowH;
        doc.setDrawColor(240, 240, 240);
        doc.setLineWidth(0.2);
        doc.line(margin, y - 1, pageW - margin, y - 1);
      }
      y += 2;
    }

    ensureSpace(20);
    y += 2;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("Totales", margin, y);
    y += 7;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text("Subtotal", pageW - margin - 60, y);
    doc.setFont("helvetica", "bold");
    doc.text(`$ ${fmtMoney(subtotalComputed.value)}`, pageW - margin, y, { align: "right" });
    y += 6;

    doc.setFont("helvetica", "normal");
    doc.text("Envío", pageW - margin - 60, y);
    doc.setFont("helvetica", "bold");
    doc.text(
      shippingComputed.value === 0 ? "Gratis" : `$ ${fmtMoney(shippingComputed.value)}`,
      pageW - margin,
      y,
      { align: "right" }
    );
    y += 7;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("TOTAL", pageW - margin - 60, y);
    doc.text(`$ ${fmtMoney(totalComputed.value)}`, pageW - margin, y, { align: "right" });
    y += 10;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    const foot = wrapText(
      `Link de compra: ${shareLink.value}${isPickup.value && pickupMapLink.value ? `\nMapa: ${pickupMapLink.value}` : ""}\nSi necesitás ayuda, escribinos por WhatsApp.`,
      pageW - margin * 2
    );
    doc.text(foot, margin, pageH - margin);

    const oid = receipt.value.order_id || "pedido";
    const code = receipt.value.code ? `-${receipt.value.code}` : "";
    doc.save(`comprobante-${oid}${code}.pdf`);
  } catch (e) {
    console.error("[CHECKOUT_SUCCESS] PDF failed", e);
    window.print();
  } finally {
    pdfLoading.value = false;
  }
}

/**
 * Hidratación multi-fuente con prioridad:
 *   1) Token de URL (?t=...)        → autocontenido, compartible.
 *   2) Query order_id/code + localStorage (TTL 30d) → mismo dispositivo.
 *   3) sessionStorage legacy (shop_last_receipt) → último pedido.
 *   4) Último guardado en localStorage (loadLastReceipt).
 *   5) Fallback parcial: solo order_id/code de la URL → modo "limitado".
 */
function hydrateFromQueryOrStorage() {
  // Acepta tanto las claves nuevas (o, c, t) como las viejas (order_id, code) por compat
  const qOrderId = route.query.o
    ? Number(route.query.o)
    : route.query.order_id
    ? Number(route.query.order_id)
    : null;

  const qCode = route.query.c
    ? String(route.query.c)
    : route.query.code
    ? String(route.query.code)
    : null;

  const qToken = route.query.t ? String(route.query.t) : "";

  let resolved = null;
  let source = "";

  // 1) Token URL
  if (qToken) {
    const fromToken = decodeReceiptToken(qToken);
    if (fromToken && (fromToken.order_id || fromToken.code || fromToken.items)) {
      resolved = fromToken;
      source = "token";
      // Aprovechamos para guardar en local así futuras visitas sin token funcionan
      try {
        saveReceiptLocal(fromToken);
      } catch {}
    }
  }

  // 2) localStorage por order_id/code
  if (!resolved) {
    const fromLocal = loadReceiptLocal({ order_id: qOrderId, code: qCode });
    if (fromLocal) {
      resolved = fromLocal;
      source = "local";
    }
  }

  // 3) sessionStorage legacy
  if (!resolved) {
    try {
      const raw = sessionStorage.getItem("shop_last_receipt");
      const stored = raw ? safeParseJSON(raw) : null;
      if (stored && (stored.order_id || stored.items?.length)) {
        // Solo usar si los IDs no contradicen la URL (evita mostrar pedido equivocado)
        const matchesOid = !qOrderId || String(stored.order_id) === String(qOrderId);
        const matchesCode = !qCode || String(stored.code) === String(qCode);
        if (matchesOid && matchesCode) {
          resolved = stored;
          source = "session";
        }
      }
    } catch {}
  }

  // 4) Último guardado en localStorage (sin filtros)
  if (!resolved && !qOrderId && !qCode) {
    const last = loadLastReceipt();
    if (last) {
      resolved = last;
      source = "last";
    }
  }

  // 5) Fallback parcial: solo tenemos order_id/code de la URL
  if (!resolved && (qOrderId || qCode)) {
    resolved = {
      order_id: qOrderId,
      code: qCode,
      items: [],
      total: 0,
      subtotal: 0,
      shipping_total: 0,
      payment_label: "",
      fulfillment_type: "pickup",
    };
    source = "partial";
    isPartial.value = true;
  }

  if (!resolved) {
    // Sin nada — mostramos el receipt default
    hydrationSource.value = "";
    return;
  }

  const merged = { ...receipt.value, ...resolved };

  if (qOrderId) merged.order_id = qOrderId;
  if (qCode) merged.code = qCode;

  if (!merged.payment_label) {
    const code = String(merged.payment_method || "").toLowerCase();
    if (code === "mercadopago" || code === "mercado_pago") merged.payment_label = "Mercado Pago";
    else if (code === "transfer") merged.payment_label = "Transferencia";
    else if (code === "cash") merged.payment_label = "Efectivo";
    else if (code === "credit_sjt") merged.payment_label = "Crédito San Juan Tecnología";
    else if (code === "seller") merged.payment_label = "Acordar pago con el vendedor";
    else merged.payment_label = "A coordinar";
  }

  merged.created_at_fmt = formatDateTime(merged.created_at);
  receipt.value = merged;
  hydrationSource.value = source;
}

/**
 * Fallback opcional: si solo tenemos order_id+code y no items, intentamos al backend.
 * Endpoint público esperado: GET /ecom/checkout/receipt/:order_id?code=:code
 * Si no existe (404), no rompe nada: nos quedamos en modo parcial.
 */
async function tryFetchReceiptFromBackend() {
  if (!isPartial.value) return;
  const oid = receipt.value.order_id;
  const code = receipt.value.code;
  if (!oid && !code) return;

  try {
    const params = {};
    if (code) params.code = code;
    const path = oid ? `/ecom/checkout/receipt/${oid}` : `/ecom/checkout/receipt`;
    const { data } = await httpPublic.get(path, { params });

    if (!data || typeof data !== "object") return;

    const fetched = data.receipt || data;
    if (!fetched || (!fetched.order_id && !fetched.code)) return;

    fetched.created_at_fmt = formatDateTime(fetched.created_at);
    receipt.value = { ...receipt.value, ...fetched };
    isPartial.value = false;
    hydrationSource.value = "backend";

    // Cachear localmente para próximas visitas
    try {
      saveReceiptLocal(fetched);
    } catch {}
  } catch (e) {
    // 404 esperado si el endpoint aún no existe — no es un error fatal
    if (e?.response?.status !== 404) {
      console.warn("[checkout/success] backend receipt fetch failed", e?.message || e);
    }
  }
}

// Comprobantes viejos (o sin datos de la sucursal): se completan con /public/branches
async function completarSucursal() {
  const r = receipt.value;
  if (String(r.fulfillment_type || "pickup") !== "pickup" || r.pickup_address) return;
  if (!r.pickup_branch_id && !r.pickup_branch_name) return;
  try {
    const list = await getBranches();
    const nombre = String(r.pickup_branch_name || "").trim().toLowerCase();
    const b = list.find((x) =>
      r.pickup_branch_id ? Number(x.id) === Number(r.pickup_branch_id) : String(x.name || "").trim().toLowerCase() === nombre
    );
    if (!b) return;
    receipt.value = {
      ...receipt.value,
      pickup_branch_name: r.pickup_branch_name || b.name,
      pickup_address: b.address || null,
      pickup_phone: b.phone || null,
      pickup_hours: b.hours || null,
      pickup_maps_url: b.maps_url || null,
      pickup_lat: b.latitude != null ? Number(b.latitude) : null,
      pickup_lng: b.longitude != null ? Number(b.longitude) : null,
    };
  } catch {}
}

// "Qué sigue" según el medio de pago y la entrega
const transfer = ref({});
const aliasCopiado = ref(false);
async function copiarAlias(t) {
  try { await navigator.clipboard.writeText(String(t || "")); aliasCopiado.value = true; setTimeout(() => (aliasCopiado.value = false), 2000); } catch {}
}
const pasos = computed(() => {
  const r = receipt.value;
  const pago = String(r.payment_method || "").toLowerCase();
  const suc = r.pickup_branch_name || "la sucursal";
  const total = `$ ${fmtMoney(totalComputed.value)}`;
  const final = isPickup.value
    ? { t: `Retirás en ${suc}`, d: "Te avisamos por WhatsApp cuando esté listo." }
    : { t: "Te lo enviamos", d: r.shipping_address ? `A ${r.shipping_address}.` : "" };
  const preparamos = { t: "Preparamos tu pedido", d: "Te avisamos por WhatsApp cuando esté listo." };
  if (pago === "transfer") {
    return [
      { t: `Transferí ${total}`, d: transfer.value.bank ? `${transfer.value.bank}${transfer.value.holder ? ", a nombre de " + transfer.value.holder : ""}.` : "", alias: transfer.value.alias || "" },
      { t: "Mandanos el comprobante", d: "El pedido se confirma al acreditarse la transferencia.", wa: true },
      final,
    ];
  }
  if (pago === "mercadopago" || pago === "mercado_pago") {
    return [{ t: "Pago con Mercado Pago", d: "Si todavía figura pendiente, la acreditación puede demorar unos minutos.", hecho: true }, preparamos, final];
  }
  if (pago === "cash") {
    return [preparamos, { ...final, d: isPickup.value ? `Pagás ${total} en efectivo al retirar.` : `Pagás ${total} en efectivo al recibirlo.` }];
  }
  if (pago === "credit_sjt") {
    return [{ t: `Acercate a ${suc} para el crédito`, d: "Ahí te explican los requisitos y las cuotas." }, preparamos, final];
  }
  return [preparamos, final];
});

onMounted(async () => {
  getShopPaymentConfig().then((c) => { transfer.value = c?.transfer || {}; }).catch(() => {});
  hydrateFromQueryOrStorage();
  // Si quedamos en modo parcial, intentamos completar via backend (opcional)
  await tryFetchReceiptFromBackend();
  await completarSucursal();
});
</script>

<style scoped>
.ok-page { font-family: "Inter", system-ui, sans-serif; color: var(--m-tinta); padding-bottom: 40px; }
.ok-banda { background: var(--m-verde); color: #fff; }
.ok-banda-in { max-width: 1080px; margin: 0 auto; padding: 32px 24px; display: flex; gap: 18px; align-items: center; }
.ok-check { width: 56px; height: 56px; border-radius: 50%; background: #fff; display: grid; place-items: center; flex: none; }
.ok-check .v-icon { color: var(--m-verde); }
.ok-banda h1 { font-size: 28px; font-weight: 800; margin: 0 0 4px; letter-spacing: -0.01em; }
.ok-banda p { margin: 0; font-size: 16px; opacity: 0.95; }
.ok-cuerpo { max-width: 1080px; margin: 0 auto; padding: 24px; display: grid; grid-template-columns: 1fr 1fr; gap: 20px; align-items: start; }
.ok-col { display: flex; flex-direction: column; gap: 16px; min-width: 0; }
.ok-pz { background: var(--m-pieza); border: 1px solid var(--m-linea2); border-radius: 12px; padding: 20px; }
.ok-pz h2 { font-size: 18px; font-weight: 800; margin: 0 0 14px; }
.ok-parcial { background: var(--m-accion-tinte); border-color: var(--m-accion-hover); }
.ok-parcial p { margin: 4px 0 0; font-size: 14px; color: var(--m-suave); }
.ok-pasos { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 14px; }
.ok-pasos li { display: flex; gap: 12px; align-items: flex-start; font-size: 15px; }
.ok-pasos li b { display: block; font-weight: 600; }
.ok-pasos li small { display: block; font-size: 14px; color: var(--m-suave); margin-top: 2px; }
.ok-n { width: 26px; height: 26px; border-radius: 50%; flex: none; display: grid; place-items: center; font-size: 13px; font-weight: 800; border: 2px solid var(--m-accion); color: var(--m-accion-txt); }
.ok-pasos li.hecho .ok-n { background: var(--m-verde); border-color: var(--m-verde); color: #fff; }
.ok-pasos li.hecho .ok-n .v-icon { color: #fff; }
.ok-alias { display: flex; gap: 12px; align-items: baseline; margin-top: 6px; padding: 8px 12px; border-radius: 8px; background: var(--m-variante); font-size: 14px; }
.ok-lnk { display: inline-flex; align-items: center; gap: 6px; color: var(--m-accion-txt); font-size: 15px; font-weight: 700; text-decoration: none; margin-top: 4px; }
.ok-lnk .v-icon { color: var(--m-accion-txt); }
.ok-lnk:hover { text-decoration: underline; }
.ok-suc { display: flex; flex-direction: column; gap: 4px; font-size: 15px; }
.ok-suc span { color: var(--m-suave); }
.ok-mapa { display: block; margin-top: 14px; height: 200px; border-radius: 10px; overflow: hidden; border: 1px solid var(--m-linea2); }
.ok-mapa iframe { width: 100%; height: 100%; border: 0; pointer-events: none; }
.ok-items { display: flex; flex-direction: column; gap: 12px; }
.ok-it { display: flex; gap: 12px; align-items: center; font-size: 14px; }
.ok-foto { width: 52px; height: 52px; border-radius: 10px; overflow: hidden; flex: none; background: var(--m-variante); border: 1px solid var(--m-linea2); }
.ok-foto img { width: 100%; height: 100%; object-fit: contain; background: #fff; display: block; }
.ok-it-tx { flex: 1; min-width: 0; }
.ok-it-tx span { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; font-weight: 600; }
.ok-it-tx small { color: var(--m-suave); }
.ok-it b { font-weight: 700; flex: none; }
.ok-filas { display: flex; flex-direction: column; gap: 8px; margin-top: 16px; padding-top: 14px; border-top: 1px solid var(--m-linea2); font-size: 14px; }
.ok-filas > div { display: flex; justify-content: space-between; gap: 12px; }
.ok-filas > div > span:first-child { color: var(--m-suave); }
.ok-total { display: flex; justify-content: space-between; align-items: baseline; margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--m-linea2); }
.ok-total span { font-weight: 700; font-size: 16px; }
.ok-total b { font-size: 26px; font-weight: 800; }
.ok-verde { color: var(--m-verde); font-weight: 700; }
.ok-gris { color: var(--m-suave); font-size: 14px; }
.ok-acc { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px 22px; }
@media (max-width: 799px) {
  .ok-banda-in { padding: 24px 16px; align-items: flex-start; }
  .ok-banda h1 { font-size: 24px; }
  .ok-banda p { font-size: 15px; }
  .ok-cuerpo { grid-template-columns: 1fr; padding: 16px 12px; gap: 16px; }
  .ok-pz { padding: 16px; }
  .ok-acc { flex-direction: column; align-items: center; }
}
</style>
