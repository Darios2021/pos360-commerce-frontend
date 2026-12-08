<template>
  <div class="sb-wrap" @keydown.esc.prevent="close" ref="wrap">
    <v-text-field
      v-model="text"
      variant="solo"
      density="comfortable"
      hide-details
      clearable
      class="sb-input"
      :placeholder="placeholderText"
      prepend-inner-icon="mdi-magnify"
      type="search"
      name="q"
      autocomplete="off"
      role="combobox"
      autocorrect="off"
      autocapitalize="off"
      spellcheck="false"
      @keydown.down.prevent="move(1)"
      @keydown.up.prevent="move(-1)"
      @keydown.enter.prevent="onEnter"
      @focus="onFocus"
      @blur="onBlur"
      @click:clear="clear"
      @input="onType"
    />

    <!-- Dropdown -->
    <div v-if="open && (showHistory || loading || showEmpty || termSuggestions.length)" class="sb-dd">
      <!-- Busquedas recientes (como Mercado Libre): campo vacio o coincidencias -->
      <ul v-if="showHistory" class="sb-list sb-list--hist" role="listbox">
        <li v-for="(h, i) in historyMatches" :key="'h-' + h" role="option">
          <div class="sb-row sb-row--hist" :class="{ active: activeIdx === -2 - i }" @mouseenter="activeIdx = -2 - i">
            <button type="button" class="sb-hist-go" @mousedown.prevent="searchTerm(h)">
              <v-icon size="16" class="sb-row-icon">mdi-clock-outline</v-icon>
              <span class="sb-row-text">{{ h }}</span>
            </button>
            <button
              type="button"
              class="sb-hist-del"
              aria-label="Quitar del historial"
              @mousedown.prevent="removeHistory(h)"
            >
              <v-icon size="16">mdi-close</v-icon>
            </button>
          </div>
        </li>
      </ul>

      <div v-if="loading && !showHistory" class="sb-status">
        <v-icon size="14" class="sb-status-icon">mdi-loading mdi-spin</v-icon>
        Buscando…
      </div>

      <template v-else-if="normalize(text).length >= 2">
        <ul v-if="termSuggestions.length" class="sb-list" role="listbox">
          <!-- Row 0: buscar el término exacto -->
          <li role="option">
            <button
              class="sb-row sb-row--search"
              :class="{ active: activeIdx === -1 }"
              type="button"
              @mouseenter="activeIdx = -1"
              @mousedown.prevent="goSearch"
            >
              <v-icon size="16" class="sb-row-icon">mdi-magnify</v-icon>
              <span class="sb-row-text">
                <span class="sb-row-typed">{{ normalize(text) }}</span>
                <span class="sb-row-hint"> · buscar esto</span>
              </span>
              <v-icon size="13" class="sb-row-arr">mdi-arrow-right</v-icon>
            </button>
          </li>

          <!-- Predicciones de texto -->
          <li
            v-for="(s, i) in termSuggestions"
            :key="s.product_id + '-' + i"
            role="option"
          >
            <button
              class="sb-row"
              :class="{ active: i === activeIdx }"
              type="button"
              @mouseenter="activeIdx = i"
              @mousedown.prevent="searchTerm(s.name)"
            >
              <v-icon size="15" class="sb-row-icon">mdi-magnify</v-icon>
              <!-- eslint-disable-next-line vue/no-v-html -->
              <span class="sb-row-text" v-html="highlightCompletion(s.name)"></span>
            </button>
          </li>
        </ul>

        <!-- Empty state -->
        <div v-else-if="showEmpty" class="sb-empty">
          Sin resultados para "{{ normalize(text) }}"
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, computed, onMounted, onBeforeUnmount } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useDisplay } from "vuetify";
import { getSuggestions } from "@/modules/shop/service/shop.public.api";

const props = defineProps({
  branchId: { type: Number, default: 3 },
  mode: { type: String, default: "home" },
  categoryId: { type: Number, default: null },
});

// Placeholder en minúscula y compacto en mobile, normal en desktop.
const { smAndDown } = useDisplay();
const placeholderText = computed(() =>
  smAndDown.value ? "buscar productos..." : "Buscar productos..."
);

const router = useRouter();
const route = useRoute();

const wrap = ref(null);

const text = ref(String(route.query.q || ""));
const open = ref(false);
const suggestions = ref([]);
const activeIdx = ref(-1);
const loading = ref(false);

let tmr = null;

// ── Historial de busquedas (localStorage, solo en este navegador) ──────────
const HIST_KEY = "shop_search_history";
const HIST_MAX = 8;
const history = ref([]);

function loadHistory() {
  try {
    const arr = JSON.parse(window.localStorage.getItem(HIST_KEY) || "[]");
    history.value = Array.isArray(arr) ? arr.filter((x) => typeof x === "string" && x.trim()) : [];
  } catch {
    history.value = [];
  }
}
function saveHistory() {
  try {
    window.localStorage.setItem(HIST_KEY, JSON.stringify(history.value));
  } catch {
    /* sin almacenamiento: el historial queda solo en memoria */
  }
}
function addHistory(q) {
  const v = normalize(q);
  if (!v) return;
  const low = v.toLowerCase();
  history.value = [v, ...history.value.filter((h) => h.toLowerCase() !== low)].slice(0, HIST_MAX);
  saveHistory();
}
function removeHistory(h) {
  history.value = history.value.filter((x) => x !== h);
  saveHistory();
}

// Campo vacio: todo el historial. Escribiendo: las recientes que coinciden (hasta 3).
const historyMatches = computed(() => {
  const q = normalize(text.value).toLowerCase();
  if (!q) return history.value;
  return history.value.filter((h) => h.toLowerCase().includes(q) && h.toLowerCase() !== q).slice(0, 3);
});
const showHistory = computed(() => historyMatches.value.length > 0);

function normalize(v) {
  return String(v || "").trim();
}

// Deduplicate suggestions by name (case-insensitive) and limit
const termSuggestions = computed(() => {
  const seen = new Set();
  const result = [];
  for (const s of suggestions.value) {
    const key = (s.name || "").toLowerCase().trim();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    result.push(s);
    if (result.length >= 8) break;
  }
  return result;
});

const showEmpty = computed(() => {
  const q = normalize(text.value);
  return open.value && !loading.value && q.length >= 2 && suggestions.value.length === 0;
});

function close() {
  open.value = false;
  activeIdx.value = -1;
}

function onFocus() {
  open.value = true;
  const q = normalize(text.value);
  if (q.length >= 2) {
    clearTimeout(tmr);
    tmr = setTimeout(fetchSuggestions, 0);
  }
}

function onBlur() {
  setTimeout(() => close(), 130);
}

function onDocClick(e) {
  if (!wrap.value) return;
  if (!wrap.value.contains(e.target)) close();
}
onMounted(() => {
  loadHistory();
  document.addEventListener("click", onDocClick);
});
onBeforeUnmount(() => document.removeEventListener("click", onDocClick));

async function fetchSuggestions() {
  const q = normalize(text.value);
  if (q.length < 2) {
    suggestions.value = [];
    loading.value = false;
    return;
  }

  loading.value = true;
  try {
    const r = await getSuggestions({
      branch_id: props.branchId,
      q,
      limit: 10,
    });

    const arr = Array.isArray(r?.items) ? r.items : Array.isArray(r) ? r : [];
    suggestions.value = arr;
    open.value = true;
    activeIdx.value = -1;
  } catch (e) {
    console.warn("fetchSuggestions error", e);
    suggestions.value = [];
  } finally {
    loading.value = false;
  }
}

function onType() {
  open.value = true;
  clearTimeout(tmr);
  tmr = setTimeout(fetchSuggestions, 240);
}

// activeIdx: -2-k = reciente k, -1 = fila "Buscar X", 0..n = sugerencias.
// El orden en pantalla es recientes, "Buscar X" (si hay texto) y sugerencias.
function navOrder() {
  const order = historyMatches.value.map((_, k) => -2 - k);
  if (normalize(text.value).length >= 2 && termSuggestions.value.length) {
    order.push(-1, ...termSuggestions.value.map((_, k) => k));
  }
  return order;
}
function move(dir) {
  if (!open.value) open.value = true;
  const order = navOrder();
  if (!order.length) return;
  const pos = order.indexOf(activeIdx.value);
  const next = pos === -1 ? (dir > 0 ? 0 : order.length - 1) : (pos + dir + order.length) % order.length;
  activeIdx.value = order[next];
}

function searchTerm(name) {
  const q = normalize(name);
  close();
  if (!q) return;
  text.value = q;
  addHistory(q);
  router.push({ name: "shopSearch", query: { q } });
}

function goSearch() {
  searchTerm(text.value);
}

function onEnter() {
  const i = activeIdx.value;
  if (open.value && i >= 0 && termSuggestions.value[i]) {
    searchTerm(termSuggestions.value[i].name);
    return;
  }
  if (open.value && i <= -2 && historyMatches.value[-2 - i]) {
    searchTerm(historyMatches.value[-2 - i]);
    return;
  }
  searchTerm(text.value);
}

function clear() {
  text.value = "";
  suggestions.value = [];
  loading.value = false;
  close();
  const nq = { ...route.query };
  delete nq.q;
  nq.page = "1";
  router.replace({ name: route.name, params: route.params, query: nq });
}

// Bold the part that completes the typed query (ML-style)
function escHtml(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function highlightCompletion(name) {
  const q = normalize(text.value).toLowerCase();
  const n = (name || "").toLowerCase();
  if (q && n.startsWith(q)) {
    const typed = escHtml(name.slice(0, q.length));
    const rest = escHtml(name.slice(q.length));
    return `${typed}<strong>${rest}</strong>`;
  }
  // fallback: bold everything after first word match
  return `<strong>${escHtml(name)}</strong>`;
}

watch(
  () => route.query.q,
  (v) => {
    const nv = String(v || "");
    if (nv !== String(text.value || "")) text.value = nv;
  }
);
</script>

<style scoped>
.sb-wrap {
  position: relative;
  width: 100%;
}

/* INPUT */
.sb-input :deep(.v-field) {
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.98) !important;
  border: 1px solid rgba(0, 0, 0, 0.08) !important;
}

.sb-input :deep(input),
.sb-input :deep(.v-field__input) {
  color: rgba(0, 0, 0, 0.92) !important;
  caret-color: rgba(0, 0, 0, 0.92) !important;
}

.sb-input :deep(input::placeholder),
.sb-input :deep(.v-field__input::placeholder) {
  color: var(--a11y-gris, #5f6368) !important;
  opacity: 1 !important;
}

.sb-input :deep(.v-icon),
.sb-input :deep(.v-field__prepend-inner .v-icon),
.sb-input :deep(.v-field__append-inner .v-icon) {
  color: var(--a11y-gris, #5f6368) !important;
}

/* DROPDOWN */
.sb-dd {
  position: absolute;
  top: calc(100% + 5px);
  left: 0;
  right: 0;
  background: #fff !important;
  color: #222 !important;
  border-radius: 16px;
  border: 1px solid rgba(0, 0, 0, 0.09);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.13);
  overflow: hidden;
  z-index: 9999;
}

/* List */
.sb-list {
  list-style: none;
  margin: 0;
  padding: 6px 0;
  max-height: min(55vh, 380px);
  overflow: auto;
  -webkit-overflow-scrolling: touch;
}

/* Status */
.sb-status {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 12px 16px;
  font-size: var(--a11y-fs-sec, 14px);
  color: var(--a11y-gris, #5f6368) !important;
}
.sb-status-icon { opacity: 0.6; }

/* Empty */
.sb-empty {
  padding: 14px 16px;
  font-size: var(--a11y-fs-sec, 14px);
  color: var(--a11y-gris, #5f6368) !important;
}

/* Row base */
.sb-row {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 16px;
  min-height: var(--a11y-toque, 44px);
  border: 0;
  background: transparent;
  cursor: pointer;
  text-align: left;
  transition: background 0.1s;
  color: #222 !important;
}
.sb-row:hover,
.sb-row.active {
  background: rgba(0, 0, 0, 0.05);
}

/* "Buscar X" row — slightly distinct */
.sb-row--search {
  background: rgba(52, 131, 250, 0.04);
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
  margin-bottom: 2px;
}
.sb-row--search:hover,
.sb-row--search.active {
  background: rgba(52, 131, 250, 0.1);
}

/* Icon */
.sb-row-icon {
  color: rgba(0, 0, 0, 0.35) !important;
  flex: 0 0 auto;
}
.sb-row--search .sb-row-icon {
  color: #3483fa !important;
}

/* Text */
.sb-row-text {
  flex: 1;
  font-size: var(--a11y-fs-body, 15px);
  line-height: 1.25;
  color: #222 !important;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.sb-row-text :deep(strong) {
  font-weight: 400;
  color: #111 !important;
}

/* "buscar esto" hint */
.sb-row-typed {
  font-weight: 400;
  color: #3483fa !important;
}
.sb-row-hint {
  font-size: var(--a11y-fs-min, 13px);
  color: var(--a11y-gris, #5f6368) !important;
  font-weight: 400;
}

/* Arrow icon on "Buscar X" row */
.sb-row-arr {
  color: #3483fa !important;
  flex: 0 0 auto;
}

/* Recientes */
.sb-list--hist + .sb-list,
.sb-list--hist + .sb-status,
.sb-list--hist + .sb-empty {
  border-top: 1px solid rgba(0, 0, 0, 0.06);
}
.sb-row--hist {
  padding: 0 6px 0 0;
  cursor: default;
}
.sb-hist-go {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 0 9px 16px;
  min-height: var(--a11y-toque, 44px);
  border: 0;
  background: transparent;
  cursor: pointer;
  text-align: left;
  color: #222 !important;
}
.sb-hist-del {
  flex: 0 0 auto;
  width: 36px;
  height: 36px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--a11y-gris, #5f6368) !important;
  cursor: pointer;
  opacity: 0;
}
.sb-row--hist:hover .sb-hist-del,
.sb-row--hist.active .sb-hist-del,
.sb-hist-del:focus-visible {
  opacity: 1;
}
.sb-hist-del:hover {
  background: rgba(0, 0, 0, 0.06);
}
@media (hover: none) {
  .sb-hist-del { opacity: 1; }
}
/* type=search: sin la cruz nativa (ya esta la de Vuetify) */
.sb-input :deep(input[type="search"]::-webkit-search-cancel-button) {
  -webkit-appearance: none;
  appearance: none;
}

/* Mobile */
@media (max-width: 600px) {
  .sb-dd {
    border-radius: 14px;
  }
  .sb-list {
    max-height: min(50vh, 320px);
  }
  .sb-row {
    padding: 9px 14px;
    gap: 9px;
  }
  .sb-row-text {
    font-size: var(--a11y-fs-body, 15px);
  }

  /* Placeholder más chico y siempre en minúscula en mobile */
  .sb-input :deep(input::placeholder),
  .sb-input :deep(.v-field__input::placeholder) {
    font-size: var(--a11y-fs-sec, 14px) !important;
    text-transform: lowercase !important;
    letter-spacing: 0.1px;
    opacity: 1 !important;
  }
  /* Lo que escribe el usuario también queda en minúscula visualmente
     (no afecta la query, sólo el render del campo) */
  .sb-input :deep(input),
  .sb-input :deep(.v-field__input) {
    font-size: var(--a11y-fs-body, 15px) !important;
    text-transform: lowercase;
  }
}
</style>
