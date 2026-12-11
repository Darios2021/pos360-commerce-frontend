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
        <p v-if="nombreSucursal" class="sucursal">Precios y stock de {{ nombreSucursal }}.</p>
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
                {{ t.label }}<template v-if="cantTipo(t.id)"> ({{ cantTipo(t.id) }})</template>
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

            <div v-if="g.filtros" class="filtros">
              <div v-for="f in filtrosDe(g)" :key="f.id" class="filtro" role="group" :aria-label="f.label">
                <span class="filtro-label">{{ f.label }}</span>
                <button
                  v-for="o in f.opciones"
                  :key="o.valor"
                  type="button"
                  class="filtro-op"
                  :class="{ 'is-on': filtro(g.id, f.id) === o.valor }"
                  :aria-pressed="filtro(g.id, f.id) === o.valor"
                  @click="ponerFiltro(g.id, f.id, o.valor)"
                >
                  {{ o.label }}
                </button>
              </div>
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
                :class="{ 'is-on': qty(g.id, p.product_id) > 0, 'is-off': !qty(g.id, p.product_id) && motivo(g, p) }"
              >
                <button
                  type="button"
                  class="item-cuerpo"
                  :aria-pressed="qty(g.id, p.product_id) > 0"
                  :disabled="!qty(g.id, p.product_id) && !!motivo(g, p)"
                  @click="tocar(g, p)"
                >
                  <span class="item-img"><img :src="p.image_url" :alt="p.name" loading="lazy" /></span>
                  <span class="item-txt">
                    <span class="item-fila">
                      <span class="item-precio">$ {{ fmt(precioVigente(p)) }}</span>
                      <span v-if="off(p)" class="item-off">{{ off(p) }}% OFF</span>
                    </span>
                    <span v-if="etiquetas(g, p).length" class="item-tags">
                      <span v-for="e in etiquetas(g, p)" :key="e" class="item-tag">{{ e }}</span>
                    </span>
                    <span class="item-nombre">{{ p.name }}</span>
                  </span>
                </button>

                <p v-if="!qty(g.id, p.product_id) && motivo(g, p)" class="item-motivo">{{ motivo(g, p) }}</p>

                <div v-if="g.varios && qty(g.id, p.product_id) > 0" class="paso-cant">
                  <template v-if="porMetro(p.name)">
                    <label class="metros">
                      <input
                        type="number"
                        min="1"
                        :max="tope(p)"
                        inputmode="numeric"
                        :value="qty(g.id, p.product_id)"
                        :aria-label="`Metros de ${p.name}`"
                        @change="ponerCant(g, p, $event.target.value)"
                      />
                      <span>metros</span>
                    </label>
                  </template>
                  <template v-else>
                    <button type="button" :aria-label="`Uno menos de ${p.name}`" @click="cambiar(g, p, -1)">−</button>
                    <span aria-live="polite">{{ qty(g.id, p.product_id) }}</span>
                    <button
                      type="button"
                      :aria-label="`Uno más de ${p.name}`"
                      :disabled="qty(g.id, p.product_id) >= tope(p)"
                      @click="cambiar(g, p, 1)"
                    >+</button>
                  </template>
                </div>
                <p v-if="qty(g.id, p.product_id) > 0 && Number.isFinite(tope(p)) && qty(g.id, p.product_id) >= tope(p)" class="item-tope">
                  {{ tope(p) === 1 ? "Queda 1 en stock" : `Quedan ${tope(p)} en stock` }}
                </p>

                <router-link class="item-ficha" :to="{ name: 'shopProduct', params: { id: p.product_id } }">Ver ficha</router-link>
              </div>
            </div>

            <p v-if="!itemsFiltrados(g).length" class="vacio">No hay productos con esos filtros.</p>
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
            <div v-for="b in bloques" :key="b.tipo" class="bloque">
              <span v-if="bloques.length > 1" class="bloque-titulo">{{ b.label }}</span>
              <div v-for="l in b.lineas" :key="l.p.product_id" class="linea">
                <span>{{ l.q > 1 ? `${l.q}${porMetro(l.p.name) ? " m" : ""} × ` : "" }}{{ titulizar(l.p.name) }}</span>
                <b>$ {{ fmt(precioVigente(l.p) * l.q) }}</b>
              </div>
            </div>
            <ul v-if="avisos.length" class="avisos" aria-live="polite">
              <li v-for="a in avisos" :key="a">{{ a }}</li>
            </ul>
            <div class="total">
              <span>Total</span>
              <span class="total-monto">$ {{ fmt(total) }}</span>
            </div>
            <button type="button" class="btn btn-accion" @click="agregar">Agregar al carrito</button>
            <button type="button" class="resumen-link" @click="vaciar">Empezar de nuevo</button>
          </template>
          <template v-else>
            <p v-if="agregado" class="listo" role="status">
              {{ agregado }}
              <router-link :to="{ name: 'shopCart' }">Ver el carrito</router-link>
            </p>
            <p v-else class="vacio">Elegí los equipos para ver el total.</p>
          </template>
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
import { getCatalog, getCatalogBranchId } from "@/modules/shop/service/shop.public.api";
import { getPublicCategoryChildren } from "@/modules/shop/service/shop.taxonomy.api";
import { getAbonoMonitoreo, precioVigente } from "@/modules/shop/service/abono.api";
import {
  normal, tecnologia, TECNOLOGIAS, acepta, avisosCamaras, porMetro, ubicacion, megapixeles,
} from "@/modules/shop/service/armadorSeguridad";
import { useShopCartStore } from "@/modules/shop/store/shopCart.store";
import ShopFooter from "@/modules/shop/components/ShopFooter.vue";

const CATEGORIA_SEGURIDAD = 11;
const WHATSAPP = "https://wa.me/5492644392150";
const MOSTRAR = 8;
const LS_ARMADO = "pos360_armado_seguridad_v1";

// Grupos de piezas por tipo de sistema. `incluye` y `excluye` se prueban contra
// el nombre en mayusculas y sin tildes. `varios`: se elige mas de un producto y
// la cantidad de cada uno; si no, uno solo (elegir otro reemplaza al anterior).
// `filtros`: el grupo muestra filtros por tecnologia, ubicacion y resolucion.
// El primer grupo de cada tipo es el principal: sin piezas ahi, el tipo no sale.
const TIPOS = [
  {
    id: "camaras",
    label: "Cámaras",
    nota: "Las cámaras analógicas van con un DVR y las IP con un NVR. Las cámaras WiFi de uso individual graban en una tarjeta o en la nube y no necesitan grabador.",
    grupos: [
      { id: "camara", label: "Cámaras", ayuda: "Elegí el modelo y cuántas.", varios: true, filtros: true,
        incluye: /CAMARA|\bDOMO\b/, excluye: /JAULA|SOPORTE|^MICROFONO|SOLAR PANEL|SPLITTER|PULPO|BALUN|FUENTE|CABLE/ },
      { id: "grabador", label: "Grabador", ayuda: "Graba lo que ven las cámaras. Tiene que tener al menos un canal por cámara.",
        incluye: /\b(DVR|NVR)\b/ },
      { id: "disco", label: "Disco rígido", ayuda: "Donde se guardan las grabaciones. Va dentro del grabador.",
        incluye: /DISCO RIGIDO/ },
      { id: "accesorio", label: "Alimentación y conexión", ayuda: "Una fuente para las cámaras, un balun por cámara analógica y el cable.", varios: true,
        incluye: /FUENTE|BALUN|BALUM|CABLE UTP|FICHAS RJ|SPLITTER|SWITCH|EXTENSOR POE|JUNCTION|\bUPS\b|SOPORTE PARA CAMARA|JAULA/ },
      { id: "instalacion", label: "Instalación", ayuda: "Opcional. En la ficha está lo que incluye.",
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
      { id: "instalacion", label: "Instalación", ayuda: "Opcional. En la ficha está lo que incluye.",
        incluye: /INSTALACION DE ALARMAS/ },
    ],
  },
  {
    id: "cerco",
    label: "Cerco perimetral",
    grupos: [
      { id: "metros", label: "Metros de cerco", ayuda: "Escribí los metros del perímetro.", varios: true,
        incluye: /UNIDAD DE CERCO/ },
      { id: "energizador", label: "Energizador", ayuda: "Electrifica el cerco.",
        incluye: /ENERGIZADOR/ },
      { id: "extra", label: "Señalización y aviso", ayuda: "Carteles y sirena.", varios: true,
        incluye: /CARTEL|SIRENA EXTERIOR NAUTICA/ },
      { id: "instalacion", label: "Instalación", ayuda: "Opcional. En la ficha está lo que incluye.",
        incluye: /MANO DE OBRA DE INSTALACION DE CERCO/ },
    ],
  },
  {
    id: "portero",
    label: "Portero",
    grupos: [
      { id: "portero", label: "Portero", ayuda: "Frente de calle y pantalla, o atención desde el celular.",
        incluye: /PORTERO/, excluye: /INSTALACION/, conKits: true },
      { id: "cerradura", label: "Cerradura eléctrica", ayuda: "Para abrir la puerta desde el portero.",
        incluye: /PESTILLO/ },
      { id: "fuente", label: "Fuente", ayuda: "Alimentación de la cerradura.",
        incluye: /TRANSFORMADOR/ },
      { id: "instalacion", label: "Instalación", ayuda: "Opcional. En la ficha está lo que incluye.",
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
const sucursalId = ref(Number(getCatalogBranchId()) || 0);
const agregado = ref("");

const tipo = ref("camaras");
// elegidos[tipo][grupo] = { [product_id]: cantidad }
const elegidos = reactive(Object.fromEntries(TIPOS.map((t) => [t.id, Object.fromEntries(t.grupos.map((g) => [g.id, {}]))])));
const busqueda = reactive({});
const abiertos = reactive({});
const filtros = reactive({});

function toNum(v) {
  const n = Number(String(v ?? "").replace(",", "."));
  return Number.isFinite(n) ? n : 0;
}

const esServicio = (p) => SERVICIO.test(normal(p.name));
const llevaStock = (p) => p?.track_stock === true || Number(p?.track_stock) === 1;

function stockPorSucursal(p) {
  const lista = Array.isArray(p?.stock_by_branch) ? p.stock_by_branch : [];
  return lista.map((s) => ({ id: Number(s.branch_id), nombre: s.branch_name, qty: toNum(s.qty) }));
}

// Stock en la sucursal del visitante. Es el mismo numero con el que el carrito
// recorta la cantidad, por eso la pantalla no deja pasar de ahi.
function stockLocal(p) {
  const s = stockPorSucursal(p).find((x) => x.id === sucursalId.value);
  return s ? s.qty : toNum(p.stock_qty);
}

function tope(p) {
  if (esServicio(p) || !llevaStock(p)) return Infinity;
  return stockLocal(p);
}

// Otra sucursal que si lo tiene, para decirlo en vez de esconder el producto.
function otraSucursal(p) {
  const s = stockPorSucursal(p)
    .filter((x) => x.id !== sucursalId.value && x.qty > 0)
    .sort((a, b) => b.qty - a.qty)[0];
  return s?.nombre || "";
}

const nombreSucursal = computed(() => {
  for (const p of productos.value) {
    const s = stockPorSucursal(p).find((x) => x.id === sucursalId.value);
    if (s?.nombre) return s.nombre;
  }
  return "";
});

// Piezas de cada grupo, de menor a mayor precio. Sin stock en ninguna sucursal
// no sale; sin stock aca pero si en otra, sale apagado y lo dice.
const porTipo = computed(() => {
  const out = {};
  for (const t of TIPOS) {
    out[t.id] = t.grupos.map((g) => {
      const items = productos.value
        .filter((p) => {
          const n = normal(p.name);
          if (precioVigente(p) <= 0) return false;
          if (!esServicio(p) && llevaStock(p) && stockLocal(p) <= 0 && !otraSucursal(p)) return false;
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

function grupoDe(tid, gid) {
  return (porTipo.value[tid] || []).find((g) => g.id === gid);
}

function elegidosDe(tid, gid) {
  const g = grupoDe(tid, gid);
  const sel = elegidos[tid]?.[gid] || {};
  return (g?.items || []).filter((p) => sel[p.product_id]).map((p) => ({ p, q: sel[p.product_id] }));
}

/* ── Filtros (solo Camaras) ── */
const ETIQ_UBIC = { interior: "Interior", exterior: "Exterior" };

function filtrosDe(g) {
  const tecs = new Set(), ubics = new Set(), mps = new Set();
  for (const p of g.items) {
    const t = tecnologia(p.name); if (t) tecs.add(t);
    const u = ubicacion(p.name); if (u) ubics.add(u);
    const m = megapixeles(p.name); if (m) mps.add(m);
  }
  const todas = { valor: "", label: "Todas" };
  const out = [];
  if (tecs.size > 1) out.push({ id: "tec", label: "Tecnología", opciones: [todas, ...Object.keys(TECNOLOGIAS).filter((t) => tecs.has(t)).map((t) => ({ valor: t, label: TECNOLOGIAS[t] }))] });
  if (ubics.size) out.push({ id: "ubic", label: "Ubicación", opciones: [todas, ...[...ubics].sort().map((u) => ({ valor: u, label: ETIQ_UBIC[u] }))] });
  if (mps.size > 1) out.push({ id: "mp", label: "Resolución", opciones: [todas, ...[...mps].sort((a, b) => a - b).map((m) => ({ valor: String(m), label: `${m} MP` }))] });
  return out;
}

function filtro(gid, fid) {
  return filtros[gid]?.[fid] || "";
}

function ponerFiltro(gid, fid, valor) {
  if (!filtros[gid]) filtros[gid] = {};
  filtros[gid][fid] = valor;
  abiertos[gid] = false;
}

function itemsFiltrados(g) {
  const q = normal(busqueda[g.id]).trim();
  const palabras = q ? q.split(/\s+/) : [];
  const f = filtros[g.id] || {};
  return g.items.filter((p) => {
    const n = normal(p.name);
    if (palabras.length && !palabras.every((w) => n.includes(w))) return false;
    if (f.tec && tecnologia(p.name) !== f.tec) return false;
    if (f.ubic && ubicacion(p.name) !== f.ubic) return false;
    if (f.mp && String(megapixeles(p.name)) !== f.mp) return false;
    return true;
  });
}

// Los elegidos se muestran siempre, aunque esten mas abajo de los primeros 8 o
// fuera del filtro: si no, el cliente no los puede sacar.
function itemsVisibles(g) {
  const lista = itemsFiltrados(g);
  const corto = abiertos[g.id] || lista.length <= MOSTRAR ? lista : lista.slice(0, MOSTRAR);
  const ids = new Set(corto.map((p) => p.product_id));
  const extra = g.items.filter((p) => qty(g.id, p.product_id) > 0 && !ids.has(p.product_id));
  return [...extra, ...corto];
}

function etiquetas(g, p) {
  const out = [];
  if (g.id === "camara" || g.id === "grabador") {
    const t = tecnologia(p.name);
    if (t) out.push(TECNOLOGIAS[t]);
  }
  return out;
}

/* ── Por que una pieza no se puede elegir ── */
function motivo(g, p) {
  if (!esServicio(p) && llevaStock(p) && stockLocal(p) <= 0) {
    const otra = otraSucursal(p);
    return `Sin stock en ${nombreSucursal.value || "esta sucursal"}${otra ? `. Hay en ${otra}.` : "."}`;
  }
  if (tipo.value !== "camaras") return "";
  if (g.id === "camara") {
    const [grab] = elegidosDe("camaras", "grabador");
    if (grab && acepta(grab.p, p) === false) {
      return tecnologia(grab.p.name) === "analogica"
        ? "El DVR elegido no graba esta cámara."
        : "El NVR elegido no graba cámaras analógicas.";
    }
  }
  if (g.id === "grabador") {
    const malas = elegidosDe("camaras", "camara").filter(({ p: c }) => acepta(p, c) === false);
    if (malas.length) {
      return tecnologia(p.name) === "analogica"
        ? "No graba las cámaras IP o WiFi elegidas."
        : "No graba las cámaras analógicas elegidas.";
    }
  }
  return "";
}

/* ── Seleccion ── */
function qty(gid, pid) {
  return elegidos[tipo.value]?.[gid]?.[pid] || 0;
}

function cantGrupo(gid) {
  return elegidosDe(tipo.value, gid).length;
}

function cantTipo(tid) {
  return Object.keys(elegidos[tid] || {}).reduce((a, gid) => a + elegidosDe(tid, gid).length, 0);
}

function tocar(g, p) {
  const sel = elegidos[tipo.value][g.id];
  const pid = p.product_id;
  if (sel[pid]) {
    delete sel[pid];
    return;
  }
  if (motivo(g, p)) return;
  if (!g.varios) {
    for (const k of Object.keys(sel)) delete sel[k];
  }
  sel[pid] = 1;
  agregado.value = "";
}

function cambiar(g, p, d) {
  ponerCant(g, p, qty(g.id, p.product_id) + d);
}

function ponerCant(g, p, valor) {
  const sel = elegidos[tipo.value][g.id];
  let n = Math.floor(Number(valor) || 0);
  if (n <= 0) {
    delete sel[p.product_id];
    return;
  }
  n = Math.min(n, tope(p));
  sel[p.product_id] = Math.max(1, n);
}

const bloques = computed(() =>
  TIPOS.map((t) => ({
    tipo: t.id,
    label: t.label,
    lineas: t.grupos.flatMap((g) => elegidosDe(t.id, g.id)),
  })).filter((b) => b.lineas.length)
);

const lineas = computed(() => bloques.value.flatMap((b) => b.lineas));
const total = computed(() => lineas.value.reduce((a, l) => a + precioVigente(l.p) * l.q, 0));

const avisos = computed(() => {
  const camaras = elegidosDe("camaras", "camara");
  const [grab] = elegidosDe("camaras", "grabador");
  const [disco] = elegidosDe("camaras", "disco");
  if (!camaras.length && !grab && !disco) return [];
  return avisosCamaras({ camaras, grabador: grab?.p || null, disco: disco?.p || null });
});

function agregar() {
  const antes = (cart.items || []).length;
  const n = lineas.value.length;
  for (const l of lineas.value) cart.add(l.p, l.q);
  agregado.value = antes
    ? `Agregamos ${n} producto${n === 1 ? "" : "s"} a tu carrito, junto con lo que ya tenías.`
    : `Agregamos ${n} producto${n === 1 ? "" : "s"} a tu carrito.`;
  vaciar();
}

function vaciar() {
  for (const t of Object.keys(elegidos)) {
    for (const g of Object.keys(elegidos[t])) elegidos[t][g] = {};
  }
}

/* ── Lo armado se guarda en el navegador: sobrevive a una recarga o a ir a una ficha ── */
function guardar() {
  try {
    localStorage.setItem(LS_ARMADO, JSON.stringify({ tipo: tipo.value, elegidos }));
  } catch {}
}

function restaurar() {
  try {
    const d = JSON.parse(localStorage.getItem(LS_ARMADO) || "null");
    if (!d) return;
    if (TIPOS.some((t) => t.id === d.tipo)) tipo.value = d.tipo;
    for (const t of TIPOS) {
      for (const g of t.grupos) {
        const grupo = grupoDe(t.id, g.id);
        const guardado = d.elegidos?.[t.id]?.[g.id] || {};
        const out = {};
        for (const [pid, q] of Object.entries(guardado)) {
          const p = grupo?.items.find((x) => String(x.product_id) === String(pid));
          const n = p ? Math.min(Number(q) || 0, tope(p)) : 0;
          if (n > 0) out[pid] = n;
        }
        elegidos[t.id][g.id] = out;
      }
    }
  } catch {}
}

watch([tipo, () => JSON.stringify(elegidos)], () => {
  if (!cargando.value) guardar();
});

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
  sucursalId.value = Number(getCatalogBranchId()) || sucursalId.value;

  const cuenta = new Map();
  for (const p of todos) {
    const sid = Number(p.subcategory_id || 0);
    if (sid) cuenta.set(sid, (cuenta.get(sid) || 0) + 1);
  }
  subcategorias.value = (Array.isArray(subs) ? subs : [])
    .map((s) => ({ id: s.id, name: s.name, n: cuenta.get(Number(s.id)) || 0 }))
    .filter((s) => s.n > 0);

  restaurar();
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
.sucursal { margin: 4px 0 0 !important; font-size: 13px !important; }

.filtros { display: flex; flex-direction: column; gap: 8px; }
.filtro { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.filtro-label { font-size: 13px; color: var(--m-suave); width: 84px; flex-shrink: 0; }
.filtro-op {
  height: 32px; padding: 0 12px; border-radius: 8px; border: 1px solid var(--m-linea); background: #fff;
  font: inherit; font-size: 13px; color: var(--m-tinta); cursor: pointer; transition: border-color .15s;
}
.filtro-op:hover { border-color: rgba(15, 111, 174, 0.35); }
.filtro-op.is-on { background: var(--m-accion-tinte); border-color: var(--m-accion); color: var(--m-accion-txt); font-weight: 600; }

.item.is-off { opacity: .55; }
.item.is-off:hover { border-color: var(--m-linea2); box-shadow: none; }
.item-cuerpo:disabled { cursor: not-allowed; }
.item-tags { display: flex; gap: 4px; flex-wrap: wrap; }
.item-tag {
  font-size: 11px; font-weight: 600; color: var(--m-accion-txt); background: var(--m-accion-tinte);
  border-radius: 6px; padding: 1px 6px;
}
.item-motivo { margin: 0; padding: 0 12px 8px; font-size: 12px; line-height: 16px; color: var(--m-rojo); }
.item-tope { margin: 0; padding: 0 12px 6px; font-size: 12px; color: var(--m-suave); }
.item-ficha {
  display: block; padding: 8px 12px; border-top: 1px solid var(--m-variante);
  font-size: 13px; color: var(--m-accion-txt) !important; text-decoration: none;
}
.item-ficha:hover { text-decoration: underline; }
.metros { display: flex; align-items: center; gap: 8px; width: 100%; font-size: 14px; color: var(--m-suave); }
.metros input {
  width: 90px; height: 40px; border: 1px solid var(--m-linea); border-radius: 8px; padding: 0 10px;
  font: inherit; font-size: 16px; font-weight: 600; color: var(--m-tinta);
}

.bloque { display: flex; flex-direction: column; gap: 8px; }
.bloque-titulo { font-size: 12px; text-transform: uppercase; letter-spacing: .06em; color: var(--m-suave); }
.avisos {
  margin: 0; padding: 10px 12px 10px 28px; border-radius: 10px; background: var(--m-ocre-tinte);
  font-size: 13px; line-height: 18px; color: var(--m-tinta); display: flex; flex-direction: column; gap: 6px;
}
.listo { margin: 0; font-size: 14px; color: var(--m-tinta); background: var(--m-verde-tinte); border-radius: 10px; padding: 10px 12px; }
.listo a { color: var(--m-accion-txt); font-weight: 600; }
</style>
