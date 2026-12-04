<!-- src/modules/shop/components/ShopNavidadCategorias.vue
     Modo navidad: "Regalos por categoría". Tres bloques (Audio, Seguridad y
     Hogar), cada uno con 4 productos con foto de su rubro y el enlace a la
     categoría. Mismo azul noche que Promos navideñas. Pedido del usuario,
     2026-12-04. Si un rubro no trae productos, ese bloque no aparece; si no
     aparece ninguno, la sección entera se oculta. -->
<template>
  <section v-if="bloques.length" class="xnc" aria-labelledby="xnc-titulo">
    <h2 id="xnc-titulo" class="xnc-titulo">
      <v-icon size="30" aria-hidden="true">mdi-gift-outline</v-icon>
      Regalos por categoría
    </h2>

    <div class="xnc-grilla">
      <article v-for="b in bloques" :key="b.id" class="xnc-bloque">
        <span class="xnc-copos" aria-hidden="true"></span>
        <header class="xnc-cab">
          <span class="xnc-ico" aria-hidden="true"><v-icon size="28">{{ b.icono }}</v-icon></span>
          <div>
            <h3 class="xnc-nombre">{{ b.titulo }}</h3>
            <p class="xnc-bajada">{{ b.bajada }}</p>
          </div>
        </header>

        <ul class="xnc-prods">
          <li v-for="p in b.items" :key="p.product_id || p.id">
            <router-link :to="ubicacion(p)" class="xnc-prod">
              <span class="xnc-foto"><img :src="p.image_url" :alt="p.name" loading="lazy" /></span>
              <span class="xnc-precio">$ {{ plata(precio(p)) }}</span>
              <span v-if="tachado(p)" class="xnc-antes">$ {{ plata(tachado(p)) }}</span>
              <span class="xnc-pnom">{{ p.name }}</span>
            </router-link>
          </li>
        </ul>

        <router-link :to="aCategoria(b)" class="xnc-todo">
          Ver todo {{ b.corto }}
          <v-icon size="20" aria-hidden="true">mdi-arrow-right</v-icon>
        </router-link>
      </article>
    </div>
  </section>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRoute } from "vue-router";
import { getCatalog } from "@/modules/shop/service/shop.public.api";
import { buildProductLocation } from "@/modules/shop/utils/productSlug";

const route = useRoute();

// Rubros del catálogo (ids de /public/categories). "incluye" filtra por nombre
// para dejar afuera lo que no es regalo (switches, NVR, punteros, etc.).
const RUBROS = [
  { id: 2, titulo: "Audio", corto: "Audio", bajada: "Parlantes, auriculares y micrófonos", icono: "mdi-speaker" },
  // Seguridad: solo cámaras (subcategoría 23); el rubro entero trae postes de cerco y switches.
  { id: 11, sub: 23, titulo: "Cámaras para la casa", corto: "Cámaras", bajada: "WiFi, interior y exterior", icono: "mdi-cctv", incluye: /c[aá]mara|domo/i },
  { id: 7, titulo: "Hogar y cocina", corto: "Hogar", bajada: "Pavas, cafeteras, hornos y más", icono: "mdi-coffee-maker-outline",
    incluye: /cafeter|hervidor|pava|horno|freido|aspirador|batidor|l[aá]mpara|balanza/i },
];
const POR_BLOQUE = 4;

const bloques = ref([]);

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

const aCategoria = (b) => ({
  name: "shopCategory",
  params: { id: b.id },
  query: b.sub
    ? { category_id: String(b.id), subcategory_id: String(b.sub), sub: String(b.sub), page: "1" }
    : { category_id: String(b.id), page: "1" },
});

onMounted(async () => {
  const res = await Promise.all(
    RUBROS.map(async (r) => {
      try {
        const d = await getCatalog({ category_id: r.id, subcategory_id: r.sub ?? null, page: 1, limit: 60, sort: "newest" });
        // Solo productos con foto y precio: un regalo sin foto no vende.
        const items = (d?.items || []).filter((p) => p.image_url && precio(p) > 0 && (!r.incluye || r.incluye.test(p.name || "")))
          .slice(0, POR_BLOQUE);
        return items.length >= 2 ? { ...r, items } : null;
      } catch (e) {
        console.warn("[ShopNavidadCategorias]", r.titulo, e?.message || e);
        return null;
      }
    })
  );
  bloques.value = res.filter(Boolean);
});
</script>

<style scoped>
.xnc-titulo {
  display: flex; align-items: center; gap: 10px; margin: 0 0 16px;
  font-size: 28px; font-weight: 700; color: #16202e;
}
.xnc-titulo :deep(.v-icon) { color: #0f6fae; }

.xnc-grilla { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; }

.xnc-bloque {
  position: relative; overflow: hidden; display: flex; flex-direction: column; gap: 16px;
  padding: 22px; border-radius: 14px; color: #fff;
  background: linear-gradient(180deg, #071c2f 0%, #0b3a6a 100%);
  box-shadow: 0 10px 28px rgba(7, 28, 47, 0.3);
}
.xnc-bloque > *:not(.xnc-copos) { position: relative; z-index: 1; }

/* misma nieve que Promos navideñas */
.xnc-copos { position: absolute; inset: -140px 0 0 0; pointer-events: none;
  background-image:
    radial-gradient(circle at 10% 20%, rgba(255,255,255,.85) 0 2px, transparent 2.6px),
    radial-gradient(circle at 40% 60%, rgba(255,255,255,.6) 0 1.6px, transparent 2.2px),
    radial-gradient(circle at 75% 35%, rgba(255,255,255,.75) 0 2.2px, transparent 2.8px);
  background-size: 120px 140px; animation: xnc-cae 16s linear infinite; }
@keyframes xnc-cae { from { transform: translateY(0); } to { transform: translateY(140px); } }

.xnc-cab { display: flex; align-items: center; gap: 14px; }
.xnc-ico { flex: 0 0 auto; display: grid; place-items: center; width: 52px; height: 52px; border-radius: 12px;
  background: rgba(255, 255, 255, 0.14); color: #fff; }
.xnc-nombre { margin: 0; font-size: 24px; font-weight: 700; line-height: 1.15; color: #fff; }
.xnc-bajada { margin: 4px 0 0; font-size: 16px; color: #fff; opacity: 0.9; }

.xnc-prods { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.xnc-prod {
  display: flex; flex-direction: column; height: 100%; padding: 10px; border-radius: 10px;
  background: #fff; color: #16202e; text-decoration: none;
  transition: transform .15s ease, box-shadow .15s ease;
}
.xnc-prod:hover { transform: translateY(-2px); box-shadow: 0 8px 18px rgba(0, 0, 0, .25); }
.xnc-prod:focus-visible { outline: 3px solid #fff; outline-offset: 3px; }
.xnc-foto { display: block; aspect-ratio: 1; margin-bottom: 8px; }
.xnc-foto img { width: 100%; height: 100%; object-fit: contain; }
.xnc-precio { font-size: 19px; font-weight: 700; }
.xnc-antes { font-size: 14px; color: #6b7280; text-decoration: line-through; }
.xnc-pnom { margin-top: 4px; font-size: 14px; line-height: 1.3; color: #3b4350;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }

.xnc-todo {
  margin-top: auto; display: flex; align-items: center; justify-content: center; gap: 8px; min-height: 52px;
  border-radius: 10px; border: 2px solid #fff; color: #fff !important; font-size: 18px; font-weight: 700; text-decoration: none;
}
.xnc-todo:hover { background: #fff; color: #0b3a6a !important; }
.xnc-todo :deep(.v-icon) { color: inherit !important; }
.xnc-todo:focus-visible { outline: 3px solid #fff; outline-offset: 3px; }

@media (max-width: 1100px) {
  .xnc-grilla { grid-template-columns: 1fr; }
  .xnc-prods { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}
@media (max-width: 700px) {
  .xnc-titulo { font-size: 24px; }
  .xnc-bloque { padding: 18px; }
  .xnc-nombre { font-size: 22px; }
  .xnc-prods { grid-template-columns: 1fr 1fr; }
}
@media (prefers-reduced-motion: reduce) { .xnc-copos { animation: none; } .xnc-prod { transition: none; } }
</style>
