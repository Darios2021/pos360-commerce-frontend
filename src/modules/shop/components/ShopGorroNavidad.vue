<!-- src/modules/shop/components/ShopGorroNavidad.vue
     Gorro de Papá Noel sobre el ícono del logo (modo navidad). Espera escondido
     arriba y cae sobre el logo con rebote cuando estallan los fuegos
     artificiales (utils/navidad.js: alEstallido), junto con los colgantes.
     El dibujo vive en assets/navidad/gorro.svg (degradés, textura de terciopelo
     y piel esponjosa con filtros SVG): como <img>, sus filtros no chocan con
     ids de la página. Se ancla a .ml-logo-wide / .ml-logo-icon, que ya son
     position: relative. -->
<template>
  <img
    :src="gorro"
    class="xm-gorro"
    :class="{ 'xm-gorro--movil': movil, 'xm-gorro--puesto': puesto }"
    alt=""
    aria-hidden="true"
    draggable="false"
  />
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import gorro from "@/modules/shop/assets/navidad/gorro.svg";
import { alEstallido } from "@/modules/shop/utils/navidad";

defineProps({ movil: { type: Boolean, default: false } });

const puesto = ref(false);
let cancelar = null;

onMounted(() => {
  cancelar = alEstallido(() => (puesto.value = true));
});

onBeforeUnmount(() => cancelar?.());
</script>

<style scoped>
.xm-gorro {
  position: absolute;
  left: -6px;
  top: -19px;
  width: 52px;
  height: auto;
  transform: translateY(-140px) rotate(-30deg);
  opacity: 0;
  transform-origin: 30% 90%;
  pointer-events: none;
  user-select: none;
  z-index: 1;
}

.xm-gorro--puesto {
  animation: xm-gorro-cae 1.1s cubic-bezier(0.3, 0, 0.4, 1) forwards;
}

/* Cae girando, rebota sobre el logo y queda inclinado. */
@keyframes xm-gorro-cae {
  0%   { transform: translateY(-140px) rotate(-30deg); opacity: 0; }
  15%  { opacity: 1; }
  60%  { transform: translateY(4px) rotate(-6deg); opacity: 1; }
  78%  { transform: translateY(-8px) rotate(-16deg); }
  90%  { transform: translateY(1px) rotate(-10deg); }
  100% { transform: translateY(0) rotate(-12deg); opacity: 1; }
}

.xm-gorro--movil {
  left: -4px;
  top: -15px;
  width: 40px;
}

@media (prefers-reduced-motion: reduce) {
  .xm-gorro,
  .xm-gorro--puesto {
    animation: none;
    transform: rotate(-12deg);
    opacity: 1;
  }
}
</style>
