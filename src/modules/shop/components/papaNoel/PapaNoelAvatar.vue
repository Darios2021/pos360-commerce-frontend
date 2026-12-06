<!-- src/modules/shop/components/papaNoel/PapaNoelAvatar.vue
     Papá Noel sentado en su sillón, ilustrado en SVG con la terminación del gorro
     del modo navidad (terciopelo, piel esponjosa, sombras). Ids con prefijo "pnv-".
     Vive todo el tiempo: respira, parpadea al azar y mueve la cabeza. Cuando habla,
     la boca sigue el volumen de salida (prop `leerVolumen`, 0..1, suavizado) y mueve
     cejas y cabeza; cuando escucha, asiente o inclina la cabeza.
     La animación toca el DOM directo en requestAnimationFrame (sin re-render de Vue). -->
<template>
  <svg class="pnv" viewBox="0 0 400 500" role="img" aria-label="Papá Noel sentado en su sillón">
    <defs>
      <radialGradient id="pnv-rojo" cx="0.38" cy="0.3" r="0.85">
        <stop offset="0" stop-color="#ff4a3d" />
        <stop offset=".35" stop-color="#e3101c" />
        <stop offset=".75" stop-color="#a50a14" />
        <stop offset="1" stop-color="#6e050c" />
      </radialGradient>
      <linearGradient id="pnv-rojo-brazo" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#f0222c" />
        <stop offset=".6" stop-color="#b00c17" />
        <stop offset="1" stop-color="#76060e" />
      </linearGradient>
      <radialGradient id="pnv-sillon" cx="0.5" cy="0.35" r="0.8">
        <stop offset="0" stop-color="#3f6b3a" />
        <stop offset=".65" stop-color="#244a24" />
        <stop offset="1" stop-color="#132a14" />
      </radialGradient>
      <linearGradient id="pnv-madera" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#8a5a2b" />
        <stop offset="1" stop-color="#4a2c12" />
      </linearGradient>
      <radialGradient id="pnv-piel" cx="0.45" cy="0.4" r="0.7">
        <stop offset="0" stop-color="#ffe1cc" />
        <stop offset=".7" stop-color="#f6bfa0" />
        <stop offset="1" stop-color="#e29b7d" />
      </radialGradient>
      <radialGradient id="pnv-cachete" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stop-color="#ff7d7d" stop-opacity=".75" />
        <stop offset="1" stop-color="#ff7d7d" stop-opacity="0" />
      </radialGradient>
      <radialGradient id="pnv-nariz" cx="0.4" cy="0.35" r="0.7">
        <stop offset="0" stop-color="#ffb0a0" />
        <stop offset=".6" stop-color="#ef7f73" />
        <stop offset="1" stop-color="#c85a52" />
      </radialGradient>
      <radialGradient id="pnv-blanco" cx="0.4" cy="0.3" r="0.8">
        <stop offset="0" stop-color="#ffffff" />
        <stop offset=".7" stop-color="#f1f3f6" />
        <stop offset="1" stop-color="#cfd5de" />
      </radialGradient>
      <linearGradient id="pnv-bota" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#3a2a26" />
        <stop offset="1" stop-color="#110b0a" />
      </linearGradient>
      <linearGradient id="pnv-oro" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#fff1a8" />
        <stop offset=".5" stop-color="#e0b23c" />
        <stop offset="1" stop-color="#9c6d12" />
      </linearGradient>
      <!-- terciopelo: grano fino que oscurece apenas -->
      <filter id="pnv-terciopelo" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="3" result="g" />
        <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .18 0" result="gr" />
        <feComposite in="gr" in2="SourceGraphic" operator="in" result="gm" />
        <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="gm" /></feMerge>
      </filter>
      <!-- piel esponjosa: bordes desplazados con ruido -->
      <filter id="pnv-pelo" x="-15%" y="-15%" width="130%" height="130%">
        <feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="3" seed="7" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G" result="d" />
        <feGaussianBlur in="d" stdDeviation=".35" />
      </filter>
      <filter id="pnv-barba" x="-15%" y="-15%" width="130%" height="130%">
        <feTurbulence type="fractalNoise" baseFrequency=".05 .14" numOctaves="3" seed="11" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="12" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter id="pnv-sombra" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur in="SourceAlpha" stdDeviation="6" />
        <feOffset dy="6" />
        <feComponentTransfer><feFuncA type="linear" slope=".35" /></feComponentTransfer>
        <feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge>
      </filter>
    </defs>

    <!-- sombra en el piso -->
    <ellipse cx="200" cy="486" rx="175" ry="14" fill="#000" opacity=".35" />

    <!-- ── Sillón ── -->
    <g filter="url(#pnv-sombra)">
      <path d="M48 210 C40 80 110 30 200 30 C290 30 360 80 352 210 L352 400 L48 400 Z" fill="url(#pnv-sillon)" filter="url(#pnv-terciopelo)" />
      <path d="M78 205 C74 100 130 62 200 62 C270 62 326 100 322 205" fill="none" stroke="#0f220f" stroke-opacity=".35" stroke-width="3" />
      <g fill="url(#pnv-oro)">
        <circle cx="120" cy="92" r="4" /><circle cx="160" cy="72" r="4" /><circle cx="200" cy="66" r="4" />
        <circle cx="240" cy="72" r="4" /><circle cx="280" cy="92" r="4" />
      </g>
      <!-- patas -->
      <rect x="60" y="440" width="22" height="44" rx="6" fill="url(#pnv-madera)" />
      <rect x="318" y="440" width="22" height="44" rx="6" fill="url(#pnv-madera)" />
      <!-- asiento -->
      <path d="M40 380 Q200 350 360 380 L364 450 Q200 470 36 450 Z" fill="url(#pnv-sillon)" />
      <!-- brazos del sillón -->
      <path d="M18 250 Q14 214 48 212 Q86 212 86 250 L86 452 Q52 462 22 452 Z" fill="url(#pnv-sillon)" filter="url(#pnv-terciopelo)" />
      <path d="M382 250 Q386 214 352 212 Q314 212 314 250 L314 452 Q348 462 378 452 Z" fill="url(#pnv-sillon)" filter="url(#pnv-terciopelo)" />
      <ellipse cx="52" cy="226" rx="34" ry="16" fill="#4f7d48" opacity=".55" />
      <ellipse cx="348" cy="226" rx="34" ry="16" fill="#4f7d48" opacity=".55" />
    </g>

    <!-- ── Papá Noel ── -->
    <g ref="gCuerpo" class="pnv-cuerpo">
      <!-- piernas y botas -->
      <path d="M118 372 Q120 340 160 340 L196 342 L192 440 L140 440 Q118 438 118 410 Z" fill="url(#pnv-rojo)" filter="url(#pnv-terciopelo)" />
      <path d="M282 372 Q280 340 240 340 L204 342 L208 440 L260 440 Q282 438 282 410 Z" fill="url(#pnv-rojo)" filter="url(#pnv-terciopelo)" />
      <path d="M126 430 L192 430 L194 470 Q160 482 112 476 Q100 470 110 458 Q124 452 126 440 Z" fill="url(#pnv-bota)" />
      <path d="M274 430 L208 430 L206 470 Q240 482 288 476 Q300 470 290 458 Q276 452 274 440 Z" fill="url(#pnv-bota)" />
      <path d="M122 428 Q158 420 196 428 L196 442 Q158 436 122 442 Z" fill="url(#pnv-blanco)" filter="url(#pnv-pelo)" />
      <path d="M278 428 Q242 420 204 428 L204 442 Q242 436 278 442 Z" fill="url(#pnv-blanco)" filter="url(#pnv-pelo)" />

      <!-- torso (respira) -->
      <g ref="gTorso">
        <path d="M100 360 Q86 260 120 214 Q160 180 200 180 Q240 180 280 214 Q314 260 300 360 Q250 384 200 384 Q150 384 100 360 Z" fill="url(#pnv-rojo)" filter="url(#pnv-terciopelo)" />
        <!-- brillo de volumen -->
        <ellipse cx="160" cy="262" rx="40" ry="62" fill="#fff" opacity=".07" />
        <!-- franja de piel del frente -->
        <path d="M192 200 L208 200 L214 376 L186 376 Z" fill="url(#pnv-blanco)" filter="url(#pnv-pelo)" />
        <!-- cinturón -->
        <path d="M100 312 Q200 334 300 312 L302 340 Q200 362 98 340 Z" fill="#1d1414" />
        <path d="M100 314 Q200 336 300 314" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="2" />
        <rect x="178" y="314" width="44" height="34" rx="5" fill="none" stroke="url(#pnv-oro)" stroke-width="6" />
        <!-- botones -->
        <circle cx="200" cy="232" r="4.5" fill="url(#pnv-oro)" />
        <circle cx="200" cy="270" r="4.5" fill="url(#pnv-oro)" />
        <!-- brazos apoyados -->
        <path d="M118 222 Q78 250 84 312 Q88 350 128 360 L150 344 Q120 330 122 296 Q124 262 146 240 Z" fill="url(#pnv-rojo-brazo)" filter="url(#pnv-terciopelo)" />
        <path d="M282 222 Q322 250 316 312 Q312 350 272 360 L250 344 Q280 330 278 296 Q276 262 254 240 Z" fill="url(#pnv-rojo-brazo)" filter="url(#pnv-terciopelo)" />
        <path d="M116 338 Q132 330 154 342 L150 362 Q130 368 114 356 Z" fill="url(#pnv-blanco)" filter="url(#pnv-pelo)" />
        <path d="M284 338 Q268 330 246 342 L250 362 Q270 368 286 356 Z" fill="url(#pnv-blanco)" filter="url(#pnv-pelo)" />
        <!-- guantes -->
        <ellipse cx="160" cy="362" rx="20" ry="15" fill="#f4f4f2" stroke="#d6d6d2" stroke-width="1.5" />
        <ellipse cx="240" cy="362" rx="20" ry="15" fill="#f4f4f2" stroke="#d6d6d2" stroke-width="1.5" />
        <!-- hombros con piel -->
        <path d="M128 214 Q200 196 272 214 Q262 236 200 236 Q138 236 128 214 Z" fill="url(#pnv-blanco)" filter="url(#pnv-pelo)" opacity=".0" />
      </g>

      <!-- cabeza -->
      <g ref="gCabeza" class="pnv-cabeza">
        <!-- barba detrás -->
        <path d="M138 150 Q130 196 150 236 Q172 278 200 286 Q228 278 250 236 Q270 196 262 150 Q232 186 200 186 Q168 186 138 150 Z" fill="url(#pnv-blanco)" filter="url(#pnv-barba)" />
        <!-- orejas -->
        <ellipse cx="146" cy="128" rx="9" ry="14" fill="url(#pnv-piel)" />
        <ellipse cx="254" cy="128" rx="9" ry="14" fill="url(#pnv-piel)" />
        <!-- cara -->
        <ellipse cx="200" cy="128" rx="52" ry="54" fill="url(#pnv-piel)" />
        <ellipse cx="170" cy="146" rx="15" ry="10" fill="url(#pnv-cachete)" />
        <ellipse cx="230" cy="146" rx="15" ry="10" fill="url(#pnv-cachete)" />
        <!-- ojos -->
        <g ref="gOjos">
          <g class="pnv-ojo" transform="translate(180 124)">
            <ellipse rx="7.5" ry="8" fill="#fff" />
            <circle cx=".5" cy="1" r="4.6" fill="#3b2a22" />
            <circle cx="2" cy="-1" r="1.5" fill="#fff" />
          </g>
          <g class="pnv-ojo" transform="translate(220 124)">
            <ellipse rx="7.5" ry="8" fill="#fff" />
            <circle cx="-.5" cy="1" r="4.6" fill="#3b2a22" />
            <circle cx="1" cy="-1" r="1.5" fill="#fff" />
          </g>
        </g>
        <!-- párpados (parpadeo) -->
        <g ref="gParpados" fill="#f2b496">
          <ellipse cx="180" cy="124" rx="8.5" ry="9" transform="scale(1 0)" style="transform-origin: 180px 115px" />
          <ellipse cx="220" cy="124" rx="8.5" ry="9" transform="scale(1 0)" style="transform-origin: 220px 115px" />
        </g>
        <!-- anteojos -->
        <g fill="none" stroke="url(#pnv-oro)" stroke-width="2.4" opacity=".95">
          <circle cx="180" cy="126" r="12" /><circle cx="220" cy="126" r="12" />
          <path d="M192 124 Q200 119 208 124" />
          <path d="M168 124 L150 120" /><path d="M232 124 L250 120" />
        </g>
        <!-- cejas -->
        <g ref="gCejas" fill="url(#pnv-blanco)" filter="url(#pnv-pelo)">
          <path d="M164 106 Q178 94 194 104 Q180 102 166 110 Z" />
          <path d="M236 106 Q222 94 206 104 Q220 102 234 110 Z" />
        </g>
        <!-- boca (detrás del bigote) -->
        <g transform="translate(200 170)">
          <ellipse ref="elBoca" cx="0" cy="0" rx="13" ry="2" fill="#5a1414" />
          <ellipse ref="elLengua" cx="0" cy="3" rx="7" ry="0" fill="#d9545a" />
        </g>
        <!-- barba del frente y bigote -->
        <path d="M150 158 Q156 210 200 226 Q244 210 250 158 Q236 176 214 178 L186 178 Q164 176 150 158 Z" fill="url(#pnv-blanco)" filter="url(#pnv-barba)" opacity=".92" />
        <g ref="gBigote" fill="url(#pnv-blanco)" filter="url(#pnv-pelo)">
          <path d="M200 156 Q186 148 168 154 Q150 160 144 174 Q164 168 178 172 Q194 170 200 162 Z" />
          <path d="M200 156 Q214 148 232 154 Q250 160 256 174 Q236 168 222 172 Q206 170 200 162 Z" />
        </g>
        <!-- nariz -->
        <ellipse cx="200" cy="146" rx="11" ry="9.5" fill="url(#pnv-nariz)" />
        <ellipse cx="196" cy="142" rx="3.5" ry="2.5" fill="#fff" opacity=".5" />
        <!-- gorro -->
        <g>
          <path d="M146 92 Q150 30 214 22 Q268 18 296 64 Q310 92 318 120 Q300 104 286 84 Q262 56 252 92 Z" fill="url(#pnv-rojo)" filter="url(#pnv-terciopelo)" />
          <ellipse cx="160" cy="44" rx="0" ry="0" />
          <path d="M140 96 Q200 74 260 96 Q262 112 254 116 Q200 98 146 116 Q136 110 140 96 Z" fill="url(#pnv-blanco)" filter="url(#pnv-pelo)" />
          <circle ref="elPompon" cx="318" cy="124" r="15" fill="url(#pnv-blanco)" filter="url(#pnv-pelo)" />
        </g>
      </g>
    </g>
  </svg>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from "vue";

const props = defineProps({
  // "speaking" | "listening" | "idle"
  modo: { type: String, default: "idle" },
  // función que devuelve el volumen de salida 0..1 (se llama en cada cuadro)
  leerVolumen: { type: Function, default: null },
});

const gCuerpo = ref(null);
const gTorso = ref(null);
const gCabeza = ref(null);
const gParpados = ref(null);
const gCejas = ref(null);
const gBigote = ref(null);
const elBoca = ref(null);
const elLengua = ref(null);
const elPompon = ref(null);

const quieto =
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

let raf = 0;
let inicio = 0;
let boca = 0; // apertura suavizada 0..1
let cejas = 0;
let proximoParpadeo = 0;
let parpadeoHasta = 0;
let asiente = 0; // inicio del último asentimiento
let proximoAsentir = 0;
let inclinacion = 0; // inclinación suavizada al escuchar

function azar(a, b) {
  return a + Math.random() * (b - a);
}

function cuadro(ahora) {
  if (!inicio) {
    inicio = ahora;
    proximoParpadeo = ahora + azar(1500, 4000);
    proximoAsentir = ahora + azar(1500, 3000);
  }
  const t = (ahora - inicio) / 1000;
  const habla = props.modo === "speaking";
  const escucha = props.modo === "listening";

  // Volumen -> boca (ataque rápido, caída más lenta)
  let vol = 0;
  if (habla && props.leerVolumen) {
    try {
      vol = Math.min(1, Math.max(0, Number(props.leerVolumen()) || 0));
    } catch {
      vol = 0;
    }
  }
  const objetivo = habla ? Math.min(1, Math.pow(vol * 2.2, 0.8)) : 0;
  boca += (objetivo - boca) * (objetivo > boca ? 0.55 : 0.22);
  cejas += ((habla ? Math.min(1, vol * 2.5) : 0) - cejas) * 0.12;

  // Respiración
  const resp = Math.sin((t * 2 * Math.PI) / 3.8);
  gTorso.value?.setAttribute("transform", `translate(0 ${(-resp * 1.6).toFixed(2)}) translate(200 384) scale(${(1 + resp * 0.008).toFixed(4)} ${(1 + resp * 0.014).toFixed(4)}) translate(-200 -384)`);

  // Cabeza: vaivén suave + gestos
  let rot = Math.sin(t * 0.7) * 1.6 + Math.sin(t * 1.9) * 0.6;
  let dy = -resp * 1.8;
  if (habla) {
    rot += Math.sin(t * 3.1) * 1.8 * (0.4 + cejas);
    dy += -boca * 2.5;
  }
  inclinacion += ((escucha ? 6 : 0) - inclinacion) * 0.04;
  rot += inclinacion;
  if (escucha && ahora > proximoAsentir) {
    asiente = ahora;
    proximoAsentir = ahora + azar(2600, 5200);
  }
  const fa = (ahora - asiente) / 700;
  if (fa >= 0 && fa < 1) dy += Math.sin(fa * Math.PI * 2) * 4 * (1 - fa);
  gCabeza.value?.setAttribute("transform", `translate(0 ${dy.toFixed(2)}) rotate(${rot.toFixed(2)} 200 200)`);

  // Pompón que cuelga
  elPompon.value?.setAttribute("transform", `rotate(${(-rot * 1.4).toFixed(2)} 296 70)`);

  // Cejas
  gCejas.value?.setAttribute("transform", `translate(0 ${(-cejas * 6 + (escucha ? -1.5 : 0)).toFixed(2)})`);

  // Parpadeo
  if (ahora > proximoParpadeo) {
    parpadeoHasta = ahora + 150;
    proximoParpadeo = ahora + (Math.random() < 0.2 ? 260 : azar(2200, 6000)); // a veces doble
  }
  const cerrado = ahora < parpadeoHasta ? Math.sin(((parpadeoHasta - ahora) / 150) * Math.PI) : 0;
  const pp = gParpados.value?.children || [];
  for (const el of pp) el.setAttribute("transform", `scale(1 ${cerrado.toFixed(3)})`);

  // Boca y bigote
  elBoca.value?.setAttribute("ry", (2 + boca * 13).toFixed(2));
  elBoca.value?.setAttribute("rx", (13 - boca * 2).toFixed(2));
  elBoca.value?.setAttribute("cy", (boca * 6).toFixed(2));
  elLengua.value?.setAttribute("ry", (boca * 5).toFixed(2));
  elLengua.value?.setAttribute("cy", (3 + boca * 11).toFixed(2));
  gBigote.value?.setAttribute("transform", `translate(0 ${(-boca * 2).toFixed(2)})`);

  raf = requestAnimationFrame(cuadro);
}

onMounted(() => {
  if (quieto) return; // respeta "reducir movimiento": queda quieto
  raf = requestAnimationFrame(cuadro);
});

onBeforeUnmount(() => cancelAnimationFrame(raf));

watch(
  () => props.modo,
  (m) => {
    if (m === "listening") proximoAsentir = performance.now() + 600;
  }
);
</script>

<style scoped>
.pnv {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}
</style>
