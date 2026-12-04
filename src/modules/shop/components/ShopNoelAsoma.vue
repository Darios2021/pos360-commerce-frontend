<!-- src/modules/shop/components/ShopNoelAsoma.vue
     Modo navidad: Papá Noel con un regalo aparece en la esquina inferior
     derecha del banner al final de la secuencia (8,3 s: estrellas fugaces,
     fuegos y caída de los colgantes), entra con un salto, se balancea con
     saltitos y se vuelve a esconder; se repite cada 32 s.
     La figura es un render 3D (assets/navidad/papa-noel-regalo.webp, 231x400,
     fondo transparente), elegido por el usuario entre tres. Como es una
     imagen, se mueve la figura entera (no el brazo por separado).
     Lo monta ShopNavidad dentro de su zona recortada: no recibe clics. -->
<template>
  <div class="xma" aria-hidden="true">
    <img :src="figura" class="xma-baila" alt="" draggable="false" />
  </div>
</template>

<script setup>
import figura from "@/modules/shop/assets/navidad/papa-noel-regalo.webp";
</script>

<style scoped>
/* Entra al final de la secuencia (8,3 s, cuando ya cayeron los colgantes),
   se muestra entero y se balancea dando saltitos. Ciclo de 32 s, el
   mismo de las estrellas fugaces. */
.xma {
  position: absolute;
  right: 6%;
  bottom: 6px;
  height: 200px;
  pointer-events: none;
  transform: translateY(110%);
  animation: xma-asoma 32s ease-in-out infinite;
  animation-delay: 8.3s;
  filter: drop-shadow(0 6px 10px rgba(0, 0, 0, 0.4));
}

.xma img {
  display: block;
  height: 100%;
  width: auto;
  user-select: none;
}

/* Salto de entrada con rebote, unos 7 s a la vista y baja. */
@keyframes xma-asoma {
  0%    { transform: translateY(110%); }
  2%    { transform: translateY(-12%) rotate(-5deg); }
  2.9%  { transform: translateY(3%) rotate(3deg); }
  3.6%  { transform: translateY(-3%) rotate(-1deg); }
  4.2%  { transform: translateY(0) rotate(0); }
  23%   { transform: translateY(0) rotate(0); }
  24%   { transform: translateY(-6%) rotate(3deg); }
  26.5% { transform: translateY(110%) rotate(0); }
  100%  { transform: translateY(110%); }
}

/* Se balancea de lado a lado dando saltitos. */
.xma-baila {
  transform-origin: 50% 100%;
  animation: xma-baila 1.1s ease-in-out infinite;
}

@keyframes xma-baila {
  0%   { transform: rotate(-4deg) translateY(0); }
  25%  { transform: rotate(0deg) translateY(-7px); }
  50%  { transform: rotate(4deg) translateY(0); }
  75%  { transform: rotate(0deg) translateY(-7px); }
  100% { transform: rotate(-4deg) translateY(0); }
}

@media (max-width: 600px) {
  .xma { height: 130px; right: 4%; bottom: 4px; }
}

@media (prefers-reduced-motion: reduce) {
  .xma { display: none; }
}
</style>
