<!-- Centro de notificaciones del cliente — campanita en el header del shop. -->
<template>
  <div class="nb">
    <v-menu
      v-model="open"
      :close-on-content-click="false"
      location="bottom end"
      offset="8"
      content-class="nb-menu"
    >
      <template #activator="{ props: pp }">
        <button
          v-bind="pp"
          type="button"
          class="nb-btn"
          :class="{ 'is-open': open }"
          :aria-label="`Notificaciones${unread ? ` (${unread} sin leer)` : ''}`"
        >
          <v-icon size="24">{{ unread > 0 ? "mdi-bell-badge-outline" : "mdi-bell-outline" }}</v-icon>
          <span v-if="unread > 0" class="nb-badge">{{ unreadDisplay }}</span>
        </button>
      </template>

      <section class="nb-panel" aria-label="Notificaciones">
        <header class="nb-head">
          <h2 class="nb-title">Notificaciones</h2>
          <button
            v-if="store.hasUnread"
            type="button"
            class="nb-head-btn"
            title="Marcar todas como leídas"
            aria-label="Marcar todas como leídas"
            @click="onMarkAll"
          >
            <v-icon size="20">mdi-check-all</v-icon>
          </button>
        </header>

        <nav class="nb-tabs" role="tablist">
          <button
            v-for="t in TABS"
            :key="t.key"
            type="button"
            role="tab"
            class="nb-tab"
            :class="{ 'is-active': tab === t.key }"
            :aria-selected="tab === t.key"
            @click="tab = t.key"
          >
            <span class="nb-tab-ico" :data-type="t.key">
              <v-icon size="22">{{ t.icon }}</v-icon>
              <span v-if="unreadIn(t.key)" class="nb-tab-dot" aria-hidden="true" />
            </span>
            <span class="nb-tab-txt">{{ t.label }}</span>
          </button>
        </nav>

        <div class="nb-content">
          <div v-if="store.loading && !store.items.length" class="nb-empty">
            <v-progress-circular indeterminate size="22" width="2" color="primary" />
          </div>

          <div v-else-if="!visibles.length" class="nb-empty">
            <v-icon size="30" class="nb-empty-ico">mdi-bell-sleep-outline</v-icon>
            <div class="nb-empty-text">{{ emptyText }}</div>
          </div>

          <ul v-else class="nb-list">
            <li
              v-for="n in visibles"
              :key="n.id"
              class="nb-item"
              :class="{ 'is-unread': !n.read_at }"
              role="button"
              tabindex="0"
              @click="onClick(n)"
              @keydown.enter.prevent="onClick(n)"
            >
              <div class="nb-ico" :data-type="iconKind(n)">
                <img v-if="n.image_url" :src="n.image_url" alt="" loading="lazy" />
                <v-icon v-else size="24">{{ iconFor(n) }}</v-icon>
              </div>
              <div class="nb-body">
                <div class="nb-row">
                  <span class="nb-name">{{ n.title }}</span>
                  <span class="nb-date">{{ shortDate(n.created_at) }}</span>
                </div>
                <div v-if="n.body" class="nb-desc">{{ n.body }}</div>
              </div>
            </li>
          </ul>
        </div>
      </section>
    </v-menu>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from "vue";
import { useRouter } from "vue-router";
import { useNotificationsStore } from "@/modules/shop/store/notifications.store";
import { useShopAuthStore } from "@/modules/shop/service/shopAuth.store";

const router = useRouter();
const auth = useShopAuthStore();
const store = useNotificationsStore();

const open = ref(false);
const tab = ref("todas");

const TABS = [
  { key: "todas", label: "Todas", icon: "mdi-bell-outline" },
  { key: "pedidos", label: "Pedidos", icon: "mdi-package-variant-closed" },
  { key: "pagos", label: "Pagos", icon: "mdi-credit-card-outline" },
  { key: "consultas", label: "Consultas", icon: "mdi-message-reply-text-outline" },
];

function tabOf(n) {
  const t = String(n?.type || "").toLowerCase();
  if (t.startsWith("payment")) return "pagos";
  if (t.startsWith("order")) return "pedidos";
  if (t.startsWith("qa")) return "consultas";
  return "otras";
}
const visibles = computed(() =>
  tab.value === "todas" ? store.items : store.items.filter((n) => tabOf(n) === tab.value)
);
function unreadIn(key) {
  return store.items.some((n) => !n.read_at && (key === "todas" || tabOf(n) === key));
}
const emptyText = computed(() => {
  const t = TABS.find((x) => x.key === tab.value);
  return tab.value === "todas" ? "No tenés notificaciones" : `No tenés notificaciones de ${t.label.toLowerCase()}`;
});

const unread = computed(() => store.unread);
const unreadDisplay = computed(() => (store.unread > 99 ? "99+" : String(store.unread)));

watch(open, (v) => {
  if (v) store.loadFirstPage({ force: true });
});

watch(
  () => auth.isLogged,
  (logged) => {
    if (logged) {
      store.startPolling();
    } else {
      store.stopPolling();
      store.reset();
    }
  },
  { immediate: true }
);

onMounted(() => {
  if (auth.isLogged) store.startPolling();
});
onBeforeUnmount(() => {
  store.stopPolling();
});

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

function shortDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  const now = new Date();
  const dia = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diffD = Math.round((dia(now) - dia(d)) / 86400000);
  if (diffD <= 0) return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")} hs`;
  if (diffD === 1) return "Ayer";
  const base = `${d.getDate()} ${MESES[d.getMonth()]}`;
  return d.getFullYear() === now.getFullYear() ? base : `${base} ${d.getFullYear()}`;
}

function iconKind(n) {
  const t = String(n?.type || "").toLowerCase();
  if (t.startsWith("payment")) return "payment";
  if (t.startsWith("order_cancelled")) return "cancel";
  if (t.startsWith("order_delivered")) return "ok";
  if (t.startsWith("order_ready")) return "ok";
  if (t.startsWith("order_processing")) return "info";
  if (t.startsWith("order")) return "info";
  if (t.startsWith("qa")) return "qa";
  return "default";
}
function iconFor(n) {
  const k = iconKind(n);
  switch (k) {
    case "payment": return "mdi-credit-card-check-outline";
    case "cancel": return "mdi-close-circle-outline";
    case "ok": return "mdi-check-circle-outline";
    case "info": return "mdi-package-variant-closed";
    case "qa": return "mdi-message-reply-text-outline";
    default: return "mdi-bell-ring-outline";
  }
}

async function onClick(n) {
  if (!n.read_at) await store.markAsRead(n.id);
  if (n.link) {
    open.value = false;
    router.push(n.link).catch(() => {});
  }
}

async function onMarkAll() {
  await store.markAllAsRead();
}
</script>

<style scoped>
.nb {
  position: relative;
}

/* ---------- Campanita (mismo tamaño de toque que el carrito) ---------- */
.nb-btn {
  appearance: none;
  background: transparent;
  border: 0;
  outline: none;
  cursor: pointer;
  width: var(--a11y-toque, 44px);
  height: var(--a11y-toque, 44px);
  border-radius: 999px;
  display: grid;
  place-items: center;
  position: relative;
  color: #fff;
  transition: background 0.16s ease;
}
.nb-btn:hover,
.nb-btn.is-open {
  background: rgba(255, 255, 255, 0.14);
}
.nb-btn:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 2px;
}
.nb-badge {
  position: absolute;
  top: 5px;
  right: 4px;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 999px;
  background: var(--m-rojo);
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  display: grid;
  place-items: center;
  line-height: 1;
  box-shadow: 0 0 0 2px rgb(var(--v-theme-primary));
  pointer-events: none;
}

/* ---------- Panel (armado como el de Mercado Libre) ---------- */
.nb-panel {
  width: 420px;
  max-width: calc(100vw - 16px);
  background: var(--m-pieza);
  border-radius: 8px;
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.2), 0 1px 3px rgba(15, 23, 42, 0.1);
  overflow: hidden;
  font-family: "Inter", system-ui, sans-serif;
  color: var(--m-tinta);
}

.nb-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 52px;
  padding: 0 10px 0 20px;
  border-bottom: 1px solid var(--m-linea2);
}
.nb-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}
.nb-head-btn {
  appearance: none;
  border: 0;
  background: transparent;
  width: 36px;
  height: 36px;
  border-radius: 999px;
  display: grid;
  place-items: center;
  cursor: pointer;
  color: var(--m-suave);
}
.nb-head-btn:hover {
  background: var(--m-variante);
  color: var(--m-accion);
}

/* Pestañas con ícono arriba y texto abajo */
.nb-tabs {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  border-bottom: 1px solid var(--m-linea2);
}
.nb-tab {
  appearance: none;
  border: 0;
  background: transparent;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 12px 4px 10px;
  position: relative;
  color: var(--m-suave);
  font-size: 12px;
  font-weight: 500;
}
.nb-tab.is-active {
  color: var(--m-accion);
  font-weight: 600;
}
.nb-tab.is-active::after {
  content: "";
  position: absolute;
  left: 10px;
  right: 10px;
  bottom: -1px;
  height: 2px;
  border-radius: 2px 2px 0 0;
  background: var(--m-accion);
}
.nb-tab:focus-visible {
  outline: 2px solid var(--m-accion);
  outline-offset: -2px;
}
.nb-tab-ico {
  position: relative;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  background: var(--m-accion-tinte);
  color: var(--m-accion);
}
.nb-tab-ico[data-type="pedidos"]   { background: var(--m-ocre-tinte); color: var(--m-ocre); }
.nb-tab-ico[data-type="pagos"]     { background: var(--m-verde-tinte); color: var(--m-verde); }
.nb-tab-ico[data-type="consultas"] { background: var(--m-accion-tinte); color: var(--m-accion-osc); }
.nb-tab-dot {
  position: absolute;
  top: -3px;
  right: -3px;
  width: 9px;
  height: 9px;
  border-radius: 999px;
  background: var(--m-rojo);
  box-shadow: 0 0 0 2px var(--m-pieza);
}

/* Contenido con alto mínimo para que no salte al cambiar de pestaña */
.nb-content {
  min-height: 300px;
}
.nb-empty {
  min-height: 300px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 24px;
  text-align: center;
}
.nb-empty-ico {
  color: var(--m-gris);
}
.nb-empty-text {
  font-size: 14px;
  color: var(--m-suave);
}

.nb-list {
  list-style: none;
  margin: 0;
  padding: 0;
  max-height: min(420px, 60vh);
  overflow-y: auto;
  overscroll-behavior: contain;
}
.nb-item {
  display: grid;
  grid-template-columns: 48px minmax(0, 1fr);
  gap: 12px;
  padding: 16px 16px 18px;
  cursor: pointer;
  border-bottom: 1px solid var(--m-linea2);
  transition: background 0.14s ease;
}
.nb-item.is-unread {
  background: var(--m-accion-tinte);
}
.nb-item:hover {
  background: var(--m-variante);
}
.nb-item.is-unread:hover {
  background: var(--m-accion-hover);
}
.nb-item:focus-visible {
  outline: 2px solid var(--m-accion);
  outline-offset: -2px;
}

.nb-ico {
  width: 48px;
  height: 48px;
  border-radius: 6px;
  border: 1px solid var(--m-linea);
  background: var(--m-pieza);
  display: grid;
  place-items: center;
  overflow: hidden;
  color: var(--m-accion);
}
.nb-ico img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.nb-ico[data-type="payment"],
.nb-ico[data-type="ok"]     { color: var(--m-verde); }
.nb-ico[data-type="cancel"] { color: var(--m-rojo); }
.nb-ico[data-type="info"]   { color: var(--m-ocre); }
.nb-ico[data-type="qa"]     { color: var(--m-accion-osc); }

.nb-body {
  min-width: 0;
}
.nb-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
}
.nb-name {
  font-size: 14px;
  font-weight: 600;
  line-height: 1.3;
  color: var(--m-tinta);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.nb-date {
  font-size: 12px;
  color: var(--m-suave);
  white-space: nowrap;
  flex: 0 0 auto;
}
.nb-desc {
  font-size: 14px;
  color: var(--m-suave);
  margin-top: 4px;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  overflow-wrap: anywhere;
}
</style>
