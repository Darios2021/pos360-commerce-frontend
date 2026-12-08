<!-- src/modules/shop/components/ShopCheckoutHeader.vue
     Header del checkout (rediseño 2026-12-08): solo el logo, "Compra segura" y la
     vuelta al carrito. Sin buscador ni categorías para no sacar al cliente del pago. -->
<template>
  <header class="ckh">
    <RouterLink to="/shop" class="ckh-logo" aria-label="Ir a la tienda">
      <img v-if="logo" :src="logo" :alt="nombre" />
      <span v-else>{{ nombre }}</span>
    </RouterLink>
    <div class="ckh-der">
      <span class="ckh-seg"><v-icon size="16">mdi-lock-outline</v-icon> Compra segura</span>
      <RouterLink to="/shop/cart" class="ckh-volver">Volver al carrito</RouterLink>
    </div>
  </header>
</template>

<script setup>
import { onMounted, ref } from "vue";
import { getShopBranding } from "@/modules/shop/service/shop.public.api";

const logo = ref("");
const nombre = ref("San Juan Tecnología");
onMounted(async () => {
  try {
    const b = await getShopBranding();
    if (b?.logo_url) logo.value = b.logo_url;
    if (b?.name) nombre.value = b.name;
  } catch {}
});
</script>

<style scoped>
.ckh {
  height: 64px;
  background: #054a8c;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 0 max(24px, calc((100vw - 1160px) / 2 + 24px));
  font-family: "Inter", system-ui, sans-serif;
}
.ckh-logo { display: flex; align-items: center; height: 44px; color: #fff; font-weight: 800; text-decoration: none; }
.ckh-logo img { height: 44px; width: auto; display: block; }
.ckh-der { display: flex; align-items: center; gap: 20px; }
.ckh-seg { display: inline-flex; align-items: center; gap: 6px; color: rgba(255, 255, 255, 0.85); font-size: 14px; }
.ckh-seg .v-icon { color: rgba(255, 255, 255, 0.85); }
.ckh-volver { color: #fff; font-size: 14px; font-weight: 600; text-decoration: none; }
.ckh-volver:hover { text-decoration: underline; }
@media (max-width: 599px) {
  .ckh { height: 56px; padding: 0 12px; }
  .ckh-logo img { height: 36px; }
  .ckh-seg { display: none; }
}
</style>
