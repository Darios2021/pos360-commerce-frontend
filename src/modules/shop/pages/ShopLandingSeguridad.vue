<!-- src/modules/shop/pages/ShopLandingSeguridad.vue -->
<!--
  Landing de SEGURIDAD ELECTRONICA (/shop/seguridad): "Armá tu sistema".
  Diseño C aprobado el 2026-12-11 (lienzo claude.ai/artifact/4kNV4eDwehfaUL2jCFdikz).

  Todo sale del catalogo de la sucursal del visitante, nada escrito a mano:
  - El abono EL OJO (producto 722, categoria MONITOREO) desde abono.api. Desde el
    2026-12-11 incluye equipo, instalacion y monitoreo, por eso va en un bloque
    propio y NO como casilla junto a un kit: kit + abono cobraria el equipo dos veces.
  - Los kits e instalaciones por id, de la categoria SEGURIDAD ELECTRONICA (11).
    Un kit sin stock en la sucursal no se ofrece; una instalacion que la sucursal
    no tiene cargada no se dibuja y queda el enlace a WhatsApp.
-->
<template>
  <v-container fluid class="shop-page pa-0">
    <section class="content">
      <nav class="miga" aria-label="Ruta">
        <router-link :to="{ name: 'shopHome' }">Inicio</router-link>
        <span aria-hidden="true">›</span>
        <span>Seguridad electrónica</span>
      </nav>

      <header class="cabeza">
        <h1>Armá tu sistema de seguridad</h1>
        <p>Elegí el equipo, sumá la instalación y mirá el total antes de comprar.</p>
      </header>

      <!-- ── ABONO EL OJO, TODO INCLUIDO ── -->
      <section v-if="abono" class="abono" aria-labelledby="abono-titulo">
        <div class="abono-izq">
          <span class="abono-kicker">Abono EL OJO</span>
          <h2 id="abono-titulo">Alarma con monitoreo, sin comprar el equipo</h2>
          <p>Incluye el equipo, la instalación y el monitoreo.</p>
          <div class="abono-precio">
            <span class="abono-monto">$ {{ fmt(abono.monto) }}</span>
            <span class="abono-per">por mes</span>
            <span v-if="abono.lista > abono.monto" class="abono-lista">$ {{ fmt(abono.lista) }}</span>
          </div>
          <div class="abono-acciones">
            <button type="button" class="btn btn-blanco" @click="contratarAbono">Contratar el abono</button>
            <router-link
              class="abono-link"
              :to="{ name: 'shopProduct', params: { id: abono.producto.product_id } }"
            >
              Ver qué incluye
            </router-link>
          </div>
        </div>
        <ol class="abono-pasos">
          <li v-for="(paso, i) in abonoPasos" :key="paso">
            <span class="abono-n">{{ i + 1 }}</span>
            <span>{{ paso }}</span>
          </li>
        </ol>
      </section>

      <div class="armado">
        <div class="pasos">
          <!-- 1 -->
          <section class="pieza">
            <h2>1. ¿Qué querés instalar?</h2>
            <div class="tipos" role="radiogroup" aria-label="Tipo de sistema">
              <button
                v-for="t in tiposVisibles"
                :key="t.id"
                type="button"
                role="radio"
                :aria-checked="tipo === t.id"
                class="tipo"
                :class="{ 'is-on': tipo === t.id }"
                @click="elegirTipo(t.id)"
              >
                {{ t.label }}
              </button>
            </div>
          </section>

          <!-- 2 -->
          <section class="pieza">
            <h2>2. Elegí el equipo</h2>
            <div v-if="cargando" class="kits">
              <v-skeleton-loader v-for="n in 3" :key="n" type="image,article" />
            </div>
            <div v-else-if="kitsDelTipo.length" class="kits" role="radiogroup" aria-label="Equipo">
              <button
                v-for="(k, i) in kitsDelTipo"
                :key="k.product_id"
                type="button"
                role="radio"
                :aria-checked="kitIdx === i"
                class="kit"
                :class="{ 'is-on': kitIdx === i }"
                @click="kitIdx = i"
              >
                <span class="kit-img"><img :src="k.image_url" :alt="k.name" loading="lazy" /></span>
                <span class="kit-cuerpo">
                  <span class="kit-fila">
                    <span class="kit-precio">$ {{ fmt(precioVigente(k)) }}</span>
                    <span v-if="off(k)" class="kit-off">{{ off(k) }}% OFF</span>
                  </span>
                  <span v-if="off(k)" class="kit-lista">$ {{ fmt(k.price_list) }}</span>
                  <span class="kit-nombre">{{ k.name }}</span>
                </span>
              </button>
            </div>
            <p v-else class="vacio">
              Hoy no hay kits de {{ tipoActual?.label.toLowerCase() }} con stock en esta sucursal.
            </p>
          </section>

          <!-- 3 -->
          <section class="pieza">
            <h2>3. Instalación</h2>
            <label v-if="instalacion" class="opcion">
              <input v-model="conInstalacion" type="checkbox" />
              <span class="opcion-txt">{{ titulizar(instalacion.name) }}</span>
              <span class="opcion-precio">$ {{ fmt(precioVigente(instalacion)) }}</span>
            </label>
            <p v-else class="vacio">
              La instalación de este equipo se cotiza aparte.
              <a :href="WHATSAPP" target="_blank" rel="noopener">Consultar por WhatsApp</a>
            </p>
            <p v-if="tipo === 'alarma' && abono" class="nota">
              Con el abono EL OJO no comprás el equipo: $ {{ fmt(abono.monto) }} por mes con instalación y monitoreo.
              <a href="#abono-titulo" @click.prevent="irAlAbono">Ver el abono</a>
            </p>
          </section>
        </div>

        <!-- RESUMEN -->
        <aside class="pieza resumen" aria-label="Tu sistema">
          <h2>Tu sistema</h2>
          <template v-if="kitElegido">
            <div class="linea">
              <span>{{ titulizar(kitElegido.name) }}</span>
              <b>$ {{ fmt(precioVigente(kitElegido)) }}</b>
            </div>
            <div v-if="instalacion && conInstalacion" class="linea">
              <span>{{ titulizar(instalacion.name) }}</span>
              <b>$ {{ fmt(precioVigente(instalacion)) }}</b>
            </div>
            <div class="total">
              <span>Total</span>
              <span class="total-monto">$ {{ fmt(total) }}</span>
            </div>
            <button type="button" class="btn btn-accion" @click="agregar">Agregar al carrito</button>
          </template>
          <p v-else class="vacio">Elegí un equipo para ver el total.</p>
          <a class="resumen-link" :href="WHATSAPP" target="_blank" rel="noopener">Consultar por WhatsApp</a>
        </aside>
      </div>

      <!-- CATALOGO -->
      <section class="pieza catalogo">
        <h2>Todo el catálogo</h2>
        <router-link
          v-for="s in subcategorias"
          :key="s.id"
          class="chip"
          :to="{ name: 'shopCategory', params: { id: String(CATEGORIA_SEGURIDAD) }, query: { sub: String(s.id) } }"
        >
          {{ titulizar(s.name) }}<template v-if="s.n"> ({{ s.n }})</template>
        </router-link>
        <router-link class="chip" :to="{ name: 'shopCategory', params: { id: String(CATEGORIA_SEGURIDAD) } }">
          Ver todo
        </router-link>
      </section>
    </section>

    <ShopFooter />
  </v-container>
</template>

<script setup>
import { ref, computed, onMounted, watch } from "vue";
import { useRouter } from "vue-router";
import { getCatalog } from "@/modules/shop/service/shop.public.api";
import { getPublicCategoryChildren } from "@/modules/shop/service/shop.taxonomy.api";
import { getAbonoMonitoreo, precioVigente } from "@/modules/shop/service/abono.api";
import { useShopCartStore } from "@/modules/shop/store/shopCart.store";
import ShopFooter from "@/modules/shop/components/ShopFooter.vue";

const CATEGORIA_SEGURIDAD = 11;
const WHATSAPP = "https://wa.me/5492644392150";

// Kits que se ofrecen por tipo, en este orden, y la instalacion de cada tipo.
// Son productos reales: si uno no esta en la sucursal o no tiene stock, no sale.
const TIPOS = [
  { id: "camaras", label: "Cámaras", kits: [588, 604, 803, 805], instalacion: [660] },
  { id: "alarma", label: "Alarma", kits: [603, 466, 589, 766], instalacion: [965, 1132] },
  { id: "portero", label: "Portero", kits: [851, 1048], instalacion: [1153] },
];

const abonoPasos = [
  "El sensor detecta el evento",
  "La central técnica recibe la señal",
  "El operador verifica",
  "Aviso inmediato al titular",
];

const router = useRouter();
const cart = useShopCartStore();

const cargando = ref(true);
const porId = ref(new Map());
const abono = ref(null);
const subcategorias = ref([]);

const tipo = ref("camaras");
const kitIdx = ref(0);
const conInstalacion = ref(true);

function toNum(v) {
  const n = Number(String(v ?? "").replace(",", "."));
  return Number.isFinite(n) ? n : 0;
}

function hayStock(p) {
  const track = p?.track_stock === true || Number(p?.track_stock) === 1;
  return !track || toNum(p?.stock_qty) > 0;
}

function kitsDe(t) {
  return t.kits
    .map((id) => porId.value.get(id))
    .filter((p) => p && precioVigente(p) > 0 && hayStock(p));
}

const tiposVisibles = computed(() =>
  cargando.value ? TIPOS : TIPOS.filter((t) => kitsDe(t).length)
);
const tipoActual = computed(() => TIPOS.find((t) => t.id === tipo.value));
const kitsDelTipo = computed(() => (tipoActual.value ? kitsDe(tipoActual.value) : []));
const kitElegido = computed(() => kitsDelTipo.value[kitIdx.value] || kitsDelTipo.value[0] || null);

const instalacion = computed(() => {
  const ids = tipoActual.value?.instalacion || [];
  for (const id of ids) {
    const p = porId.value.get(id);
    if (p && precioVigente(p) > 0) return p;
  }
  return null;
});

const total = computed(() => {
  let t = kitElegido.value ? precioVigente(kitElegido.value) : 0;
  if (instalacion.value && conInstalacion.value) t += precioVigente(instalacion.value);
  return t;
});

// Si la sucursal no tiene kits del tipo elegido, se pasa al primero que tenga.
watch(tiposVisibles, (vis) => {
  if (vis.length && !vis.some((t) => t.id === tipo.value)) tipo.value = vis[0].id;
});

function elegirTipo(id) {
  tipo.value = id;
  kitIdx.value = 0;
  conInstalacion.value = true;
}

function off(p) {
  const l = toNum(p?.price_list);
  const d = precioVigente(p);
  return l > d && d > 0 ? Math.round(((l - d) / l) * 100) : 0;
}

function fmt(n) {
  return new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 }).format(Number(n) || 0);
}

const MINUSCULAS = new Set(["de", "del", "la", "el", "y", "con", "para", "en", "a"]);
function titulizar(s) {
  const txt = String(s || "").toLowerCase().trim();
  return txt
    .split(/\s+/)
    .map((w, i) => (i > 0 && MINUSCULAS.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(" ");
}

function agregar() {
  if (!kitElegido.value) return;
  cart.add(kitElegido.value, 1);
  if (instalacion.value && conInstalacion.value) cart.add(instalacion.value, 1);
}

// El abono va siempre por 1: es un servicio mensual.
function contratarAbono() {
  if (!abono.value?.producto) return;
  cart.add(abono.value.producto, 1);
}

function irAlAbono() {
  document.getElementById("abono-titulo")?.scrollIntoView({ behavior: "smooth", block: "center" });
}

// La categoria no entra en una pagina (la API topea en 100): se recorren todas.
// De la misma pasada salen los kits, las instalaciones y el conteo por subcategoria.
async function traerCategoria() {
  const todos = [];
  let pagina = 1;
  let paginas = 1;
  do {
    const r = await getCatalog({
      category_id: CATEGORIA_SEGURIDAD,
      include_children: 1,
      in_stock: 0,
      page: pagina,
      limit: 100,
    });
    const lote = Array.isArray(r?.items) ? r.items : [];
    todos.push(...lote);
    paginas = Number(r?.pages || 1);
    pagina += 1;
    if (!lote.length) break;
  } while (pagina <= paginas && pagina <= 10);
  return todos;
}

onMounted(async () => {
  getAbonoMonitoreo().then((r) => { abono.value = r; });

  const [todos, subs] = await Promise.all([
    traerCategoria().catch(() => []),
    getPublicCategoryChildren(CATEGORIA_SEGURIDAD).catch(() => []),
  ]);

  porId.value = new Map(todos.map((p) => [Number(p.product_id), p]));

  const cuenta = new Map();
  for (const p of todos) {
    const sid = Number(p.subcategory_id || 0);
    if (sid) cuenta.set(sid, (cuenta.get(sid) || 0) + 1);
  }
  subcategorias.value = (Array.isArray(subs) ? subs : [])
    .map((s) => ({ id: s.id, name: s.name, n: cuenta.get(Number(s.id)) || 0 }))
    .filter((s) => s.n > 0);

  cargando.value = false;
});
</script>

<style scoped>
.shop-page { padding: 0 !important; background: #ebebeb !important; }

.content {
  width: min(1200px, calc(100% - 32px));
  margin: 0 auto;
  padding: 16px 0 32px;
  display: flex;
  flex-direction: column;
  gap: 18px;
  color: var(--m-tinta);
}

.miga { display: flex; gap: 6px; font-size: 13px; color: var(--m-suave); }
.miga a { color: var(--m-accion-txt); text-decoration: none; }

.cabeza h1 { margin: 0; font-size: 28px; line-height: 1.2; font-weight: 600; }
.cabeza p { margin: 6px 0 0; font-size: 15px; color: var(--m-suave); }

.pieza {
  background: var(--m-pieza);
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
}
.pieza h2 { margin: 0; font-size: 17px; font-weight: 600; }

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 52px;
  padding: 0 24px;
  border-radius: 10px;
  border: 0;
  font: inherit;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color .15s, box-shadow .15s;
}
.btn-accion { background: var(--m-accion); color: #fff; width: 100%; }
.btn-accion:hover { background: var(--m-accion-osc); }
.btn-blanco { background: #fff; color: var(--m-accion-osc); }
.btn-blanco:hover { box-shadow: 0 0 0 3px rgba(255, 255, 255, .35); }

/* Abono */
.abono {
  background: var(--m-accion-osc);
  color: #fff;
  border-radius: 12px;
  padding: 28px;
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
  gap: 32px;
  align-items: center;
}
.abono-izq { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.abono-kicker { font-size: 12px; letter-spacing: .08em; text-transform: uppercase; color: rgba(255,255,255,.8); }
.abono h2 { margin: 0; font-size: 26px; line-height: 1.25; font-weight: 600; }
.abono p { margin: 0; font-size: 16px; color: rgba(255,255,255,.88); }
.abono-precio { display: flex; align-items: baseline; gap: 10px; flex-wrap: wrap; margin-top: 6px; }
.abono-monto { font-size: 34px; font-weight: 700; letter-spacing: -0.02em; }
.abono-per { font-size: 16px; color: rgba(255,255,255,.88); }
.abono-lista { font-size: 14px; color: rgba(255,255,255,.7); text-decoration: line-through; }
.abono-acciones { display: flex; align-items: center; gap: 20px; flex-wrap: wrap; margin-top: 8px; }
.abono .abono-link { color: #fff !important; font-size: 15px; }
.abono-pasos { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.abono-pasos li {
  display: flex; align-items: center; gap: 14px;
  background: rgba(255,255,255,.10); border-radius: 8px; padding: 12px 16px; font-size: 14px;
}
.abono-n { font-weight: 700; width: 18px; flex-shrink: 0; }

/* Armado */
.armado { display: flex; gap: 20px; align-items: flex-start; flex-wrap: wrap; }
.pasos { flex: 999 1 560px; min-width: 0; display: flex; flex-direction: column; gap: 14px; }

.tipos { display: flex; gap: 10px; flex-wrap: wrap; }
.tipo {
  height: 48px; padding: 0 20px; border-radius: 10px; font: inherit; font-size: 15px; font-weight: 600;
  background: #fff; color: var(--m-accion-txt); border: 1px solid var(--m-linea); cursor: pointer;
  transition: border-color .15s, box-shadow .15s;
}
.tipo:hover { border-color: rgba(15, 111, 174, 0.35); }
.tipo.is-on { background: var(--m-accion); border-color: var(--m-accion); color: #fff; }

.kits { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 12px; }
.kit {
  display: flex; flex-direction: column; padding: 0; text-align: left; font: inherit; color: var(--m-tinta);
  background: #fff; border: 2px solid var(--m-linea2); border-radius: 8px; overflow: hidden; cursor: pointer;
  transition: border-color .15s, box-shadow .15s;
}
.kit:hover { border-color: rgba(15, 111, 174, 0.35); box-shadow: 0 4px 14px rgba(16, 24, 40, .10); }
.kit.is-on { border-color: var(--m-accion); }
.kit-img { height: 150px; display: flex; align-items: center; justify-content: center; padding: 10px; }
.kit-img img { width: 100%; height: 100%; object-fit: contain; }
.kit-cuerpo { display: flex; flex-direction: column; gap: 3px; padding: 10px 12px 12px; border-top: 1px solid var(--m-variante); }
.kit-fila { display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; }
.kit-precio { font-size: 19px; font-weight: 700; letter-spacing: -0.02em; }
.kit-off { font-size: 13px; font-weight: 600; color: #1f7a5c; }
.kit-lista { font-size: 12px; color: var(--m-suave); text-decoration: line-through; }
.kit-nombre {
  font-size: 12px; line-height: 16px; text-transform: uppercase;
  display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;
}

.opcion {
  display: flex; align-items: center; gap: 12px; min-height: 52px; padding: 0 14px;
  border: 1px solid var(--m-linea); border-radius: 10px; cursor: pointer;
}
.opcion input { width: 20px; height: 20px; accent-color: var(--m-accion); flex-shrink: 0; }
.opcion-txt { flex: 1; font-size: 15px; }
.opcion-precio { font-weight: 600; white-space: nowrap; }

.nota, .vacio { margin: 0; font-size: 14px; color: var(--m-suave); }
.nota a, .vacio a { color: var(--m-accion-txt); }

.resumen { flex: 1 1 320px; gap: 12px; }
.linea { display: flex; justify-content: space-between; gap: 12px; font-size: 14px; }
.linea b { font-weight: 600; white-space: nowrap; }
.total {
  display: flex; justify-content: space-between; align-items: baseline;
  border-top: 1px solid var(--m-linea2); padding-top: 12px; font-size: 15px; font-weight: 600;
}
.total-monto { font-size: 28px; font-weight: 700; letter-spacing: -0.02em; }
.resumen-link { text-align: center; font-size: 14px; color: var(--m-accion-txt); text-decoration: none; }

.catalogo { flex-direction: row; align-items: center; flex-wrap: wrap; gap: 10px; }
.catalogo h2 { margin-right: 6px; }
.chip {
  font-size: 14px; color: var(--m-accion-txt); text-decoration: none;
  background: var(--m-accion-tinte); border-radius: 8px; padding: 8px 12px;
  transition: background-color .15s;
}
.chip:hover { background: var(--m-accion-hover); }

@media (max-width: 900px) {
  .abono { grid-template-columns: 1fr; gap: 20px; padding: 22px; }
  .abono h2 { font-size: 22px; }
}
@media (max-width: 600px) {
  .kits { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .kit-img { height: 120px; }
  .cabeza h1 { font-size: 24px; }
}
</style>
