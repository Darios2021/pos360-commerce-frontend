<!-- ✅ COPY-PASTE FINAL COMPLETO -->
<template>
  <div class="scm-root" :class="{ mobile: isMobile }">
    <!-- DESKTOP -->
    <v-menu
      v-if="!isMobile"
      v-model="menu"
      location="bottom start"
      :close-on-content-click="false"
      offset="12"
      transition="fade-transition"
      content-class="scm-menu-content"
    >
      <template #activator="{ props }">
        <button class="scm-trigger" v-bind="props" type="button" aria-label="Categorías">
          <span class="scm-trigger-text">Categorías</span>
          <v-icon size="16" class="scm-trigger-ico">mdi-chevron-down</v-icon>
        </button>
      </template>

      <!-- Rediseño 2026-12-04 (pedido del usuario: el anterior era poco intuitivo).
           Todos los rubros a la vista, cada uno con sus subcategorías, sin depender
           del hover; buscador arriba para filtrar. -->
      <v-card class="scm-card scm-card--todo" elevation="16" rounded="xl">
        <div class="scm-todo">
          <header class="scm-top">
            <h2 class="scm-top-title">Todas las categorías</h2>
            <label class="scm-filtro">
              <v-icon size="24" aria-hidden="true">mdi-magnify</v-icon>
              <input
                v-model="filtro"
                type="search"
                placeholder="Buscar una categoría"
                aria-label="Buscar una categoría"
              />
            </label>
          </header>

          <div class="scm-cols">
            <section v-for="p in parentsFiltrados" :key="p.id" class="scm-rubro">
              <button type="button" class="scm-rubro-tit" @click="pickParent(p)">
                <span class="scm-rubro-ico"><v-icon size="22">{{ iconFor(p) }}</v-icon></span>
                <span>{{ bonito(p.name) }}</span>
              </button>
              <ul class="scm-rubro-subs">
                <li v-for="sub in subsDe(p)" :key="sub.id">
                  <button
                    type="button"
                    class="scm-sub-lnk"
                    @click="pickChild({ ...sub, category_id: sub.category_id || p.id })"
                  >
                    {{ bonito(sub.name) }}
                  </button>
                </li>
              </ul>
            </section>
            <p v-if="!parentsFiltrados.length" class="scm-nada">
              No hay categorías con "{{ filtro }}".
            </p>
          </div>
        </div>
      </v-card>
    </v-menu>

    <!-- MOBILE -->
    <button v-else class="scm-trigger" type="button" @click="mobileCats = true">
      <span class="scm-trigger-text">Categorías</span>
      <v-icon size="16" class="scm-trigger-ico">mdi-chevron-down</v-icon>
    </button>

    <v-navigation-drawer
      v-model="mobileCats"
      location="left"
      temporary
      width="320"
      class="scm-drawer"
    >
      <div class="scm-drawer-head">
        <div>
          <div class="scm-drawer-kicker">Explorar</div>
          <div class="scm-drawer-title">Categorías</div>
        </div>

        <v-btn icon variant="text" aria-label="Cerrar categorías" @click="mobileCats = false">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </div>

      <v-divider />

      <div class="scm-acc">
        <div v-for="p in parents" :key="p.id" class="scm-acc-item">
          <button
            type="button"
            class="scm-acc-parent"
            :class="{ open: openParentId === Number(p.id) }"
            @click="toggleParent(p)"
          >
            <div class="scm-acc-parent-main">
              <span class="scm-thumb scm-thumb--md">
                <v-icon size="18">{{ iconFor(p) }}</v-icon>
              </span>
              <span class="scm-acc-title">{{ bonito(p.name) }}</span>
              <span
                v-if="(childrenByParent[p.id] || []).length"
                class="scm-acc-badge"
              >
                {{ (childrenByParent[p.id] || []).length }}
              </span>
            </div>

            <v-icon size="16">
              {{ openParentId === Number(p.id) ? "mdi-chevron-up" : "mdi-chevron-down" }}
            </v-icon>
          </button>

          <v-expand-transition>
            <div
              v-show="openParentId === Number(p.id)"
              class="scm-acc-children"
            >
              <button
                v-for="c in (childrenByParent[p.id] || [])"
                :key="c.id"
                type="button"
                class="scm-acc-child"
                @click="pickChildMobile(c)"
              >
                <span class="scm-thumb scm-thumb--sm">
                  <v-icon size="14">{{ iconFor(c, p) }}</v-icon>
                </span>
                <span>{{ bonito(c.name) }}</span>
              </button>

              <button
                type="button"
                class="scm-acc-all"
                @click="pickParentMobile(p)"
              >
                Ver todo {{ bonito(p.name) }}
              </button>

              <div
                v-if="!(childrenByParent[p.id] || []).length"
                class="scm-acc-empty"
              >
                No hay subcategorías para este rubro.
              </div>
            </div>
          </v-expand-transition>
        </div>
      </div>
    </v-navigation-drawer>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from "vue";
import { useRouter, useRoute } from "vue-router";
import { useDisplay } from "vuetify";
import {
  getPublicParentCategories,
  getPublicSubcategoriesMap,
} from "@/modules/shop/service/shop.taxonomy.api";

const router = useRouter();
const route = useRoute();
const { smAndDown } = useDisplay();

const isMobile = computed(() => !!smAndDown.value);

const menu = ref(false);
const mobileCats = ref(false);

const hoverParentId = ref(null);
const openParentId = ref(null);

const parentsList = ref([]);
const subMap = ref({});

const parents = computed(() =>
  (parentsList.value || []).slice().sort((a, b) =>
    String(a.name || "").localeCompare(String(b.name || ""), "es")
  )
);

const childrenByParent = computed(() => subMap.value || {});

const hoverParent = computed(
  () =>
    parents.value.find(
      (x) => Number(x.id) === Number(hoverParentId.value)
    ) || null
);

const hoverChildren = computed(() => {
  const pid = Number(hoverParentId.value || 0);
  if (!pid) return [];
  return (childrenByParent.value[pid] || []).slice().sort((a, b) =>
    String(a.name || "").localeCompare(String(b.name || ""), "es")
  );
});

function iconFor(c, parent = null) {
  const name = String(c?.name || "").toLowerCase();
  const parentName = String(parent?.name || "").toLowerCase();
  const text = `${name} ${parentName}`;

  // Rubros que antes caían en el ícono genérico (2026-12-04).
  if (/seguridad/.test(name)) return "mdi-shield-lock-outline";
  if (/monitoreo|videovigil/.test(name)) return "mdi-cctv";
  if (/automatiz|port[oó]n/.test(name)) return "mdi-gate";
  if (/cable estruct|utp|patch/.test(name)) return "mdi-ethernet-cable";
  if (/cableado/.test(name)) return "mdi-cable-data";
  if (/central tel/.test(name)) return "mdi-phone-classic";
  if (/comunicaci|handy/.test(name)) return "mdi-radio-handheld";
  if (/entreten/.test(name)) return "mdi-gamepad-variant";
  if (/ferreter/.test(name)) return "mdi-tools";
  if (/telefon/.test(name)) return "mdi-phone";
  if (/informat/.test(name)) return "mdi-desktop-classic";
  if (/varios/.test(name)) return "mdi-dots-grid";

  if (/(audio|auricul|parlant|sonido|altavoz)/.test(text)) return "mdi-headphones";
  if (/(celu|tel[eé]fono|smartphone|m[oó]vil)/.test(text)) return "mdi-cellphone";
  if (/(tablet|ipad)/.test(text)) return "mdi-tablet";
  if (/(notebook|laptop|portátil|portatil)/.test(text)) return "mdi-laptop";
  if (/(comput|pc |pc$|monitor|teclado|mouse|gamer)/.test(text)) return "mdi-monitor-dashboard";
  if (/(impres|tinta|tóner|toner)/.test(text)) return "mdi-printer";
  if (/(cable|cargad|usb|adapt)/.test(text)) return "mdi-usb-port";
  if (/(bater|pila|power\s?bank)/.test(text)) return "mdi-battery-charging";
  if (/(holder|soporte)/.test(text)) return "mdi-cellphone-link";
  if (/(funda|protector|hidrog|vidrio|templ)/.test(text)) return "mdi-shield-outline";
  if (/(reloj|smartwatch)/.test(text)) return "mdi-watch";
  if (/(bici|moto|automotor|auto |veh[ií])/.test(text)) return "mdi-motorbike";
  if (/(energ|solar|panel)/.test(text)) return "mdi-solar-power";
  if (/(electr|chip|electrón)/.test(text)) return "mdi-chip";
  if (/(hogar|casa|mueble|electrodom)/.test(text)) return "mdi-sofa";
  if (/(herra|tool|llave)/.test(text)) return "mdi-tools";
  if (/(juego|consol|gaming|playstation|xbox)/.test(text)) return "mdi-gamepad-variant";
  if (/(tv|televis|smart\s?tv)/.test(text)) return "mdi-television";
  if (/(c[aá]mara|fotograf)/.test(text)) return "mdi-camera";
  if (/(libro|papel|oficina)/.test(text)) return "mdi-book-open-variant";
  if (/(juguet|infantil|niño)/.test(text)) return "mdi-teddy-bear";
  if (/(salud|bellez|cuidado)/.test(text)) return "mdi-heart-pulse";
  if (/(deport|fitness|gym)/.test(text)) return "mdi-dumbbell";
  if (/(comida|aliment|cocina)/.test(text)) return "mdi-silverware-fork-knife";
  if (/(ilumin|lampara|luz)/.test(text)) return "mdi-lightbulb-outline";
  if (/(seguridad|alarma|c[aá]m)/.test(text)) return "mdi-shield-lock-outline";

  return "mdi-shape-outline";
}

function getGroupLabel(s) {
  return (
    s?.group_name ||
    s?.group ||
    s?.section ||
    s?.section_name ||
    s?.family ||
    s?.family_name ||
    ""
  );
}

const groupedHoverChildren = computed(() => {
  const items = hoverChildren.value || [];
  if (!items.length) return [];

  const groups = new Map();
  for (const s of items) {
    const label = String(getGroupLabel(s) || "").trim() || "Subcategorías";
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label).push(s);
  }

  return Array.from(groups.entries()).map(([title, list]) => ({
    key: title,
    title,
    items: list,
  }));
});

function buildChildQuery(parentId, subId) {
  const nq = { ...route.query };
  nq.category_id = String(parentId);
  nq.subcategory_id = String(subId);
  nq.sub = String(subId);
  nq.page = "1";
  return nq;
}

function buildParentQuery(parentId) {
  const nq = { ...route.query };
  nq.category_id = String(parentId);
  delete nq.subcategory_id;
  delete nq.sub;
  nq.page = "1";
  return nq;
}

function pickParent(c) {
  const pid = Number(c?.id || 0);
  if (!pid) return;

  router.push({
    name: "shopCategory",
    params: { id: pid },
    query: buildParentQuery(pid),
  });

  menu.value = false;
}

function pickChild(s) {
  const subId = Number(s?.id || 0);
  const parentId = Number(s?.category_id || hoverParentId.value || 0);
  if (!subId || !parentId) return;

  router.push({
    name: "shopCategory",
    params: { id: parentId },
    query: buildChildQuery(parentId, subId),
  });

  menu.value = false;
}

function toggleParent(p) {
  const id = Number(p?.id || 0);
  openParentId.value = openParentId.value === id ? null : id;
}

async function pickParentMobile(p) {
  const pid = Number(p?.id || 0);
  if (!pid) return;

  await router.push({
    name: "shopCategory",
    params: { id: pid },
    query: buildParentQuery(pid),
  });

  mobileCats.value = false;
}

async function pickChildMobile(s) {
  const subId = Number(s?.id || 0);
  const parentId = Number(s?.category_id || 0);
  if (!subId || !parentId) return;

  await router.push({
    name: "shopCategory",
    params: { id: parentId },
    query: buildChildQuery(parentId, subId),
  });

  mobileCats.value = false;
}

function ensureDesktopDefaultSelection() {
  if (!isMobile.value && !hoverParentId.value && parents.value.length) {
    hoverParentId.value = Number(parents.value[0].id);
  }
}

watch(menu, (val) => {
  if (val) ensureDesktopDefaultSelection();
});

watch(
  () => parents.value,
  () => {
    ensureDesktopDefaultSelection();
  },
  { deep: true }
);

onMounted(async () => {
  parentsList.value = await getPublicParentCategories();
  subMap.value = await getPublicSubcategoriesMap(parentsList.value);

  hoverParentId.value = parents.value.length ? Number(parents.value[0].id) : null;
  openParentId.value = null;
});

/* ---- Menú de escritorio con todo a la vista ---- */
const filtro = ref("");
const sinTildes = (x) => String(x || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

const subsOrdenadas = (p) =>
  (childrenByParent.value[p.id] || []).slice().sort((a, b) =>
    String(a.name || "").localeCompare(String(b.name || ""), "es")
  );

function subsDe(p) {
  const q = sinTildes(filtro.value).trim();
  const todas = subsOrdenadas(p);
  if (!q || sinTildes(p.name).includes(q)) return todas;
  return todas.filter((x) => sinTildes(x.name).includes(q));
}

const parentsFiltrados = computed(() => {
  const q = sinTildes(filtro.value).trim();
  if (!q) return parents.value;
  return parents.value.filter(
    (p) => sinTildes(p.name).includes(q) || subsOrdenadas(p).some((x) => sinTildes(x.name).includes(q))
  );
});

watch(menu, (v) => { if (!v) filtro.value = ""; });

/* Los nombres llegan en mayúsculas y sin tildes: se muestran en minúscula,
   con mayúscula inicial, tildes y siglas en su lugar. */
const TILDES = {
  computacion: "computación", automatizacion: "automatización", comunicacion: "comunicación",
  energia: "energía", iluminacion: "iluminación", informatica: "informática", telefonia: "telefonía",
  telefonica: "telefónica", electronica: "electrónica", microfonos: "micrófonos", megafono: "megáfono",
  camaras: "cámaras", analogos: "análogos", inalambrico: "inalámbrico", instalacion: "instalación",
  telefono: "teléfono", automovil: "automóvil", baterias: "baterías", laminas: "láminas",
  ferreterias: "ferreterías", movil: "móvil", porton: "portón", basico: "básico",
};
const SIGLAS = new Set(["ip", "tv", "usb", "led", "utp", "fm", "pc"]);

function bonito(nombre) {
  const s = String(nombre || "").toLowerCase().replace(/[a-zñáéíóú]+/g, (w) =>
    SIGLAS.has(w) ? w.toUpperCase() : TILDES[w] || w
  );
  return s.replace(/(^|\/\s*)([a-zñáéíóú])/g, (m, a, b) => a + b.toUpperCase());
}
</script>

<style scoped>
.scm-root {
  display: inline-flex;
  align-items: center;
  font-family: "Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
}

.scm-root,
.scm-card,
.scm-card * {
  font-family: "Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  font-feature-settings: "cv02", "cv03", "cv04", "cv11";
}

:global(.scm-menu-content) {
  left: 12px !important;
  right: 12px !important;
  max-width: calc(100vw - 24px) !important;
}

/* Miniaturas (thumb) reutilizables */
.scm-thumb {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border-radius: 10px;
  background: linear-gradient(180deg, rgba(21, 101, 192, 0.06) 0%, rgba(21, 101, 192, 0.10) 100%);
  color: rgba(21, 101, 192, 0.85);
  border: 1px solid rgba(21, 101, 192, 0.10);
  transition: background 0.18s ease, color 0.18s ease, border-color 0.18s ease;
}

.scm-thumb--md {
  width: 34px;
  height: 34px;
  border-radius: 10px;
}

.scm-thumb--sm {
  width: 26px;
  height: 26px;
  border-radius: 8px;
  background: rgba(15, 23, 42, 0.04);
  color: rgba(15, 23, 42, 0.55);
  border-color: rgba(15, 23, 42, 0.06);
}

.scm-left-item.active .scm-thumb--md,
.scm-left-item:hover .scm-thumb--md {
  background: linear-gradient(180deg, rgba(21, 101, 192, 0.14) 0%, rgba(21, 101, 192, 0.20) 100%);
  color: rgba(21, 101, 192, 1);
  border-color: rgba(21, 101, 192, 0.22);
}

.scm-sub:hover .scm-thumb--sm {
  background: rgba(21, 101, 192, 0.10);
  color: rgba(21, 101, 192, 0.95);
  border-color: rgba(21, 101, 192, 0.18);
}

.scm-acc-child:hover .scm-thumb--sm {
  background: rgba(21, 101, 192, 0.10);
  color: rgba(21, 101, 192, 0.95);
  border-color: rgba(21, 101, 192, 0.18);
}

/* trigger */
.scm-trigger {
  appearance: none;
  border: 0;
  background: transparent;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 10px;
  min-height: var(--a11y-toque, 44px);
  border-radius: 12px;
  color: #fff;
  font-weight: 460;
  font-size: var(--a11y-fs-body, 15px);
  letter-spacing: 0.01em;
  transition:
    opacity 0.18s ease,
    background 0.18s ease,
    transform 0.18s ease;
}

.scm-trigger:hover {
  opacity: 1;
  background: rgba(255, 255, 255, 0.08);
}

.scm-trigger:active {
  transform: translateY(1px);
}

.scm-trigger-text {
  font-weight: 460;
}

.scm-trigger-ico {
  color: rgba(255, 255, 255, 0.9);
}

/* card */
.scm-card {
  position: relative;
  width: calc(100vw - 24px);
  max-width: 100vw;
  background: linear-gradient(180deg, #ffffff 0%, #fcfcfd 100%) !important;
  border: 1px solid rgba(14, 24, 38, 0.08);
  box-shadow:
    0 16px 40px rgba(10, 24, 40, 0.14),
    0 2px 10px rgba(10, 24, 40, 0.06);
  overflow: hidden;
}

.scm-mega {
  display: grid;
  grid-template-columns: 320px 1fr;
  min-height: 520px;
  max-height: calc(100vh - 140px);
}

/* left */
.scm-left {
  background:
    linear-gradient(180deg, rgba(248, 250, 252, 0.98) 0%, rgba(244, 247, 250, 0.98) 100%);
  border-right: 1px solid rgba(15, 23, 42, 0.08);
  padding: 14px 12px;
  overflow: hidden;
}

.scm-left-head {
  padding: 6px 10px 12px;
}

.scm-left-kicker {
  font-size: var(--a11y-fs-min, 13px);
  font-weight: 400;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--a11y-gris, #5f6368);
  margin-bottom: 4px;
}

.scm-left-title {
  font-weight: 540;
  font-size: 19px;
  line-height: 1.1;
  letter-spacing: -0.01em;
  color: rgba(17, 24, 39, 0.86);
}

.scm-left-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  max-height: calc(100vh - 240px);
  overflow: auto;
  padding-right: 6px;
}

.scm-left-list::-webkit-scrollbar {
  width: 8px;
}

.scm-left-list::-webkit-scrollbar-thumb {
  background: rgba(15, 23, 42, 0.18);
  border-radius: 999px;
}

.scm-left-item {
  width: 100%;
  border: 1px solid transparent;
  background: transparent;
  cursor: pointer;
  border-radius: 14px;
  padding: 10px 12px;
  display: grid;
  grid-template-columns: 34px 1fr auto;
  align-items: center;
  gap: 12px;
  transition:
    background 0.18s ease,
    border-color 0.18s ease,
    transform 0.18s ease,
    box-shadow 0.18s ease;
}

.scm-left-item:hover {
  background: rgba(255, 255, 255, 0.9);
  border-color: rgba(15, 23, 42, 0.06);
  transform: translateX(2px);
}

.scm-left-item.active {
  background: linear-gradient(180deg, rgba(21, 101, 192, 0.08) 0%, rgba(21, 101, 192, 0.12) 100%);
  border-color: rgba(21, 101, 192, 0.18);
  box-shadow: inset 0 0 0 1px rgba(21, 101, 192, 0.06);
}

.scm-left-text {
  font-weight: 460;
  font-size: var(--a11y-fs-body, 15px);
  color: rgba(17, 24, 39, 0.86);
  text-align: left;
  line-height: 1.2;
  letter-spacing: 0.01em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.scm-left-meta {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.scm-left-badge {
  min-width: 22px;
  height: 22px;
  padding: 0 6px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(15, 23, 42, 0.06);
  color: var(--a11y-gris, #5f6368);
  font-size: var(--a11y-fs-min, 13px);
  font-weight: 400;
}

.scm-left-item.active .scm-left-badge {
  background: rgba(21, 101, 192, 0.14);
  color: rgba(21, 101, 192, 0.9);
}

.scm-left-chevron {
  color: rgba(15, 23, 42, 0.34);
}

/* right */
.scm-right {
  padding: 22px 22px 18px;
  background:
    radial-gradient(circle at top right, rgba(25, 118, 210, 0.04), transparent 24%),
    #ffffff;
  overflow: auto;
}

.scm-right-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  padding-bottom: 14px;
  border-bottom: 1px solid rgba(15, 23, 42, 0.08);
  margin-bottom: 18px;
}

.scm-right-kicker {
  font-size: var(--a11y-fs-min, 13px);
  font-weight: 400;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--a11y-gris, #5f6368);
  margin-bottom: 5px;
}

.scm-right-title {
  font-weight: 480;
  font-size: 28px;
  line-height: 1.08;
  color: rgba(17, 24, 39, 0.82);
  letter-spacing: -0.02em;
  text-transform: none;
}

.scm-seeall {
  border: 1px solid rgba(21, 101, 192, 0.14);
  background: rgba(21, 101, 192, 0.05);
  color: rgba(21, 101, 192, 0.95);
  font-weight: 500;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 9px 14px;
  min-height: var(--a11y-cta-h, 44px);
  font-size: var(--a11y-fs-cta, 15px);
  border-radius: 12px;
  white-space: nowrap;
  transition:
    background 0.18s ease,
    border-color 0.18s ease,
    transform 0.18s ease;
}

.scm-seeall:hover {
  background: rgba(21, 101, 192, 0.09);
  border-color: rgba(21, 101, 192, 0.22);
  transform: translateY(-1px);
}

/* groups */
.scm-groups {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
  padding-top: 4px;
}

.scm-group {
  background: linear-gradient(180deg, rgba(248, 250, 252, 0.86) 0%, rgba(255, 255, 255, 0.98) 100%);
  border: 1px solid rgba(15, 23, 42, 0.06);
  border-radius: 18px;
  padding: 16px 16px 14px;
  min-height: 140px;
  transition:
    transform 0.18s ease,
    box-shadow 0.18s ease,
    border-color 0.18s ease;
}

.scm-group:hover {
  transform: translateY(-2px);
  border-color: rgba(21, 101, 192, 0.12);
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.06);
}

.scm-group-title {
  font-weight: 500;
  font-size: var(--a11y-fs-body, 15px);
  color: rgba(17, 24, 39, 0.86);
  margin-bottom: 12px;
  letter-spacing: 0.01em;
}

.scm-group-items {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.scm-sub {
  border: 0;
  background: transparent;
  cursor: pointer;
  text-align: left;
  padding: 4px 0;
  min-height: var(--a11y-toque, 44px);
  display: flex;
  align-items: center;
  gap: 10px;
  color: rgba(17, 24, 39, 0.8);
  font-weight: 420;
  font-size: var(--a11y-fs-body, 15px);
  line-height: 1.22;
  transition: color 0.16s ease, transform 0.16s ease;
}

.scm-sub:hover {
  color: rgba(21, 101, 192, 0.95);
  transform: translateX(2px);
}

.scm-sub-text {
  display: inline-block;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* empty */
.scm-empty {
  padding-top: 10px;
}

.scm-empty-box {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  border: 1px dashed rgba(15, 23, 42, 0.14);
  background: rgba(248, 250, 252, 0.7);
  padding: 14px 16px;
  border-radius: 16px;
  color: var(--a11y-gris, #5f6368);
  font-size: var(--a11y-fs-body, 15px);
  font-weight: 450;
}

/* drawer */
.scm-drawer :deep(.v-navigation-drawer__content) {
  padding: 12px;
  background:
    linear-gradient(180deg, #ffffff 0%, #fbfcfe 100%);
  color: rgba(0, 0, 0, 0.82);
}

.scm-drawer-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 6px 4px 12px;
}

.scm-drawer-kicker {
  font-size: var(--a11y-fs-min, 13px);
  font-weight: 400;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--a11y-gris, #5f6368);
  margin-bottom: 4px;
}

.scm-drawer-title {
  font-weight: 540;
  font-size: 20px;
  letter-spacing: -0.01em;
  color: rgba(17, 24, 39, 0.86);
  line-height: 1.1;
}

.scm-acc {
  padding: 12px 4px;
}

.scm-acc-item {
  margin-bottom: 10px;
}

.scm-acc-parent {
  width: 100%;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: rgba(248, 250, 252, 0.9);
  border-radius: 16px;
  padding: 12px 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  cursor: pointer;
  color: rgba(17, 24, 39, 0.84);
  transition:
    background 0.18s ease,
    border-color 0.18s ease,
    box-shadow 0.18s ease;
}

.scm-acc-parent.open {
  background: rgba(21, 101, 192, 0.08);
  border-color: rgba(21, 101, 192, 0.18);
  box-shadow: inset 0 0 0 1px rgba(21, 101, 192, 0.04);
}

.scm-acc-parent-main {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.scm-acc-title {
  font-weight: 460;
  font-size: var(--a11y-fs-body, 15px);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.scm-acc-badge {
  min-width: 22px;
  height: 22px;
  padding: 0 6px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(15, 23, 42, 0.06);
  color: var(--a11y-gris, #5f6368);
  font-size: var(--a11y-fs-min, 13px);
  font-weight: 400;
  flex-shrink: 0;
}

.scm-acc-children {
  padding: 10px 4px 4px 10px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.scm-acc-child {
  text-align: left;
  border: 0;
  background: transparent;
  padding: 7px 8px;
  min-height: var(--a11y-toque, 44px);
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 10px;
  color: rgba(17, 24, 39, 0.82);
  font-weight: 420;
  font-size: var(--a11y-fs-body, 15px);
  line-height: 1.2;
  border-radius: 10px;
  transition:
    background 0.16s ease,
    color 0.16s ease,
    transform 0.16s ease;
}

.scm-acc-child:hover {
  background: rgba(21, 101, 192, 0.05);
  color: rgba(21, 101, 192, 0.95);
  transform: translateX(2px);
}

.scm-acc-all {
  margin-top: 6px;
  text-align: left;
  border: 1px solid rgba(21, 101, 192, 0.14);
  background: rgba(21, 101, 192, 0.05);
  padding: 11px 12px;
  min-height: var(--a11y-cta-h, 44px);
  border-radius: 14px;
  cursor: pointer;
  font-weight: 400;
  font-size: var(--a11y-fs-cta, 15px);
  color: rgba(21, 101, 192, 0.95);
  transition:
    background 0.16s ease,
    border-color 0.16s ease;
}

.scm-acc-all:hover {
  background: rgba(21, 101, 192, 0.09);
  border-color: rgba(21, 101, 192, 0.2);
}

.scm-acc-empty {
  padding: 10px 6px;
  color: var(--a11y-gris, #5f6368);
  font-size: var(--a11y-fs-sec, 14px);
}

/* Cajón de categorías (tablet): se dibuja DENTRO de .ml-header, y shop.css
   pinta de blanco con !important todo lo que hay ahí. Sin esto el texto y los
   íconos del cajón quedaban blanco sobre blanco. */
.scm-drawer-head .v-icon,
.scm-drawer-title,
.scm-acc-parent,
.scm-acc-title,
.scm-acc-parent > .v-icon,
.scm-acc-child,
.scm-acc-child > span:not(.scm-thumb) {
  color: rgba(17, 24, 39, 0.86) !important;
}

.scm-drawer-kicker,
.scm-acc-badge,
.scm-acc-empty {
  color: var(--a11y-gris, #5f6368) !important;
}

.scm-drawer .scm-thumb .v-icon {
  color: rgba(21, 101, 192, 0.95) !important;
}

.scm-acc-all {
  color: rgba(21, 101, 192, 0.95) !important;
}

.scm-acc-child:hover,
.scm-acc-child:hover > span:not(.scm-thumb) {
  color: rgba(21, 101, 192, 0.95) !important;
}

/* responsive */
@media (max-width: 1400px) {
  .scm-groups {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 1100px) {
  .scm-groups {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .scm-right-title {
    font-size: 28px;
  }
}

@media (max-width: 960px) {
  .scm-card {
    width: 92vw;
  }

  .scm-mega {
    grid-template-columns: 1fr;
  }

  .scm-left {
    border-right: 0;
    border-bottom: 1px solid rgba(0, 0, 0, 0.08);
  }

  .scm-groups {
    grid-template-columns: 1fr;
  }
}

/* ==== Menú de escritorio: todo a la vista (2026-12-04) ==== */
.scm-card--todo {
  width: min(1280px, calc(100vw - 48px));
  max-height: calc(100vh - 170px);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.scm-todo { display: flex; flex-direction: column; min-height: 0; height: 100%; }
.scm-top {
  display: flex; align-items: center; justify-content: space-between; gap: 24px;
  padding: 22px 32px; border-bottom: 1px solid rgba(15, 30, 50, 0.1);
}
.scm-top-title { margin: 0; font-size: 26px; font-weight: 700; color: #16202e; }
.scm-filtro {
  display: flex; align-items: center; gap: 10px; width: 380px; height: 52px; padding: 0 16px;
  border: 1px solid #c8d2de; border-radius: 10px; background: #fff; color: #4a4f57;
}
.scm-filtro:focus-within { border-color: #0f6fae; box-shadow: 0 0 0 3px rgba(15, 111, 174, 0.2); }
.scm-filtro input { flex: 1; border: 0; outline: 0; font: inherit; font-size: 18px; color: #16202e; background: transparent; }
.scm-cols {
  overflow-y: auto; padding: 24px 32px 28px;
  column-count: 4; column-gap: 32px;
}
@media (max-width: 1199px) { .scm-cols { column-count: 3; } }
.scm-rubro { break-inside: avoid; margin-bottom: 22px; }
.scm-rubro-tit {
  display: flex; align-items: center; gap: 12px; width: 100%; min-height: 48px; padding: 4px 8px 4px 4px;
  border: 0; border-radius: 10px; background: transparent; cursor: pointer; text-align: left;
  font-size: 18px; font-weight: 700; color: #16202e;
}
.scm-rubro-ico {
  flex: 0 0 auto; display: grid; place-items: center; width: 40px; height: 40px; border-radius: 10px;
  background: rgba(20, 136, 209, 0.12); color: #0f6fae;
}
.scm-rubro-tit:hover { background: rgba(20, 136, 209, 0.08); color: #0f6fae; }
.scm-rubro-subs { list-style: none; margin: 2px 0 0; padding: 0 0 0 52px; }
.scm-sub-lnk {
  display: flex; align-items: center; width: 100%; min-height: 44px; padding: 8px; line-height: 1.3; border: 0; border-radius: 8px;
  background: transparent; cursor: pointer; text-align: left; font-size: 17px; color: #3b4350;
}
.scm-sub-lnk:hover { color: #0f6fae; text-decoration: underline; text-underline-offset: 3px; }
.scm-rubro-tit:focus-visible, .scm-sub-lnk:focus-visible { outline: 3px solid #0f6fae; outline-offset: 2px; }
.scm-nada { font-size: 18px; color: #4a4f57; }
</style>