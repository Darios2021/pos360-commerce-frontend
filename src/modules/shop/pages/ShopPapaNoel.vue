<!-- src/modules/shop/pages/ShopPapaNoel.vue
     /shop/papa-noel: un chico habla por voz con Papá Noel (agente de ElevenLabs)
     y al final la página arma la carta con los regalos que pidió.
     - La clave de ElevenLabs no viaja: la API da una signed URL por charla.
     - Primero la pantalla del adulto (es la vista, no un modal). El micrófono y la
       sesión arrancan recién con el botón.
     - No se guarda nada en servidores propios: nombre y regalos viven en esta
       pestaña; la carta (PDF) se genera en el navegador.
     - En desarrollo, ?simular=1 recorre la charla llamando a las mismas
       herramientas que usa el agente, sin micrófono ni ElevenLabs. -->
<template>
  <div class="pn">
    <!-- ── 1. Pantalla del adulto ── -->
    <section v-if="paso === 'adulto'" class="pn-hoja">
      <div class="pn-cabeza">
        <div class="pn-figura-chica">
          <video v-if="conVideo" :src="video" muted loop playsinline autoplay disablepictureinpicture></video>
          <img v-else :src="animacion" alt="" draggable="false" />
        </div>
        <div>
          <h1 class="pn-titulo">Hablá con Papá Noel</h1>
          <p class="pn-bajada">
            El chico le cuenta qué quiere para Navidad y Papá Noel le responde con su voz. Al terminar,
            la página arma la carta con los regalos que pidió para descargarla o imprimirla.
          </p>
        </div>
      </div>

      <div class="pn-aviso">
        <h2 class="pn-aviso-titulo">Para el adulto que acompaña</h2>
        <ul>
          <li>La charla dura hasta 4 minutos y usa el micrófono de este dispositivo.</li>
          <li>
            La voz se envía a ElevenLabs, un servicio externo que la procesa para que Papá Noel responda.
            Está configurado sin retención: no guarda grabaciones ni transcripciones de la charla.
          </li>
          <li>Esta tienda no guarda nada. La carta se arma en este dispositivo.</li>
          <li>Papá Noel no pide datos personales. Si algo no te gusta, tocá "Terminar la charla".</li>
        </ul>
      </div>

      <label class="pn-check">
        <input v-model="adultoConfirma" type="checkbox" />
        <span>Soy una persona adulta y acompaño al chico durante la charla.</span>
      </label>

      <p v-if="noDisponible" class="pn-error">Papá Noel está descansando. Probá de nuevo más tarde.</p>
      <p v-if="error" class="pn-error" role="alert">{{ error }}</p>

      <button class="pn-btn" :disabled="!adultoConfirma || noDisponible || iniciando" @click="empezar">
        {{ iniciando ? "Conectando con el Polo Norte..." : "Empezar la charla" }}
      </button>
      <p class="pn-nota">El navegador va a pedir permiso para usar el micrófono.</p>
    </section>

    <!-- ── 2. Charla ── -->
    <section v-else-if="paso === 'hablando'" class="pn-hoja pn-charla">
      <div class="pn-escenario" :class="{ 'pn-escenario--habla': modo === 'speaking' }">
        <div class="pn-halo"></div>
        <video
          v-if="conVideo"
          ref="elVideo"
          class="pn-figura"
          :src="video"
          muted
          loop
          playsinline
          disablepictureinpicture
        ></video>
        <img v-else :src="animacion" class="pn-figura" alt="" draggable="false" />
      </div>

      <p class="pn-estado" aria-live="polite">
        <template v-if="!conectado">Conectando con el Polo Norte...</template>
        <template v-else-if="modo === 'speaking'">Papá Noel está hablando</template>
        <template v-else>Papá Noel te escucha. ¡Hablá!</template>
      </p>
      <p class="pn-reloj" :class="{ 'pn-reloj--poco': restante <= 60 }">
        {{ restante <= 60 ? `Quedan ${restante} segundos` : `Quedan ${relojTexto}` }}
      </p>

      <div class="pn-lista">
        <h2 class="pn-lista-titulo">En la carta</h2>
        <p v-if="!carta.nombre && !carta.pedidos.length" class="pn-vacio">Acá van apareciendo los regalos que pide.</p>
        <p v-if="carta.nombre" class="pn-de">De: {{ carta.nombre }}</p>
        <ul>
          <li v-for="p in carta.pedidos" :key="p">{{ p }}</li>
        </ul>
      </div>

      <button class="pn-btn pn-btn--claro" @click="terminar">Terminar la charla</button>
    </section>

    <!-- ── 3. Carta ── -->
    <section v-else class="pn-hoja pn-fin">
      <h1 class="pn-titulo">La carta está lista</h1>
      <p class="pn-bajada">Podés corregirla antes de descargarla.</p>
      <p v-if="error" class="pn-error" role="alert">{{ error }}</p>

      <article class="pn-carta" aria-label="Carta a Papá Noel">
        <img :src="gorro" class="pn-carta-gorro" alt="" />
        <h2 class="pn-carta-titulo">Querido Papá Noel:</h2>
        <p class="pn-carta-texto">
          <template v-if="carta.nombre">Me llamo {{ carta.nombre }} y esta Navidad me gustaría pedirte:</template>
          <template v-else>Esta Navidad me gustaría pedirte:</template>
        </p>
        <ul class="pn-carta-lista">
          <li v-for="(p, i) in carta.pedidos" :key="p">
            <span>{{ p }}</span>
            <button class="pn-quitar" :aria-label="`Quitar ${p}`" @click="carta.pedidos.splice(i, 1)">Quitar</button>
          </li>
          <li v-if="!carta.pedidos.length" class="pn-carta-vacia">Todavía no hay regalos anotados.</li>
        </ul>
        <p class="pn-carta-texto">Gracias por escucharme. Te mando un abrazo grande a vos, a los duendes y a los renos.</p>
        <p class="pn-carta-firma">{{ carta.nombre ? `Con cariño, ${carta.nombre}` : "Con cariño," }}</p>
        <p class="pn-carta-fecha">{{ fecha }}</p>
      </article>

      <div class="pn-editar">
        <label class="pn-campo">
          <span>Nombre</span>
          <input v-model="nombreEditable" maxlength="30" placeholder="Nombre del chico" @change="fijarNombre" />
        </label>
        <form class="pn-agregar" @submit.prevent="agregar">
          <label class="pn-campo">
            <span>Agregar un regalo</span>
            <input v-model="nuevo" maxlength="80" placeholder="Por ejemplo: una pelota" />
          </label>
          <button type="submit" class="pn-lnk" :disabled="!nuevo.trim()">Agregar</button>
        </form>
      </div>

      <button class="pn-btn" :disabled="armando" @click="descargar">
        {{ armando ? "Armando la carta..." : "Descargar la carta (PDF)" }}
      </button>
      <div class="pn-enlaces">
        <button class="pn-lnk" :disabled="armando" @click="imprimir">Imprimir</button>
        <button class="pn-lnk" @click="otraVez">Hablar otra vez</button>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount, watch, nextTick } from "vue";
import { useRoute } from "vue-router";
import video from "@/modules/shop/assets/navidad/papa-noel-saluda.webm";
import animacion from "@/modules/shop/assets/navidad/papa-noel-saluda.webp";
import gorro from "@/modules/shop/assets/navidad/gorro.svg";
import { getPapaNoelEstado, pedirSesionPapaNoel } from "@/modules/shop/service/shop.public.api";
import {
  crearHerramientas,
  crearPdfCarta,
  fechaCarta,
  limpiarNombre,
  nombreArchivoCarta,
} from "@/modules/shop/utils/papaNoelCarta";

const DURACION_SEG = 240; // igual que max_duration_seconds del agente
const CORTE_SEG = DURACION_SEG + 15; // respaldo por si el agente no corta

// Mismo criterio que ShopNoelEsquina: en Safari e iOS el VP9 con alfa sale con fondo.
const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
const esSafari = /safari/i.test(ua) && !/chrome|chromium|crios|android|edg/i.test(ua);
const esIOS =
  /iphone|ipad|ipod/i.test(ua) ||
  (typeof navigator !== "undefined" && navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const conVideo =
  !esSafari &&
  !esIOS &&
  typeof document !== "undefined" &&
  !!document.createElement("video").canPlayType?.('video/webm; codecs="vp9"');

const route = useRoute();
const paso = ref("adulto"); // adulto | hablando | carta
const adultoConfirma = ref(false);
const noDisponible = ref(false);
const iniciando = ref(false);
const conectado = ref(false);
const modo = ref("listening");
const error = ref("");
const restante = ref(DURACION_SEG);
const armando = ref(false);
const elVideo = ref(null);
const nombreEditable = ref("");
const nuevo = ref("");
const fecha = fechaCarta();

const carta = reactive({ nombre: "", pedidos: [] });
const herramientas = crearHerramientas(carta);

let sesion = null;
let reloj = 0;
let inicio = 0;
let simulacion = [];

const relojTexto = computed(() => {
  const m = Math.floor(restante.value / 60);
  const s = String(restante.value % 60).padStart(2, "0");
  return `${m}:${s}`;
});

const MENSAJES = {
  MICROFONO: "No pudimos usar el micrófono. Revisá el permiso del navegador para este sitio y probá de nuevo.",
  LIMITE: "Papá Noel ya habló mucho desde esta conexión. Probá de nuevo más tarde.",
  NO_DISPONIBLE: "Papá Noel está descansando. Probá de nuevo más tarde.",
  SERVICIO_DE_VOZ: "No pudimos conectar con Papá Noel. Probá de nuevo en un rato.",
  RED: "No hay conexión. Revisá internet y probá de nuevo.",
};

watch(modo, (m) => {
  const v = elVideo.value;
  if (!v) return;
  if (m === "speaking") v.play?.().catch(() => {});
  else v.pause?.();
});

function arrancarReloj() {
  inicio = Date.now();
  restante.value = DURACION_SEG;
  clearInterval(reloj);
  reloj = setInterval(() => {
    const pasados = Math.floor((Date.now() - inicio) / 1000);
    restante.value = Math.max(0, DURACION_SEG - pasados);
    if (pasados >= CORTE_SEG) terminar();
  }, 500);
}

async function pedirMicrofono() {
  if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error("sin mic"), { code: "MICROFONO" });
  try {
    const s = await navigator.mediaDevices.getUserMedia({ audio: true });
    s.getTracks().forEach((t) => t.stop()); // el SDK abre el suyo
  } catch {
    throw Object.assign(new Error("mic denegado"), { code: "MICROFONO" });
  }
}

async function empezar() {
  if (typeof navigator !== "undefined" && navigator.webdriver) return;
  error.value = "";
  iniciando.value = true;
  carta.nombre = "";
  carta.pedidos.splice(0);

  if (import.meta.env.DEV && route.query.simular === "1") {
    iniciando.value = false;
    return simular();
  }

  try {
    await pedirMicrofono(); // antes de gastar una signed URL
    const { signedUrl } = await pedirSesionPapaNoel();
    const { Conversation } = await import("@elevenlabs/client");
    paso.value = "hablando";
    conectado.value = false;
    sesion = await Conversation.startSession({
      signedUrl,
      connectionType: "websocket",
      clientTools: herramientas,
      onConnect: () => {
        conectado.value = true;
        arrancarReloj();
      },
      onModeChange: ({ mode }) => {
        modo.value = mode;
      },
      onDisconnect: () => alCortar(),
      onError: (msg) => {
        // eslint-disable-next-line no-console
        console.warn("[papa-noel]", msg);
      },
    });
  } catch (e) {
    error.value = MENSAJES[e?.code] || MENSAJES.SERVICIO_DE_VOZ;
    await cerrarSesion();
    paso.value = "adulto";
  } finally {
    iniciando.value = false;
  }
}

async function cerrarSesion() {
  clearInterval(reloj);
  simulacion.forEach(clearTimeout);
  simulacion = [];
  const s = sesion;
  sesion = null;
  if (s) {
    try {
      await s.endSession();
    } catch {
      /* ya estaba cerrada */
    }
  }
}

function alCortar() {
  clearInterval(reloj);
  sesion = null;
  conectado.value = false;
  if (paso.value === "hablando") irACarta();
}

async function terminar() {
  await cerrarSesion();
  if (paso.value === "hablando") irACarta();
}

function irACarta() {
  nombreEditable.value = carta.nombre;
  paso.value = "carta";
  window.scrollTo?.({ top: 0, behavior: "smooth" });
}

function fijarNombre() {
  carta.nombre = limpiarNombre(nombreEditable.value);
  nombreEditable.value = carta.nombre;
}

function agregar() {
  const r = herramientas.anotar_pedido({ regalo: nuevo.value });
  if (r.startsWith("Anotado")) nuevo.value = "";
  else error.value = r.startsWith("La carta") ? "La carta ya tiene 12 regalos." : r.startsWith("Ese") ? "Ese regalo ya está en la carta." : "";
}

async function armarPdf() {
  fijarNombre();
  return crearPdfCarta({ nombre: carta.nombre, pedidos: [...carta.pedidos] }, { gorro, noel: animacion });
}

async function descargar() {
  armando.value = true;
  error.value = "";
  try {
    const doc = await armarPdf();
    doc.save(nombreArchivoCarta(carta.nombre));
  } catch (e) {
    error.value = "No se pudo armar la carta. Probá de nuevo.";
    // eslint-disable-next-line no-console
    console.warn("[papa-noel] pdf:", e);
  } finally {
    armando.value = false;
  }
}

async function imprimir() {
  armando.value = true;
  error.value = "";
  const ventana = window.open("", "_blank"); // se abre en el clic para que no la bloquee el navegador
  try {
    const doc = await armarPdf();
    doc.autoPrint();
    const url = doc.output("bloburl");
    if (ventana) ventana.location.href = url;
    else doc.save(nombreArchivoCarta(carta.nombre));
  } catch {
    ventana?.close();
    error.value = "No se pudo armar la carta. Probá de nuevo.";
  } finally {
    armando.value = false;
  }
}

function otraVez() {
  error.value = "";
  paso.value = "adulto";
}

// Simulación de desarrollo: mismas herramientas que llama el agente.
function simular() {
  paso.value = "hablando";
  conectado.value = false;
  const pasos = [
    [600, () => { conectado.value = true; arrancarReloj(); modo.value = "speaking"; }],
    [2200, () => { modo.value = "listening"; }],
    [3200, () => herramientas.anotar_nombre({ nombre: "martina gonzález pérez" })],
    [4200, () => { modo.value = "speaking"; }],
    [5200, () => herramientas.anotar_pedido({ regalo: "una bicicleta roja" })],
    [6200, () => herramientas.anotar_pedido({ regalo: "Bicicleta roja" })],
    [7000, () => herramientas.anotar_pedido({ regalo: "un perrito de peluche que ladre" })],
    [7800, () => herramientas.anotar_pedido({ regalo: "<b>pinturitas</b> de colores {para dibujar}" })],
    [8600, () => { modo.value = "listening"; }],
    [9400, () => herramientas.anotar_pedido({ regalo: "un libro de dinosaurios" })],
    [11000, () => terminar()],
  ];
  simulacion = pasos.map(([ms, fn]) => setTimeout(fn, ms));
}

function alSalir() {
  cerrarSesion();
}

onMounted(async () => {
  window.addEventListener("pagehide", alSalir);
  if (typeof navigator !== "undefined" && navigator.webdriver) return;
  if (import.meta.env.DEV && route.query.simular === "1") return;
  try {
    noDisponible.value = !(await getPapaNoelEstado()).disponible;
  } catch {
    noDisponible.value = false; // si /estado falla, se intenta igual al tocar el botón
  }
});

onBeforeUnmount(() => {
  window.removeEventListener("pagehide", alSalir);
  cerrarSesion();
});

watch(paso, async (p) => {
  if (p === "hablando") {
    await nextTick();
    if (modo.value === "speaking") elVideo.value?.play?.().catch(() => {});
  }
});
</script>

<style scoped>
.pn {
  --pn-rojo: #8a0f18;
  --pn-rojo-vivo: #c41e2d;
  --pn-crema: #fff8ec;
  --pn-tinta: #3c241e;
  --pn-accion: #0f6fae;
  min-height: calc(100vh - 160px);
  padding: 28px 16px 56px;
  background: radial-gradient(1200px 500px at 50% -10%, #b3121f 0%, var(--pn-rojo) 55%, #5e0a10 100%);
  display: flex;
  justify-content: center;
  align-items: flex-start;
}
.pn-hoja {
  width: 100%;
  max-width: 640px;
  background: #fff;
  border-radius: 14px;
  padding: 28px 24px;
  box-shadow: 0 18px 48px rgba(0, 0, 0, 0.28);
  color: #212529;
}
.pn-cabeza {
  display: flex;
  gap: 16px;
  align-items: center;
}
.pn-figura-chica {
  flex: 0 0 96px;
  height: 150px;
}
.pn-figura-chica video,
.pn-figura-chica img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.pn-titulo {
  font-size: 30px;
  line-height: 1.15;
  font-weight: 800;
  color: var(--pn-rojo);
  margin: 0 0 8px;
}
.pn-bajada {
  font-size: 17px;
  line-height: 1.45;
  margin: 0;
  color: #3a3f44;
}
.pn-aviso {
  margin: 22px 0 16px;
  background: #f6f7f9;
  border-radius: 10px;
  padding: 16px 18px;
}
.pn-aviso-titulo {
  font-size: 17px;
  font-weight: 700;
  margin: 0 0 8px;
}
.pn-aviso ul {
  margin: 0;
  padding-left: 20px;
}
.pn-aviso li {
  font-size: 15px;
  line-height: 1.5;
  margin: 4px 0;
  color: #3a3f44;
}
.pn-check {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  font-size: 16px;
  line-height: 1.4;
  margin: 8px 0 18px;
  cursor: pointer;
}
.pn-check input {
  width: 24px;
  height: 24px;
  flex: 0 0 24px;
  accent-color: var(--pn-accion);
  margin-top: 1px;
}
.pn-btn {
  width: 100%;
  height: 52px;
  border-radius: 10px;
  border: 0;
  background: var(--pn-accion);
  color: #fff;
  font-size: 17px;
  font-weight: 700;
  cursor: pointer;
}
.pn-btn:disabled {
  opacity: 0.45;
  cursor: default;
}
.pn-btn--claro {
  background: #fff;
  color: var(--pn-rojo);
  border: 2px solid var(--pn-rojo);
}
.pn-nota {
  text-align: center;
  font-size: 14px;
  color: #5f6368;
  margin: 10px 0 0;
}
.pn-error {
  background: #fdecea;
  color: #8a1c12;
  border-radius: 8px;
  padding: 10px 14px;
  font-size: 15px;
  margin: 0 0 14px;
}

/* Charla */
.pn-charla {
  text-align: center;
}
.pn-escenario {
  position: relative;
  height: 300px;
  display: flex;
  justify-content: center;
  align-items: flex-end;
}
.pn-halo {
  position: absolute;
  bottom: 10px;
  width: 220px;
  height: 220px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(15, 111, 174, 0.22), rgba(15, 111, 174, 0) 70%);
  animation: pn-escucha 1.6s ease-in-out infinite;
}
.pn-escenario--habla .pn-halo {
  background: radial-gradient(circle, rgba(196, 30, 45, 0.25), rgba(196, 30, 45, 0) 70%);
  animation-duration: 0.7s;
}
@keyframes pn-escucha {
  0%,
  100% {
    transform: scale(0.92);
  }
  50% {
    transform: scale(1.06);
  }
}
.pn-figura {
  position: relative;
  height: 290px;
  width: auto;
  object-fit: contain;
}
.pn-estado {
  font-size: 22px;
  font-weight: 700;
  color: var(--pn-rojo);
  margin: 14px 0 4px;
}
.pn-reloj {
  font-size: 15px;
  color: #5f6368;
  margin: 0 0 18px;
}
.pn-reloj--poco {
  color: #8a1c12;
  font-weight: 700;
}
.pn-lista {
  text-align: left;
  background: var(--pn-crema);
  border: 1px solid #f0dfc4;
  border-radius: 10px;
  padding: 14px 18px;
  margin-bottom: 18px;
}
.pn-lista-titulo {
  font-size: 16px;
  font-weight: 700;
  margin: 0 0 6px;
  color: var(--pn-tinta);
}
.pn-lista ul {
  margin: 0;
  padding-left: 20px;
}
.pn-lista li,
.pn-de,
.pn-vacio {
  font-size: 16px;
  line-height: 1.5;
  color: var(--pn-tinta);
}
.pn-vacio {
  color: #7a6a60;
  margin: 0;
}
.pn-de {
  margin: 0 0 4px;
  font-weight: 600;
}

/* Carta */
.pn-carta {
  position: relative;
  margin: 20px 0;
  background: var(--pn-crema);
  border: 3px solid var(--pn-rojo);
  outline: 1px solid #c9962a;
  outline-offset: -9px;
  border-radius: 12px;
  padding: 40px 28px 22px;
  color: var(--pn-tinta);
  font-family: Georgia, "Times New Roman", serif;
}
.pn-carta-gorro {
  position: absolute;
  top: -26px;
  left: 50%;
  width: 64px;
  transform: translateX(-50%) rotate(-8deg);
}
.pn-carta-titulo {
  font-size: 30px;
  font-style: italic;
  font-weight: 700;
  color: var(--pn-rojo);
  text-align: center;
  margin: 0 0 14px;
}
.pn-carta-texto {
  font-size: 18px;
  line-height: 1.5;
  margin: 0 0 10px;
}
.pn-carta-lista {
  list-style: none;
  padding: 0;
  margin: 0 0 14px;
}
.pn-carta-lista li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 19px;
  padding: 6px 0;
  border-bottom: 1px dashed #e6d3b3;
}
.pn-carta-lista li span::before {
  content: "★";
  color: var(--pn-rojo-vivo);
  margin-right: 10px;
}
.pn-carta-vacia {
  color: #7a6a60;
  font-style: italic;
}
.pn-quitar {
  font-family: var(--ml-font, sans-serif);
  font-size: 14px;
  color: var(--pn-accion);
  background: none;
  border: 0;
  min-height: 44px;
  padding: 0 4px;
  cursor: pointer;
  text-decoration: underline;
}
.pn-carta-firma {
  font-size: 19px;
  font-style: italic;
  margin: 18px 0 6px;
}
.pn-carta-fecha {
  font-family: var(--ml-font, sans-serif);
  font-size: 13px;
  color: #7a6a60;
  margin: 0;
}
.pn-editar {
  display: grid;
  gap: 12px;
  margin-bottom: 18px;
}
.pn-agregar {
  display: flex;
  gap: 12px;
  align-items: flex-end;
}
.pn-agregar .pn-campo {
  flex: 1;
}
.pn-campo {
  display: grid;
  gap: 6px;
  font-size: 15px;
  font-weight: 600;
}
.pn-campo input {
  height: 52px;
  border-radius: 10px;
  border: 1px solid #c7ccd1;
  padding: 0 14px;
  font-size: 16px;
  font-weight: 400;
  background: #fff;
}
.pn-campo input:focus {
  outline: 2px solid var(--pn-accion);
  outline-offset: 1px;
}
.pn-lnk {
  background: none;
  border: 0;
  color: var(--pn-accion);
  font-size: 16px;
  font-weight: 600;
  min-height: 44px;
  padding: 0 6px;
  cursor: pointer;
  text-decoration: underline;
}
.pn-lnk:disabled {
  opacity: 0.45;
  cursor: default;
}
.pn-enlaces {
  display: flex;
  justify-content: center;
  gap: 24px;
  margin-top: 8px;
}

@media (max-width: 600px) {
  .pn {
    padding: 16px 10px 40px;
  }
  .pn-hoja {
    padding: 22px 16px;
  }
  .pn-titulo {
    font-size: 26px;
  }
  .pn-figura-chica {
    flex-basis: 72px;
    height: 116px;
  }
  .pn-escenario {
    height: 250px;
  }
  .pn-figura {
    height: 240px;
  }
  .pn-carta {
    padding: 36px 18px 18px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .pn-halo {
    animation: none;
  }
}
</style>
