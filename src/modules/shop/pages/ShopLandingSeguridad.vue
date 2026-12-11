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
    entra solo. Los kits quedan afuera.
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
        <div id="armador" class="wiz">
          <!-- Avance: barra y pasos con salto directo -->
          <div class="wiz-cabeza">
            <div class="wiz-cuenta">
              <span>Paso {{ paso + 1 }} de {{ pasos.length }}</span>
              <b>{{ pasoActual.label }}</b>
            </div>
            <div
              class="wiz-barra"
              role="progressbar"
              aria-valuemin="1"
              :aria-valuemax="pasos.length"
              :aria-valuenow="paso + 1"
              :aria-label="`Paso ${paso + 1} de ${pasos.length}`"
            >
              <span :style="{ width: `${((paso + 1) / pasos.length) * 100}%` }" />
            </div>
            <nav v-if="!cargando" class="recorrido" aria-label="Pasos">
              <button
                v-for="(s, i) in pasos"
                :key="s.id"
                type="button"
                class="recorrido-paso"
                :class="{ 'is-actual': i === paso, 'is-ok': i !== paso && s.listo }"
                :aria-current="i === paso ? 'step' : undefined"
                @click="irA(i)"
              >
                <span class="recorrido-n" aria-hidden="true">
                  <v-icon v-if="i !== paso && s.listo" size="16">mdi-check</v-icon>
                  <v-icon v-else size="16">{{ s.icono }}</v-icon>
                </span>
                <span>{{ s.label }}</span>
                <span v-if="s.listo" class="sr">, listo</span>
              </button>
            </nav>
          </div>

          <section v-if="cargando" class="pieza paso">
            <v-skeleton-loader type="heading" />
            <div class="items">
              <v-skeleton-loader v-for="m in 4" :key="m" type="image,article" />
            </div>
          </section>

          <Transition v-else :name="direccion" mode="out-in">
            <!-- PASO 1: tipo de sistema -->
            <section v-if="pasoActual.id === 'tipo'" key="tipo" class="pieza paso" aria-labelledby="t-paso">
              <h2 id="t-paso" tabindex="-1">¿Qué querés instalar?</h2>
              <div class="tipos" role="radiogroup" aria-labelledby="t-paso">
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
                  <span class="tipo-ico" aria-hidden="true"><v-icon size="34">{{ t.icono }}</v-icon></span>
                  <span class="tipo-tx">
                    <b>{{ t.label }}</b>
                    <small>{{ t.desc }}</small>
                  </span>
                  <span v-if="cantTipo(t.id)" class="tipo-cant" :aria-label="`${cantTipo(t.id)} elegidos`">{{ cantTipo(t.id) }}</span>
                  <v-icon class="tipo-check" size="26" aria-hidden="true">{{ tipo === t.id ? "mdi-radiobox-marked" : "mdi-radiobox-blank" }}</v-icon>
                </button>
              </div>
              <p v-if="tipoActual?.nota" class="nota">
                <v-icon size="18" aria-hidden="true">mdi-information-outline</v-icon>
                <span>{{ tipoActual.nota }}</span>
              </p>
              <p v-if="tipo === 'alarma' && abono" class="nota">
                <v-icon size="18" aria-hidden="true">mdi-shield-check-outline</v-icon>
                <span>
                  Con el abono EL OJO no comprás el equipo: $ {{ fmt(abono.monto) }} por mes con instalación y monitoreo.
                  <a href="#abono-titulo" class="m-lnk en-linea" @click.prevent="irAlAbono">Ver el abono</a>
                </span>
              </p>
            </section>

            <!-- ULTIMO PASO: revisar -->
            <section v-else-if="pasoActual.id === 'revisar'" key="revisar" class="pieza paso" aria-labelledby="t-paso">
              <h2 id="t-paso" tabindex="-1">Revisá tu sistema</h2>
              <template v-if="lineas.length">
                <div v-for="b in bloques" :key="b.tipo" class="bloque">
                  <span v-if="bloques.length > 1" class="bloque-titulo">{{ b.label }}</span>
                  <button
                    v-for="l in b.lineas"
                    :key="l.p.product_id"
                    type="button"
                    class="rev-linea"
                    :aria-label="`Modificar ${titulizar(l.p.name)}`"
                    @click="irAGrupo(b.tipo, l.gid)"
                  >
                    <span class="rev-img"><img :src="l.p.image_url" alt="" loading="lazy" /></span>
                    <span class="rev-tx">
                      <b>{{ titulizar(l.p.name) }}</b>
                      <small>{{ l.q }}{{ porMetro(l.p.name) ? " m" : "" }} × $ {{ fmt(precioVigente(l.p)) }}</small>
                    </span>
                    <span class="rev-precio">$ {{ fmt(precioVigente(l.p) * l.q) }}</span>
                    <v-icon class="rev-chev" size="20" aria-hidden="true">mdi-pencil-outline</v-icon>
                  </button>
                </div>
                <TransitionGroup v-if="avisos.length" name="linea" tag="ul" class="avisos" aria-live="polite">
                  <li v-for="a in avisos" :key="a">
                    <v-icon size="18" aria-hidden="true">mdi-alert-outline</v-icon><span>{{ a }}</span>
                  </li>
                </TransitionGroup>
                <div class="total">
                  <span>Total</span>
                  <span class="total-monto">$ {{ fmt(totalVisible) }}</span>
                </div>
                <div class="rev-links">
                  <button type="button" class="m-lnk" @click="empezarDeNuevo">
                    <v-icon size="18" aria-hidden="true">mdi-refresh</v-icon>Empezar de nuevo
                  </button>
                  <a class="m-lnk" :href="WHATSAPP" target="_blank" rel="noopener">
                    <v-icon size="18" aria-hidden="true">mdi-whatsapp</v-icon>Consultar por WhatsApp
                  </a>
                </div>
              </template>
              <div v-else-if="agregado" class="listo-grande" role="status">
                <v-icon class="listo-ico" size="64" aria-hidden="true">mdi-check-circle</v-icon>
                <b>Listo</b>
                <span>{{ agregado }}</span>
                <button type="button" class="m-lnk" @click="empezarDeNuevo">
                  <v-icon size="18" aria-hidden="true">mdi-plus</v-icon>Armar otro sistema
                </button>
              </div>
              <div v-else class="vacio vacio-resumen">
                <v-icon size="40" aria-hidden="true">mdi-gesture-tap</v-icon>
                <span>Todavía no elegiste equipos.</span>
                <button type="button" class="m-lnk" @click="irA(1)">Elegir equipos</button>
              </div>
            </section>

            <!-- PASOS DEL MEDIO: un grupo de piezas -->
            <section v-else :key="`${tipo}-${pasoActual.id}`" class="pieza paso" aria-labelledby="t-paso">
              <template v-for="g in [pasoActual.grupo]" :key="g.id">
                <div class="grupo-cabeza">
                  <span class="m-ico grupo-ico" :class="{ 'is-ok': cantGrupo(g.id) > 0 }" aria-hidden="true">
                    <Transition name="giro" mode="out-in">
                      <v-icon v-if="cantGrupo(g.id) > 0" key="ok" size="26">mdi-check-bold</v-icon>
                      <v-icon v-else key="ico" size="26">{{ g.icono }}</v-icon>
                    </Transition>
                  </span>
                  <div class="grupo-tx">
                    <h2 id="t-paso" tabindex="-1">{{ g.label }}<span v-if="g.opcional" class="opcional"> · opcional</span></h2>
                    <p class="grupo-ayuda">{{ g.ayuda }}</p>
                  </div>
                  <Transition name="aparece">
                    <span v-if="cantGrupo(g.id)" class="grupo-elegidos">{{ cantGrupo(g.id) }} elegido{{ cantGrupo(g.id) === 1 ? "" : "s" }}</span>
                  </Transition>
                </div>

                <ul v-if="avisosDe(g.id).length" class="avisos">
                  <li v-for="a in avisosDe(g.id)" :key="a">
                    <v-icon size="18" aria-hidden="true">mdi-alert-outline</v-icon><span>{{ a }}</span>
                  </li>
                </ul>

                <div v-if="g.filtros" class="filtros">
                  <div v-for="f in filtrosDe(g)" :key="f.id" class="filtro" role="group" :aria-label="f.label">
                    <span class="filtro-label">{{ f.label }}</span>
                    <div class="filtro-ops">
                      <button
                        v-for="o in f.opciones"
                        :key="o.valor"
                        type="button"
                        class="filtro-op"
                        :class="{ 'is-on': filtro(g.id, f.id) === o.valor }"
                        :aria-pressed="filtro(g.id, f.id) === o.valor"
                        @click="ponerFiltro(g.id, f.id, o.valor)"
                      >
                        <v-icon v-if="o.icono" size="18" aria-hidden="true">{{ o.icono }}</v-icon>
                        {{ o.label }}
                      </button>
                    </div>
                  </div>
                </div>

                <label v-if="g.items.length > MOSTRAR" class="buscar">
                  <span class="sr">Buscar en {{ g.label.toLowerCase() }}</span>
                  <v-icon size="20" aria-hidden="true">mdi-magnify</v-icon>
                  <input v-model="busqueda[g.id]" type="search" :placeholder="`Buscar en ${g.label.toLowerCase()}`" />
                </label>

                <TransitionGroup name="lista" tag="div" class="items">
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
                      :aria-disabled="!qty(g.id, p.product_id) && !!motivo(g, p)"
                      @click="tocar(g, p)"
                    >
                      <span class="item-img">
                        <img :src="p.image_url" :alt="p.name" loading="lazy" />
                        <Transition name="marca">
                          <span v-if="qty(g.id, p.product_id) > 0" class="item-marca" aria-hidden="true"><v-icon size="18">mdi-check-bold</v-icon></span>
                        </Transition>
                      </span>
                      <span class="item-txt">
                        <span class="item-fila">
                          <span class="item-precio">$ {{ fmt(precioVigente(p)) }}</span>
                          <span v-if="off(p)" class="item-off">{{ off(p) }}% OFF</span>
                        </span>
                        <span v-if="etiquetas(g, p).length" class="item-tags">
                          <span v-for="e in etiquetas(g, p)" :key="e.label" class="item-tag">
                            <v-icon size="13" aria-hidden="true">{{ e.icono }}</v-icon>{{ e.label }}
                          </span>
                        </span>
                        <span class="item-nombre">{{ p.name }}</span>
                      </span>
                    </button>

                    <p v-if="!qty(g.id, p.product_id) && motivo(g, p)" class="item-motivo">
                      <v-icon size="15" aria-hidden="true">mdi-block-helper</v-icon>{{ motivo(g, p) }}
                    </p>

                    <div v-if="g.varios && qty(g.id, p.product_id) > 0" class="paso-cant">
                      <template v-if="porMetro(p.name)">
                        <label class="metros">
                          <input
                            type="number"
                            min="1"
                            :max="Number.isFinite(tope(p)) ? tope(p) : undefined"
                            inputmode="numeric"
                            :value="qty(g.id, p.product_id)"
                            :aria-label="`Metros de ${p.name}`"
                            @change="ponerCant(g, p, $event.target.value)"
                          />
                          <span>metros</span>
                        </label>
                      </template>
                      <template v-else>
                        <button type="button" class="cant-btn" :aria-label="`Uno menos de ${p.name}`" @click="cambiar(g, p, -1)">
                          <v-icon size="22">{{ qty(g.id, p.product_id) === 1 ? "mdi-trash-can-outline" : "mdi-minus" }}</v-icon>
                        </button>
                        <span class="cant-n" aria-live="polite">{{ qty(g.id, p.product_id) }}</span>
                        <button
                          type="button"
                          class="cant-btn"
                          :aria-label="`Uno más de ${p.name}`"
                          :disabled="qty(g.id, p.product_id) >= tope(p)"
                          @click="cambiar(g, p, 1)"
                        >
                          <v-icon size="22">mdi-plus</v-icon>
                        </button>
                      </template>
                    </div>
                    <p v-if="qty(g.id, p.product_id) > 0 && Number.isFinite(tope(p)) && qty(g.id, p.product_id) >= tope(p)" class="item-tope">
                      {{ tope(p) === 1 ? "Queda 1 en stock" : `Quedan ${tope(p)} en stock` }}
                    </p>

                    <router-link class="item-ficha" :to="{ name: 'shopProduct', params: { id: p.product_id } }">
                      <v-icon size="16" aria-hidden="true">mdi-file-document-outline</v-icon>Ver ficha
                    </router-link>
                  </div>
                </TransitionGroup>

                <p v-if="!itemsFiltrados(g).length" class="vacio">No hay productos con esos filtros.</p>
                <button
                  v-if="itemsFiltrados(g).length > MOSTRAR && !abiertos[g.id]"
                  type="button"
                  class="ver-mas"
                  @click="abiertos[g.id] = true"
                >
                  <v-icon size="20" aria-hidden="true">mdi-chevron-down</v-icon>
                  Ver {{ itemsFiltrados(g).length - MOSTRAR }} más
                </button>
              </template>
            </section>
          </Transition>

          <!-- Pie fijo: atrás, total y el paso siguiente -->
          <div v-if="!cargando" class="wiz-pie">
            <button v-if="paso > 0" type="button" class="wiz-atras" aria-label="Paso anterior" @click="irA(paso - 1)">
              <v-icon size="24">mdi-arrow-left</v-icon>
            </button>
            <div class="wiz-total">
              <small>Total</small>
              <b>$ {{ fmt(totalVisible) }}</b>
            </div>
            <button v-if="!esRevision" type="button" class="m-btn wiz-sig" @click="irA(paso + 1)">
              <span class="sig-largo">{{ textoSiguiente.largo }}</span><span class="sig-corto">{{ textoSiguiente.corto }}</span>
              <v-icon size="22" aria-hidden="true">mdi-arrow-right</v-icon>
            </button>
            <button v-else-if="lineas.length" type="button" class="m-btn wiz-sig" @click="agregar">
              <v-icon size="22" aria-hidden="true">mdi-cart-plus</v-icon>
              <span>Agregar al carrito</span>
            </button>
            <router-link v-else-if="agregado" class="m-btn wiz-sig" :to="{ name: 'shopCart' }">
              <v-icon size="22" aria-hidden="true">mdi-cart-outline</v-icon>
              <span>Ver el carrito</span>
            </router-link>
          </div>
        </div>

        <!-- RESUMEN (escritorio, mientras se eligen piezas) -->
        <aside v-if="!esRevision" id="tu-sistema" class="pieza resumen" aria-labelledby="t-resumen">
          <h2 id="t-resumen"><v-icon size="22" aria-hidden="true">mdi-clipboard-list-outline</v-icon> Tu sistema</h2>
          <template v-if="lineas.length">
            <div v-for="b in bloques" :key="b.tipo" class="bloque">
              <span v-if="bloques.length > 1" class="bloque-titulo">{{ b.label }}</span>
              <TransitionGroup name="linea" tag="div" class="bloque-lineas">
                <div v-for="l in b.lineas" :key="l.p.product_id" class="linea">
                  <span>{{ l.q > 1 ? `${l.q}${porMetro(l.p.name) ? " m" : ""} × ` : "" }}{{ titulizar(l.p.name) }}</span>
                  <b>$ {{ fmt(precioVigente(l.p) * l.q) }}</b>
                </div>
              </TransitionGroup>
            </div>
            <TransitionGroup v-if="avisos.length" name="linea" tag="ul" class="avisos" aria-live="polite">
              <li v-for="a in avisos" :key="a">
                <v-icon size="18" aria-hidden="true">mdi-alert-outline</v-icon><span>{{ a }}</span>
              </li>
            </TransitionGroup>
            <div class="total">
              <span>Total</span>
              <span class="total-monto">$ {{ fmt(totalVisible) }}</span>
            </div>
            <button type="button" class="m-lnk m-centro" @click="irA(pasos.length - 1)">
              <v-icon size="18" aria-hidden="true">mdi-clipboard-check-outline</v-icon>Revisar y agregar al carrito
            </button>
          </template>
          <p v-else class="vacio vacio-resumen">
            <v-icon size="36" aria-hidden="true">mdi-gesture-tap</v-icon>
            <span>Tocá los equipos que querés y acá vas a ver el total.</span>
          </p>
          <a class="m-lnk m-centro" :href="WHATSAPP" target="_blank" rel="noopener">
            <v-icon size="18" aria-hidden="true">mdi-whatsapp</v-icon>Consultar por WhatsApp
          </a>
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
import { ref, reactive, computed, onMounted, watch, nextTick } from "vue";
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
    icono: "mdi-cctv",
    desc: "Videovigilancia con grabación",
    nota: "Las cámaras analógicas van con un DVR y las IP con un NVR. Las cámaras WiFi de uso individual graban en una tarjeta o en la nube y no necesitan grabador.",
    grupos: [
      { id: "camara", icono: "mdi-cctv", label: "Cámaras", ayuda: "Elegí el modelo y cuántas.", varios: true, filtros: true,
        incluye: /CAMARA|\bDOMO\b/, excluye: /JAULA|SOPORTE|^MICROFONO|SOLAR PANEL|SPLITTER|PULPO|BALUN|FUENTE|CABLE/ },
      { id: "grabador", icono: "mdi-record-rec", label: "Grabador", ayuda: "Graba lo que ven las cámaras. Tiene que tener al menos un canal por cámara.",
        incluye: /\b(DVR|NVR)\b/ },
      { id: "disco", icono: "mdi-harddisk", opcional: true, label: "Disco rígido", ayuda: "Donde se guardan las grabaciones. Va dentro del grabador.",
        incluye: /DISCO RIGIDO/ },
      { id: "accesorio", icono: "mdi-power-plug-outline", label: "Alimentación y conexión", ayuda: "Una fuente para las cámaras, un balun por cámara analógica y el cable.", varios: true,
        incluye: /FUENTE|BALUN|BALUM|CABLE UTP|FICHAS RJ|SPLITTER|SWITCH|EXTENSOR POE|JUNCTION|\bUPS\b|SOPORTE PARA CAMARA|JAULA/ },
      { id: "instalacion", icono: "mdi-tools", opcional: true, label: "Instalación", ayuda: "En la ficha está lo que incluye.",
        incluye: /INSTALACION.*(CAMARA|VIDEOCAMARA)/ },
    ],
  },
  {
    id: "alarma",
    label: "Alarma",
    icono: "mdi-alarm-light-outline",
    desc: "Central, sensores y sirena",
    grupos: [
      { id: "central", icono: "mdi-shield-home-outline", label: "Central de alarma", ayuda: "El equipo que maneja los sensores y la sirena.",
        incluye: /^CENTRAL (DE )?ALARMA|CENTRAL SURI/, excluye: /INCENDIO/ },
      { id: "sensor", icono: "mdi-motion-sensor", label: "Sensores", ayuda: "Movimiento, apertura de puertas y ventanas, barreras.", varios: true,
        incluye: /DETECTOR|SENSOR|BARRERA/, excluye: /HUMO/ },
      { id: "sirena", icono: "mdi-bullhorn-outline", label: "Sirenas", ayuda: "Interior, exterior o con estrobo.", varios: true,
        incluye: /SIRENA/, excluye: /INCENDIO|NAUTICA/ },
      { id: "control", icono: "mdi-dialpad", label: "Teclados y controles", ayuda: "Para activar y desactivar la alarma.", varios: true,
        incluye: /TECLADO|CONTROL REMOTO|CONTROL DE ALARMA/ },
      { id: "comunicador", icono: "mdi-cellphone-message", label: "Comunicador", ayuda: "Avisa al celular o a la central de monitoreo.",
        incluye: /COMUNICADOR|CHIP 4G|MODULO ETHERNET/ },
      { id: "instalacion", icono: "mdi-tools", opcional: true, label: "Instalación", ayuda: "En la ficha está lo que incluye.",
        incluye: /INSTALACION DE ALARMAS/ },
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

/* ── Pasos: tipo, un paso por grupo y revisar ── */
const paso = ref(0);
const direccion = ref("avanza");

const pasos = computed(() => [
  { id: "tipo", label: "Tipo", icono: tipoActual.value?.icono || "mdi-shape-outline", listo: true },
  ...gruposVisibles.value.map((g) => ({ id: g.id, label: g.label, icono: g.icono, grupo: g, listo: cantGrupo(g.id) > 0 })),
  { id: "revisar", label: "Revisar", icono: "mdi-clipboard-check-outline", listo: false },
]);
const pasoActual = computed(() => pasos.value[Math.min(paso.value, pasos.value.length - 1)]);
const esRevision = computed(() => pasoActual.value?.id === "revisar");

const textoSiguiente = computed(() => {
  const sig = pasos.value[paso.value + 1];
  const g = pasoActual.value?.grupo;
  if (g && !cantGrupo(g.id)) {
    return g.opcional ? { largo: `Saltar ${g.label.toLowerCase()}`, corto: "Saltar" } : { largo: "Seguir sin elegir", corto: "Seguir" };
  }
  if (sig?.id === "revisar") return { largo: "Revisar mi sistema", corto: "Revisar" };
  return { largo: `Siguiente: ${sig?.label || ""}`, corto: "Siguiente" };
});

watch(() => pasos.value.length, (n) => {
  if (paso.value > n - 1) paso.value = n - 1;
});

function irA(i) {
  const n = Math.max(0, Math.min(i, pasos.value.length - 1));
  direccion.value = n >= paso.value ? "avanza" : "vuelve";
  paso.value = n;
  nextTick(() => {
    const wiz = document.getElementById("armador");
    if (wiz && wiz.getBoundingClientRect().top < 0) wiz.scrollIntoView({ behavior: "smooth", block: "start" });
    document.querySelector(".recorrido-paso.is-actual")?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    // El foco pasa al titulo del paso nuevo cuando termina la transicion.
    setTimeout(() => document.getElementById("t-paso")?.focus({ preventScroll: true }), 260);
  });
}

function elegirTipo(id) {
  tipo.value = id;
  agregado.value = "";
  setTimeout(() => irA(1), 220);
}

function irAGrupo(tid, gid) {
  tipo.value = tid;
  nextTick(() => {
    const i = pasos.value.findIndex((s) => s.id === gid);
    if (i > 0) irA(i);
  });
}

// Avisos de compatibilidad en el paso que corresponde.
function avisosDe(gid) {
  if (tipo.value !== "camaras") return [];
  const todos = avisos.value;
  if (gid === "camara") return todos.filter((a) => !/^Las cámaras .* necesitan|^El disco|ya trae disco/.test(a));
  if (gid === "grabador") return todos.filter((a) => !/^El disco|ya trae disco/.test(a));
  if (gid === "disco") return todos.filter((a) => /^El disco|ya trae disco/.test(a));
  return [];
}

function empezarDeNuevo() {
  vaciar();
  agregado.value = "";
  irA(0);
}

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
const ICONO_TEC = { analogica: "mdi-video-input-component", ip: "mdi-lan", wifi: "mdi-wifi" };
const ICONO_UBIC = { interior: "mdi-home-outline", exterior: "mdi-weather-partly-cloudy" };

function filtrosDe(g) {
  const tecs = new Set(), ubics = new Set(), mps = new Set();
  for (const p of g.items) {
    const t = tecnologia(p.name); if (t) tecs.add(t);
    const u = ubicacion(p.name); if (u) ubics.add(u);
    const m = megapixeles(p.name); if (m) mps.add(m);
  }
  const todas = { valor: "", label: "Todas" };
  const out = [];
  if (tecs.size > 1) out.push({ id: "tec", label: "Tecnología", opciones: [todas, ...Object.keys(TECNOLOGIAS).filter((t) => tecs.has(t)).map((t) => ({ valor: t, label: TECNOLOGIAS[t], icono: ICONO_TEC[t] }))] });
  if (ubics.size) out.push({ id: "ubic", label: "Ubicación", opciones: [todas, ...[...ubics].sort().map((u) => ({ valor: u, label: ETIQ_UBIC[u], icono: ICONO_UBIC[u] }))] });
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
    if (t) out.push({ label: TECNOLOGIAS[t], icono: ICONO_TEC[t] });
  }
  const u = g.filtros ? ubicacion(p.name) : null;
  if (u) out.push({ label: ETIQ_UBIC[u], icono: ICONO_UBIC[u] });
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
    lineas: t.grupos.flatMap((g) => elegidosDe(t.id, g.id).map((l) => ({ ...l, gid: g.id }))),
  })).filter((b) => b.lineas.length)
);

const lineas = computed(() => bloques.value.flatMap((b) => b.lineas));
const total = computed(() => lineas.value.reduce((a, l) => a + precioVigente(l.p) * l.q, 0));

// El total cuenta hasta el valor nuevo en 400 ms. Con "reducir movimiento" salta directo.
const totalVisible = ref(0);
let animTotal = 0;
watch(total, (fin) => {
  cancelAnimationFrame(animTotal);
  const quieto = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const ini = totalVisible.value;
  if (quieto || ini === fin) { totalVisible.value = fin; return; }
  const t0 = performance.now();
  const paso = (t) => {
    const k = Math.min(1, (t - t0) / 400);
    totalVisible.value = Math.round(ini + (fin - ini) * (1 - Math.pow(1 - k, 3)));
    if (k < 1) animTotal = requestAnimationFrame(paso);
  };
  animTotal = requestAnimationFrame(paso);
}, { immediate: true });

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
    localStorage.setItem(LS_ARMADO, JSON.stringify({ tipo: tipo.value, paso: paso.value, elegidos }));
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
    if (Number.isInteger(d.paso)) paso.value = Math.max(0, Math.min(d.paso, pasos.value.length - 1));
  } catch {}
}

watch([tipo, paso, () => JSON.stringify(elegidos)], () => {
  if (!cargando.value) guardar();
});

// El abono va siempre por 1: es un servicio mensual.
function contratarAbono() {
  if (!abono.value?.producto) return;
  cart.add(abono.value.producto, 1);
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

.resumen { flex: 1 1 320px; gap: 12px; position: sticky; top: 8px; }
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
/* ── Interfaz del armador: botones grandes, íconos y movimiento ──────────
   Blancos táctiles de 48 px o más, foco visible, y todo el movimiento se
   apaga con prefers-reduced-motion. Hover: borde o sombra, nunca zoom. */
.tipos { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px; }
.tipo {
  height: auto; min-height: 76px; padding: 14px 16px; display: flex; align-items: center; gap: 14px; text-align: left;
  border: 2px solid var(--m-linea); background: var(--m-pieza); color: var(--m-tinta); border-radius: 12px;
}
.tipo.is-on { background: var(--m-accion-tinte); border-color: var(--m-accion); color: var(--m-tinta); }
.tipo-ico {
  width: 52px; height: 52px; border-radius: 12px; display: grid; place-items: center; flex: none;
  background: var(--m-accion-tinte); color: var(--m-accion-txt); transition: background-color .2s, color .2s;
}
.tipo.is-on .tipo-ico { background: var(--m-accion); color: #fff; }
.tipo-tx { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.tipo-tx b { font-size: 17px; font-weight: 700; }
.tipo-tx small { font-size: 13px; color: var(--m-suave); }
.tipo-cant {
  min-width: 26px; height: 26px; padding: 0 7px; border-radius: 13px; display: grid; place-items: center;
  background: var(--m-accion); color: #fff; font-size: 13px; font-weight: 700; animation: late .35s ease;
}
.tipo-check { color: var(--m-suave); }
.tipo.is-on .tipo-check { color: var(--m-accion); }

.nota { display: flex; gap: 8px; align-items: flex-start; }
.nota .v-icon { color: var(--m-accion-txt); margin-top: 1px; flex: none; }
.en-linea { display: inline; padding: 0; font-size: inherit; }

/* Pasos: avance a la vista y salto a cada grupo */
.recorrido {
  position: sticky; top: 8px; z-index: 5; display: flex; gap: 8px; overflow-x: auto; scrollbar-width: none;
  padding: 10px; background: var(--m-pieza); border-radius: 12px; box-shadow: 0 0 0 8px #ebebeb, 0 6px 16px rgba(16, 24, 40, .12);
}
.recorrido::-webkit-scrollbar { display: none; }
.recorrido-paso {
  display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 14px 0 8px; flex: none;
  border-radius: 10px; border: 1px solid var(--m-linea); color: var(--m-tinta) !important;
  text-decoration: none; font-size: 14px; font-weight: 600; transition: border-color .15s, background-color .2s;
}
.recorrido-paso:hover { border-color: var(--m-accion); }
.recorrido-n {
  width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center; font-size: 13px;
  background: var(--m-variante); color: var(--m-suave); transition: background-color .25s, color .25s;
}
.recorrido-paso.is-ok { background: var(--m-verde-tinte); border-color: transparent; }
.recorrido-paso.is-ok .recorrido-n { background: var(--m-verde); color: #fff; animation: late .35s ease; }

.grupo { scroll-margin-top: 96px; transition: box-shadow .25s; }
.grupo.is-ok { box-shadow: var(--m-sombra), inset 4px 0 0 var(--m-verde); }
.grupo-cabeza { align-items: center; }
.grupo-ico { width: 48px; height: 48px; border-radius: 12px; transition: background-color .25s, color .25s; }
.grupo.is-ok .grupo-ico { background: var(--m-verde); color: #fff; }
.grupo-tx { flex: 1; min-width: 0; }
.grupo-tx h2:focus { outline: none; }
.opcional { font-size: 14px; font-weight: 500; color: var(--m-suave); }

.filtro-op { min-height: 44px; height: auto; display: inline-flex; align-items: center; gap: 6px; font-size: 14px; padding: 0 14px; border-radius: 10px; }
.filtro-label { font-size: 14px; }

.buscar { height: 52px; }
.buscar input { font-size: 16px; }

.items { grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); }
.item { position: relative; border-radius: 12px; transition: border-color .15s, box-shadow .2s, opacity .2s; }
.item.is-on { box-shadow: 0 0 0 3px rgba(15, 111, 174, .18); }
.item-img { position: relative; height: 140px; }
.item-marca {
  position: absolute; top: 8px; right: 8px; width: 32px; height: 32px; border-radius: 50%;
  display: grid; place-items: center; background: var(--m-accion); color: #fff;
  box-shadow: 0 2px 8px rgba(15, 111, 174, .35);
}
.item-tag { display: inline-flex; align-items: center; gap: 3px; font-size: 12px; padding: 2px 7px; }
.item-nombre { font-size: 13px; line-height: 17px; text-transform: none; }
.item-motivo { display: flex; gap: 6px; align-items: flex-start; font-size: 13px; line-height: 17px; }
.item-motivo .v-icon { margin-top: 1px; flex: none; }
.item-tope { font-size: 13px; }
.item-ficha { display: flex; align-items: center; gap: 6px; min-height: 44px; font-size: 14px; font-weight: 600; }
.item-cuerpo[aria-disabled="true"] { cursor: not-allowed; }

.paso-cant { padding: 8px; }
.cant-btn {
  width: 52px !important; height: 48px !important; border-radius: 10px !important; display: grid; place-items: center;
  transition: background-color .15s;
}
.cant-btn:hover:not(:disabled) { background: var(--m-accion-hover) !important; }
.cant-btn:active:not(:disabled) { background: var(--m-accion) !important; color: #fff !important; }
.cant-n { font-size: 20px !important; min-width: 32px; text-align: center; }
.metros input { height: 48px; width: 110px; font-size: 18px; }

.ver-mas { height: 52px; padding: 0 24px; display: inline-flex; align-items: center; gap: 6px; font-size: 15px; }

.resumen h2 { display: flex; align-items: center; gap: 8px; }
.resumen h2 .v-icon { color: var(--m-accion-txt); }
.bloque-lineas { display: flex; flex-direction: column; gap: 8px; }
.avisos { list-style: none; padding: 10px 12px; }
.avisos li { display: flex; gap: 8px; align-items: flex-start; }
.avisos .v-icon { color: var(--m-ocre); flex: none; margin-top: 1px; }
.total-monto { font-variant-numeric: tabular-nums; }
.resumen .m-lnk { justify-content: center; background: none; border: 0; cursor: pointer; font: inherit; font-size: 15px; font-weight: 600; min-height: 44px; }
.listo { display: flex; gap: 10px; align-items: flex-start; }
.listo-ico { color: var(--m-verde); flex: none; animation: late .45s ease; }
.vacio-resumen { display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; padding: 16px 8px; }
.vacio-resumen .v-icon { color: var(--m-accion-txt); opacity: .7; animation: toque 2.4s ease-in-out infinite; }

/* Foco de teclado visible en todo lo que se toca */
.tipo:focus-visible, .item-cuerpo:focus-visible, .cant-btn:focus-visible, .filtro-op:focus-visible,
.recorrido-paso:focus-visible, .item-ficha:focus-visible, .ver-mas:focus-visible, .m-btn:focus-visible,
.m-lnk:focus-visible, .barra-ver:focus-visible, .metros input:focus-visible, .buscar:focus-within {
  outline: 3px solid var(--m-accion); outline-offset: 2px;
}
.item-cuerpo:focus-visible { outline-offset: -3px; border-radius: 10px; }

/* Animaciones */
@keyframes late { 0% { transform: scale(.6); opacity: 0; } 60% { transform: scale(1.12); } 100% { transform: scale(1); opacity: 1; } }
@keyframes toque { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
.marca-enter-active { animation: late .3s ease; }
.marca-leave-active { transition: opacity .15s; }
.marca-leave-to { opacity: 0; }
.giro-enter-active, .giro-leave-active { transition: transform .2s ease, opacity .2s ease; }
.giro-enter-from { transform: rotate(-90deg) scale(.5); opacity: 0; }
.giro-leave-to { transform: rotate(90deg) scale(.5); opacity: 0; }
.aparece-enter-active, .aparece-leave-active { transition: opacity .2s ease, transform .2s ease; }
.aparece-enter-from, .aparece-leave-to { opacity: 0; transform: translateY(4px); }
.lista-enter-active { transition: opacity .25s ease, transform .25s ease; }
.lista-enter-from { opacity: 0; transform: translateY(8px); }
.lista-move { transition: transform .25s ease; }
.linea-enter-active, .linea-leave-active { transition: opacity .2s ease, transform .2s ease; }
.linea-enter-from, .linea-leave-to { opacity: 0; transform: translateX(10px); }
.sube-enter-active, .sube-leave-active { transition: transform .25s ease, opacity .25s ease; }
.sube-enter-from, .sube-leave-to { transform: translateY(24px); opacity: 0; }

@media (max-width: 900px) {
  .barra-total { display: flex; flex-direction: column; line-height: 1.1; font-variant-numeric: tabular-nums; }
  .barra-total small { font-size: 12px; font-weight: 500; color: var(--m-suave); }
  .barra-ver { height: 48px; gap: 6px; }
}
@media (max-width: 600px) {
  .tipos { grid-template-columns: 1fr; }
  .items { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  .item-img { height: 110px; }
  .cant-btn { width: 44px !important; }
  .filtro-label { width: 100%; }
}
@media (prefers-reduced-motion: reduce) {
  .item, .tipo, .grupo, .recorrido-paso, .tipo-ico, .grupo-ico, .cant-btn { transition: none !important; }
  .tipo-cant, .listo-ico, .vacio-resumen .v-icon, .recorrido-paso.is-ok .recorrido-n { animation: none !important; }
  .marca-enter-active, .giro-enter-active, .giro-leave-active, .aparece-enter-active, .aparece-leave-active,
  .lista-enter-active, .lista-move, .linea-enter-active, .linea-leave-active, .sube-enter-active, .sube-leave-active {
    transition: none !important; animation: none !important;
  }
}
/* ── Asistente por pasos ─────────────────────────────────────────────── */
.wiz { flex: 999 1 560px; min-width: 0; display: flex; flex-direction: column; gap: 12px; }
.wiz-cabeza {
  position: sticky; top: 8px; z-index: 6; display: flex; flex-direction: column; gap: 10px;
  background: var(--m-pieza); border-radius: 12px; padding: 14px 14px 10px;
  box-shadow: 0 0 0 8px #ebebeb, 0 6px 16px rgba(16, 24, 40, .10);
}
.wiz-cuenta { display: flex; align-items: baseline; gap: 10px; }
.wiz-cuenta span { font-size: 13px; font-weight: 600; color: var(--m-suave); }
.wiz-cuenta b { font-size: 18px; font-weight: 800; }
.wiz-barra { height: 6px; border-radius: 3px; background: var(--m-variante); overflow: hidden; }
.wiz-barra span { display: block; height: 100%; border-radius: 3px; background: var(--m-accion); transition: width .35s ease; }
.wiz-cabeza .recorrido { position: static; padding: 0; box-shadow: none; background: none; border-radius: 0; }
.recorrido-paso { cursor: pointer; background: var(--m-pieza); font: inherit; font-size: 14px; font-weight: 600; }
.recorrido-paso.is-actual { background: var(--m-accion); border-color: var(--m-accion); color: #fff !important; }
.recorrido-paso.is-actual .recorrido-n { background: rgba(255, 255, 255, .22); color: #fff; }
.recorrido-paso:focus-visible { outline: 3px solid var(--m-accion); outline-offset: 2px; }

.paso { min-height: 420px; }
.paso h2:focus { outline: none; }
.tipos { grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); }
.tipo { min-height: 96px; }
.tipo-ico { width: 60px; height: 60px; }
.tipo-tx b { font-size: 19px; }
.tipo-tx small { font-size: 14px; }
.grupo-ico.is-ok { background: var(--m-verde); color: #fff; }

.filtro { align-items: flex-start; }
.filtro-label { padding-top: 12px; }
.filtro-ops { display: flex; gap: 6px; flex-wrap: wrap; flex: 1; min-width: 0; }

/* Revisar */
.rev-linea {
  display: flex; align-items: center; gap: 12px; width: 100%; padding: 10px; text-align: left;
  border: 1px solid var(--m-linea2); border-radius: 12px; background: var(--m-pieza); cursor: pointer;
  font: inherit; color: var(--m-tinta); transition: border-color .15s, box-shadow .15s;
}
.rev-linea:hover { border-color: var(--m-accion); }
.rev-linea:focus-visible { outline: 3px solid var(--m-accion); outline-offset: 2px; }
.rev-img { width: 56px; height: 56px; flex: none; border-radius: 8px; background: #fff; display: grid; place-items: center; overflow: hidden; }
.rev-img img { width: 100%; height: 100%; object-fit: contain; }
.rev-tx { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.rev-tx b { font-size: 15px; font-weight: 600; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.rev-tx small { font-size: 13px; color: var(--m-suave); }
.rev-precio { font-size: 16px; font-weight: 700; white-space: nowrap; }
.rev-chev { color: var(--m-suave); flex: none; }
.rev-links { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 4px 16px; }
.rev-links .m-lnk { background: none; border: 0; cursor: pointer; font: inherit; font-size: 15px; font-weight: 600; min-height: 44px; }
.listo-grande { display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; padding: 32px 12px; }
.listo-grande b { font-size: 24px; font-weight: 800; }
.listo-grande span { font-size: 15px; color: var(--m-suave); max-width: 360px; }
.listo-grande .m-lnk, .vacio-resumen .m-lnk { background: none; border: 0; cursor: pointer; font: inherit; font-size: 15px; font-weight: 600; min-height: 44px; }

/* Pie: atrás, total y siguiente */
.wiz-pie {
  position: sticky; bottom: 8px; z-index: 6; display: flex; align-items: center; gap: 12px;
  background: var(--m-pieza); border-radius: 12px; padding: 10px;
  box-shadow: 0 0 0 8px #ebebeb, 0 -4px 16px rgba(16, 24, 40, .10);
}
.wiz-atras {
  width: 52px; height: 52px; flex: none; border-radius: 10px; border: 1px solid var(--m-linea);
  background: var(--m-pieza); color: var(--m-tinta); display: grid; place-items: center; cursor: pointer;
  transition: border-color .15s;
}
.wiz-atras:hover { border-color: var(--m-accion); }
.wiz-atras:focus-visible { outline: 3px solid var(--m-accion); outline-offset: 2px; }
.wiz-total { display: flex; flex-direction: column; line-height: 1.15; margin-right: auto; padding-left: 4px; }
.wiz-total small { font-size: 12px; color: var(--m-suave); }
.wiz-total b { font-size: 22px; font-weight: 800; font-variant-numeric: tabular-nums; }
.wiz-sig { width: auto; padding: 0 22px; flex: none; }
.sig-corto { display: none; }

/* Transicion entre pasos: entra desde el lado hacia el que se avanza */
.avanza-enter-active, .avanza-leave-active, .vuelve-enter-active, .vuelve-leave-active { transition: opacity .2s ease, transform .2s ease; }
.avanza-enter-from, .vuelve-leave-to { opacity: 0; transform: translateX(28px); }
.avanza-leave-to, .vuelve-enter-from { opacity: 0; transform: translateX(-28px); }

@media (max-width: 900px) {
  .resumen { display: none; }
  .wiz { padding-bottom: 100px; }
  .wiz-pie {
    position: fixed; left: 10px; right: 10px; bottom: calc(96px + env(safe-area-inset-bottom)); z-index: 30;
    box-shadow: 0 6px 24px rgba(16, 24, 40, .22);
  }
  /* El botón flotante de WhatsApp sube por encima del pie del asistente. */
  :global(body:has(#armador) .ml-wa-fab) { bottom: calc(180px + env(safe-area-inset-bottom)) !important; }
  .wiz-cabeza { padding: 10px; }
}
@media (max-width: 600px) {
  .sig-largo { display: none; }
  .sig-corto { display: inline; }
  .wiz-total b { font-size: 19px; }
  .wiz-sig { padding: 0 16px; }
  .paso { min-height: 0; }
  .tipo { min-height: 84px; }
}
@media (prefers-reduced-motion: reduce) {
  .avanza-enter-active, .avanza-leave-active, .vuelve-enter-active, .vuelve-leave-active, .wiz-barra span { transition: none !important; }
}
</style>

