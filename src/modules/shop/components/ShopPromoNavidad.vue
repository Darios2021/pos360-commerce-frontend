<!-- src/modules/shop/components/ShopPromoNavidad.vue
     Modo navidad: carrusel "Promos navideñas" con los últimos productos
     cargados (catálogo público sin búsqueda: la API ordena por product_id
     descendente, o sea, lo más nuevo primero). Usa el mismo carrusel que el
     resto de la home (ShopProductBlock): las tarjetas y las flechas no cambian,
     solo el marco. Diseño elegido por el usuario entre tres: fondo rojo
     oscuro con nieve sutil, textos, borde y tres estrellas en blanco.
     El marco no recorta (sin overflow: hidden) para que las flechas queden
     afuera, como en los demás carruseles.
     Solo se monta en modo navidad (utils/navidad.js); si la consulta falla o
     no hay productos, no se muestra. -->
<template>
  <div v-if="items.length" class="xpn">
    <!-- estrellas blancas en la esquina -->
    <svg class="xpn-estrellas" viewBox="0 0 90 40" aria-hidden="true" focusable="false">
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
</style>
