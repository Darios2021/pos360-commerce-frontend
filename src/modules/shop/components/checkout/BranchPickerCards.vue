<!-- Selector de sucursal con Google Maps + cards.
     - Mapa interactivo (pan/zoom/satélite) con todas las sucursales como markers.
     - Click en marker abre infoWindow con CTA "Elegir esta sucursal".
     - Click en card también selecciona y centra el mapa con zoom in. -->

<template>
  <div class="bp" v-if="branches.length">
    <!-- AVISO: una sola sucursal disponible -->
    <div v-if="branches.length === 1 && !props.modelValue" class="bp-single-alert">
      <div class="bp-single-alert-ico">
        <v-icon size="18">mdi-information-outline</v-icon>
      </div>
      <div class="bp-single-alert-text">
        <div class="bp-single-alert-title">
          Solo hay una sucursal con stock para tu carrito
        </div>
        <div class="bp-single-alert-sub">
          Elegí <strong>{{ branchName(branches[0]) }}</strong> abajo para confirmar
          el punto de retiro.
        </div>
      </div>
    </div>

    <!-- MAPA -->
    <div class="bp-map-wrap">
      <div ref="mapEl" class="bp-map-canvas" aria-label="Mapa de sucursales"></div>

      <div v-if="!hasAnyCoords" class="bp-map-empty">
        <v-icon size="22">mdi-map-marker-off-outline</v-icon>
        <div>
          <div class="bp-map-empty-title">Sin ubicación cargada</div>
          <div class="bp-map-empty-sub">
            Las sucursales todavía no tienen coordenadas geográficas.
            Configurá lat/lng desde el backoffice para ver el mapa.
          </div>
        </div>
      </div>

      <div v-else-if="!apiReady" class="bp-map-loading">
        <v-progress-circular indeterminate size="22" />
        <span>Cargando mapa…</span>
      </div>

      <div v-else-if="apiError" class="bp-map-empty">
        <v-icon size="22">mdi-alert-circle-outline</v-icon>
        <div>
          <div class="bp-map-empty-title">No se pudo cargar el mapa</div>
          <div class="bp-map-empty-sub">{{ apiError }}</div>
        </div>
      </div>

      <div v-if="apiReady && hasAnyCoords" class="bp-map-hint">
        <v-icon size="13">mdi-gesture-tap</v-icon>
        Tocá un marcador para elegir tu sucursal
      </div>
    </div>

    <!-- LISTA DE CARDS — minimalista: ícono + nombre + horarios cortos.
         La dirección y teléfono se muestran sólo al expandir "Ver detalles". -->
    <div class="bp-list">
      <article
        v-for="b in branches"
        :key="b.id"
        class="bp-card"
        :class="{ 'is-selected': isSelected(b) }"
      >
        <button
          type="button"
          class="bp-body"
          :aria-pressed="isSelected(b)"
          @click="select(b, true)"
        >
          <div class="bp-row">
            <div class="bp-icon" :class="{ 'is-on': isSelected(b) }">
              <v-icon size="20">mdi-storefront-outline</v-icon>
            </div>

            <div class="bp-info">
              <div class="bp-name">{{ branchName(b) }}</div>
              <div v-if="branchHours(b)" class="bp-hours">
                <v-icon size="11">mdi-clock-outline</v-icon>
                <span>{{ shortHours(branchHours(b)) }}</span>
              </div>
            </div>

            <div class="bp-radio" :class="{ 'is-on': isSelected(b) }">
              <v-icon size="14" v-if="isSelected(b)">mdi-check</v-icon>
            </div>
          </div>

          <div class="bp-foot">
            <button
              type="button"
              class="bp-detail-toggle"
              @click.stop.prevent="toggleDetails(b.id)"
              v-if="branchAddress(b) || branchPhone(b)"
            >
              {{ openDetails === b.id ? 'Ocultar detalles' : 'Ver detalles' }}
              <v-icon size="13">{{ openDetails === b.id ? 'mdi-chevron-up' : 'mdi-chevron-down' }}</v-icon>
            </button>

            <a
              v-if="mapsLink(b)"
              :href="mapsLink(b)"
              target="_blank"
              rel="noopener"
              class="bp-extlink"
              @click.stop
            >
              Cómo llegar
              <v-icon size="13">mdi-arrow-top-right</v-icon>
            </a>
          </div>

          <transition name="bp-fade">
            <div v-if="openDetails === b.id" class="bp-details">
              <div v-if="branchAddress(b)" class="bp-line">
                <v-icon size="13">mdi-map-marker-outline</v-icon>
                <span>{{ branchAddress(b) }}</span>
              </div>
              <div v-if="branchPhone(b)" class="bp-line">
                <v-icon size="13">mdi-phone-outline</v-icon>
                <span>{{ branchPhone(b) }}</span>
              </div>
            </div>
          </transition>
        </button>
      </article>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch, nextTick } from "vue";
import { loadGoogleMaps } from "@/app/utils/googleMapsLoader";

const props = defineProps({
  modelValue: { type: [Number, String, null], default: null },
  branches: { type: Array, default: () => [] },
});

const emit = defineEmits(["update:modelValue"]);

const mapEl = ref(null);
const apiReady = ref(false);
const apiError = ref("");

let mapInstance = null;
let infoWindow = null;
const markersById = new Map();

/* ===== helpers ===== */
function toStr(v) {
  return String(v ?? "").trim();
}
function isSelected(b) {
  return Number(props.modelValue) === Number(b?.id);
}
function select(b, fromCard = false) {
  const id = Number(b?.id) || null;
  emit("update:modelValue", id);
  if (fromCard && id != null) flyToBranch(b);
}

function branchName(b) {
  return toStr(b?.name) || `Sucursal ${b?.id || ""}`.trim();
}
function branchAddress(b) {
  return toStr(b?.address1) || toStr(b?.address) || toStr(b?.street) || toStr(b?.location) || "";
}
function branchPhone(b) {
  return toStr(b?.phone) || toStr(b?.contact_phone) || "";
}
function branchHours(b) {
  return toStr(b?.hours) || toStr(b?.open_hours) || "";
}
/**
 * Formatea las horas de la sucursal a algo corto y legible para mobile.
 * Ej. "lunes: 9:00–13:00, 18:30–21:00" → "9:00–13:00 · 18:30–21:00"
 * Si tiene varios días, deja el primero y agrega "+N días".
 */
function shortHours(raw) {
  const s = toStr(raw);
  if (!s) return "";
  // Sacar prefijos de día
  const noDay = s.replace(/^\s*(lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo|lun|mar|mi[eé]|jue|vie|s[aá]b|dom)\s*[:\-–]\s*/i, "");
  // Limitar largo a ~38 chars
  if (noDay.length <= 38) return noDay;
  return noDay.slice(0, 35).trim() + "…";
}

const openDetails = ref(null);
function toggleDetails(id) {
  openDetails.value = openDetails.value === id ? null : id;
}
function branchCity(b) {
  return [toStr(b?.city), toStr(b?.province)].filter(Boolean).join(", ");
}
function branchLatLng(b) {
  const rawLat = b?.latitude ?? b?.lat;
  const rawLng = b?.longitude ?? b?.lng;
  // Null/undefined/string vacío → sin coords (no las graficamos)
  if (rawLat === null || rawLat === undefined || rawLat === "") return null;
  if (rawLng === null || rawLng === undefined || rawLng === "") return null;
  const lat = Number(rawLat);
  const lng = Number(rawLng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  // (0, 0) es el océano — lo tratamos como sin coords
  if (lat === 0 && lng === 0) return null;
  return { lat, lng };
}
function mapsLink(b) {
  const ll = branchLatLng(b);
  if (ll) return `https://www.google.com/maps?q=${ll.lat},${ll.lng}`;
  const addr = branchAddress(b);
  if (addr) {
    const full = [addr, branchCity(b), "Argentina"].filter(Boolean).join(", ");
    return `https://www.google.com/maps?q=${encodeURIComponent(full)}`;
  }
  return toStr(b?.maps_url) || "";
}

const hasAnyCoords = computed(() => props.branches.some((b) => branchLatLng(b)));

function escapeHtml(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/* ===== Google Maps setup ===== */
function makePinHtml(google, selected = false) {
  const color = selected ? "#1565C0" : "#0d47a1";
  const ringColor = selected ? "rgba(21, 101, 192, 0.35)" : "rgba(0, 0, 0, 0)";

  const div = document.createElement("div");
  div.className = "bp-pin";
  div.style.cssText = `
    position: relative;
    width: 28px;
    height: 36px;
    cursor: pointer;
    filter: drop-shadow(0 2px 4px rgba(0,0,0,0.32));
  `;
  div.innerHTML = `
    <div style="
      position:absolute;top:0;left:0;width:28px;height:28px;border-radius:50%;
      background:${color};border:3px solid #fff;
      box-shadow:0 0 0 6px ${ringColor};
      transition:box-shadow .18s ease, transform .18s ease;
    "></div>
    <div style="
      position:absolute;bottom:0;left:50%;transform:translateX(-50%);
      width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;
      border-top:10px solid ${color};
    "></div>
  `;
  return div;
}

function clearMarkers() {
  for (const m of markersById.values()) {
    if (m && m.map) m.map = null;
  }
  markersById.clear();
}

function flyToBranch(b) {
  if (!mapInstance) return;
  const ll = branchLatLng(b);
  if (!ll) return;
  mapInstance.panTo(ll);
  if (mapInstance.getZoom() < 15) mapInstance.setZoom(15);
  const marker = markersById.get(Number(b.id));
  if (marker && infoWindow) {
    openInfoWindow(b, marker);
  }
}

function fitToAllMarkers(google) {
  if (!mapInstance) return;
  const coords = props.branches.map(branchLatLng).filter(Boolean);
  if (!coords.length) return;
  if (coords.length === 1) {
    mapInstance.setCenter(coords[0]);
    mapInstance.setZoom(15);
    return;
  }
  const bounds = new google.maps.LatLngBounds();
  for (const c of coords) bounds.extend(c);
  mapInstance.fitBounds(bounds, 60);
  // Limitar zoom máximo
  const listener = google.maps.event.addListenerOnce(mapInstance, "idle", () => {
    if (mapInstance.getZoom() > 14) mapInstance.setZoom(14);
  });
}

function openInfoWindow(b, marker) {
  if (!infoWindow) return;
  const selected = isSelected(b);

  // Sólo mostramos un ícono cuando la sucursal está SELECCIONADA (un
  // check sutil informativo). Para "Elegir" no agregamos ícono — botón
  // limpio, sober.
  const ctaIcon = selected
    ? `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true" style="margin-right:6px"><path d="M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>`
    : "";

  const html = `
    <div class="bp-popup">
      <div class="bp-popup-name">${escapeHtml(branchName(b))}</div>
      ${branchAddress(b) ? `<div class="bp-popup-addr">${escapeHtml(branchAddress(b))}</div>` : ""}
      <div class="bp-popup-rule"></div>
      <button class="bp-popup-cta ${selected ? "bp-popup-cta--selected" : ""}" data-branch-id="${b.id}">
        ${ctaIcon}<span>${selected ? "Sucursal seleccionada" : "Elegir esta sucursal"}</span>
      </button>
    </div>
  `;
  infoWindow.setContent(html);
  infoWindow.open({ map: mapInstance, anchor: marker });

  setTimeout(() => {
    const cta = document.querySelector(`.bp-popup-cta[data-branch-id="${b.id}"]`);
    if (cta) {
      cta.addEventListener("click", () => {
        select(b, false);
        infoWindow.close();
      }, { once: true });
    }
  }, 0);
}

function renderMarkers(google) {
  if (!mapInstance) return;
  clearMarkers();

  const { AdvancedMarkerElement } = google.maps.marker;

  for (const b of props.branches) {
    const ll = branchLatLng(b);
    if (!ll) continue;

    const pinHtml = makePinHtml(google, isSelected(b));

    const marker = new AdvancedMarkerElement({
      map: mapInstance,
      position: ll,
      title: branchName(b),
      content: pinHtml,
    });

    marker.addListener("click", () => {
      select(b, false);
      openInfoWindow(b, marker);
    });

    markersById.set(Number(b.id), marker);
  }
}

function refreshSelectedIcons(google) {
  if (!mapInstance) return;
  for (const b of props.branches) {
    const m = markersById.get(Number(b.id));
    if (!m) continue;
    m.content = makePinHtml(google, isSelected(b));
  }
}

async function initMap() {
  if (!mapEl.value) return;
  if (mapInstance) return;

  apiError.value = "";
  try {
    const google = await loadGoogleMaps(["maps", "marker"]);

    const SAN_JUAN_CENTER = { lat: -31.5375, lng: -68.5364 }; // San Juan capital, Argentina

    mapInstance = new google.maps.Map(mapEl.value, {
      center: SAN_JUAN_CENTER,
      zoom: 12,
      mapId: "DEMO_MAP_ID", // requerido para AdvancedMarker
      gestureHandling: "greedy",
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: true,
      zoomControl: true,
      clickableIcons: false,
    });

    // Re-centrar después de que el container alcance su tamaño final
    // (sino el mapa puede mostrar zona random)
    setTimeout(() => {
      if (!mapInstance) return;
      mapInstance.setCenter(SAN_JUAN_CENTER);
    }, 80);

    infoWindow = new google.maps.InfoWindow({
      maxWidth: 260,
      pixelOffset: new google.maps.Size(0, -8),
    });

    apiReady.value = true;

    await nextTick();
    renderMarkers(google);
    fitToAllMarkers(google);

    // ❌ NO auto-seleccionamos. Aunque haya una sola sucursal disponible,
    // el cliente tiene que elegirla explícitamente para confirmar que está
    // de acuerdo con el punto de retiro (ver banner "Hay una sola sucursal..."
    // en el template).

    // Watcher: cuando cambia la selección, re-pintar pins
    watch(
      () => props.modelValue,
      () => refreshSelectedIcons(google)
    );

    // Watcher: cuando cambia la lista de sucursales, re-render
    watch(
      () => props.branches,
      () => {
        renderMarkers(google);
        fitToAllMarkers(google);
      },
      { deep: true }
    );
  } catch (e) {
    console.warn("[BranchPickerCards] no se pudo cargar Google Maps", e);
    apiError.value = "Configurá la API key (VITE_GOOGLE_MAPS_API_KEY) o revisá las restricciones de dominio.";
  }
}

onMounted(initMap);

onBeforeUnmount(() => {
  clearMarkers();
  if (infoWindow) infoWindow.close();
  mapInstance = null;
  infoWindow = null;
});
</script>

<style scoped>
.bp,
.bp :deep(*) {
  font-family: "Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
}

.bp {
  width: 100%;
  font-feature-settings: "cv02", "cv03", "cv04", "cv11";
  letter-spacing: 0.005em;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

/* ===== Aviso de sucursal única ===== */
.bp-single-alert {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px 14px;
  background: linear-gradient(180deg, rgba(21, 101, 192, 0.06) 0%, rgba(21, 101, 192, 0.10) 100%);
  border: 1px solid rgba(21, 101, 192, 0.18);
  border-radius: 12px;
}
.bp-single-alert-ico {
  width: 32px;
  height: 32px;
  border-radius: 999px;
  background: rgba(21, 101, 192, 0.14);
  color: rgb(var(--v-theme-primary));
  display: grid;
  place-items: center;
  flex: 0 0 auto;
}
.bp-single-alert-text {
  min-width: 0;
}
.bp-single-alert-title {
  font-weight: 540;
  font-size: var(--a11y-fs-body, 15px);
  letter-spacing: -0.005em;
  color: rgba(17, 24, 39, 0.92);
}
.bp-single-alert-sub {
  margin-top: 3px;
  font-size: var(--a11y-fs-sec, 14px);
  font-weight: 400;
  color: var(--a11y-gris, #5f6368);
  line-height: 1.4;
}

/* ===== Mapa ===== */
.bp-map-wrap {
  position: relative;
  width: 100%;
  height: 360px;
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid rgba(17, 24, 39, 0.10);
  background: #f3f4f6;
  box-shadow: inset 0 0 0 1px rgba(17, 24, 39, 0.02);
}

.bp-map-canvas {
  width: 100%;
  height: 100%;
}

.bp-map-empty,
.bp-map-loading {
  position: absolute;
  inset: 0;
  z-index: 401;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(2px);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 20px;
  text-align: left;
  color: var(--a11y-gris, #5f6368);
}
.bp-map-loading {
  flex-direction: row;
  font-size: var(--a11y-fs-body, 15px);
  font-weight: 460;
}
.bp-map-empty-title {
  font-weight: 540;
  font-size: var(--a11y-fs-body, 15px);
  color: rgba(17, 24, 39, 0.92);
  letter-spacing: -0.005em;
}
.bp-map-empty-sub {
  font-size: var(--a11y-fs-sec, 14px);
  font-weight: 400;
  color: var(--a11y-gris, #5f6368);
  margin-top: 3px;
  max-width: 320px;
  line-height: 1.4;
}

.bp-map-hint {
  position: absolute;
  bottom: 12px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 401;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: rgba(17, 24, 39, 0.86);
  color: #fff;
  border-radius: 999px;
  font-size: var(--a11y-fs-sec, 14px);
  font-weight: 460;
  letter-spacing: 0.01em;
  pointer-events: none;
  white-space: nowrap;
}

/* (estilos del InfoWindow van en el <style> global de abajo —
   el HTML del popup se inyecta fuera del árbol Vue, así que `:deep`
   en scoped CSS no llega hasta él) */

/* ===== Cards ===== */
.bp-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 12px;
}

.bp-card {
  display: flex;
  flex-direction: column;
  background: #fff;
  border: 1.5px solid rgba(17, 24, 39, 0.10);
  border-radius: 14px;
  overflow: hidden;
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
}
.bp-card:hover {
  border-color: rgba(21, 101, 192, 0.22);
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.06);
}
.bp-card.is-selected {
  border-color: rgb(var(--v-theme-primary));
  box-shadow: 0 0 0 3px rgba(21, 101, 192, 0.14);
}

.bp-body {
  appearance: none;
  background: #fff;
  border: 0;
  cursor: pointer;
  text-align: left;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1 1 auto;
  transition: background 0.18s ease;
  font: inherit;
  color: inherit;
}
.bp-body:hover {
  background: rgba(21, 101, 192, 0.03);
}
.bp-body:focus-visible {
  outline: none;
  background: rgba(21, 101, 192, 0.05);
  box-shadow: inset 0 0 0 2px rgba(21, 101, 192, 0.32);
}
.bp-card.is-selected .bp-body {
  background: linear-gradient(180deg, rgba(21, 101, 192, 0.04) 0%, rgba(21, 101, 192, 0.08) 100%);
}

/* Fila principal: ícono + nombre/horarios + radio */
.bp-row {
  display: flex;
  align-items: center;
  gap: 12px;
}
.bp-icon {
  flex: 0 0 auto;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: rgba(21, 101, 192, 0.08);
  color: rgb(var(--v-theme-primary));
  display: grid;
  place-items: center;
  transition: background 0.18s ease, color 0.18s ease;
}
.bp-icon.is-on {
  background: rgb(var(--v-theme-primary));
  color: #fff;
}
.bp-info {
  min-width: 0;
  flex: 1 1 auto;
}
.bp-name {
  font-weight: 540;
  font-size: 15px;
  letter-spacing: -0.005em;
  color: rgba(17, 24, 39, 0.94);
  line-height: 1.2;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.bp-hours {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: var(--a11y-fs-sec, 14px);
  font-weight: 400;
  color: var(--a11y-gris, #5f6368);
  margin-top: 2px;
}
.bp-hours .v-icon {
  color: var(--a11y-gris, #5f6368);
  flex: 0 0 auto;
}

.bp-radio {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 1.5px solid rgba(17, 24, 39, 0.18);
  background: #fff;
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  color: #fff;
  transition: background 0.18s ease, border-color 0.18s ease;
}
.bp-radio.is-on {
  background: rgb(var(--v-theme-primary));
  border-color: rgb(var(--v-theme-primary));
}

/* Pie con dos links pequeños (toggle detalles + cómo llegar) */
.bp-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-top: 4px;
  border-top: 1px solid rgba(17, 24, 39, 0.06);
  margin-top: 2px;
}
.bp-detail-toggle {
  appearance: none;
  background: transparent;
  border: 0;
  padding: 4px 0;
  min-height: var(--a11y-toque, 44px);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: var(--a11y-fs-sec, 14px);
  font-weight: 460;
  color: var(--a11y-gris, #5f6368);
  letter-spacing: 0.005em;
  transition: color 0.18s ease;
}
.bp-detail-toggle:hover {
  color: rgba(17, 24, 39, 0.9);
}

/* Detalles expandibles (dirección + teléfono) */
.bp-details {
  margin-top: 6px;
  padding-top: 8px;
  border-top: 1px dashed rgba(17, 24, 39, 0.08);
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.bp-line {
  display: inline-flex;
  align-items: flex-start;
  gap: 6px;
  font-size: var(--a11y-fs-sec, 14px);
  font-weight: 400;
  color: var(--a11y-gris, #5f6368);
  line-height: 1.35;
}
.bp-line .v-icon {
  color: var(--a11y-gris, #5f6368);
  flex: 0 0 auto;
  margin-top: 1px;
}

/* Animación de expansión */
.bp-fade-enter-active,
.bp-fade-leave-active {
  transition: opacity 0.18s ease, max-height 0.22s ease;
  overflow: hidden;
  max-height: 200px;
}
.bp-fade-enter-from,
.bp-fade-leave-to {
  opacity: 0;
  max-height: 0;
}

.bp-extlink {
  display: inline-flex;
  align-items: center;
  min-height: var(--a11y-toque, 44px);
  gap: 3px;
  font-size: var(--a11y-fs-sec, 14px);
  font-weight: 460;
  color: rgb(var(--v-theme-primary));
  text-decoration: none;
  transition: gap 0.16s ease;
}
.bp-extlink:hover {
  gap: 5px;
  text-decoration: underline;
  text-underline-offset: 3px;
}

@media (max-width: 700px) {
  .bp,
  .bp-list {
    gap: 10px;
  }
  .bp-map-wrap {
    height: 240px;
    border-radius: 12px;
  }
  .bp-list {
    grid-template-columns: 1fr;
  }
  .bp-map-hint {
    font-size: var(--a11y-fs-min, 13px);
    padding: 5px 10px;
    bottom: 10px;
  }
  .bp-single-alert {
    padding: 10px 12px;
    gap: 10px;
  }
  .bp-card {
    border-radius: 12px;
    border-width: 1px;
  }
  .bp-body {
    padding: 12px 12px 10px;
  }
}

@media (max-width: 420px) {
  .bp-map-wrap {
    height: 200px;
  }
  .bp-body {
    padding: 10px 10px 8px;
  }
}
</style>

<!-- ✅ Estilos GLOBALES (no scoped) — el HTML del InfoWindow se inyecta
     fuera del árbol Vue (DOM de Google Maps), así que :deep no llega.
     Las clases tienen prefijo bp-/gm- exclusivos del mapa. -->
<style>
.bp-popup {
  font-family: "Inter", system-ui, sans-serif;
  padding: 4px 4px 2px;
  width: 260px;
  max-width: 260px;
  display: flex;
  flex-direction: column;
}
.bp-popup-name {
  font-weight: 500;
  font-size: var(--a11y-fs-body, 15px);
  color: rgba(17, 24, 39, 0.94);
  letter-spacing: -0.005em;
  line-height: 1.25;
  margin-bottom: 6px;
}
.bp-popup-addr {
  font-size: var(--a11y-fs-sec, 14px);
  color: var(--a11y-gris, #5f6368);
  font-weight: 400;
  line-height: 1.5;
}
.bp-popup-rule {
  height: 1px;
  background: rgba(0, 0, 0, 0.06);
  margin: 12px 0 10px;
}

/* CTA sober: 36px, radius 6 — mismo patrón que ml-btn--sm del shop */
.bp-popup-cta {
  appearance: none;
  border: 0;
  cursor: pointer;
  height: 36px;
  padding: 0 14px;
  border-radius: 6px;
  background: rgb(21, 101, 192);
  color: #fff;
  font-size: var(--a11y-fs-body, 15px);
  font-weight: 500;
  letter-spacing: 0.005em;
  width: 100%;
  font-family: inherit;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background 0.16s ease, color 0.16s ease;
  box-shadow: none;
}
.bp-popup-cta:hover {
  background: rgb(13, 71, 161);
}
/* Variante seleccionada — tonal azul suave (mismo patrón ml-btn-cart) */
.bp-popup-cta--selected {
  background: rgba(21, 101, 192, 0.08);
  color: rgb(21, 101, 192);
  font-weight: 460;
  cursor: default;
}
.bp-popup-cta--selected:hover {
  background: rgba(21, 101, 192, 0.12);
}

/* Container del InfoWindow: radius + sombra suave + padding */
.gm-style .gm-style-iw-c {
  border-radius: 14px !important;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.16), 0 2px 4px rgba(0, 0, 0, 0.06) !important;
  padding: 14px 14px 12px !important;
  max-width: none !important;
}
.gm-style .gm-style-iw-d {
  overflow: hidden !important;
  padding: 0 !important;
  max-width: none !important;
}
/* "Cola" del tooltip */
.gm-style .gm-style-iw-tc::after {
  background: #fff !important;
  box-shadow: none !important;
}

/* Botón de cierre del InfoWindow — custom, sober */
.gm-ui-hover-effect {
  top: 6px !important;
  right: 6px !important;
  width: 28px !important;
  height: 28px !important;
  border-radius: 6px !important;
  opacity: 1 !important;
  background: transparent !important;
  transition: background 0.14s ease !important;
}
.gm-ui-hover-effect:hover {
  background: rgba(0, 0, 0, 0.06) !important;
}
.gm-ui-hover-effect > span {
  width: 16px !important;
  height: 16px !important;
  margin: 6px !important;
  background-color: rgba(17, 24, 39, 0.55) !important;
}

/* Rediseño 2026-12-08: en escritorio el mapa más bajo; en celular las
   sucursales primero (son lo que se elige) y el mapa chico debajo. */
.bp-map-wrap { height: 280px; }
@media (max-width: 599px) {
  .bp-map-wrap { order: 2; height: 180px; }
  .bp-map-hint { display: none; }
}
</style>
