<!-- src/modules/shop/components/ShopGorroNavidad.vue
     Gorro de Papá Noel apoyado sobre el ícono del logo (modo navidad).
     El dibujo vive en assets/navidad/gorro.svg (degradés, textura de terciopelo
     y piel esponjosa con filtros SVG): como <img>, sus filtros no chocan con
     ids de la página. Se ancla a .ml-logo-wide / .ml-logo-icon, que ya son
     position: relative. -->
<template>
  <img
    :src="gorro"
    class="xm-gorro"
    :class="{ 'xm-gorro--movil': movil }"
    alt=""
    aria-hidden="true"
    draggable="false"
  />
</template>

<script setup>
import gorro from "@/modules/shop/assets/navidad/gorro.svg";

defineProps({ movil: { type: Boolean, default: false } });
</script>

<style scoped>
.xm-gorro {
  position: absolute;
  left: -3px;
  top: -12px;
  width: 38px;
  height: auto;
  transform: rotate(-12deg);
  transform-origin: 30% 90%;
  pointer-events: none;
  user-select: none;
  z-index: 1;
}

.xm-gorro--movil {
  left: -2px;
  top: -11px;
  width: 32px;
}
</style>
