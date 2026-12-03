<!-- src/modules/shop/components/ShopGorroNavidad.vue
     Gorro de Papá Noel apoyado sobre el ícono del logo (modo navidad).
     Se ancla a .ml-logo-wide / .ml-logo-icon, que ya son position: relative. -->
<template>
  <svg
    class="xm-gorro"
    :class="{ 'xm-gorro--movil': movil }"
    viewBox="0 0 64 52"
    aria-hidden="true"
    focusable="false"
  >
    <!-- cuerpo -->
    <path d="M7 40 Q 13 12 38 6 Q 55 3 59 24 Q 51 15 43 18 Q 46 30 51 40 Z" fill="#d7262e" />
    <!-- sombra del pliegue -->
    <path d="M38 6 Q 55 3 59 24 Q 51 15 43 18 Q 42 11 38 6 Z" fill="#a8141b" />
    <!-- pompón -->
    <circle cx="58" cy="25" r="6" fill="#ffffff" />
    <circle cx="56.5" cy="23.5" r="2.2" fill="#eef2f7" />
    <!-- borde de piel -->
    <rect x="2" y="36" width="54" height="12" rx="6" fill="#ffffff" />
    <path d="M6 44 Q 29 47 52 44" stroke="#e3e8ef" stroke-width="2" fill="none" stroke-linecap="round" />
  </svg>
</template>

<script setup>
defineProps({ movil: { type: Boolean, default: false } });
</script>

<style scoped>
.xm-gorro {
  position: absolute;
  left: 0;
  top: -3px;
  width: 34px;
  height: auto;
  transform: rotate(-14deg);
  transform-origin: 30% 90%;
  pointer-events: none;
  filter: drop-shadow(0 2px 3px rgba(0, 0, 0, 0.35));
  z-index: 1;
}

.xm-gorro--movil {
  left: 1px;
  top: -3px;
  width: 28px;
}
</style>
