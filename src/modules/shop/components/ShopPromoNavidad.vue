<!-- src/modules/shop/components/ShopPromoNavidad.vue
     Modo navidad: carrusel "Promos navideñas", con marco rojo, franja de
     bastón de caramelo y colgantes dorados, con los últimos productos
     cargados (catálogo público sin búsqueda: la API ordena por product_id
     descendente, o sea, lo más nuevo primero). Usa el mismo carrusel que el
     resto de la home (ShopProductBlock). Solo se monta en modo navidad
     (utils/navidad.js); si la consulta falla o no hay productos, no se muestra. -->
<template>
  <div v-if="items.length" class="xpn">
    <!-- franja de bastón de caramelo -->
    <div class="xpn-franja" aria-hidden="true"></div>

    <!-- colgantes dorados en la esquina (ids con prefijo xpn-) -->
    <svg class="xpn-colgantes" viewBox="0 0 120 70" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="xpn-oro" cx=".35" cy=".3" r=".8">
          <stop offset="0" stop-color="#fff4b8" /><stop offset=".4" stop-color="#f2b705" /><stop offset="1" stop-color="#8a5a00" />
        </radialGradient>
        <linearGradient id="xpn-oroLin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#fff4b8" /><stop offset=".5" stop-color="#f2b705" /><stop offset="1" stop-color="#8a5a00" />
        </linearGradient>
      </defs>
      <g class="xpn-c xpn-c--1">
        <line x1="18" y1="0" x2="18" y2="30" stroke="#c9a24a" stroke-width="1" />
        <rect x="15" y="29" width="6" height="4" rx="1" fill="#c9a24a" />
        <circle cx="18" cy="42" r="10" fill="url(#xpn-oro)" />
        <ellipse cx="14.5" cy="38" rx="3" ry="2" fill="#fff" opacity=".7" />
      </g>
      <g class="xpn-c xpn-c--2">
        <line x1="58" y1="0" x2="58" y2="16" stroke="#c9a24a" stroke-width="1" />
        <path d="M58 16 L62.2 25.8 L72.6 26.1 L64.5 32.6 L67.3 42.8 L58 36.8 L48.7 42.8 L51.5 32.6 L43.4 26.1 L53.8 25.8 Z" fill="url(#xpn-oroLin)" />
        <path d="M58 16 L58 30 L62.2 25.8 Z" fill="#fff6c8" opacity=".8" />
      </g>
      <g class="xpn-c xpn-c--3">
        <line x1="96" y1="0" x2="96" y2="22" stroke="#c9a24a" stroke-width="1" />
        <rect x="93" y="21" width="6" height="4" rx="1" fill="#c9a24a" />
        <circle cx="96" cy="33" r="8" fill="url(#xpn-oro)" />
        <ellipse cx="93" cy="30" rx="2.4" ry="1.6" fill="#fff" opacity=".7" />
      </g>
    </svg>

    <ShopProductBlock
      title="Promos navideñas"
      subtitle="Lo último que llegó a la tienda"
      icon="mdi-gift-outline"
      :items="items"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { getCatalog } from "@/modules/shop/service/shop.public.api";
import ShopProductBlock from "@/modules/shop/components/ShopProductBlock.vue";

const CANTIDAD = 12;
const items = ref([]);

onMounted(async () => {
  try {
    const r = await getCatalog({ page: 1, limit: CANTIDAD, sort: "newest" });
    items.value = Array.isArray(r?.items) ? r.items : [];
  } catch (e) {
    // bloque decorativo: si falla, no aparece
    console.warn("[ShopPromoNavidad] no se pudieron cargar los productos:", e?.message || e);
    items.value = [];
  }
});
</script>

<style scoped>
/* Marco navideño: borde rojo, franja de bastón de caramelo arriba, fondo
   apenas rosado y colgantes dorados en la esquina. Los productos no cambian. */
.xpn {
  position: relative;
  border: 2px solid #d7262e;
  border-radius: 14px;
  overflow: hidden;
  background: linear-gradient(180deg, #fff1f1 0, #ffffff 110px);
  box-shadow: 0 2px 10px rgba(167, 20, 27, 0.12);
}

.xpn-franja {
  height: 8px;
  background: repeating-linear-gradient(-45deg, #d7262e 0 10px, #ffffff 10px 20px);
}

.xpn :deep(.spb) {
  background: transparent;
  border: 0;
  box-shadow: none;
}

.xpn :deep(.spb-title) {
  color: #b3141c;
  font-weight: 700;
}

.xpn :deep(.spb-icon--mdi) {
  color: #d7262e;
}

.xpn-colgantes {
  position: absolute;
  top: 8px;
  right: 96px;
  width: 120px;
  height: 70px;
  pointer-events: none;
  z-index: 2;
}

.xpn-c {
  transform-box: view-box;
  animation: xpn-vaiven 3.2s ease-in-out infinite alternate;
}
.xpn-c--1 { transform-origin: 18px 0; animation-delay: -0.6s; }
.xpn-c--2 { transform-origin: 58px 0; animation-duration: 3.8s; }
.xpn-c--3 { transform-origin: 96px 0; animation-delay: -1.4s; animation-duration: 2.9s; }

@keyframes xpn-vaiven {
  from { transform: rotate(-6deg); }
  to   { transform: rotate(6deg); }
}

@media (max-width: 600px) {
  .xpn-colgantes { right: 64px; width: 84px; height: 49px; }
}

@media (prefers-reduced-motion: reduce) {
  .xpn-c { animation: none; }
}
</style>
