<!-- src/modules/shop/pages/ShopPapaNoel.vue
     /shop/papa-noel: videollamada con Papá Noel a pantalla completa (ruta sin el
     layout de la tienda: sin header, footer ni burbujas).
     - Lobby: la sala de fondo y el aviso para el adulto (es la vista, no un modal).
     - Sala: el Papá Noel 3D de la tienda (PapaNoel3D) habla con el agente de ElevenLabs,
       manos libres: el chico habla cuando quiere y puede interrumpirlo. Arriba
       "En vivo · Polo Norte" y la cuenta regresiva; abajo micrófono y Terminar.
     - Cámara del chico en un recuadro: solo en pantalla, no se envía a ningún lado.
       Cámara y micrófono se piden por separado: negar la cámara no corta el audio.
     - Al terminar, la carta para los padres (PDF en el navegador).
     - La clave de ElevenLabs no viaja: la API da una signed URL por charla.
     - En desarrollo, ?simular=1 recorre la charla llamando a las mismas
       herramientas que usa el agente, con volumen sintético para la boca. -->
<template>
  <div class="pn" :class="`pn--${paso}`">
    <PapaNoelSala />

    <!-- Papá Noel en su sillón -->
    <div class="pn-noel" :class="{ 'pn-noel--lado': paso === 'lobby' || paso === 'carta' }">
      <PapaNoel3D
        :modo="modoAvatar"
        :leer-volumen="leerVolumen"
        :saludar="paso === 'sala' && conectado"
        :gesto="gesto"
      />
    </div>

    <!-- Barra de arriba -->
    <header class="pn-arriba">
      <span class="pn-envivo" :class="{ 'pn-envivo--on': paso === 'sala' && conectado }">
        <span class="pn-punto"></span>
        {{ paso === "sala" && conectado ? "En vivo · Polo Norte" : "Sala de Papá Noel · Polo Norte" }}
      </span>
      <span v-if="paso === 'sala'" class="pn-tiempo" :class="{ 'pn-tiempo--poco': restante <= 30 }" aria-live="off">
        {{ relojTexto }}
      </span>
    </header>

    <!-- ── Lobby ── -->
    <section v-if="paso === 'lobby'" class="pn-panel" aria-labelledby="pn-t1">
      <h1 id="pn-t1" class="pn-titulo">Videollamada con Papá Noel</h1>
      <p class="pn-bajada">
        El chico le cuenta qué quiere para Navidad y Papá Noel le responde con su voz. Al terminar,
        la página arma la carta con los regalos que pidió para descargarla o imprimirla.
      </p>
      <div class="pn-aviso">
        <h2 class="pn-aviso-titulo">Para el adulto que acompaña</h2>
        <ul>
          <li>La llamada dura hasta 4 minutos. Usa el micrófono y, si das permiso, la cámara.</li>
          <li>La cámara se ve solo en esta pantalla. No se envía a ningún lado ni se graba.</li>
          <li>
            La voz se envía a ElevenLabs, un servicio externo que la procesa para que Papá Noel responda.
            Está configurado sin retención: no guarda grabaciones ni transcripciones.
          </li>
          <li>Esta tienda no guarda nada. La carta se arma en este dispositivo.</li>
          <li>Papá Noel no pide datos personales. Si algo no te gusta, tocá "Terminar".</li>
        </ul>
      </div>
      <label class="pn-check">
        <input v-model="adultoConfirma" type="checkbox" />
        <span>Soy una persona adulta y acompaño al chico durante la llamada.</span>
      </label>
      <p v-if="noDisponible" class="pn-error">Papá Noel está descansando. Probá de nuevo más tarde.</p>
      <p v-if="error" class="pn-error" role="alert">{{ error }}</p>
      <button class="pn-btn" :disabled="!adultoConfirma || noDisponible || iniciando" @click="empezar">
        <span class="mdi mdi-video" aria-hidden="true"></span>
        {{ iniciando ? "Conectando con el Polo Norte..." : "Entrar a la llamada" }}
      </button>
      <p class="pn-nota">El navegador va a pedir permiso para el micrófono y la cámara.</p>
    </section>

    <!-- ── Sala ── -->
    <template v-else-if="paso === 'sala'">
      <p class="pn-subtitulo" aria-live="polite">{{ textoEstado }}</p>

      <div class="pn-pip">
        <PapaNoelCamara :stream="camara" :nombre="carta.nombre" :microfono-apagado="mudo" />
      </div>

      <nav class="pn-abajo" aria-label="Controles de la llamada">
        <button
          class="pn-redondo"
          :class="{ 'pn-redondo--off': mudo }"
          :aria-pressed="mudo"
          :aria-label="mudo ? 'Activar micrófono' : 'Silenciar micrófono'"
          :disabled="!conectado"
          @click="alternarMudo"
        >
          <span class="mdi" :class="mudo ? 'mdi-microphone-off' : 'mdi-microphone'" aria-hidden="true"></span>
        </button>
        <button class="pn-colgar" @click="terminar">
          <span class="mdi mdi-phone-hangup" aria-hidden="true"></span>
          Terminar
        </button>
      </nav>
    </template>

    <!-- ── Carta ── -->
    <section v-else class="pn-panel pn-panel--carta" aria-labelledby="pn-t3">
      <h1 id="pn-t3" class="pn-titulo">La carta está lista</h1>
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
        <button class="pn-lnk" @click="otraVez">Volver a la sala</button>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount } from "vue";
import PapaNoelSala from "@/modules/shop/components/papaNoel/PapaNoelSala.vue";
import PapaNoel3D from "@/modules/shop/components/papaNoel/PapaNoel3D.vue";
import PapaNoelCamara from "@/modules/shop/components/papaNoel/PapaNoelCamara.vue";
import gorro from "@/modules/shop/assets/navidad/gorro.svg";
import noelPdf from "@/modules/shop/assets/navidad/papa-noel-saluda.webp";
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

// La tienda limpia la query al cargar: se lee una sola vez, al crear el módulo.
const simulado =
  import.meta.env.DEV && typeof window !== "undefined" && new URLSearchParams(window.location.search).get("simular") === "1";

const paso = ref("lobby"); // lobby | sala | carta
const adultoConfirma = ref(false);
const noDisponible = ref(false);
const iniciando = ref(false);
const conectado = ref(false);
const modo = ref("listening"); // speaking | listening (del SDK)
const mudo = ref(false);
const error = ref("");
const restante = ref(DURACION_SEG);
const armando = ref(false);
const camara = ref(null); // MediaStream solo de video, solo para el recuadro
const nombreEditable = ref("");
const nuevo = ref("");
const fecha = fechaCarta();

const carta = reactive({ nombre: "", pedidos: [] });
const herramientas = crearHerramientas(carta);
// Expresiones de Papá Noel (PapaNoel3D): risa al anotar un regalo o con [laughs] o "jo jo" en su
// respuesta, alegría al saber el nombre, pensando entre que el chico termina y él habla,
// despedida al cortar.
const gesto = ref(null);
const despidiendo = ref(false);
function gesticular(tipo) {
  gesto.value = { tipo, n: (gesto.value?.n || 0) + 1 };
}
const herramientasConGestos = {
  anotar_pedido: (p) => {
    gesticular("risa");
    return herramientas.anotar_pedido(p);
  },
  anotar_nombre: (p) => {
    gesticular("sorpresa");
    return herramientas.anotar_nombre(p);
  },
};

let sesion = null;
let reloj = 0;
let inicio = 0;
let simulacion = [];
let volumenSimulado = 0;

const modoAvatar = computed(() => (paso.value === "sala" && conectado.value ? modo.value : "idle"));

const relojTexto = computed(() => {
  const m = Math.floor(restante.value / 60);
  const s = String(restante.value % 60).padStart(2, "0");
  return `${m}:${s}`;
});

const textoEstado = computed(() => {
  if (despidiendo.value) return "Papá Noel te saluda";
  if (!conectado.value) return "Conectando con el Polo Norte...";
  if (mudo.value) return "Tu micrófono está silenciado";
  if (modo.value === "speaking") return "Papá Noel está hablando";
  return "Papá Noel te escucha";
});

const MENSAJES = {
  MICROFONO: "No pudimos usar el micrófono. Revisá el permiso del navegador para este sitio y probá de nuevo.",
  LIMITE: "Papá Noel ya habló mucho desde esta conexión. Probá de nuevo más tarde.",
  NO_DISPONIBLE: "Papá Noel está descansando. Probá de nuevo más tarde.",
  SERVICIO_DE_VOZ: "No pudimos conectar con Papá Noel. Probá de nuevo en un rato.",
  RED: "No hay conexión. Revisá internet y probá de nuevo.",
};

// Volumen de salida para la boca (0..1). El SDK lo da ya normalizado.
function leerVolumen() {
  if (simulado) return volumenSimulado;
  try {
    return sesion?.getOutputVolume?.() || 0;
  } catch {
    return 0;
  }
}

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

// Cámara aparte y opcional: si falla, el recuadro muestra el dibujo.
async function pedirCamara() {
  try {
    camara.value = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
      audio: false,
    });
  } catch {
    camara.value = null;
  }
}

function soltarCamara() {
  camara.value?.getTracks().forEach((t) => t.stop());
  camara.value = null;
}

async function empezar() {
  if (typeof navigator !== "undefined" && navigator.webdriver) return;
  error.value = "";
  iniciando.value = true;
  carta.nombre = "";
  carta.pedidos.splice(0);
  mudo.value = false;

  if (simulado) {
    await pedirCamara();
    iniciando.value = false;
    return simular();
  }

  try {
    await pedirMicrofono(); // antes de gastar una signed URL
    await pedirCamara();
    const { signedUrl } = await pedirSesionPapaNoel();
    const { Conversation } = await import("@elevenlabs/client");
    paso.value = "sala";
    conectado.value = false;
    sesion = await Conversation.startSession({
      signedUrl,
      connectionType: "websocket",
      clientTools: herramientasConGestos,
      onConnect: () => {
        conectado.value = true;
        arrancarReloj();
      },
      onModeChange: ({ mode }) => {
        modo.value = mode;
      },
      onMessage: ({ role, source, message }) => {
        const quien = role || (source === "ai" ? "agent" : source);
        if (quien === "user" && modo.value !== "speaking") gesticular("pensando");
        else if (quien === "agent" && /\[laughs\]|jo[,!.\s]*jo/i.test(String(message || ""))) gesticular("risa");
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
    soltarCamara();
    paso.value = "lobby";
  } finally {
    iniciando.value = false;
  }
}

function alternarMudo() {
  mudo.value = !mudo.value;
  try {
    sesion?.setMicMuted?.(mudo.value);
  } catch {
    /* sin sesión */
  }
}

async function cerrarSesion() {
  clearInterval(reloj);
  simulacion.forEach(clearTimeout);
  simulacion = [];
  volumenSimulado = 0;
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
  if (paso.value === "sala") irACarta();
}

async function terminar() {
  await cerrarSesion();
  if (paso.value === "sala") irACarta();
}

function irACarta(yaSaludo = false) {
  // Papá Noel saluda antes de pasar a la carta
  if (!yaSaludo) {
    if (despidiendo.value || paso.value !== "sala") return;
    despidiendo.value = true;
    gesticular("despedida");
    setTimeout(() => {
      despidiendo.value = false;
      if (paso.value === "sala") irACarta(true);
    }, 4500);
    return;
  }
  soltarCamara();
  conectado.value = false;
  nombreEditable.value = carta.nombre;
  paso.value = "carta";
}

function fijarNombre() {
  carta.nombre = limpiarNombre(nombreEditable.value);
  nombreEditable.value = carta.nombre;
}

function agregar() {
  error.value = "";
  const r = herramientas.anotar_pedido({ regalo: nuevo.value });
  if (r.startsWith("Anotado")) nuevo.value = "";
  else if (r.startsWith("La carta")) error.value = "La carta ya tiene 12 regalos.";
  else if (r.startsWith("Ese")) error.value = "Ese regalo ya está en la carta.";
}

async function armarPdf() {
  fijarNombre();
  return crearPdfCarta({ nombre: carta.nombre, pedidos: [...carta.pedidos] }, { gorro, noel: noelPdf });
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
  const ventana = window.open("", "_blank"); // en el clic, para que no la bloquee el navegador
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
  paso.value = "lobby";
}

// Simulación de desarrollo: mismas herramientas que llama el agente y una "voz"
// sintética para mover la boca.
function simular() {
  paso.value = "sala";
  conectado.value = false;
  let hablando = false;
  const voz = setInterval(() => {
    volumenSimulado = hablando ? Math.max(0, 0.25 + 0.3 * Math.sin(Date.now() / 90) + Math.random() * 0.25) : 0;
  }, 50);
  const hablar = (si) => {
    hablando = si;
    modo.value = si ? "speaking" : "listening";
  };
  const pasos = [
    [800, () => { conectado.value = true; arrancarReloj(); hablar(true); }],
    [4200, () => hablar(false)],
    [5000, () => gesticular("pensando")],
    [6200, () => herramientasConGestos.anotar_nombre({ nombre: "martina" })],
    [6600, () => hablar(true)],
    [9000, () => hablar(false)],
    [10500, () => herramientasConGestos.anotar_pedido({ regalo: "una bicicleta roja" })],
    [11000, () => herramientasConGestos.anotar_pedido({ regalo: "un perrito de peluche que ladre" })],
    [11300, () => hablar(true)],
    [14500, () => hablar(false)],
    [16000, () => herramientasConGestos.anotar_pedido({ regalo: "un libro de dinosaurios" })],
    [16400, () => hablar(true)],
    [19000, () => hablar(false)],
    [60000, () => terminar()],
  ];
  simulacion = [...pasos.map(([ms, fn]) => setTimeout(fn, ms)), setTimeout(() => clearInterval(voz), 61000)];
  simulacion.push(voz);
}

function alSalir() {
  cerrarSesion();
  soltarCamara();
}

onMounted(async () => {
  document.title = "Videollamada con Papá Noel · San Juan Tecnología";
  window.addEventListener("pagehide", alSalir);
  if (typeof navigator !== "undefined" && navigator.webdriver) return;
  if (simulado) return;
  try {
    noDisponible.value = !(await getPapaNoelEstado()).disponible;
  } catch {
    noDisponible.value = false; // si /estado falla, se intenta igual al tocar el botón
  }
});

onBeforeUnmount(() => {
  window.removeEventListener("pagehide", alSalir);
  alSalir();
});
</script>

<style scoped>
.pn {
  --pn-rojo: #8a0f18;
  --pn-rojo-vivo: #c41e2d;
  --pn-crema: #fff8ec;
  --pn-tinta: #3c241e;
  --pn-accion: #0f6fae;
  position: fixed;
  inset: 0;
  height: 100dvh;
  overflow: hidden;
  color: #212529;
  font-family: var(--ml-font, "Inter", system-ui, sans-serif);
  -webkit-tap-highlight-color: transparent;
}
.pn--carta {
  overflow-y: auto;
}

/* Papá Noel */
/* Plano de videollamada: de la cintura para arriba, apoyado en el borde inferior */
.pn-noel {
  position: absolute;
  left: 50%;
  bottom: 0;
  height: min(86dvh, 980px);
  max-width: 100vw;
  aspect-ratio: 656 / 544;
  transform: translateX(-50%);
  transition: left 0.6s ease, height 0.6s ease;
  pointer-events: none;
}
.pn-noel--lado {
  left: 28%;
  height: min(78dvh, 880px);
}

/* Barra superior */
.pn-arriba {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: max(12px, env(safe-area-inset-top)) 16px 12px;
  background: linear-gradient(rgba(0, 0, 0, 0.55), rgba(0, 0, 0, 0));
  color: #fff;
  z-index: 3;
  pointer-events: none;
}
.pn-envivo,
.pn-tiempo {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: rgba(0, 0, 0, 0.45);
  border-radius: 999px;
  padding: 7px 14px;
  font-size: 15px;
  font-weight: 600;
  backdrop-filter: blur(4px);
}
.pn-punto {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #9aa0a6;
}
.pn-envivo--on .pn-punto {
  background: #ff3b3b;
  animation: pn-late 1.4s ease-in-out infinite;
}
@keyframes pn-late {
  50% {
    opacity: 0.35;
  }
}
.pn-tiempo {
  font-variant-numeric: tabular-nums;
}
.pn-tiempo--poco {
  background: #c41e2d;
}

/* Subtítulo de estado */
.pn-subtitulo {
  position: absolute;
  left: 50%;
  bottom: calc(104px + env(safe-area-inset-bottom));
  transform: translateX(-50%);
  margin: 0;
  padding: 8px 16px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.5);
  color: #fff;
  font-size: 17px;
  font-weight: 600;
  white-space: nowrap;
  z-index: 3;
}

/* Cámara del chico */
.pn-pip {
  position: absolute;
  right: 16px;
  bottom: calc(100px + env(safe-area-inset-bottom));
  width: 220px;
  aspect-ratio: 4 / 3;
  z-index: 4;
}

/* Barra inferior */
.pn-abajo {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 18px;
  padding: 16px 16px max(16px, env(safe-area-inset-bottom));
  background: linear-gradient(rgba(0, 0, 0, 0), rgba(0, 0, 0, 0.6));
  z-index: 5;
}
.pn-redondo {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  border: 0;
  background: rgba(255, 255, 255, 0.92);
  color: #212529;
  font-size: 28px;
  cursor: pointer;
}
.pn-redondo--off {
  background: #c41e2d;
  color: #fff;
}
.pn-redondo:disabled {
  opacity: 0.5;
}
.pn-colgar {
  height: 60px;
  padding: 0 26px;
  border-radius: 30px;
  border: 0;
  background: #d93025;
  color: #fff;
  font-size: 18px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
}
.pn-colgar .mdi {
  font-size: 26px;
}

/* Paneles (lobby y carta) */
.pn-panel {
  position: absolute;
  right: max(24px, 5vw);
  top: 50%;
  transform: translateY(-50%);
  width: min(520px, 46vw);
  max-height: calc(100dvh - 96px);
  overflow-y: auto;
  background: rgba(255, 255, 255, 0.96);
  border-radius: 14px;
  padding: 26px 24px;
  box-shadow: 0 18px 48px rgba(0, 0, 0, 0.4);
  z-index: 4;
}
.pn-titulo {
  font-size: 28px;
  line-height: 1.15;
  font-weight: 800;
  color: var(--pn-rojo);
  margin: 0 0 8px;
}
.pn-bajada {
  font-size: 16px;
  line-height: 1.45;
  margin: 0;
  color: #3a3f44;
}
.pn-aviso {
  margin: 18px 0 14px;
  background: #f6f7f9;
  border-radius: 10px;
  padding: 14px 16px;
}
.pn-aviso-titulo {
  font-size: 16px;
  font-weight: 700;
  margin: 0 0 6px;
}
.pn-aviso ul {
  margin: 0;
  padding-left: 20px;
}
.pn-aviso li {
  font-size: 15px;
  line-height: 1.45;
  margin: 4px 0;
  color: #3a3f44;
}
.pn-check {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  font-size: 16px;
  line-height: 1.4;
  margin: 6px 0 16px;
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
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}
.pn-btn .mdi {
  font-size: 22px;
}
.pn-btn:disabled {
  opacity: 0.45;
  cursor: default;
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

/* Carta */
.pn-panel--carta {
  top: 24px;
  transform: none;
  max-height: none;
  overflow: visible;
  margin-bottom: 24px;
}
.pn--carta .pn-panel--carta {
  position: relative;
  margin: 72px max(24px, 5vw) 32px auto;
  right: auto;
  top: auto;
}
.pn-carta {
  position: relative;
  margin: 26px 0 18px;
  background: var(--pn-crema);
  border: 3px solid var(--pn-rojo);
  outline: 1px solid #c9962a;
  outline-offset: -9px;
  border-radius: 12px;
  padding: 40px 26px 20px;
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
  font-size: 28px;
  font-style: italic;
  font-weight: 700;
  color: var(--pn-rojo);
  text-align: center;
  margin: 0 0 12px;
}
.pn-carta-texto {
  font-size: 17px;
  line-height: 1.5;
  margin: 0 0 10px;
}
.pn-carta-lista {
  list-style: none;
  padding: 0;
  margin: 0 0 12px;
}
.pn-carta-lista li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 18px;
  padding: 4px 0;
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
  font-size: 18px;
  font-style: italic;
  margin: 16px 0 4px;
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
  margin-bottom: 16px;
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

/* Teléfono vertical: Papá Noel arriba, panel abajo, recuadro flotando */
@media (max-aspect-ratio: 1/1) {
  .pn-noel {
    left: 50%;
    bottom: auto;
    top: 14dvh;
    height: auto;
    width: 118vw;
    max-width: none;
  }
  .pn-noel--lado {
    left: 50%;
    top: 7dvh;
    width: 84vw;
  }
  /* lobby y carta: la página entera scrollea y el panel va debajo de Papá Noel */
  .pn--lobby {
    overflow-y: auto;
  }
  .pn-panel,
  .pn--carta .pn-panel--carta {
    position: relative;
    left: auto;
    right: auto;
    top: auto;
    bottom: auto;
    transform: none;
    width: auto;
    max-height: none;
    overflow: visible;
    margin: 41dvh 12px 24px;
    padding: 20px 16px;
  }
  .pn-titulo {
    font-size: 23px;
  }
  .pn-pip {
    width: 112px;
    aspect-ratio: 3 / 4;
    right: 12px;
    bottom: calc(150px + env(safe-area-inset-bottom));
  }
  .pn-subtitulo {
    font-size: 15px;
    bottom: calc(96px + env(safe-area-inset-bottom));
  }
}
</style>
