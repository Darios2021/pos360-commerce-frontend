<!-- /admin/shop/banner — Banner principal de la tienda (slides de la home).
     Se guarda en shop_settings, clave `hero`: { slides: [...] }.
     Todo en vista completa: lista, edición de un slide y elección de imagen. -->

<template>
  <div class="sp bp">
    <!-- ===================== LISTA ===================== -->
    <template v-if="modo === 'lista'">
      <header class="bp-cab">
        <div>
          <div class="bp-migas">Tienda</div>
          <h1>Banner principal</h1>
          <div v-if="cargado" class="bp-sub">
            {{ slides.length }} {{ slides.length === 1 ? "slide" : "slides" }} · {{ visiblesAhora }} visibles ahora
          </div>
        </div>
      </header>

      <div v-if="error" class="bp-error" role="alert">{{ error }}</div>

      <div v-if="!cargado" class="bp-bloque bp-tenue">Cargando…</div>

      <template v-else>
        <section v-if="!visiblesAhora" class="bp-bloque">
          <h2>Respaldo en uso</h2>
          <p class="bp-p">
            {{ slides.length ? "Ningún slide está visible ahora." : "No hay slides cargados." }}
            La tienda muestra las 8 imágenes de respaldo.
          </p>
          <button
            v-if="!slides.length"
            type="button"
            class="m-btn bp-btn"
            :disabled="guardando"
            @click="cargarActuales"
          >
            Cargar las imágenes actuales
          </button>
        </section>

        <section v-if="slides.length" class="bp-bloque bp-bloque--lista">
          <article
            v-for="(s, i) in slides"
            :key="s.id"
            class="bp-item"
            :class="{ 'is-apagado': estado(s).clase !== 'ok' }"
          >
            <div class="bp-orden">
              <button type="button" class="bp-ic" :disabled="guardando || i === 0" aria-label="Subir" @click="mover(i, -1)">
                <v-icon size="20">mdi-chevron-up</v-icon>
              </button>
              <span class="num">{{ i + 1 }}</span>
              <button
                type="button"
                class="bp-ic"
                :disabled="guardando || i === slides.length - 1"
                aria-label="Bajar"
                @click="mover(i, 1)"
              >
                <v-icon size="20">mdi-chevron-down</v-icon>
              </button>
            </div>

            <div class="bp-mins">
              <div class="bp-min bp-min--pc">
                <img v-if="s.image_desktop" :src="s.image_desktop" alt="" loading="lazy" />
              </div>
              <div class="bp-min bp-min--tel">
                <img v-if="s.image_mobile || s.image_desktop" :src="s.image_mobile || s.image_desktop" alt="" loading="lazy" />
              </div>
            </div>

            <div class="bp-info">
              <div class="bp-info__l1">
                <span class="m-est" :class="estado(s).clase">{{ estado(s).texto }}</span>
                <b class="clamp1">{{ textoDestino(s.link) }}</b>
              </div>
              <small>{{ textoFechas(s) }}</small>
            </div>

            <div class="bp-acc">
              <button type="button" class="m-lnk" :disabled="guardando" @click="alternarActivo(i)">
                {{ s.active ? "Pausar" : "Activar" }}
              </button>
              <button type="button" class="m-lnk" @click="abrirEditor(i)">Editar</button>
            </div>
          </article>
        </section>

        <section v-if="slides.length < MAX_SLIDES" class="bp-bloque bp-bloque--pie">
          <button type="button" class="m-btn bp-btn" :disabled="guardando" @click="abrirEditor(-1)">
            <v-icon size="20">mdi-plus</v-icon>
            Agregar slide
          </button>
          <!-- El banner navideño es un slide más, editable como los otros -->
          <button
            v-if="!tieneNavidad"
            type="button"
            class="m-lnk bp-lnk-navidad"
            :disabled="guardando"
            @click="agregarNavidad"
          >
            Agregar "Promos navideñas" primero (hasta el 6 de enero)
          </button>
          <!-- Diseño nuevo de los 4 banners de rubro (2026-12-04) -->
          <button
            v-if="hayRubrosViejos"
            type="button"
            class="m-lnk bp-lnk-navidad"
            :disabled="guardando"
            @click="pasarRubrosAlDisenoNuevo"
          >
            Pasar Electro, Teléfonos, Audio y Seguridad al diseño nuevo
          </button>
        </section>
      </template>
    </template>

    <!-- ===================== EDITOR ===================== -->
    <template v-else-if="modo === 'editar'">
      <header class="bp-cab">
        <div>
          <button type="button" class="m-lnk bp-volver" @click="cerrarEditor">
            <v-icon size="18">mdi-arrow-left</v-icon>
            Banner principal
          </button>
          <h1>{{ editIdx < 0 ? "Nuevo slide" : `Slide ${editIdx + 1}` }}</h1>
        </div>
      </header>

      <div v-if="error" class="bp-error" role="alert">{{ error }}</div>

      <section class="bp-bloque">
        <h2>Imagen de computadora</h2>
        <div class="bp-caja bp-caja--pc">
          <img v-if="form.image_desktop" :src="form.image_desktop" alt="Imagen de computadora" />
          <span v-else class="bp-vacio">1920 × 600</span>
        </div>
        <div class="bp-links">
          <button type="button" class="m-lnk" @click="abrirGaleria('image_desktop')">Elegir de la galería</button>
          <label class="m-lnk bp-subir" :class="{ 'is-ocupado': subiendo === 'image_desktop' }">
            {{ subiendo === "image_desktop" ? "Subiendo…" : "Subir imagen" }}
            <input type="file" accept="image/png,image/jpeg,image/webp" @change="subir($event, 'image_desktop')" />
          </label>
        </div>
      </section>

      <section class="bp-bloque">
        <h2>Imagen de teléfono</h2>
        <div class="bp-caja bp-caja--tel">
          <img v-if="form.image_mobile" :src="form.image_mobile" alt="Imagen de teléfono" />
          <span v-else class="bp-vacio">800 × 1000. Si falta, se usa la de computadora</span>
        </div>
        <div class="bp-links">
          <button type="button" class="m-lnk" @click="abrirGaleria('image_mobile')">Elegir de la galería</button>
          <label class="m-lnk bp-subir" :class="{ 'is-ocupado': subiendo === 'image_mobile' }">
            {{ subiendo === "image_mobile" ? "Subiendo…" : "Subir imagen" }}
            <input type="file" accept="image/png,image/jpeg,image/webp" @change="subir($event, 'image_mobile')" />
          </label>
          <button v-if="form.image_mobile" type="button" class="m-lnk rojo" @click="form.image_mobile = ''">Quitar</button>
        </div>
      </section>

      <section class="bp-bloque">
        <h2>Al tocar el banner</h2>
        <div class="m-chips m-chips--wrap">
          <button
            v-for="op in TIPOS"
            :key="op.v"
            type="button"
            class="m-chip"
            :class="{ on: form.link.type === op.v }"
            @click="cambiarTipo(op.v)"
          >
            {{ op.t }}
          </button>
        </div>

        <p v-if="form.link.type === 'shop'" class="bp-p">Baja hasta los productos de la home.</p>

        <div v-else-if="form.link.type === 'category'" class="bp-campos">
          <div class="m-cmp">
            <label for="bp-cat">Categoría</label>
            <select id="bp-cat" v-model.number="form.link.category_id" class="m-inp" @change="form.link.subcategory_id = null">
              <option :value="null">Elegir</option>
              <option v-for="c in categoriasPadre" :key="c.id" :value="c.id">{{ c.name }}</option>
            </select>
          </div>
          <div class="m-cmp">
            <label for="bp-sub">Subcategoría</label>
            <select id="bp-sub" v-model.number="form.link.subcategory_id" class="m-inp" :disabled="!subcategorias.length">
              <option :value="null">Todas</option>
              <option v-for="c in subcategorias" :key="c.id" :value="c.id">{{ c.name }}</option>
            </select>
          </div>
          <div v-if="errorCategorias" class="bp-error">{{ errorCategorias }}</div>
        </div>

        <div v-else-if="form.link.type === 'product'" class="bp-campos bp-campos--uno">
          <div v-if="form.link.product_id" class="bp-elegido">
            <div class="tx">
              <b class="clamp1">{{ form.link.label || `Producto ${form.link.product_id}` }}</b>
              <small>N.º {{ form.link.product_id }}</small>
            </div>
            <button type="button" class="m-lnk" @click="limpiarProducto">Cambiar</button>
          </div>
          <template v-else>
            <div class="m-cmp">
              <label for="bp-prod">Producto</label>
              <input
                id="bp-prod"
                v-model="busquedaProducto"
                class="m-inp"
                type="search"
                placeholder="Nombre o código"
                autocomplete="off"
                @input="buscarProductoDiferido"
              />
            </div>
            <div v-if="buscandoProducto" class="bp-tenue">Buscando…</div>
            <div v-else-if="busquedaProducto.trim().length >= 2 && !resultadosProducto.length" class="bp-tenue">Sin resultados</div>
            <div v-if="resultadosProducto.length" class="bp-res">
              <button
                v-for="p in resultadosProducto"
                :key="p.product_id ?? p.id"
                type="button"
                class="bp-res__it"
                @click="elegirProducto(p)"
              >
                <span class="bp-res__foto"><img v-if="p.image_url" :src="p.image_url" alt="" /></span>
                <span class="clamp1">{{ p.name }}</span>
              </button>
            </div>
          </template>
        </div>

        <div v-else-if="form.link.type === 'url'" class="bp-campos bp-campos--uno">
          <div class="m-cmp">
            <label for="bp-url">Dirección</label>
            <input id="bp-url" v-model.trim="form.link.url" class="m-inp" type="url" placeholder="https://" />
          </div>
        </div>
      </section>

      <section class="bp-bloque">
        <h2>Publicación</h2>
        <button type="button" class="m-sw" :class="{ on: form.active }" role="switch" :aria-checked="form.active" @click="form.active = !form.active">
          <span>{{ form.active ? "Activo" : "Pausado" }}</span>
          <span class="t" />
        </button>
        <div class="bp-campos">
          <div class="m-cmp">
            <label for="bp-desde">Desde</label>
            <input id="bp-desde" v-model="form.desde" class="m-inp" type="date" />
          </div>
          <div class="m-cmp">
            <label for="bp-hasta">Hasta</label>
            <input id="bp-hasta" v-model="form.hasta" class="m-inp" type="date" :min="form.desde || undefined" />
          </div>
        </div>
        <div class="m-cmp">
          <label for="bp-alt">Descripción de la imagen</label>
          <input id="bp-alt" v-model="form.alt" class="m-inp" type="text" maxlength="160" placeholder="Notebooks y accesorios en oferta" />
        </div>
      </section>

      <section class="bp-bloque bp-bloque--pie">
        <button type="button" class="m-btn bp-btn" :disabled="guardando || !!subiendo" @click="guardarSlide">
          {{ guardando ? "Guardando…" : "Guardar slide" }}
        </button>
        <div v-if="editIdx >= 0" class="bp-quitar">
          <template v-if="!confirmarQuitar">
            <button type="button" class="m-lnk rojo" :disabled="guardando" @click="confirmarQuitar = true">Quitar slide</button>
          </template>
          <template v-else>
            <span>¿Quitar este slide del banner?</span>
            <button type="button" class="m-lnk rojo" :disabled="guardando" @click="quitarSlide">Sí, quitar</button>
            <button type="button" class="m-lnk" @click="confirmarQuitar = false">Cancelar</button>
          </template>
        </div>
      </section>
    </template>

    <!-- ===================== GALERÍA ===================== -->
    <template v-else-if="modo === 'galeria'">
      <header class="bp-cab">
        <div>
          <button type="button" class="m-lnk bp-volver" @click="modo = 'editar'">
            <v-icon size="18">mdi-arrow-left</v-icon>
            Volver al slide
          </button>
          <h1>{{ campoGaleria === "image_mobile" ? "Imagen de teléfono" : "Imagen de computadora" }}</h1>
        </div>
      </header>

      <div v-if="error" class="bp-error" role="alert">{{ error }}</div>

      <section class="bp-bloque">
        <div class="bp-galeria-busca">
          <input
            v-model="galeria.q"
            class="m-inp"
            type="search"
            placeholder="Buscar por nombre de archivo"
            aria-label="Buscar imagen"
            @input="buscarGaleriaDiferido"
          />
          <label class="m-lnk bp-subir" :class="{ 'is-ocupado': !!subiendo }">
            {{ subiendo ? "Subiendo…" : "Subir imagen" }}
            <input type="file" accept="image/png,image/jpeg,image/webp" @change="subir($event, campoGaleria, true)" />
          </label>
        </div>

        <div v-if="galeria.cargando && !galeria.items.length" class="bp-tenue">Cargando…</div>
        <div v-else-if="!galeria.items.length" class="bp-tenue">Sin imágenes</div>

        <div class="bp-grilla">
          <button
            v-for="img in galeria.items"
            :key="img.key || img.url"
            type="button"
            class="bp-g"
            :class="{ on: form[campoGaleria] === img.url }"
            :title="img.filename"
            @click="elegirImagen(img.url)"
          >
            <img :src="img.url" :alt="img.filename" loading="lazy" />
          </button>
        </div>

        <button
          v-if="galeria.items.length < galeria.total"
          type="button"
          class="m-lnk"
          :disabled="galeria.cargando"
          @click="cargarGaleria(false)"
        >
          {{ galeria.cargando ? "Cargando…" : "Ver más" }}
        </button>
      </section>
    </template>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from "vue";
import "@/modules/products/styles/proveedores.css";
import { getShopSetting, putShopSetting } from "@/modules/shop/service/admin.shopSettings.api";
import { listMediaImages, uploadMediaImage } from "@/app/services/media.service";
import { getPublicCategoriesAll } from "@/modules/shop/service/shop.taxonomy.api";
import { getSuggestions } from "@/modules/shop/service/shop.public.api";

const MAX_SLIDES = 20;

const TIPOS = [
  { v: "shop", t: "Tienda" },
  { v: "category", t: "Categoría" },
  { v: "product", t: "Producto" },
  { v: "url", t: "Dirección web" },
];

// Las 8 imágenes que hoy tiene la home como respaldo (HeroSlider.vue), en pares.
const ACTUALES = [
  ["1772940300994-b27df50809df4046", "1770903361128-e181e4da4c3a662d"],
  ["1772940323537-24e8ab20edd1d7e2", "1770903354672-fc7932f140df70df"],
  ["1772940332137-90f5e1e086afaf92", "1770903349299-716cc26c9ef934fa"],
  ["1772940340936-8bab7563cfc89e28", "1770903342999-ce655b383b8f5793"],
].map(([pc, tel]) => ({
  image_desktop: `https://storage-files.cingulado.org/pos360/media/${pc}.webp`,
  image_mobile: `https://storage-files.cingulado.org/pos360/media/${tel}.webp`,
}));

const modo = ref("lista"); // lista | editar | galeria
const slides = ref([]);
const cargado = ref(false);
const guardando = ref(false);
const error = ref("");

/* ===================== utilidades ===================== */

function mensaje(e, def) {
  return e?.response?.data?.message || e?.friendlyMessage || e?.message || def;
}

function nuevoId() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

function normalizar(s, i) {
  const l = s?.link && typeof s.link === "object" ? s.link : { type: "shop" };
  return {
    id: String(s?.id || nuevoId()),
    image_desktop: String(s?.image_desktop || ""),
    image_mobile: String(s?.image_mobile || ""),
    alt: String(s?.alt || ""),
    link: {
      type: ["shop", "category", "product", "url"].includes(l.type) ? l.type : "shop",
      category_id: l.category_id ?? null,
      subcategory_id: l.subcategory_id ?? null,
      product_id: l.product_id ?? null,
      url: String(l.url || ""),
      label: String(l.label || ""),
    },
    active: s?.active !== false,
    starts_at: s?.starts_at || null,
    ends_at: s?.ends_at || null,
    order: i,
  };
}

// ISO -> "YYYY-MM-DD" en la hora local del navegador
function aFechaLocal(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

// "YYYY-MM-DD" -> ISO del inicio o del final de ese día, hora local
function aIso(fecha, finDelDia) {
  if (!fecha) return null;
  const d = new Date(`${fecha}T${finDelDia ? "23:59:59.999" : "00:00:00"}`);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

function fechaCorta(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("es-AR", { day: "numeric", month: "short", year: "numeric" });
}

function estado(s) {
  const ahora = Date.now();
  if (!s.active) return { texto: "Pausado", clase: "gr" };
  if (s.starts_at && new Date(s.starts_at).getTime() > ahora) return { texto: "Programado", clase: "gr" };
  if (s.ends_at && new Date(s.ends_at).getTime() < ahora) return { texto: "Vencido", clase: "no" };
  return { texto: "Visible", clase: "ok" };
}

const visiblesAhora = computed(() => slides.value.filter((s) => estado(s).clase === "ok" && s.image_desktop).length);

function textoDestino(l) {
  if (!l || l.type === "shop") return "Va a los productos";
  if (l.type === "category") return `Categoría: ${l.label || `N.º ${l.category_id}`}`;
  if (l.type === "product") return `Producto: ${l.label || `N.º ${l.product_id}`}`;
  if (l.type === "url") return l.url || "Dirección web";
  return "";
}

function textoFechas(s) {
  if (s.starts_at && s.ends_at) return `Del ${fechaCorta(s.starts_at)} al ${fechaCorta(s.ends_at)}`;
  if (s.starts_at) return `Desde el ${fechaCorta(s.starts_at)}`;
  if (s.ends_at) return `Hasta el ${fechaCorta(s.ends_at)}`;
  return "Sin fechas";
}

/* ===================== carga y guardado ===================== */

async function cargar() {
  error.value = "";
  try {
    const it = await getShopSetting("hero");
    const lista = Array.isArray(it?.value?.slides) ? it.value.slides : [];
    slides.value = lista.map(normalizar);
    // Al abrir el editor, los 4 slides de rubro que todavía apuntan a las
    // imágenes anteriores quedan guardados con las nuevas (una sola vez):
    // así lo que se ve y se edita acá es lo mismo que muestra la tienda.
    if (hayRubrosViejos.value) await pasarRubrosAlDisenoNuevo();
  } catch (e) {
    error.value = mensaje(e, "No se pudo cargar el banner.");
  } finally {
    cargado.value = true;
  }
}

function paraGuardar(lista) {
  return {
    slides: lista.map((s, i) => {
      const l = s.link || { type: "shop" };
      const link = { type: l.type, label: l.label || "" };
      if (l.type === "category") {
        link.category_id = l.category_id || null;
        link.subcategory_id = l.subcategory_id || null;
      } else if (l.type === "product") {
        link.product_id = l.product_id || null;
      } else if (l.type === "url") {
        link.url = l.url || "";
      }
      return {
        id: s.id,
        image_desktop: s.image_desktop,
        image_mobile: s.image_mobile || "",
        alt: s.alt || "",
        link,
        active: !!s.active,
        starts_at: s.starts_at || null,
        ends_at: s.ends_at || null,
        order: i,
      };
    }),
  };
}

// Guarda la lista entera. Si falla, vuelve a lo que está guardado.
async function guardarLista(lista) {
  guardando.value = true;
  error.value = "";
  try {
    const it = await putShopSetting("hero", paraGuardar(lista));
    const guardadas = Array.isArray(it?.value?.slides) ? it.value.slides : [];
    slides.value = guardadas.map(normalizar);
    return true;
  } catch (e) {
    const errs = e?.response?.data?.errors;
    error.value = Array.isArray(errs) && errs.length ? errs.join(" ") : mensaje(e, "No se pudo guardar.");
    return false;
  } finally {
    guardando.value = false;
  }
}

async function mover(i, d) {
  const j = i + d;
  if (j < 0 || j >= slides.value.length) return;
  const lista = slides.value.slice();
  [lista[i], lista[j]] = [lista[j], lista[i]];
  slides.value = lista;
  if (!(await guardarLista(lista))) await cargar();
}

async function alternarActivo(i) {
  const lista = slides.value.map((s, k) => (k === i ? { ...s, active: !s.active } : s));
  slides.value = lista;
  if (!(await guardarLista(lista))) await cargar();
}

async function cargarActuales() {
  const lista = ACTUALES.map((a, i) => normalizar({ ...a, link: { type: "shop" }, active: true }, i));
  await guardarLista(lista);
}

// Banner "Promos navideñas" (imágenes en public/shop/banners del frontend: nginx sirve /shop/ desde dist/shop). Se agrega
// como un slide más, primero y con fechas del 1/12 al 6/1: queda editable,
// pausable y se apaga solo al vencer.
function slideNavidad() {
  const base = `${window.location.origin}/shop/banners`;
  const anio = new Date().getMonth() === 0 ? new Date().getFullYear() - 1 : new Date().getFullYear();
  return normalizar(
    {
      image_desktop: `${base}/promos-navidenas-desktop.webp`,
      image_mobile: `${base}/promos-navidenas-mobile.webp`,
      alt: "Promos navideñas: regalos en tecnología con descuento",
      link: { type: "shop" },
      active: true,
      starts_at: aIso(`${anio}-12-01`, false),
      ends_at: aIso(`${anio + 1}-01-06`, true),
    },
    0
  );
}

const tieneNavidad = computed(() => slides.value.some((s) => /promos-navidenas/.test(s.image_desktop)));

/* Diseño nuevo (opción 1, panel partido) de los 4 banners de rubro. Se
   reconoce cada slide por su imagen de escritorio anterior y se cambian solo
   las imágenes y el texto alternativo: link, fechas y estado quedan. Las
   imágenes anteriores siguen en storage-files por si hay que volver. */
const RUBROS_NUEVOS = {
  "1772940300994-b27df50809df4046": ["electro-hogar", "Electro hogar y smarthome: hasta 35% OFF los lunes"],
  "1772940323537-24e8ab20edd1d7e2": ["telefonos", "Teléfonos y accesorios: hasta 35% OFF los miércoles"],
  "1772940332137-90f5e1e086afaf92": ["audio", "Sistemas de audio y parlantes: hasta 35% OFF los martes"],
  "1772940340936-8bab7563cfc89e28": ["seguridad", "Seguridad electrónica: hasta 45% OFF los sábados"],
};
const rubroDe = (s) => Object.keys(RUBROS_NUEVOS).find((k) => String(s.image_desktop || "").includes(k));
const hayRubrosViejos = computed(() => slides.value.some((s) => rubroDe(s)));

async function pasarRubrosAlDisenoNuevo() {
  const base = `${window.location.origin}/shop/banners`;
  const lista = slides.value.map((s) => {
    const k = rubroDe(s);
    if (!k) return s;
    const [id, alt] = RUBROS_NUEVOS[k];
    return {
      ...s,
      image_desktop: `${base}/rubro-${id}-desktop.webp`,
      image_mobile: `${base}/rubro-${id}-mobile.webp`,
      alt: s.alt || alt,
    };
  });
  await guardarLista(lista);
}

async function agregarNavidad() {
  await guardarLista([slideNavidad(), ...slides.value]);
}

/* ===================== editor ===================== */

const editIdx = ref(-1);
const confirmarQuitar = ref(false);
const form = reactive({
  image_desktop: "",
  image_mobile: "",
  alt: "",
  link: { type: "shop", category_id: null, subcategory_id: null, product_id: null, url: "", label: "" },
  active: true,
  desde: "",
  hasta: "",
});

function abrirEditor(i) {
  const s = i >= 0 ? slides.value[i] : normalizar({}, slides.value.length);
  editIdx.value = i;
  confirmarQuitar.value = false;
  error.value = "";
  form.image_desktop = s.image_desktop;
  form.image_mobile = s.image_mobile;
  form.alt = s.alt;
  form.link = { ...s.link };
  form.active = s.active;
  form.desde = aFechaLocal(s.starts_at);
  form.hasta = aFechaLocal(s.ends_at);
  busquedaProducto.value = "";
  resultadosProducto.value = [];
  if (form.link.type === "category") cargarCategorias();
  modo.value = "editar";
  window.scrollTo({ top: 0 });
}

function cerrarEditor() {
  error.value = "";
  modo.value = "lista";
  window.scrollTo({ top: 0 });
}

function cambiarTipo(t) {
  form.link = { type: t, category_id: null, subcategory_id: null, product_id: null, url: "", label: "" };
  if (t === "category") cargarCategorias();
}

function validarForm() {
  if (!form.image_desktop) return "Falta la imagen de computadora.";
  const l = form.link;
  if (l.type === "category" && !l.category_id) return "Elegí una categoría.";
  if (l.type === "product" && !l.product_id) return "Elegí un producto.";
  if (l.type === "url" && !/^https?:\/\/\S+$/i.test(l.url || "")) return "La dirección tiene que empezar con http:// o https://.";
  if (form.desde && form.hasta && form.hasta < form.desde) return "La fecha hasta es anterior a la fecha desde.";
  return "";
}

async function guardarSlide() {
  const msg = validarForm();
  if (msg) {
    error.value = msg;
    return;
  }

  const l = { ...form.link };
  if (l.type === "category") {
    // Padres e hijas vienen de tablas distintas y los ids se repiten: se busca cada una en su nivel.
    const cat = categorias.value.find((c) => !c.parent_id && c.id === l.category_id);
    const sub = l.subcategory_id
      ? categorias.value.find((c) => c.parent_id === l.category_id && c.id === l.subcategory_id)
      : null;
    l.label = [cat?.name, sub?.name].filter(Boolean).join(" / ") || l.label;
  }

  const base = editIdx.value >= 0 ? slides.value[editIdx.value] : { id: nuevoId() };
  const slide = {
    ...base,
    image_desktop: form.image_desktop,
    image_mobile: form.image_mobile,
    alt: form.alt.trim(),
    link: l,
    active: form.active,
    starts_at: aIso(form.desde, false),
    ends_at: aIso(form.hasta, true),
  };

  const lista = slides.value.slice();
  if (editIdx.value >= 0) lista[editIdx.value] = slide;
  else lista.push(slide);

  if (await guardarLista(lista)) cerrarEditor();
}

async function quitarSlide() {
  const lista = slides.value.filter((_, k) => k !== editIdx.value);
  if (await guardarLista(lista)) cerrarEditor();
}

/* ----- categorías ----- */
const categorias = ref([]);
const errorCategorias = ref("");
const categoriasPadre = computed(() => categorias.value.filter((c) => !c.parent_id));
const subcategorias = computed(() =>
  form.link.category_id ? categorias.value.filter((c) => c.parent_id === form.link.category_id) : []
);

async function cargarCategorias() {
  if (categorias.value.length) return;
  errorCategorias.value = "";
  try {
    categorias.value = await getPublicCategoriesAll();
  } catch (e) {
    errorCategorias.value = mensaje(e, "No se pudieron cargar las categorías.");
  }
}

/* ----- productos ----- */
const busquedaProducto = ref("");
const resultadosProducto = ref([]);
const buscandoProducto = ref(false);
let timerProducto = null;
let pedidoProducto = 0;

function buscarProductoDiferido() {
  clearTimeout(timerProducto);
  timerProducto = setTimeout(buscarProducto, 300);
}

async function buscarProducto() {
  const q = busquedaProducto.value.trim();
  if (q.length < 2) {
    resultadosProducto.value = [];
    return;
  }
  const yo = ++pedidoProducto;
  buscandoProducto.value = true;
  try {
    const items = await getSuggestions({ q, limit: 8 });
    if (yo === pedidoProducto) resultadosProducto.value = items;
  } catch {
    if (yo === pedidoProducto) resultadosProducto.value = [];
  } finally {
    if (yo === pedidoProducto) buscandoProducto.value = false;
  }
}

function elegirProducto(p) {
  // /public/suggestions devuelve product_id (no id)
  form.link = { ...form.link, product_id: Number(p.product_id ?? p.id), label: String(p.name || "") };
  resultadosProducto.value = [];
  busquedaProducto.value = "";
}

function limpiarProducto() {
  form.link = { ...form.link, product_id: null, label: "" };
}

/* ===================== galería ===================== */

const campoGaleria = ref("image_desktop");
const subiendo = ref("");
const galeria = reactive({ q: "", items: [], total: 0, page: 1, cargando: false });
let timerGaleria = null;

function abrirGaleria(campo) {
  campoGaleria.value = campo;
  error.value = "";
  modo.value = "galeria";
  window.scrollTo({ top: 0 });
  if (!galeria.items.length) cargarGaleria(true);
}

function buscarGaleriaDiferido() {
  clearTimeout(timerGaleria);
  timerGaleria = setTimeout(() => cargarGaleria(true), 350);
}

async function cargarGaleria(reiniciar) {
  if (galeria.cargando) return;
  galeria.cargando = true;
  try {
    const page = reiniciar ? 1 : galeria.page + 1;
    const data = await listMediaImages({ page, limit: 48, q: galeria.q });
    if (data?.ok !== true) throw new Error(data?.message || "No se pudo cargar la galería.");
    const items = Array.isArray(data.items) ? data.items : [];
    galeria.items = reiniciar ? items : galeria.items.concat(items);
    galeria.total = Number(data.total || 0);
    galeria.page = page;
  } catch (e) {
    error.value = mensaje(e, "No se pudo cargar la galería.");
  } finally {
    galeria.cargando = false;
  }
}

function elegirImagen(url) {
  form[campoGaleria.value] = String(url || "");
  modo.value = "editar";
}

async function subir(ev, campo, desdeGaleria = false) {
  const f = ev?.target?.files?.[0] || null;
  if (ev?.target) ev.target.value = "";
  if (!f) return;
  subiendo.value = campo;
  error.value = "";
  try {
    const r = await uploadMediaImage(f);
    if (!r?.ok || !r?.url) throw new Error(r?.message || "No se pudo subir la imagen.");
    form[campo] = String(r.url);
    galeria.items = []; // la próxima vez se recarga con la nueva
    if (desdeGaleria) modo.value = "editar";
  } catch (e) {
    error.value = mensaje(e, "No se pudo subir la imagen.");
  } finally {
    subiendo.value = "";
  }
}

watch(modo, () => {
  confirmarQuitar.value = false;
});

onMounted(cargar);
</script>

<style scoped>
.bp { font-family: Inter, -apple-system, "Segoe UI", Roboto, Arial, sans-serif; }
.bp button, .bp input, .bp select { font-family: inherit; }
.bp button { border: 0; cursor: pointer; }
.bp :is(.m-lnk, .m-sw, .bp-ic, .bp-res__it, .bp-g) { background: none; color: inherit; text-align: inherit; }
.bp :is(.m-sw, .bp-ic, .bp-g) { padding: 0; }
.bp button:disabled { opacity: 0.45; cursor: default; }
.bp > * { max-width: 920px; }

.bp-cab h1 { font-size: 24px; font-weight: 800; letter-spacing: -0.015em; margin: 2px 0 0; }
.bp-migas { font-size: 13px; color: var(--sp-suave); }
.bp-sub { font-size: 14px; font-weight: 600; color: var(--sp-suave); margin-top: 2px; }
.bp-volver { padding: 0 !important; font-size: 14px; }

.bp-error { background: var(--m-rojo-tinte); color: var(--m-rojo); border: 1px solid var(--m-rojo); border-radius: 12px; padding: 10px 14px; font-weight: 600; font-size: 13px; }
.bp-tenue { color: var(--sp-suave); font-size: 14px; }
.bp-p { margin: 0; font-size: 14px; color: var(--sp-suave); }

.bp-bloque { background: var(--sp-caja); border: 1px solid var(--sp-borde); border-radius: 14px; padding: 18px; display: grid; gap: 14px; }
.bp-bloque h2 { font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: var(--sp-suave); margin: 0; }
.bp-bloque--lista { padding: 0; gap: 0; overflow: hidden; }
.bp-bloque--pie { background: transparent; border: 0; padding: 0; }
.bp-btn { max-width: 360px; }
.bp-lnk-navidad { display: block; margin-top: 14px; min-height: 44px; }

/* fila de un slide */
.bp-item { display: flex; align-items: center; gap: 14px; padding: 12px 16px; border-top: 1px solid var(--sp-linea); }
.bp-item:first-child { border-top: 0; }
.bp-item.is-apagado .bp-mins { opacity: 0.55; }
.bp-orden { display: flex; flex-direction: column; align-items: center; gap: 2px; flex: none; font-size: 13px; font-weight: 700; color: var(--sp-suave); }
.bp-ic { width: 32px; height: 28px; border-radius: 8px; display: grid; place-items: center; color: var(--m-accion-txt) !important; }
.bp-ic:not(:disabled):hover { background: var(--m-accion-tinte) !important; }
.bp-mins { display: flex; align-items: center; gap: 8px; flex: none; }
.bp-min { background: var(--m-variante); border-radius: 8px; overflow: hidden; display: grid; place-items: center; }
.bp-min img { width: 100%; height: 100%; object-fit: cover; display: block; }
.bp-min--pc { width: 192px; aspect-ratio: 1920 / 600; }
.bp-min--tel { width: 48px; aspect-ratio: 4 / 5; }
.bp-info { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
.bp-info__l1 { display: flex; align-items: center; gap: 8px; min-width: 0; }
.bp-info b { font-size: 15px; font-weight: 600; }
.bp-info small { font-size: 13px; color: var(--sp-suave); }
.bp-acc { display: flex; gap: 16px; flex: none; }
.bp-acc .m-lnk { padding: 6px 0; }

/* editor */
.bp-caja { border-radius: 12px; border: 1px dashed var(--sp-borde); background: var(--m-variante); display: grid; place-items: center; overflow: hidden; }
.bp-caja img { width: 100%; height: 100%; object-fit: contain; display: block; }
.bp-caja--pc { width: 100%; aspect-ratio: 1920 / 600; }
.bp-caja--tel { width: 200px; aspect-ratio: 4 / 5; }
.bp-vacio { font-size: 12px; color: var(--sp-suave); text-align: center; padding: 8px; }
.bp-links { display: flex; gap: 20px; flex-wrap: wrap; align-items: center; }
.bp-links .m-lnk { padding: 4px 0; }
.bp-subir { position: relative; cursor: pointer; overflow: hidden; }
.bp-subir input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
.bp-subir.is-ocupado { opacity: 0.5; pointer-events: none; }
.bp-campos { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.bp-campos--uno { grid-template-columns: minmax(0, 1fr); }
.bp-elegido { display: flex; align-items: center; gap: 12px; padding: 10px 14px; border: 1px solid var(--sp-borde); border-radius: 10px; }
.bp-elegido .tx { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.bp-elegido b { font-weight: 600; }
.bp-elegido small { font-size: 13px; color: var(--sp-suave); }
.bp-res { border: 1px solid var(--sp-borde); border-radius: 10px; overflow: hidden; }
.bp-res__it { display: flex !important; align-items: center; gap: 10px; width: 100%; padding: 8px 12px !important; border-top: 1px solid var(--sp-linea) !important; font-size: 14px; }
.bp-res__it:first-child { border-top: 0 !important; }
.bp-res__it:hover { background: var(--sp-hover) !important; }
.bp-res__foto { width: 36px; height: 36px; border-radius: 6px; background: var(--m-variante); flex: none; overflow: hidden; }
.bp-res__foto img { width: 100%; height: 100%; object-fit: contain; }
.bp-quitar { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; font-size: 14px; }

/* galería */
.bp-galeria-busca { display: flex; align-items: center; gap: 16px; }
.bp-galeria-busca .m-inp { flex: 1; }
.bp-grilla { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px; }
.bp-g { aspect-ratio: 4 / 3; border-radius: 10px; overflow: hidden; background: var(--m-variante) !important; border: 2px solid transparent !important; }
.bp-g img { width: 100%; height: 100%; object-fit: contain; display: block; }
.bp-g:hover { border-color: var(--m-accion-hover) !important; }
.bp-g.on { border-color: var(--m-accion) !important; }

@media (max-width: 700px) {
  .bp-item { flex-wrap: wrap; }
  .bp-min--pc { width: 150px; }
  .bp-info { flex-basis: 100%; order: 3; }
  .bp-acc { order: 4; }
  .bp-campos { grid-template-columns: minmax(0, 1fr); }
  .bp-galeria-busca { flex-direction: column; align-items: stretch; }
}
</style>
