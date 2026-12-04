<!-- src/modules/shop/components/ShopNavidadCategorias.vue
     Modo navidad: "Promos navideñas" como un solo bloque grande (reemplaza al
     carrusel). Pedido del usuario, 2026-12-04: un súper bloque con 4
     sectores, dos a la izquierda con tarjetas grandes y dos a la derecha con
     otro tipo de tarjeta (en fila: foto chica, nombre y precio).
     Azul noche con nieve, textos en blanco. Un sector sin productos no
     aparece; si no queda ninguno, el bloque entero se oculta. -->
<template>
  <section v-if="izquierda.length || derecha.length" class="xsb" aria-labelledby="xsb-titulo">
    <span class="xsb-copos" aria-hidden="true"></span>
    <span class="xsb-copos xsb-copos--2" aria-hidden="true"></span>

    <header class="xsb-cab">
      <v-icon size="40" aria-hidden="true">mdi-gift-outline</v-icon>
      <div>
        <h2 id="xsb-titulo" class="xsb-titulo">Promos navideñas</h2>
        <p class="xsb-bajada">Regalos en tecnología, por categoría</p>
      </div>
    </header>

    <div class="xsb-cuerpo">
      <!-- izquierda: 2 sectores con tarjetas grandes -->
      <div class="xsb-col">
        <article v-for="s in izquierda" :key="s.clave" class="xsb-sector">
          <header class="xsb-scab">
            <span class="xsb-ico" aria-hidden="true"><v-icon size="24">{{ s.icono }}</v-icon></span>
            <h3 class="xsb-snom">{{ s.titulo }}</h3>
            <router-link v-if="s.destino" :to="s.destino" class="xsb-ver">Ver todo</router-link>
          </header>
          <ul class="xsb-grandes">
            <li v-for="p in s.items" :key="p.product_id || p.id">
              <router-link :to="ubicacion(p)" class="xsb-gr">
                <span class="xsb-foto"><img :src="p.image_url" :alt="p.name" loading="lazy" /></span>
                <span class="xsb-precio">$ {{ plata(precio(p)) }}</span>
                <span v-if="tachado(p)" class="xsb-antes">$ {{ plata(tachado(p)) }}</span>
                <span class="xsb-pnom">{{ p.name }}</span>
              </router-link>
            </li>
          </ul>
        </article>
      </div>

      <!-- derecha: 2 sectores con tarjetas en fila -->
      <div class="xsb-col">
        <article v-for="s in derecha" :key="s.clave" class="xsb-sector">
          <header class="xsb-scab">
            <span class="xsb-ico" aria-hidden="true"><v-icon size="24">{{ s.icono }}</v-icon></span>
            <h3 class="xsb-snom">{{ s.titulo }}</h3>
            <router-link v-if="s.destino" :to="s.destino" class="xsb-ver">Ver todo</router-link>
          </header>
          <ul class="xsb-filas">
            <li v-for="p in s.items" :key="p.product_id || p.id">
              <router-link :to="ubicacion(p)" class="xsb-fila">
                <span class="xsb-mini"><img :src="p.image_url" :alt="p.name" loading="lazy" /></span>
                <span class="xsb-ftxt">
                  <span class="xsb-pnom">{{ p.name }}</span>
                  <span class="xsb-precio">$ {{ plata(precio(p)) }}
                    <span v-if="tachado(p)" class="xsb-antes">$ {{ plata(tachado(p)) }}</span>
                  </span>
                </span>
                <v-icon size="22" class="xsb-flecha" aria-hidden="true">mdi-chevron-right</v-icon>
              </router-link>
            </li>
          </ul>
        </article>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRoute } from "vue-router";
import { getCatalog } from "@/modules/shop/service/shop.public.api";
import { buildProductLocation } from "@/modules/shop/utils/productSlug";

const route = useRoute();

// Sectores. "id"/"sub" son rubro y subcategoría de /public/categories;
// "incluye" filtra por nombre para dejar afuera lo que no es regalo.
const SECTORES = [
  { clave: "audio", lado: "izq", cant: 2, id: 2, titulo: "Audio", icono: "mdi-speaker" },
  { clave: "camaras", lado: "izq", cant: 2, id: 11, sub: 23, titulo: "Cámaras para la casa", icono: "mdi-cctv",
    incluye: /c[aá]mara|domo/i },
  { clave: "nuevo", lado: "der", cant: 3, titulo: "Lo último que llegó", icono: "mdi-new-box",
    excluye: /parante|cable|transformador|pestillo|switch|nvr|dvr|mano de obra|instalaci|reparaci|servicio|fuente/i },
  { clave: "hogar", lado: "der", cant: 3, id: 7, titulo: "Hogar y cocina", icono: "mdi-coffee-maker-outline",
    incluye: /cafeter|hervidor|pava|horno|freido|aspirador|batidor|l[aá]mpara|balanza/i },
];

const izquierda = ref([]);
const derecha = ref([]);

const num = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};
function precio(p) {
  const d = num(p.price_discount);
  if (d > 0) return d;
  return num(p.price_list) || num(p.price);
}
function tachado(p) {
  const antes = num(p.price_list) || num(p.price);
  return antes > precio(p) ? antes : 0;
}
const plata = (n) => Math.round(n).toLocaleString("es-AR");

const ubicacion = (p) =>
  buildProductLocation(p, { branchId: route.query.branch_id || "3" }) || { name: "shopProduct", params: { id: "" } };

function destino(s) {
  if (!s.id) return null;
  const q = { category_id: String(s.id), page: "1" };
  if (s.sub) Object.assign(q, { subcategory_id: String(s.sub), sub: String(s.sub) });
  return { name: "shopCategory", params: { id: s.id }, query: q };
}

onMounted(async () => {
  const usados = new Set();
  const res = [];
  for (const s of SECTORES) {
    try {
      const d = await getCatalog({ category_id: s.id ?? null, subcategory_id: s.sub ?? null, page: 1, limit: 60, sort: "newest" });
      const items = (d?.items || [])
        .filter((p) => p.image_url && precio(p) > 0 && (!s.incluye || s.incluye.test(p.name || "")) && !(s.excluye && s.excluye.test(p.name || "")))
        .filter((p) => !usados.has(p.product_id || p.id)) // sin repetir entre sectores
        .slice(0, s.cant);
      items.forEach((p) => usados.add(p.product_id || p.id));
      if (items.length) res.push({ ...s, items, destino: destino(s) });
    } catch (e) {
      console.warn("[Promos navideñas]", s.titulo, e?.message || e);
    }
  }
  izquierda.value = res.filter((s) => s.lado === "izq");
  derecha.value = res.filter((s) => s.lado === "der");
});
</script>

<style scoped>
.xsb {
  position: relative; overflow: hidden; padding: 28px; border-radius: 16px; color: #fff;
  background: linear-gradient(180deg, #071c2f 0%, #0b3a6a 100%);
  box-shadow: 0 12px 32px rgba(7, 28, 47, 0.32);
}
.xsb > *:not(.xsb-copos) { position: relative; z-index: 1; }

/* nieve que cae (misma que el resto del modo navidad) */
.xsb-copos { position: absolute; inset: -140px 0 0 0; pointer-events: none;
  background-image:
    radial-gradient(circle at 10% 20%, rgba(255,255,255,.85) 0 2px, transparent 2.6px),
    radial-gradient(circle at 40% 60%, rgba(255,255,255,.6) 0 1.6px, transparent 2.2px),
    radial-gradient(circle at 75% 35%, rgba(255,255,255,.75) 0 2.2px, transparent 2.8px);
  background-size: 120px 140px; animation: xsb-cae 16s linear infinite; }
.xsb-copos--2 { background-size: 190px 140px; opacity: .5; animation-duration: 24s; filter: blur(.6px); }
@keyframes xsb-cae { from { transform: translateY(0); } to { transform: translateY(140px); } }

.xsb-cab { display: flex; align-items: center; gap: 14px; margin-bottom: 22px; }
.xsb-cab :deep(.v-icon) { color: #fff; }
.xsb-titulo { margin: 0; font-size: 34px; font-weight: 700; line-height: 1.1; color: #fff; }
.xsb-bajada { margin: 4px 0 0; font-size: 18px; color: #fff; }

.xsb-cuerpo { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
.xsb-col { display: flex; flex-direction: column; gap: 20px; }

.xsb-sector {
  flex: 1; display: flex; flex-direction: column; gap: 14px; padding: 18px; border-radius: 14px;
  background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.16);
}
.xsb-scab { display: flex; align-items: center; gap: 12px; }
.xsb-ico { display: grid; place-items: center; width: 44px; height: 44px; border-radius: 10px;
  background: rgba(255, 255, 255, 0.16); color: #fff; }
.xsb-ico :deep(.v-icon) { color: #fff; }
.xsb-snom { margin: 0; flex: 1; font-size: 22px; font-weight: 700; color: #fff; }
.xsb-ver { display: inline-flex; align-items: center; min-height: 44px; padding: 0 16px; border-radius: 10px;
  border: 2px solid #fff; color: #fff !important; font-size: 16px; font-weight: 700; text-decoration: none; }
.xsb-ver:hover { background: #fff; color: #0b3a6a !important; }

ul { list-style: none; margin: 0; padding: 0; }

/* tarjetas grandes (izquierda) */
.xsb-grandes { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; flex: 1; }
.xsb-gr { display: flex; flex-direction: column; height: 100%; padding: 12px; border-radius: 12px;
  background: #fff; color: #16202e; text-decoration: none; transition: transform .15s ease, box-shadow .15s ease; }
.xsb-foto { display: block; aspect-ratio: 4 / 3; margin-bottom: 10px; }
.xsb-foto img { width: 100%; height: 100%; object-fit: contain; }

/* tarjetas en fila (derecha) */
.xsb-filas { display: flex; flex-direction: column; gap: 10px; }
.xsb-fila { display: flex; align-items: center; gap: 14px; min-height: 96px; padding: 10px 12px; border-radius: 12px;
  background: #fff; color: #16202e; text-decoration: none; transition: transform .15s ease, box-shadow .15s ease; }
.xsb-mini { flex: 0 0 76px; height: 76px; }
.xsb-mini img { width: 100%; height: 100%; object-fit: contain; }
.xsb-ftxt { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
.xsb-flecha { color: #0f6fae !important; }

.xsb-gr:hover, .xsb-fila:hover { transform: translateY(-2px); box-shadow: 0 8px 18px rgba(0, 0, 0, .28); }
.xsb-gr:focus-visible, .xsb-fila:focus-visible, .xsb-ver:focus-visible { outline: 3px solid #fff; outline-offset: 3px; }

.xsb-precio { font-size: 20px; font-weight: 700; color: #16202e; }
.xsb-antes { margin-left: 6px; font-size: 14px; font-weight: 400; color: #6b7280; text-decoration: line-through; }
.xsb-gr .xsb-antes { margin-left: 0; }
.xsb-pnom { font-size: 15px; line-height: 1.3; color: #3b4350;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.xsb-gr .xsb-pnom { margin-top: 4px; }

@media (max-width: 960px) {
  .xsb-cuerpo { grid-template-columns: 1fr; }
}
@media (max-width: 600px) {
  .xsb { padding: 18px 14px; border-radius: 14px; }
  .xsb-titulo { font-size: 26px; }
  .xsb-bajada { font-size: 16px; }
  .xsb-sector { padding: 14px 12px; }
  .xsb-snom { font-size: 19px; }
  .xsb-precio { font-size: 18px; }
}
@media (prefers-reduced-motion: reduce) {
  .xsb-copos { animation: none; }
  .xsb-gr, .xsb-fila { transition: none; }
}

/* ==========================================================
   Más bajo (pedido del usuario: "debe ser un cuadrado"): los 4 sectores en
   una sola fila, cada uno cuadrado. 2 x 2 en pantallas medianas y uno
   debajo del otro en el teléfono (ahí sin forzar el cuadrado).
   ========================================================== */
.xsb { padding: 22px 24px; }
.xsb-cab { margin-bottom: 16px; }
.xsb-titulo { font-size: 30px; }
.xsb-cuerpo { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
.xsb-col { display: contents; }
.xsb-sector { aspect-ratio: 1; min-height: 0; padding: 14px; gap: 10px; }
.xsb-scab { gap: 8px; }
.xsb-ico { width: 36px; height: 36px; }
.xsb-snom { font-size: 18px; line-height: 1.15; }
.xsb-ver { min-height: 40px; padding: 0 10px; font-size: 14px; }
.xsb-grandes { gap: 10px; min-height: 0; }
.xsb-gr { padding: 8px; min-height: 0; }
.xsb-foto { aspect-ratio: 1; margin-bottom: 6px; }
.xsb-gr .xsb-pnom { -webkit-line-clamp: 2; font-size: 13px; }
.xsb-gr .xsb-antes { display: none; }
.xsb-filas { gap: 8px; flex: 1; min-height: 0; justify-content: space-between; }
.xsb-filas li { flex: 1; min-height: 0; }
.xsb-fila { height: 100%; min-height: 0; padding: 6px 10px; gap: 10px; }
.xsb-mini { flex-basis: 60px; height: 60px; }
.xsb-fila .xsb-pnom { -webkit-line-clamp: 1; font-size: 13px; }
.xsb-fila .xsb-antes { display: none; }
.xsb-flecha { display: none; }
.xsb-precio { font-size: 17px; }

@media (max-width: 1199px) {
  .xsb-cuerpo { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 700px) {
  .xsb-cuerpo { grid-template-columns: 1fr; }
  .xsb-sector { aspect-ratio: auto; }
  .xsb-fila { min-height: 72px; }
}
</style>
