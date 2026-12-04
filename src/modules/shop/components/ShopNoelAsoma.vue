<!-- src/modules/shop/components/ShopNoelAsoma.vue
     Modo navidad: Papá Noel con un regalo aparece en la esquina inferior
     derecha del banner al final de la secuencia (8,3 s: estrellas fugaces,
     fuegos y caída de los colgantes), entra con un salto, se balancea con
     saltitos y se vuelve a esconder; se repite cada 32 s.
     La figura es un render 3D elegido por el usuario, separado en dos capas
     del mismo tamaño (231x400, fondo transparente): el cuerpo
     (assets/navidad/noel-cuerpo.webp) y el antebrazo con la mano
     (noel-antebrazo.webp), que gira desde el codo para saludar de verdad.
     En el codo las capas se superponen: el giro va de -4° a 14° (más allá,
     hacia afuera, se nota la unión). El cuerpo respira y se balancea.
     Lo monta ShopNavidad dentro de su zona recortada: no recibe clics. -->
<template>
  <div class="xma" aria-hidden="true">
    <div class="xma-baila">
      <img :src="cuerpo" class="xma-cuerpo" alt="" draggable="false" />
      <img :src="antebrazo" class="xma-antebrazo" alt="" draggable="false" />
    </div>
  </div>
</template>

<script setup>
import cuerpo from "@/modules/shop/assets/navidad/noel-cuerpo.webp";
import antebrazo from "@/modules/shop/assets/navidad/noel-antebrazo.webp";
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

.xma-baila {
  position: relative;
  height: 100%;
  aspect-ratio: 231 / 400;
}

.xma img {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  user-select: none;
}

/* Saludo: el antebrazo gira desde el codo (86,7 % / 30,3 % de la imagen),
   tres vaivenes rápidos y una pausa corta, como una persona. */
.xma-antebrazo {
  transform-origin: 86.7% 30.3%;
  animation: xma-saluda 2.2s ease-in-out infinite;
}

@keyframes xma-saluda {
  0%   { transform: rotate(0deg); }
  12%  { transform: rotate(14deg); }
  24%  { transform: rotate(-4deg); }
  36%  { transform: rotate(13deg); }
  48%  { transform: rotate(-4deg); }
  60%  { transform: rotate(12deg); }
  72%  { transform: rotate(0deg); }
  100% { transform: rotate(0deg); }
}

/* El cuerpo respira (se estira apenas desde los pies). */
.xma-cuerpo {
  transform-origin: 50% 100%;
  animation: xma-respira 2.2s ease-in-out infinite;
}

@keyframes xma-respira {
  0%, 100% { transform: scale(1, 1); }
  50%      { transform: scale(1.012, 1.02); }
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
  animation: xma-baila 2.2s ease-in-out infinite;
}

@keyframes xma-baila {
  0%   { transform: rotate(-1.5deg) translateY(0); }
  50%  { transform: rotate(1.5deg) translateY(-3px); }
  100% { transform: rotate(-1.5deg) translateY(0); }
}

@media (max-width: 600px) {
  .xma { height: 130px; right: 4%; bottom: 4px; }
}

@media (prefers-reduced-motion: reduce) {
  .xma { display: none; }
}
</style>
