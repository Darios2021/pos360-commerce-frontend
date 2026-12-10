<!-- src/modules/shop/components/ShopPromoNavidad.vue
     Modo navidad: carrusel "Promos navideñas" con los últimos productos
     de seguridad electrónica (categoría 11 y sus subcategorías; catálogo
     público sin búsqueda: la API ordena por product_id
     descendente, o sea, lo más nuevo primero). Usa el mismo carrusel que el
     resto de la home (ShopProductBlock): las tarjetas y las flechas no cambian,
     solo el marco. Diseño vigente (2026-12-04): "d", noche azul con estrellas
     y nieve que cae; el rojo anterior queda sin uso.
     El marco no recorta (sin overflow: hidden) para que las flechas queden
     afuera, como en los demás carruseles.
     Solo se monta en modo navidad (utils/navidad.js); si la consulta falla o
     no hay productos, no se muestra. -->
<template>
  <div v-if="items.length" class="xpn" :class="variante ? `xpn--${variante}` : ''">
    <!-- Alternativas en prueba (2026-12-04): ?navidad=a|b|c|d. Sin parámetro, el diseño actual. -->
    <div v-if="variante" class="xpn-deco" aria-hidden="true">
      <!-- A: caja de regalo, cinta roja cruzada y moño -->
      <template v-if="variante === 'a'">
        <span class="xpa-cinta-h"></span><span class="xpa-cinta-v"></span>
        <svg class="xpa-mono" viewBox="0 0 120 70"><g fill="#d4202c" stroke="#8a0f18" stroke-width="2">
          <path d="M60 35 C40 5 8 6 12 30 C15 48 45 42 60 35Z" /><path d="M60 35 C80 5 112 6 108 30 C105 48 75 42 60 35Z" />
          <path d="M56 36 L40 68 L50 64 L56 70 L60 38Z" /><path d="M64 36 L80 68 L70 64 L64 70 L60 38Z" />
          <circle cx="60" cy="35" r="9" /></g></svg>
      </template>
      <!-- B: guirnalda de luces sobre fondo claro -->
      <svg v-else-if="variante === 'b'" class="xpb-guirnalda" viewBox="0 0 1200 60" preserveAspectRatio="none">
        <path d="M0 8 Q75 46 150 8 T300 8 T450 8 T600 8 T750 8 T900 8 T1050 8 T1200 8" fill="none" stroke="#2c3e50" stroke-width="2" />
        <g v-for="(c, i) in LUCES" :key="i" :transform="`translate(${75 + i * 150} 27)`">
          <rect x="-4" y="-2" width="8" height="7" rx="1.5" fill="#2c3e50" />
          <ellipse cx="0" cy="14" rx="7" ry="11" :fill="c" class="xpb-luz" :style="{ animationDelay: `${i * 0.35}s` }" />
        </g>
      </svg>
      <!-- C: copos sobre crema y filete dorado -->
      <template v-else-if="variante === 'c'">
        <span class="xpc-filete"></span>
      </template>
      <!-- D: noche con estrellas y nieve al pie -->
      <template v-else-if="variante === 'd'">
        <!-- nieve que cae, todo sobre azul (pedido del usuario: sin franja blanca) -->
        <span class="xpd-copos xpd-copos--1"></span>
        <span class="xpd-copos xpd-copos--2"></span>
      </template>
    </div>

    <!-- estrellas blancas en la esquina -->
    <svg v-if="!variante" class="xpn-estrellas" viewBox="0 0 90 40" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="xpn-blanca" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#ffffff" /><stop offset=".6" stop-color="#ffffff" /><stop offset="1" stop-color="#e6e9ee" />
        </linearGradient>
      </defs>
      <g fill="url(#xpn-blanca)">
        <path transform="translate(20 22) scale(1.1)" d="M0 -9 L2.6 -2.9 L8.6 -2.8 L4.3 1.4 L5.3 7.3 L0 4.3 L-5.3 7.3 L-4.3 1.4 L-8.6 -2.8 L-2.6 -2.9 Z" />
        <path transform="translate(46 14) scale(.7)" d="M0 -9 L2.6 -2.9 L8.6 -2.8 L4.3 1.4 L5.3 7.3 L0 4.3 L-5.3 7.3 L-4.3 1.4 L-8.6 -2.8 L-2.6 -2.9 Z" />
        <path transform="translate(70 26) scale(.85)" d="M0 -9 L2.6 -2.9 L8.6 -2.8 L4.3 1.4 L5.3 7.3 L0 4.3 L-5.3 7.3 L-4.3 1.4 L-8.6 -2.8 L-2.6 -2.9 Z" />
      </g>
    </svg>

    <span v-if="variante === 'c'" class="xpc-etiqueta" aria-hidden="true">Navidad</span>
    <ShopProductBlock
      title="Promos navideñas"
      subtitle="Lo último que llegó a la tienda"
      icon="mdi-gift-outline"
      :items="items"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRoute } from "vue-router";
import { getCatalog } from "@/modules/shop/service/shop.public.api";
import ShopProductBlock from "@/modules/shop/components/ShopProductBlock.vue";

const CANTIDAD = 12;
// Solo seguridad electrónica (pedido del usuario, 2026-12-10): categoría 11
// SEGURIDAD ELECTRONICA con sus subcategorías (cámaras, alarmas, etc.).
const CATEGORIA_SEGURIDAD = 11;
const route = useRoute();
const variante = computed(() => {
  const v = String(route.query.navidad || "").toLowerCase();
  // "d" (noche azul con nieve) es el diseño elegido por el usuario el 2026-12-04;
  // a, b y c quedan para comparar con ?navidad=.
  return ["a", "b", "c", "d"].includes(v) ? v : "d";
});
const LUCES = ["#e53935", "#f5b301", "#2e9d5b", "#1488d1", "#e53935", "#f5b301", "#2e9d5b", "#1488d1"];
const items = ref([]);

onMounted(async () => {
  try {
    const r = await getCatalog({
      category_id: CATEGORIA_SEGURIDAD,
      include_children: 1,
      page: 1,
      limit: CANTIDAD,
      sort: "newest",
    });
    items.value = Array.isArray(r?.items) ? r.items : [];
  } catch (e) {
    // bloque decorativo: si falla, no aparece
    console.warn("[ShopPromoNavidad] no se pudieron cargar los productos:", e?.message || e);
    items.value = [];
  }
});
</script>

<style scoped>
/* Rojo navidad oscuro con nieve sutil; borde, textos y estrellas en blanco (contraste). */
.xpn {
  position: relative;
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.55);
  background-color: #8a0f18;
  background-image:
    radial-gradient(circle at 20% 30%, rgba(255, 255, 255, 0.22) 0 1px, transparent 1.6px),
    radial-gradient(circle at 70% 65%, rgba(255, 255, 255, 0.16) 0 1px, transparent 1.6px),
    radial-gradient(circle at 45% 85%, rgba(255, 255, 255, 0.12) 0 0.8px, transparent 1.3px),
    radial-gradient(ellipse at 50% 0%, #b3141f 0%, rgba(138, 15, 24, 0) 70%);
  background-size: 58px 58px, 41px 41px, 29px 29px, 100% 100%;
  box-shadow: 0 4px 16px rgba(70, 4, 10, 0.25), inset 0 0 0 4px rgba(255, 255, 255, 0.12);
}

.xpn :deep(.spb) {
  background: transparent;
  border: 0;
  box-shadow: none;
}

.xpn :deep(.spb-title) {
  color: #ffffff;
  font-size: 21px;
  font-weight: 700;
  letter-spacing: 0.01em;
}

.xpn :deep(.spb-subtitle) {
  color: #ffffff;
}

.xpn :deep(.spb-icon--mdi) {
  color: #ffffff;
}

.xpn :deep(.spb-dot) {
  background: rgba(255, 255, 255, 0.45);
}

.xpn :deep(.spb-dot.is-active) {
  background: #ffffff;
}

.xpn-estrellas {
  position: absolute;
  top: 10px;
  right: 86px;
  width: 90px;
  height: 40px;
  pointer-events: none;
  z-index: 1;
}

@media (max-width: 600px) {
  .xpn :deep(.spb-title) {
    font-size: 18px;
  }
  /* En el teléfono las estrellas chocaban con los puntos del carrusel. */
  .xpn-estrellas {
    display: none;
  }
}

/* ===================== Alternativas (2026-12-04) ===================== */
.xpn-deco { position: absolute; inset: 0; border-radius: inherit; overflow: hidden; pointer-events: none; z-index: 0; }
.xpn--a :deep(.spb), .xpn--b :deep(.spb), .xpn--c :deep(.spb), .xpn--d :deep(.spb) { position: relative; z-index: 1; }

/* A · Caja de regalo: azul de la marca, cinta roja cruzada con moño */
.xpn--a { background: linear-gradient(160deg, #0b4f8f 0%, #062a52 100%); border: 0; box-shadow: 0 10px 28px rgba(6, 31, 59, 0.3); }
.xpa-cinta-h { position: absolute; left: 0; right: 0; top: 0; height: 76px;
  background: linear-gradient(180deg, #c8192a 0%, #a3121f 100%); box-shadow: inset 0 -3px 0 rgba(0,0,0,.15); }
.xpa-cinta-v { position: absolute; top: 0; bottom: 0; left: 86px; width: 34px;
  background: linear-gradient(90deg, #a3121f, #c8192a 50%, #a3121f); opacity: .9; }
.xpa-mono { position: absolute; left: 43px; top: 6px; width: 120px; height: 70px; filter: drop-shadow(0 4px 6px rgba(0,0,0,.35)); }
.xpn--a :deep(.spb-head__left) { padding-left: 120px; }
.xpn--a :deep(.spb-icon--mdi) { display: none; }

/* B · Guirnalda: fondo claro, luces de colores que titilan */
.xpn--b { background: linear-gradient(180deg, #fff7ec 0%, #ffffff 60%); border: 2px solid #f1dfc4; box-shadow: 0 8px 24px rgba(120, 70, 10, 0.12); }
.xpb-guirnalda { position: absolute; left: 0; top: 0; width: 100%; height: 60px; }
.xpb-luz { animation: xpb-titila 2.8s ease-in-out infinite; }
@keyframes xpb-titila { 0%, 100% { opacity: 1; } 50% { opacity: .45; } }
.xpn--b :deep(.spb-head) { padding-top: 46px; }
.xpn--b :deep(.spb-title) { color: #a3121f; font-size: 26px; }
.xpn--b :deep(.spb-subtitle), .xpn--b :deep(.spb-icon--mdi) { color: #4a3a2a; }
.xpn--b :deep(.spb-dot) { background: rgba(163, 18, 31, .3); }
.xpn--b :deep(.spb-dot.is-active) { background: #a3121f; }

/* C · Etiqueta: crema con copos, filete dorado arriba y etiqueta roja colgando */
.xpn--c { border: 0; background-color: #fbf5ea;
  background-image: radial-gradient(circle, rgba(200, 160, 90, .22) 1.4px, transparent 1.8px);
  background-size: 26px 26px; box-shadow: 0 8px 24px rgba(90, 60, 20, 0.12); }
.xpc-filete { position: absolute; left: 0; right: 0; top: 0; height: 6px; background: linear-gradient(90deg, #b8862b, #f0cf7a, #b8862b); }
.xpc-etiqueta { position: absolute; z-index: 2; top: -14px; right: 120px; padding: 18px 16px 10px; min-width: 92px; text-align: center;
  background: #c8192a; color: #fff; font-weight: 700; font-size: 15px; letter-spacing: .1em; text-transform: uppercase;
  clip-path: polygon(0 18%, 50% 0, 100% 18%, 100% 100%, 0 100%); border-radius: 0 0 8px 8px;
  box-shadow: 0 6px 12px rgba(0,0,0,.2); transform: rotate(4deg); }
.xpn--c :deep(.spb-title) { color: #16202e; font-size: 26px; }
.xpn--c :deep(.spb-subtitle) { color: #6a5a40; }
.xpn--c :deep(.spb-icon--mdi) { color: #c8192a; }
.xpn--c :deep(.spb-dot) { background: rgba(22, 32, 46, .25); }
.xpn--c :deep(.spb-dot.is-active) { background: #c8192a; }

/* D · Noche: cielo azul noche con estrellas y nieve al pie de las tarjetas */
.xpn--d { border: 0; background: linear-gradient(180deg, #071c2f 0%, #0b3a6a 100%); box-shadow: 0 10px 28px rgba(7, 28, 47, 0.35); }
.xpd-cielo { position: absolute; inset: 0;
  background-image:
    radial-gradient(circle at 12% 20%, #fff 0 1.2px, transparent 2px), radial-gradient(circle at 34% 8%, #fff 0 1px, transparent 1.6px),
    radial-gradient(circle at 58% 16%, #fff 0 1.4px, transparent 2.2px), radial-gradient(circle at 82% 10%, #fff 0 1px, transparent 1.6px),
    radial-gradient(circle at 70% 26%, rgba(255,255,255,.7) 0 1px, transparent 1.6px), radial-gradient(circle at 24% 30%, rgba(255,255,255,.6) 0 1px, transparent 1.6px); }
.xpd-copos { position: absolute; inset: -200px 0 0 0;
  background-image:
    radial-gradient(circle at 10% 20%, rgba(255,255,255,.9) 0 2px, transparent 2.6px),
    radial-gradient(circle at 40% 60%, rgba(255,255,255,.7) 0 1.6px, transparent 2.2px),
    radial-gradient(circle at 75% 35%, rgba(255,255,255,.8) 0 2.2px, transparent 2.8px),
    radial-gradient(circle at 60% 85%, rgba(255,255,255,.6) 0 1.4px, transparent 2px);
  background-size: 120px 140px; animation: xpd-cae 14s linear infinite; }
.xpd-copos--2 { background-size: 190px 140px; opacity: .55; animation-duration: 22s; filter: blur(.6px); }
@keyframes xpd-cae { from { transform: translateY(0); } to { transform: translateY(140px); } }
/* Cabecera más grande y toda en blanco (pedido del usuario, 2026-12-04). */
.xpn--d :deep(.spb-title) { color: #fff; font-size: 32px; line-height: 1.15; }
.xpn--d :deep(.spb-subtitle) { color: #fff; font-size: 18px; margin-top: 2px; }
.xpn--d :deep(.spb-icon--mdi) { color: #fff; font-size: 34px !important; width: 34px; height: 34px; }
.xpn--d :deep(.spb-dot) { background: rgba(255,255,255,.45); width: 12px; height: 12px; }
.xpn--d :deep(.spb-dot.is-active) { background: #fff; }
.xpn--d .xpn-estrellas { width: 126px; height: 56px; top: 12px; right: 112px; }

@media (prefers-reduced-motion: reduce) { .xpb-luz, .xpd-copos { animation: none; } }

@media (max-width: 600px) {
  .xpa-cinta-v { left: 30px; width: 22px; }
  .xpa-cinta-h { height: 70px; }
  .xpa-mono { left: 6px; top: 8px; width: 70px; height: 42px; }
  .xpn--a :deep(.spb-head__left) { padding-left: 62px; }
  .xpb-guirnalda { height: 40px; }
  .xpn--b :deep(.spb-head) { padding-top: 34px; }
  .xpn--b :deep(.spb-title), .xpn--c :deep(.spb-title) { font-size: 21px; }
  .xpc-etiqueta { right: 14px; top: -10px; min-width: 70px; font-size: 12px; padding: 14px 10px 8px; }
  .xpn--d .xpn-estrellas { display: none; }
  .xpn--d :deep(.spb-title) { font-size: 24px; }
  .xpn--d :deep(.spb-subtitle) { font-size: 16px; }
  .xpn--d :deep(.spb-icon--mdi) { font-size: 28px !important; width: 28px; height: 28px; }
}
</style>
