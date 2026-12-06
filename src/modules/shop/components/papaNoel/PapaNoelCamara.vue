<!-- src/modules/shop/components/papaNoel/PapaNoelCamara.vue
     Recuadro chico con la cámara del chico, como en una videollamada.
     SOLO en pantalla: el stream no se envía a ningún lado, no se graba y no va a
     ElevenLabs (al SDK solo va el audio, que pide su propio micrófono).
     Recibe el MediaStream ya pedido por la página (con el clic). Si no hay, muestra
     un gorrito y la charla sigue igual. -->
<template>
  <div class="pnc" :class="{ 'pnc--sin': !stream }">
    <video v-if="stream" ref="elVideo" class="pnc-video" muted playsinline autoplay></video>
    <div v-else class="pnc-dibujo">
      <img :src="gorro" alt="" draggable="false" />
      <span>Cámara apagada</span>
    </div>
    <span class="pnc-nombre">{{ nombre || "Vos" }}</span>
    <span v-if="microfonoApagado" class="pnc-mudo mdi mdi-microphone-off" aria-label="Micrófono silenciado"></span>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from "vue";
import gorro from "@/modules/shop/assets/navidad/gorro.svg";

const props = defineProps({
  stream: { type: Object, default: null },
  nombre: { type: String, default: "" },
  microfonoApagado: { type: Boolean, default: false },
});

const elVideo = ref(null);

function conectar() {
  if (elVideo.value && props.stream) {
    elVideo.value.srcObject = props.stream;
    elVideo.value.play?.().catch(() => {});
  }
}

onMounted(conectar);
watch(() => props.stream, () => requestAnimationFrame(conectar));
</script>

<style scoped>
.pnc {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: 12px;
  overflow: hidden;
  background: #2a1a14;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45);
  border: 2px solid rgba(255, 255, 255, 0.85);
}
.pnc-video {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: scaleX(-1); /* espejo, como en cualquier videollamada */
}
.pnc-dibujo {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  background: radial-gradient(circle at 50% 40%, #5a2a1f, #2a1a14);
}
.pnc-dibujo img {
  width: 46%;
  max-width: 90px;
}
.pnc-dibujo span {
  color: #f3e6da;
  font-size: 13px;
}
.pnc-nombre {
  position: absolute;
  left: 8px;
  bottom: 6px;
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.8);
}
.pnc-mudo {
  position: absolute;
  right: 6px;
  top: 6px;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: #c41e2d;
  color: #fff;
  font-size: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
