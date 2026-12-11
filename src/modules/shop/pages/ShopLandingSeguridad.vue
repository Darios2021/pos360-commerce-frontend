<!-- src/modules/shop/pages/ShopLandingSeguridad.vue -->
<!--
  Landing de SEGURIDAD ELECTRONICA (/shop/seguridad): "Armá tu sistema".
  Diseño C aprobado el 2026-12-11 (lienzo claude.ai/artifact/4kNV4eDwehfaUL2jCFdikz).
  El mismo dia el usuario pidio que el cliente arme su sistema pieza por pieza en
  lugar de elegir entre kits fijos (eran pocos y estaban mal cargados).

  Todo sale del catalogo de la sucursal del visitante, nada escrito a mano:
  - El abono EL OJO (producto 722, categoria MONITOREO) desde abono.api. Incluye
    equipo, instalacion y monitoreo: va en un bloque propio, nunca sumado a piezas.
  - Las piezas de SEGURIDAD ELECTRONICA (11) se reparten en grupos por el NOMBRE
    del producto (ver GRUPOS). No hay ids fijos: un producto nuevo bien nombrado
    entra solo. Los kits quedan afuera (salvo los porteros, que se venden asi).
  - Un producto con control de stock y sin unidades en la sucursal no se ofrece.
    Los servicios (instalacion, mano de obra) se ofrecen siempre.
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
        <p>Elegí cada equipo y la cantidad, sumá la instalación y mirá el total antes de comprar.</p>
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
          <section class="pieza">
            <h2>¿Qué querés instalar?</h2>
            <div v-if="cargando" class="tipos">
              <v-skeleton-loader v-for="n in 3" :key="n" type="button" />
            </div>
            <div v-else class="tipos" role="radiogroup" aria-label="Tipo de sistema">
              <button
                v-for="t in tiposVisibles"
                :key="t.id"
                type="button"
                role="radio"
                :aria-checked="tipo === t.id"
                class="tipo"
                :class="{ 'is-on': tipo === t.id }"
                @click="tipo = t.id"
              >
                {{ t.label }}
              </button>
            </div>
            <p v-if="tipoActual?.nota" class="nota">{{ tipoActual.nota }}</p>
            <p v-if="tipo === 'alarma' && abono" class="nota">
              Con el abono EL OJO no comprás el equipo: $ {{ fmt(abono.monto) }} por mes con instalación y monitoreo.
              <a href="#abono-titulo" @click.prevent="irAlAbono">Ver el abono</a>
            </p>
          </section>

          <template v-if="cargando">
            <section v-for="n in 2" :key="n" class="pieza">
              <v-skeleton-loader type="heading" />
              <div class="items">
                <v-skeleton-loader v-for="m in 4" :key="m" type="image,article" />
              </div>
            </section>
          </template>

          <template v-else>
          <section v-for="(g, gi) in gruposVisibles" :key="g.id" class="pieza">
            <div class="grupo-cabeza">
              <div>
                <h2>{{ gi + 1 }}. {{ g.label }}</h2>
                <p class="grupo-ayuda">{{ g.ayuda }}</p>
              </div>
              <span v-if="cantGrupo(g.id)" class="grupo-elegidos">{{ cantGrupo(g.id) }} elegido{{ cantGrupo(g.id) === 1 ? "" : "s" }}</span>
            </div>

            <label v-if="g.items.length > MOSTRAR" class="buscar">
              <span class="sr">Buscar en {{ g.label.toLowerCase() }}</span>
              <v-icon size="18" aria-hidden="true">mdi-magnify</v-icon>
              <input v-model="busqueda[g.id]" type="search" :placeholder="`Buscar en ${g.label.toLowerCase()}`" />
            </label>

            <div class="items">
              <div
                v-for="p in itemsVisibles(g)"
                :key="p.product_id"
                class="item"
                :class="{ 'is-on': qty(g.id, p.product_id) > 0 }"
              >
                <button
                  type="button"
                  class="item-cuerpo"
                  :aria-pressed="qty(g.id, p.product_id) > 0"
                  @click="tocar(g, p)"
                >
                  <span class="item-img"><img :src="p.image_url" :alt="p.name" loading="lazy" /></span>
                  <span class="item-txt">
                    <span class="item-fila">
                      <span class="item-precio">$ {{ fmt(precioVigente(p)) }}</span>
                      <span v-if="off(p)" class="item-off">{{ off(p) }}% OFF</span>
                    </span>
                    <span class="item-nombre">{{ p.name }}</span>
                  </span>
                </button>
                <div v-if="g.varios && qty(g.id, p.product_id) > 0" class="paso-cant">
                  <button type="button" :aria-label="`Uno menos de ${p.name}`" @click="cambiar(g, p, -1)">−</button>
                  <span aria-live="polite">{{ qty(g.id, p.product_id) }}</span>
                  <button
                    type="button"
                    :aria-label="`Uno más de ${p.name}`"
                    :disabled="!puedeSumar(p, g)"
                    @click="cambiar(g, p, 1)"
                  >+</button>
                </div>
              </div>
            </div>

            <p v-if="!itemsFiltrados(g).length" class="vacio">No hay resultados para esa búsqueda.</p>
            <button
              v-if="itemsFiltrados(g).length > MOSTRAR && !abiertos[g.id]"
              type="button"
              class="ver-mas"
              @click="abiertos[g.id] = true"
            >
              Ver {{ itemsFiltrados(g).length - MOSTRAR }} más
            </button>
          </section>
          </template>
        </div>

        <!-- RESUMEN -->
        <aside id="tu-sistema" class="pieza resumen" aria-label="Tu sistema">
          <h2>Tu sistema</h2>
          <template v-if="lineas.length">
            <div v-for="l in lineas" :key="l.p.product_id" class="linea">
              <span>{{ l.q > 1 ? `${l.q} × ` : "" }}{{ titulizar(l.p.name) }}</span>
              <b>$ {{ fmt(precioVigente(l.p) * l.q) }}</b>
            </div>
            <div class="total">
              <span>Total</span>
              <span class="total-monto">$ {{ fmt(total) }}</span>
            </div>
            <button type="button" class="btn btn-accion" @click="agregar">Agregar al carrito</button>
            <button type="button" class="resumen-link" @click="vaciar">Empezar de nuevo</button>
          </template>
          <p v-else class="vacio">Elegí los equipos para ver el total.</p>
          <a class="resumen-link" :href="WHATSAPP" target="_blank" rel="noopener">Consultar por WhatsApp</a>
        </aside>
      </div>

      <!-- En el celular el resumen queda al final: esta barra lleva el total a la vista. -->
      <div v-if="lineas.length" class="barra-movil">
        <span class="barra-total">$ {{ fmt(total) }}</span>
        <a href="#tu-sistema" class="barra-ver" @click.prevent="irAlResumen">Ver tu sistema</a>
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
import { ref, reactive, computed, onMounted, watch } from "vue";
import { getCatalog } from "@/modules/shop/service/shop.public.api";
import { getPublicCategoryChildren } from "@/modules/shop/service/shop.taxonomy.api";
import { getAbonoMonitoreo, precioVigente } from "@/modules/shop/service/abono.api";
import { useShopCartStore } from "@/modules/shop/store/shopCart.store";
import ShopFooter from "@/modules/shop/components/ShopFooter.vue";

const CATEGORIA_SEGURIDAD = 11;
const WHATSAPP = "https://wa.me/5492644392150";
const MOSTRAR = 8;

// Grupos de piezas por tipo de sistema. `incluye` y `excluye` se prueban contra
// el nombre en mayusculas y sin tildes. `varios`: se elige mas de un producto y
// la cantidad de cada uno; si no, uno solo (elegir otro reemplaza al anterior).
// El primer grupo de cada tipo es el principal: sin piezas ahi, el tipo no sale.
const TIPOS = [
  {
    id: "camaras",
    label: "Cámaras",
    nota: "Las cámaras analógicas (Turbo HD o híbridas) van con un DVR y las IP con un NVR. Las cámaras WiFi de uso individual no necesitan grabador.",
    grupos: [
      { id: "camara", label: "Cámaras", ayuda: "Elegí el modelo y cuántas.", varios: true,
        incluye: /CAMARA|\bDOMO\b/, excluye: /JAULA|SOPORTE|MICROFONO|SOLAR PANEL|SPLITTER|PULPO|BALUN|FUENTE|CABLE/ },
      { id: "grabador", label: "Grabador", ayuda: "Graba lo que ven las cámaras.",
        incluye: /\b(DVR|NVR)\b/ },
      { id: "disco", label: "Disco rígido", ayuda: "Donde se guardan las grabaciones.",
        incluye: /DISCO RIGIDO/ },
      { id: "accesorio", label: "Alimentación y conexión", ayuda: "Fuentes, cables, baluns, switches y protección.", varios: true,
        incluye: /FUENTE|BALUN|BALUM|CABLE UTP|FICHAS RJ|SPLITTER|SWITCH|EXTENSOR POE|JUNCTION|\bUPS\b|SOPORTE PARA CAMARA|JAULA/ },
      { id: "instalacion", label: "Instalación", ayuda: "Opcional.",
        incluye: /INSTALACION.*(CAMARA|VIDEOCAMARA)/ },
    ],
  },
  {
    id: "alarma",
    label: "Alarma",
    grupos: [
      { id: "central", label: "Central de alarma", ayuda: "El equipo que maneja los sensores y la sirena.",
        incluye: /^CENTRAL (DE )?ALARMA|CENTRAL SURI/, excluye: /INCENDIO/ },
      { id: "sensor", label: "Sensores", ayuda: "Movimiento, apertura de puertas y ventanas, barreras.", varios: true,
        incluye: /DETECTOR|SENSOR|BARRERA/, excluye: /HUMO/ },
      { id: "sirena", label: "Sirenas", ayuda: "Interior, exterior o con estrobo.", varios: true,
        incluye: /SIRENA/, excluye: /INCENDIO|NAUTICA/ },
      { id: "control", label: "Teclados y controles", ayuda: "Para activar y desactivar la alarma.", varios: true,
        incluye: /TECLADO|CONTROL REMOTO|CONTROL DE ALARMA/ },
      { id: "comunicador", label: "Comunicador", ayuda: "Avisa al celular o a la central de monitoreo.",
        incluye: /COMUNICADOR|CHIP 4G|MODULO ETHERNET/ },
      { id: "instalacion", label: "Instalación", ayuda: "Opcional.",
        incluye: /INSTALACION DE ALARMAS/ },
    ],
  },
  {
    id: "cerco",
    label: "Cerco perimetral",
    grupos: [
      { id: "metros", label: "Metros de cerco", ayuda: "Sumá un metro lineal por cada metro del perímetro.", varios: true,
        incluye: /UNIDAD DE CERCO/ },
      { id: "energizador", label: "Energizador", ayuda: "Electrifica el cerco.",
        incluye: /ENERGIZADOR/ },
      { id: "extra", label: "Señalización y aviso", ayuda: "Carteles y sirena.", varios: true,
        incluye: /CARTEL|SIRENA EXTERIOR NAUTICA/ },
      { id: "instalacion", label: "Instalación", ayuda: "Opcional.",
        incluye: /MANO DE OBRA DE INSTALACION DE CERCO/ },
    ],
  },
  {
    id: "portero",
    label: "Portero",
    grupos: [
      { id: "portero", label: "Portero", ayuda: "Frente de calle y pantalla o atención desde el celular.",
        incluye: /PORTERO/, excluye: /INSTALACION/, conKits: true },
      { id: "cerradura", label: "Cerradura eléctrica", ayuda: "Para abrir la puerta desde el portero.",
        incluye: /PESTILLO/ },
      { id: "fuente", label: "Fuente", ayuda: "Alimentación de la cerradura.",
        incluye: /TRANSFORMADOR/ },
      { id: "instalacion", label: "Instalación", ayuda: "Opcional.",
        incluye: /INSTALACION DE PORTERO/ },
    ],
  },
];

const FUERA = /\bKIT\b|PRUEBA|REPARACION/;
const SERVICIO = /INSTALACION|MANO DE OBRA/;

const abonoPasos = [
  "El sensor detecta el evento",
  "La central técnica recibe la señal",
  "El operador verifica",
  "Aviso inmediato al titular",
];

const cart = useShopCartStore();

const cargando = ref(true);
const productos = ref([]);
const abono = ref(null);
const subcategorias = ref([]);

const tipo = ref("camaras");
// elegidos[tipo][grupo] = { [product_id]: cantidad }
const elegidos = reactive(Object.fromEntries(TIPOS.map((t) => [t.id, Object.fromEntries(t.grupos.map((g) => [g.id, {}]))])));
const busqueda = reactive({});
const abiertos = reactive({});

function toNum(v) {
  const n = Number(String(v ?? "").replace(",", "."));
  return Number.isFinite(n) ? n : 0;
}

function normal(s) {
  return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase();
}

const esServicio = (p) => SERVICIO.test(normal(p.name));
const llevaStock = (p) => p?.track_stock === true || Number(p?.track_stock) === 1;
const disponible = (p) => esServicio(p) || !llevaStock(p) || toNum(p.stock_qty) > 0;

// Piezas de cada grupo, ya filtradas por precio y stock, de menor a mayor precio.
const porTipo = computed(() => {
  const out = {};
  for (const t of TIPOS) {
    out[t.id] = t.grupos.map((g) => {
      const items = productos.value
        .filter((p) => {
          const n = normal(p.name);
          if (precioVigente(p) <= 0 || !disponible(p)) return false;
          if (!g.conKits && FUERA.test(n)) return false;
          if (g.conKits && /PRUEBA|REPARACION/.test(n)) return false;
          return g.incluye.test(n) && !(g.excluye && g.excluye.test(n));
        })
        .sort((a, b) => precioVigente(a) - precioVigente(b));
      return { ...g, items };
    });
  }
  return out;
});

const tiposVisibles = computed(() => TIPOS.filter((t) => porTipo.value[t.id]?.[0]?.items.length));
const tipoActual = computed(() => TIPOS.find((t) => t.id === tipo.value));
const gruposVisibles = computed(() => (porTipo.value[tipo.value] || []).filter((g) => g.items.length));

watch(tiposVisibles, (vis) => {
  if (vis.length && !vis.some((t) => t.id === tipo.value)) tipo.value = vis[0].id;
});

function itemsFiltrados(g) {
  const q = normal(busqueda[g.id]).trim();
  if (!q) return g.items;
  const palabras = q.split(/\s+/);
  return g.items.filter((p) => {
    const n = normal(p.name);
    return palabras.every((w) => n.includes(w));
  });
}

// Los elegidos se muestran siempre, aunque esten mas abajo de los primeros 8.
function itemsVisibles(g) {
  const lista = itemsFiltrados(g);
  if (abiertos[g.id] || lista.length <= MOSTRAR) return lista;
  const primeros = lista.slice(0, MOSTRAR);
  const extra = lista.slice(MOSTRAR).filter((p) => qty(g.id, p.product_id) > 0);
  return [...primeros, ...extra];
}

function qty(gid, pid) {
  return elegidos[tipo.value]?.[gid]?.[pid] || 0;
}

function cantGrupo(gid) {
  return Object.values(elegidos[tipo.value]?.[gid] || {}).reduce((a, b) => a + b, 0);
}

function puedeSumar(p, g) {
  if (!g.varios) return false;
  if (esServicio(p) || !llevaStock(p)) return true;
  return qty(g.id, p.product_id) < toNum(p.stock_qty);
}

function tocar(g, p) {
  const sel = elegidos[tipo.value][g.id];
  const pid = p.product_id;
  if (sel[pid]) {
    delete sel[pid];
    return;
  }
  if (!g.varios) {
    for (const k of Object.keys(sel)) delete sel[k];
  }
  sel[pid] = 1;
}

function cambiar(g, p, d) {
  const sel = elegidos[tipo.value][g.id];
  const pid = p.product_id;
  const n = (sel[pid] || 0) + d;
  if (n <= 0) delete sel[pid];
  else if (d < 0 || puedeSumar(p, g)) sel[pid] = n;
}

const lineas = computed(() => {
  const out = [];
  for (const g of porTipo.value[tipo.value] || []) {
    const sel = elegidos[tipo.value][g.id];
    for (const p of g.items) {
      const q = sel[p.product_id];
      if (q) out.push({ p, q });
    }
  }
  return out;
});

const total = computed(() => lineas.value.reduce((a, l) => a + precioVigente(l.p) * l.q, 0));

function agregar() {
  for (const l of lineas.value) cart.add(l.p, l.q);
}

function vaciar() {
  for (const g of Object.keys(elegidos[tipo.value])) elegidos[tipo.value][g] = {};
}

// El abono va siempre por 1: es un servicio mensual.
function contratarAbono() {
  if (!abono.value?.producto) return;
  cart.add(abono.value.producto, 1);
}

function irAlResumen() {
  document.getElementById("tu-sistema")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function irAlAbono() {
  document.getElementById("abono-titulo")?.scrollIntoView({ behavior: "smooth", block: "center" });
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

// La categoria no entra en una pagina (la API topea en 100): se recorren todas.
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

  productos.value = todos;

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

.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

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
  display: inline-flex; align-items: center; justify-content: center;
  height: 52px; padding: 0 24px; border-radius: 10px; border: 0;
  font: inherit; font-size: 15px; font-weight: 600; cursor: pointer;
  transition: background-color .15s, box-shadow .15s;
}
.btn-accion { background: var(--m-accion); color: #fff; width: 100%; }
.btn-accion:hover { background: var(--m-accion-osc); }
.btn-blanco { background: #fff; color: var(--m-accion-osc); }
.btn-blanco:hover { box-shadow: 0 0 0 3px rgba(255, 255, 255, .35); }

/* Abono */
.abono {
  background: var(--m-accion-osc); color: #fff; border-radius: 12px; padding: 28px;
  display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); gap: 32px; align-items: center;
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

.grupo-cabeza { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
.grupo-ayuda { margin: 4px 0 0; font-size: 14px; color: var(--m-suave); }
.grupo-elegidos {
  font-size: 13px; font-weight: 600; color: var(--m-accion-txt);
  background: var(--m-accion-tinte); border-radius: 8px; padding: 4px 10px; white-space: nowrap;
}

.buscar {
  display: flex; align-items: center; gap: 8px; height: 44px; padding: 0 12px;
  border: 1px solid var(--m-linea); border-radius: 10px; color: var(--m-suave);
}
.buscar input { flex: 1; border: 0; outline: 0; font: inherit; font-size: 14px; color: var(--m-tinta); background: transparent; }

.items { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 12px; }
.item {
  display: flex; flex-direction: column; background: #fff;
  border: 2px solid var(--m-linea2); border-radius: 8px; overflow: hidden;
  transition: border-color .15s, box-shadow .15s;
}
.item:hover { border-color: rgba(15, 111, 174, 0.35); box-shadow: 0 4px 14px rgba(16, 24, 40, .10); }
.item.is-on { border-color: var(--m-accion); }
.item-cuerpo {
  display: flex; flex-direction: column; flex: 1; padding: 0; border: 0; background: transparent;
  text-align: left; font: inherit; color: var(--m-tinta); cursor: pointer;
}
.item-img { height: 120px; display: flex; align-items: center; justify-content: center; padding: 10px; }
.item-img img { width: 100%; height: 100%; object-fit: contain; }
.item-txt { display: flex; flex-direction: column; gap: 3px; padding: 10px 12px 12px; border-top: 1px solid var(--m-variante); }
.item-fila { display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; }
.item-precio { font-size: 17px; font-weight: 700; letter-spacing: -0.02em; }
.item-off { font-size: 12px; font-weight: 600; color: #1f7a5c; }
.item-nombre {
  font-size: 12px; line-height: 16px; text-transform: uppercase;
  display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;
}

.paso-cant {
  display: flex; align-items: center; justify-content: space-between;
  border-top: 1px solid var(--m-variante); padding: 6px 8px;
}
.paso-cant button {
  width: 44px; height: 36px; border-radius: 8px; border: 0; cursor: pointer;
  background: var(--m-accion-tinte); color: var(--m-accion-txt); font-size: 20px; font-weight: 600;
}
.paso-cant button:disabled { opacity: .4; cursor: default; }
.paso-cant span { font-weight: 700; font-size: 16px; }

.ver-mas {
  align-self: center; height: 44px; padding: 0 20px; border-radius: 10px; border: 0; cursor: pointer;
  background: var(--m-accion-tinte); color: var(--m-accion-txt); font: inherit; font-size: 14px; font-weight: 600;
}
.ver-mas:hover { background: var(--m-accion-hover); }

.nota, .vacio { margin: 0; font-size: 14px; color: var(--m-suave); }
.nota a, .vacio a { color: var(--m-accion-txt); }

.resumen { flex: 1 1 320px; gap: 12px; position: sticky; top: 140px; }
.linea { display: flex; justify-content: space-between; gap: 12px; font-size: 14px; }
.linea b { font-weight: 600; white-space: nowrap; }
.total {
  display: flex; justify-content: space-between; align-items: baseline;
  border-top: 1px solid var(--m-linea2); padding-top: 12px; font-size: 15px; font-weight: 600;
}
.total-monto { font-size: 28px; font-weight: 700; letter-spacing: -0.02em; }
.resumen-link {
  text-align: center; font: inherit; font-size: 14px; color: var(--m-accion-txt); text-decoration: none;
  background: none; border: 0; cursor: pointer; padding: 4px;
}

.catalogo { flex-direction: row; align-items: center; flex-wrap: wrap; gap: 10px; }
.catalogo h2 { margin-right: 6px; }
.chip {
  font-size: 14px; color: var(--m-accion-txt); text-decoration: none;
  background: var(--m-accion-tinte); border-radius: 8px; padding: 8px 12px;
  transition: background-color .15s;
}
.chip:hover { background: var(--m-accion-hover); }

.barra-movil { display: none; }

@media (max-width: 900px) {
  .barra-movil {
    display: flex; align-items: center; justify-content: space-between; gap: 12px;
    position: fixed; left: 12px; right: 76px; z-index: 20;
    bottom: calc(96px + env(safe-area-inset-bottom));
    background: var(--m-pieza); border: 1px solid var(--m-linea); border-radius: 12px;
    padding: 8px 8px 8px 16px; box-shadow: 0 6px 20px rgba(16, 24, 40, .18);
  }
  .barra-total { font-size: 18px; font-weight: 700; }
  .barra-ver {
    display: inline-flex; align-items: center; height: 44px; padding: 0 16px; border-radius: 10px;
    background: var(--m-accion); color: #fff !important; font-weight: 600; font-size: 14px; text-decoration: none;
  }
  .abono { grid-template-columns: 1fr; gap: 20px; padding: 22px; }
  .abono h2 { font-size: 22px; }
  .resumen { position: static; }
}
@media (max-width: 600px) {
  .items { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .item-img { height: 100px; }
  .cabeza h1 { font-size: 24px; }
}
</style>
