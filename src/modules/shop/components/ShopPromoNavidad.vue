<!-- src/modules/shop/components/ShopPromoNavidad.vue
     Modo navidad: carrusel "Promos navideñas" con los últimos productos
     cargados (catálogo público sin búsqueda: la API ordena por product_id
     descendente, o sea, lo más nuevo primero). Usa el mismo carrusel que el
     resto de la home (ShopProductBlock). Solo se monta en modo navidad
     (utils/navidad.js); si la consulta falla o no hay productos, no se muestra. -->
<template>
  <ShopProductBlock
    v-if="items.length"
    title="Promos navideñas"
    subtitle="Lo último que llegó a la tienda"
    icon="mdi-gift-outline"
    :items="items"
  />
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
