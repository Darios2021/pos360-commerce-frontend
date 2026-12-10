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
          <div class="nb-head-txt">
            <h2 class="nb-title">Notificaciones</h2>
            <span class="nb-sub">{{ unread > 0 ? `${unread} sin leer` : "Estás al día" }}</span>
          </div>
          <button v-if="store.hasUnread" type="button" class="nb-mark-all" @click="onMarkAll">
            <v-icon size="16">mdi-check-all</v-icon>
            Marcar leídas
          </button>
        </header>

        <div v-if="store.loading && !store.items.length" class="nb-empty">
          <v-progress-circular indeterminate size="22" width="2" color="primary" />
          <div class="nb-empty-text">Cargando…</div>
        </div>

        <div v-else-if="!store.items.length" class="nb-empty">
          <div class="nb-empty-ico"><v-icon size="26">mdi-bell-sleep-outline</v-icon></div>
          <div class="nb-empty-title">No tenés notificaciones</div>
          <div class="nb-empty-text">Te avisamos acá cuando cambie el estado de un pedido o respondan una consulta.</div>
        </div>

        <ul v-else class="nb-list">
          <li
            v-for="n in store.items"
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
              <v-icon v-else size="20">{{ iconFor(n) }}</v-icon>
            </div>
            <div class="nb-body">
              <div class="nb-name">{{ n.title }}</div>
              <div v-if="n.body" class="nb-desc">{{ n.body }}</div>
              <div class="nb-meta">
                <span class="nb-tag" :data-type="iconKind(n)">{{ kindLabel(n) }}</span>
                <span class="nb-date">{{ shortDate(n.created_at) }}</span>
              </div>
            </div>
            <span v-if="!n.read_at" class="nb-dot" aria-label="Sin leer" />
          </li>
        </ul>

        <RouterLink
          v-if="store.items.length"
          to="/shop/account/notifications"
          class="nb-foot"
          @click="open = false"
        >
          Ver todas las notificaciones
          <v-icon size="18">mdi-chevron-right</v-icon>
        </RouterLink>
      </section>
    </v-menu>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from "vue";
import { useRouter, RouterLink } from "vue-router";
import { useNotificationsStore } from "@/modules/shop/store/notifications.store";
import { useShopAuthStore } from "@/modules/shop/service/shopAuth.store";

const router = useRouter();
const auth = useShopAuthStore();
const store = useNotificationsStore();

const open = ref(false);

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
  const diffMin = Math.floor((now - d) / 60000);
  if (diffMin < 1) return "Recién";
  if (diffMin < 60) return `Hace ${diffMin} min`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `Hace ${diffH} h`;
  const diffD = Math.floor(diffH / 24);
  if (diffD === 1) return "Ayer";
  if (diffD < 7) return `Hace ${diffD} días`;
  const base = `${d.getDate()} ${MESES[d.getMonth()]}`;
  return d.getFullYear() === now.getFullYear() ? base : `${base} ${d.getFullYear()}`;
}

function kindLabel(n) {
  const t = String(n?.type || "").toLowerCase();
  if (t.startsWith("payment")) return "Pago";
  if (t.startsWith("order")) return "Pedido";
  if (t.startsWith("qa")) return "Consulta";
  return "Aviso";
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

/* ---------- Panel ---------- */
.nb-panel {
  width: 384px;
  max-width: calc(100vw - 16px);
  background: var(--m-pieza);
  border-radius: 14px;
  border: 1px solid var(--m-linea);
  box-shadow: 0 12px 32px rgba(15, 23, 42, 0.16), 0 2px 6px var(--m-linea2);
  overflow: hidden;
  font-family: "Inter", system-ui, sans-serif;
  color: var(--m-tinta);
}

.nb-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 16px 12px;
  border-bottom: 1px solid var(--m-linea2);
}
.nb-head-txt {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.nb-title {
  margin: 0;
  font-size: 16px;
  font-weight: 650;
  line-height: 1.2;
  letter-spacing: -0.01em;
}
.nb-sub {
  font-size: 12.5px;
  color: var(--m-suave);
}
.nb-mark-all {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex: 0 0 auto;
  height: 32px;
  padding: 0 10px;
  border: 1px solid var(--m-linea);
  border-radius: 999px;
  background: var(--m-pieza);
  cursor: pointer;
  font-size: 12.5px;
  font-weight: 550;
  color: var(--m-accion);
  transition: background 0.14s ease, border-color 0.14s ease;
}
.nb-mark-all:hover {
  background: var(--m-accion-tinte);
  border-color: var(--m-accion);
}

/* ---------- Vacío / cargando ---------- */
.nb-empty {
  padding: 36px 24px 40px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}
.nb-empty-ico {
  width: 52px;
  height: 52px;
  border-radius: 16px;
  display: grid;
  place-items: center;
  background: var(--m-variante);
  color: var(--m-suave);
  margin-bottom: 4px;
}
.nb-empty-title {
  font-size: 14.5px;
  font-weight: 600;
}
.nb-empty-text {
  font-size: 13px;
  color: var(--m-suave);
  line-height: 1.4;
  max-width: 280px;
}

/* ---------- Lista ---------- */
.nb-list {
  list-style: none;
  margin: 0;
  padding: 0;
  max-height: min(440px, 60vh);
  overflow-y: auto;
  overscroll-behavior: contain;
}
.nb-item {
  display: grid;
  grid-template-columns: 40px minmax(0, 1fr) 10px;
  gap: 12px;
  padding: 14px 16px;
  cursor: pointer;
  position: relative;
  align-items: start;
  transition: background 0.14s ease;
}
.nb-item + .nb-item {
  border-top: 1px solid var(--m-linea2);
}
.nb-item:hover {
  background: var(--m-variante);
}
.nb-item:focus-visible {
  outline: 2px solid var(--m-accion);
  outline-offset: -2px;
}
.nb-item.is-unread::before {
  content: "";
  position: absolute;
  left: 0;
  top: 12px;
  bottom: 12px;
  width: 3px;
  border-radius: 0 3px 3px 0;
  background: var(--m-accion);
}

.nb-ico {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  overflow: hidden;
  background: var(--m-accion-tinte);
  color: var(--m-accion);
}
.nb-ico img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: var(--m-pieza);
}
.nb-ico[data-type="payment"],
.nb-ico[data-type="ok"]     { background: var(--m-verde-tinte); color: var(--m-verde); }
.nb-ico[data-type="cancel"] { background: var(--m-rojo-tinte); color: var(--m-rojo); }
.nb-ico[data-type="info"]   { background: var(--m-ocre-tinte); color: var(--m-ocre); }
.nb-ico[data-type="qa"]     { background: var(--m-accion-tinte); color: var(--m-accion-osc); }

.nb-body {
  min-width: 0;
}
.nb-name {
  font-size: 14px;
  font-weight: 500;
  line-height: 1.3;
  color: var(--m-suave);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.nb-item.is-unread .nb-name {
  font-weight: 650;
  color: var(--m-tinta);
}
.nb-desc {
  font-size: 13px;
  color: var(--m-suave);
  margin-top: 3px;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  overflow-wrap: anywhere;
}
.nb-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
}
.nb-tag {
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--m-variante);
  color: var(--m-suave);
}
.nb-tag[data-type="payment"],
.nb-tag[data-type="ok"]     { background: var(--m-verde-tinte); color: var(--m-verde); }
.nb-tag[data-type="cancel"] { background: var(--m-rojo-tinte); color: var(--m-rojo); }
.nb-tag[data-type="info"]   { background: var(--m-ocre-tinte); color: var(--m-ocre); }
.nb-tag[data-type="qa"]     { background: var(--m-accion-tinte); color: var(--m-accion-osc); }
.nb-date {
  font-size: 12px;
  color: var(--m-suave);
}
.nb-dot {
  width: 9px;
  height: 9px;
  margin-top: 6px;
  border-radius: 999px;
  background: var(--m-accion);
}

/* ---------- Pie ---------- */
.nb-foot {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 2px;
  min-height: 48px;
  border-top: 1px solid var(--m-linea2);
  background: var(--m-variante);
  font-size: 13.5px;
  font-weight: 600;
  color: var(--m-accion);
  text-decoration: none;
  transition: background 0.14s ease;
}
.nb-foot:hover {
  background: var(--m-accion-tinte);
}
</style>
