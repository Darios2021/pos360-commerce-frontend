<!-- src/modules/shop/components/ShopFooter.vue -->
<template>
  <v-sheet tag="footer" class="shop-footer">
    <div class="footer-inner">
      <div class="footer-shell">

        <div class="footer-grid">

          <!-- BRAND -->
          <section class="footer-brand">
            <router-link to="/shop" class="brand-link" aria-label="Inicio">
              <div class="brand-logo-box">
                <img
                  v-if="logoUrl"
                  :src="logoUrl"
                  :alt="branding.name"
                  class="brand-logo"
                />
                <div v-else class="brand-fallback">
                  <div class="brand-title">{{ branding.name }}</div>
                </div>
              </div>
            </router-link>

            <p class="brand-desc">
              Seguridad electrónica, hogar, sistemas y servicio técnico.
              Asesoramiento personalizado en San Juan.
            </p>

            <ul class="brand-contact">
              <li>
                <v-icon size="14">mdi-clock-outline</v-icon>
                <span>Lun a Vie · 9 a 13 / 17 a 21 hs</span>
              </li>
              <li>
                <v-icon size="14">mdi-phone-outline</v-icon>
                <a :href="phoneTel" class="brand-contact-link">+54 9 264 439 2150</a>
              </li>
              <li>
                <v-icon size="14">mdi-email-outline</v-icon>
                <a :href="emailMailto" class="brand-contact-link">contacto@sanjuantecnologia.com</a>
              </li>
            </ul>

            <div class="brand-actions">
              <a
                class="footer-pill"
                :href="instagramUrl"
                target="_blank"
                rel="noopener"
                aria-label="Instagram"
              >
                <v-icon size="15">mdi-instagram</v-icon>
                <span>Instagram</span>
              </a>

              <a
                class="footer-pill footer-pill--wa"
                :href="whatsappUrl"
                target="_blank"
                rel="noopener"
                aria-label="WhatsApp"
              >
                <v-icon size="15">mdi-whatsapp</v-icon>
                <span>WhatsApp</span>
              </a>
            </div>
          </section>


          <!-- TIENDA -->
          <section class="footer-col">
            <div class="footer-kicker">Tienda</div>

            <ul class="footer-links">
              <li><router-link to="/shop" class="footer-link">Inicio</router-link></li>
              <li><router-link to="/shop/categories" class="footer-link">Categorías</router-link></li>
              <li><router-link to="/shop/cart" class="footer-link">Carrito</router-link></li>
              <li><router-link to="/shop/account/favorites" class="footer-link">Favoritos</router-link></li>
              <li><router-link to="/shop/account/orders" class="footer-link">Mis compras</router-link></li>
            </ul>
          </section>


          <!-- AYUDA -->
          <section class="footer-col">
            <div class="footer-kicker">Ayuda</div>

            <ul class="footer-links">
              <li><router-link to="/shop/login" class="footer-link">Ingresar</router-link></li>
              <li><router-link to="/shop/account/orders" class="footer-link">Seguir mi pedido</router-link></li>
              <li>
                <a :href="whatsappUrl" target="_blank" rel="noopener" class="footer-link">
                  Atención por WhatsApp
                </a>
              </li>
              <li><router-link to="/shop/servicio-tecnico" class="footer-link">Servicio técnico</router-link></li>
              <li><router-link to="/shop/seguridad" class="footer-link">Seguridad electrónica</router-link></li>
            </ul>
          </section>


          <!-- SUCURSALES -->
          <section class="footer-col footer-col-branches">
            <div class="footer-kicker">Sucursales</div>

            <div class="branches-list">
              <a class="branch-card" :href="rivadaviaMapsUrl" target="_blank" rel="noopener">
                <div class="branch-top">
                  <div class="branch-name">Rivadavia</div>
                  <v-icon size="16" class="branch-arrow">mdi-arrow-top-right</v-icon>
                </div>
                <div class="branch-location">
                  <v-icon size="14">mdi-map-marker-outline</v-icon>
                  <span>CESAP · Calle Los Jesuitas</span>
                </div>
              </a>

              <a class="branch-card" :href="chimbasMapsUrl" target="_blank" rel="noopener">
                <div class="branch-top">
                  <div class="branch-name">Chimbas</div>
                  <v-icon size="16" class="branch-arrow">mdi-arrow-top-right</v-icon>
                </div>
                <div class="branch-location">
                  <v-icon size="14">mdi-map-marker-outline</v-icon>
                  <span>Chango Más · Local 2 · Av. Benavidez</span>
                </div>
              </a>
            </div>
          </section>
        </div>


        <!-- Divider -->
        <div class="footer-divider"></div>


        <!-- Bottom -->
        <div class="footer-bottom">
          <div class="footer-copy">
            © {{ year }} {{ branding.name }} · Todos los derechos reservados
          </div>

          <div class="footer-bottom-links">
            <router-link to="/shop/legal/terminos" class="footer-mini-link">Términos</router-link>
            <span class="footer-bottom-sep" aria-hidden="true">·</span>
            <router-link to="/shop/legal/privacidad" class="footer-mini-link">Privacidad</router-link>
            <span class="footer-bottom-sep" aria-hidden="true">·</span>
            <router-link to="/shop/legal/como-comprar" class="footer-mini-link">Cómo comprar</router-link>
          </div>

          <button class="footer-top" type="button" @click="toTop" aria-label="Ir arriba">
            <v-icon size="14">mdi-arrow-up</v-icon>
            <span>Arriba</span>
          </button>
        </div>

      </div>
    </div>

    <!-- ESCRITORIO (901 px o más). Sigue el pie de la Policía de San Juan:
         banda de marca, columnas con rótulo y banda inferior. El bloque de
         arriba (footer-inner) es el del teléfono y queda como estaba; cada uno
         se oculta con display:none en el ancho que no le toca. -->
    <div class="pie-esc">
      <div class="pie-marca">
        <div class="pie-caja pie-marca-fila">
          <router-link to="/shop" class="pie-marca-link" aria-label="San Juan Tecnología, inicio de la tienda">
            <img v-if="logoUrl" :src="logoUrl" :alt="branding.name" class="pie-logo" />
            <span v-else class="pie-logo-texto">{{ branding.name }}</span>
          </router-link>
          <a :href="whatsappUrl" target="_blank" rel="noopener" class="pie-cta">
            <v-icon size="22" aria-hidden="true">mdi-whatsapp</v-icon>
            <span>Escribinos por WhatsApp</span>
            <span class="pie-oculto">(se abre en otra pestaña)</span>
          </a>
        </div>
      </div>

      <div class="pie-caja pie-grilla">
        <nav class="pie-grupo" aria-labelledby="pie-rot-tienda">
          <h2 id="pie-rot-tienda" class="pie-rot">Tienda</h2>
          <ul class="pie-lista">
            <li><router-link to="/shop" class="pie-link">Inicio</router-link></li>
            <li><router-link to="/shop/categories" class="pie-link">Categorías</router-link></li>
            <li><router-link to="/shop/cart" class="pie-link">Carrito</router-link></li>
            <li><router-link to="/shop/account/favorites" class="pie-link">Favoritos</router-link></li>
            <li><router-link to="/shop/account/orders" class="pie-link">Mis compras</router-link></li>
            <li><router-link to="/shop/login" class="pie-link">Ingresar</router-link></li>
          </ul>
        </nav>

        <nav class="pie-grupo" aria-labelledby="pie-rot-servicios">
          <h2 id="pie-rot-servicios" class="pie-rot">Servicios</h2>
          <ul class="pie-lista">
            <li><router-link :to="{ name: 'shopLandingSeguridad' }" class="pie-link">San Juan Seguridad</router-link></li>
            <li><router-link :to="{ name: 'shopLandingSistemas' }" class="pie-link">San Juan Sistemas</router-link></li>
            <li><router-link :to="{ name: 'shopLandingServicioTecnico' }" class="pie-link">San Juan Servicio Técnico</router-link></li>
          </ul>
        </nav>

        <section class="pie-grupo" aria-labelledby="pie-rot-sucursales">
          <h2 id="pie-rot-sucursales" class="pie-rot">Sucursales</h2>
          <ul class="pie-lista pie-lista-suc">
            <li>
              <a :href="rivadaviaMapsUrl" target="_blank" rel="noopener" class="pie-suc">
                <span class="pie-suc-nombre">
                  Rivadavia
                  <v-icon size="18" aria-hidden="true">mdi-open-in-new</v-icon>
                </span>
                <span class="pie-suc-dir">CESAP, calle Los Jesuitas</span>
                <span class="pie-oculto">(ver en el mapa, se abre en otra pestaña)</span>
              </a>
            </li>
            <li>
              <a :href="chimbasMapsUrl" target="_blank" rel="noopener" class="pie-suc">
                <span class="pie-suc-nombre">
                  Chimbas
                  <v-icon size="18" aria-hidden="true">mdi-open-in-new</v-icon>
                </span>
                <span class="pie-suc-dir">Chango Más, local 2, Av. Benavidez</span>
                <span class="pie-oculto">(ver en el mapa, se abre en otra pestaña)</span>
              </a>
            </li>
          </ul>
        </section>

        <section class="pie-grupo" aria-labelledby="pie-rot-contacto">
          <h2 id="pie-rot-contacto" class="pie-rot">Contacto</h2>
          <ul class="pie-lista">
            <li class="pie-dato">Lunes a viernes<br>9 a 13 y 17 a 21 hs</li>
            <li><a :href="phoneTel" class="pie-link">+54 9 264 439 2150</a></li>
            <li><a :href="emailMailto" class="pie-link pie-mail">contacto@sanjuantecnologia.com</a></li>
          </ul>
          <div class="pie-redes">
            <a :href="instagramUrl" target="_blank" rel="noopener" class="pie-red">
              <v-icon size="22" aria-hidden="true">mdi-instagram</v-icon>
              <span>Instagram</span>
              <span class="pie-oculto">(se abre en otra pestaña)</span>
            </a>
          </div>
        </section>
      </div>

      <div class="pie-legal">
        <div class="pie-caja pie-legal-fila">
          <p class="pie-legal-id">© {{ year }} {{ branding.name }}. Todos los derechos reservados.</p>
          <button type="button" class="pie-arriba" @click="toTop">
            <v-icon size="20" aria-hidden="true">mdi-arrow-up</v-icon>
            <span>Volver arriba</span>
          </button>
        </div>
      </div>
    </div>
  </v-sheet>
</template>


<script setup>
import { ref, computed, onMounted } from "vue";
import { getShopBranding } from "@/modules/shop/service/shop.public.api";

const year = new Date().getFullYear();

const instagramUrl = "https://www.instagram.com/sanjuan.tecnologia/";
const rivadaviaMapsUrl = "https://maps.app.goo.gl/jxjPeb3JdsM9sprR6";
const chimbasMapsUrl = "https://maps.app.goo.gl/r95QAotu3v6ZKqhMA";

const phoneTel = "tel:+5492644392150";
const emailMailto = "mailto:contacto@sanjuantecnologia.com";
const whatsappUrl = "https://wa.me/5492644392150";

const branding = ref({
  name: "San Juan Tecnología",
  logo_url: "",
  updated_at: null,
});

function withVersion(url, v) {
  if (!url) return "";
  if (!v) return url;
  return url + "?v=" + v;
}

const logoUrl = computed(() => withVersion(branding.value.logo_url, branding.value.updated_at));

function toTop() {
  window.scrollTo({ top: 0, behavior: "smooth" });
}

onMounted(async () => {
  try {
    const b = await getShopBranding();
    if (b) branding.value = { ...branding.value, ...b };
  } catch {}
});
</script>


<style scoped>
/* =========================
   FOOTER
========================= */

.shop-footer {
  width: 100%;
  /* Gradiente sutil en vez de azul plano para más profundidad */
  background:
    linear-gradient(180deg,
      rgb(var(--v-theme-primary)) 0%,
      color-mix(in srgb, rgb(var(--v-theme-primary)) 92%, #000) 100%);
  color: rgba(255, 255, 255, 0.92);
  border-top: 1px solid rgba(255, 255, 255, 0.06);
  font-family: "Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  font-feature-settings: "cv02", "cv03", "cv04", "cv11";
  letter-spacing: 0.005em;
  position: relative;
}

/* Hairline dorada/celeste arriba para acento sutil */
.shop-footer::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(90deg,
    transparent 0%,
    rgba(116, 172, 223, 0.32) 30%,
    rgba(116, 172, 223, 0.32) 70%,
    transparent 100%);
}

.shop-footer,
.shop-footer :deep(*) {
  font-family: "Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
}

.footer-inner {
  width: 100%;
  padding: 0 24px;
}

.footer-shell {
  width: min(1200px, 100%);
  margin: 0 auto;
  padding: 56px 0 28px;
}

@media (max-width: 700px) {
  .footer-inner { padding: 0 16px; }
  .footer-shell { padding: 36px 0 20px; }
}

/* =========================
   GRID
========================= */

.footer-grid {
  display: grid;
  grid-template-columns: 1.4fr 0.8fr 0.9fr 1.1fr;
  gap: 44px;
  align-items: flex-start;
}

/* =========================
   BRAND
========================= */

.brand-link {
  display: inline-flex;
  align-items: center;
  text-decoration: none;
  margin-bottom: 4px;
}

.brand-logo-box {
  display: inline-flex;
  align-items: center;
  justify-content: flex-start;
}

.brand-logo {
  max-height: 56px;
  max-width: 240px;
  object-fit: contain;
  display: block;
  /* Si el logo viene oscuro, lo aclaramos un toque para que respire sobre azul */
  filter: brightness(1.04);
}

.brand-fallback {
  font-weight: 540;
  font-size: 18px;
  color: #fff;
  letter-spacing: -0.01em;
}

.brand-desc {
  margin: 16px 0 14px;
  font-size: var(--a11y-fs-body, 15px);
  font-weight: 400;
  line-height: 1.55;
  color: rgba(255, 255, 255, 0.92);
  max-width: 360px;
}

.brand-contact {
  list-style: none;
  padding: 0;
  margin: 0 0 16px;
  display: flex;
  flex-direction: column;
  gap: 0;
}

.brand-contact li {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 32px;
  font-size: var(--a11y-fs-sec, 14px);
  color: rgba(255, 255, 255, 0.92);
  font-weight: 400;
}

.brand-contact-link {
  color: inherit;
  display: inline-flex;
  align-items: center;
  min-height: var(--a11y-toque, 44px);
  text-decoration: none;
  transition: color 0.16s ease;
}

.brand-contact-link:hover {
  color: #fff;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.brand-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.footer-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  min-height: var(--a11y-cta-h, 44px);
  border-radius: 999px;
  text-decoration: none;
  font-size: var(--a11y-fs-cta, 15px);
  font-weight: 500;
  letter-spacing: 0.01em;
  color: rgba(255, 255, 255, 0.95);
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.12);
  transition: background 0.18s ease, border-color 0.18s ease, transform 0.18s ease, box-shadow 0.18s ease;
  backdrop-filter: blur(4px);
}

.footer-pill:hover {
  background: rgba(255, 255, 255, 0.10);
  border-color: rgba(255, 255, 255, 0.28);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.18);
}

.footer-pill--wa:hover {
  background: rgba(37, 211, 102, 0.18);
  border-color: rgba(37, 211, 102, 0.38);
}

/* =========================
   COLUMNAS LINKS
========================= */

.footer-col {
  min-width: 0;
}

.footer-kicker {
  font-size: var(--a11y-fs-min, 13px);
  font-weight: 540;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  /* Hoy shop.css fuerza blanco en todo el footer (con !important) y este color
     no se ve; queda celeste claro por si se quita ese blindaje (el celeste
     anterior daba 2,1:1 sobre el azul). */
  color: #d6e8fb;
  margin-bottom: 18px;
  position: relative;
  padding-bottom: 12px;
}

.footer-kicker::after {
  content: "";
  position: absolute;
  bottom: 0;
  left: 0;
  width: 24px;
  height: 2px;
  background: rgba(116, 172, 223, 0.5);
  border-radius: 2px;
}

.footer-links {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0;
}

/* Cada link mide 44 px de alto (zona táctil); el gap pasa a 0 para no estirar la columna */
.footer-link {
  display: inline-flex;
  align-items: center;
  min-height: var(--a11y-toque, 44px);
  min-width: var(--a11y-toque, 44px);
  font-size: var(--a11y-fs-body, 15px);
  font-weight: 400;
  color: rgba(255, 255, 255, 0.92);
  text-decoration: none;
  transition: color 0.16s ease, transform 0.16s ease;
  padding: 0;
}

.footer-link:hover {
  color: #fff;
  transform: translateX(2px);
}

/* =========================
   SUCURSALES
========================= */

.branches-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.branch-card {
  display: block;
  padding: 14px 16px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.10);
  text-decoration: none;
  color: rgba(255, 255, 255, 0.94);
  transition: background 0.22s ease, border-color 0.22s ease, transform 0.22s ease, box-shadow 0.22s ease;
  backdrop-filter: blur(4px);
}

.branch-card:hover {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(116, 172, 223, 0.36);
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.22);
}

.branch-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.branch-name {
  font-weight: 500;
  font-size: var(--a11y-fs-body, 15px);
  letter-spacing: 0.005em;
}

.branch-arrow {
  color: rgba(255, 255, 255, 0.8);
  transition: transform 0.18s ease, color 0.18s ease;
}

.branch-card:hover .branch-arrow {
  color: #fff;
  transform: translate(2px, -2px);
}

.branch-location {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: var(--a11y-fs-sec, 14px);
  color: rgba(255, 255, 255, 0.88);
  font-weight: 400;
}

/* =========================
   DIVIDER + BOTTOM
========================= */

.footer-divider {
  margin: 36px 0 20px;
  height: 1px;
  background: linear-gradient(90deg,
    transparent 0%,
    rgba(255, 255, 255, 0.14) 50%,
    transparent 100%);
}

.footer-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.footer-copy {
  font-size: var(--a11y-fs-sec, 14px);
  font-weight: 400;
  color: rgba(255, 255, 255, 0.85);
  letter-spacing: 0.005em;
}

.footer-bottom-links {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 10px;
}

.footer-mini-link {
  display: inline-flex;
  align-items: center;
  min-height: var(--a11y-toque, 44px);
  min-width: var(--a11y-toque, 44px);
  font-size: var(--a11y-fs-sec, 14px);
  font-weight: 400;
  color: rgba(255, 255, 255, 0.88);
  text-decoration: none;
  transition: color 0.16s ease;
}

.footer-mini-link:hover {
  color: #fff;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.footer-bottom-sep {
  color: rgba(255, 255, 255, 0.5);
  font-size: var(--a11y-fs-sec, 14px);
}

.footer-top {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.04);
  border-radius: 999px;
  padding: 6px 14px;
  min-height: var(--a11y-cta-h, 44px);
  color: #fff;
  font-size: var(--a11y-fs-cta, 15px);
  font-weight: 460;
  letter-spacing: 0.005em;
  cursor: pointer;
  transition: background 0.16s ease, border-color 0.16s ease, color 0.16s ease;
}

.footer-top:hover {
  background: rgba(255, 255, 255, 0.10);
  border-color: rgba(255, 255, 255, 0.28);
  color: #fff;
}

/* =========================
   RESPONSIVE
========================= */

@media (max-width: 1100px) {
  .footer-grid {
    grid-template-columns: 1.2fr 0.9fr 0.9fr 1.2fr;
    gap: 28px;
  }
}

@media (max-width: 900px) {
  .footer-shell {
    padding: 28px 0 18px;
  }

  .footer-grid {
    grid-template-columns: 1fr 1fr;
    gap: 28px 24px;
  }

  .footer-col-branches {
    grid-column: 1 / -1;
  }

  .brand-desc {
    max-width: 100%;
  }

  .footer-bottom {
    flex-direction: column;
    align-items: flex-start;
    gap: 14px;
  }
}

@media (max-width: 560px) {
  .footer-shell {
    padding: 24px 0 16px;
  }

  .footer-grid {
    grid-template-columns: 1fr;
    gap: 26px;
  }

  .footer-col-branches {
    grid-column: auto;
  }

  .footer-divider {
    margin: 22px 0 14px;
  }
}

/* =========================
   ESCRITORIO (901 px o más), 2026-12-03
   Estructura, escala y comportamiento del pie de la Policía de San Juan
   (PsjFooter.vue + psj-v4.css), con el color y los botones de la marca:
   - banda de marca arriba, filete de 1 px blanco al 16 %;
   - columnas con rótulo de 16 px en mayúsculas y enlaces de 19 px;
   - banda inferior con filete al 22 % y texto de 17 px;
   - foco de 3 px blanco con 3 px de separación, hover con subrayado.
   Fondo: el primario de la tienda (#02498b). Blanco sobre él: 9,1:1.
   shop.css pinta de blanco con !important todo lo que hay dentro de
   .shop-footer; los controles de fondo blanco lo pisan con !important.
========================= */

.pie-esc {
  display: none;
}

@media (min-width: 901px) {
  .footer-inner {
    display: none;
  }

  .shop-footer::before {
    display: none;
  }

  .pie-esc {
    display: block;
    color: #fff;
  }

  /* 1240 px de contenido: el logo del pie arranca en la vertical del logo
     del header (medido en 1920 y 1366). */
  .pie-caja {
    max-width: 1304px;
    margin: 0 auto;
    padding-left: 32px;
    padding-right: 32px;
    box-sizing: border-box;
  }

  .pie-oculto {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
    border: 0;
  }

  .pie-esc a:focus-visible,
  .pie-esc button:focus-visible {
    outline: 3px solid #fff;
    outline-offset: 3px;
  }

  /* ---- Banda de marca ---- */
  .pie-marca {
    border-bottom: 1px solid rgba(255, 255, 255, 0.16);
  }

  .pie-marca-fila {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 28px;
    align-items: center;
    padding-top: 34px;
    padding-bottom: 34px;
  }

  .pie-marca-link {
    display: inline-flex;
    align-items: center;
    justify-self: start;
    min-height: var(--a11y-toque, 44px);
    text-decoration: none;
  }

  .pie-logo {
    height: 62px;
    width: auto;
    max-width: 100%;
    object-fit: contain;
    display: block;
  }

  .pie-logo-texto {
    font-size: 26px;
    font-weight: 700;
  }

  /* Botón de la marca: redondeado, sin mayúsculas. Blanco con texto del
     primario; al pasar el mouse queda con el fondo del pie y borde blanco. */
  .pie-cta {
    display: inline-flex;
    align-items: center;
    gap: 12px;
    min-height: 56px;
    padding: 0 28px;
    border: 2px solid #fff;
    border-radius: 999px;
    background: #fff;
    font-size: 18px;
    font-weight: 600;
    text-decoration: none;
    transition: background 0.18s ease, color 0.18s ease;
  }

  .pie-cta,
  .pie-cta :deep(*) {
    color: rgb(var(--v-theme-primary)) !important;
  }

  .pie-cta:hover {
    background: transparent;
  }

  .pie-cta:hover,
  .pie-cta:hover :deep(*) {
    color: #fff !important;
  }

  /* ---- Columnas ---- */
  .pie-grilla {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 40px;
    padding-top: 44px;
    padding-bottom: 40px;
  }

  .pie-grupo {
    min-width: 0;
  }

  .pie-rot {
    margin: 0 0 16px;
    font-size: 16px;
    font-weight: 700;
    line-height: 1.3;
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }

  .pie-lista {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
    font-size: 19px;
    line-height: 1.4;
  }

  .pie-link {
    display: inline-flex;
    align-items: center;
    min-height: var(--a11y-toque, 44px);
    color: #fff;
    text-decoration: none;
    text-underline-offset: 4px;
    transition: color 0.18s ease;
  }

  .pie-link:hover {
    text-decoration: underline;
  }

  .pie-mail {
    overflow-wrap: anywhere;
  }

  .pie-dato {
    padding: 8px 0;
  }

  /* Sucursales: cada una es un enlace al mapa, nombre arriba y dirección
     abajo, sin tarjeta (el pie de PSJ no usa cajas). */
  .pie-lista-suc {
    gap: 14px;
  }

  .pie-suc {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-height: var(--a11y-toque, 44px);
    padding: 4px 0;
    text-decoration: none;
    text-underline-offset: 4px;
  }

  .pie-suc-nombre {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-weight: 700;
  }

  .pie-suc-dir {
    font-size: 17px;
    line-height: 1.45;
  }

  .pie-suc:hover .pie-suc-nombre,
  .pie-suc:hover .pie-suc-dir {
    text-decoration: underline;
  }

  .pie-redes {
    display: flex;
    gap: 12px;
    margin-top: 20px;
  }

  /* Igual que .pie-red de PSJ (borde al 45 %, se invierte al pasar el
     mouse), pero redondeado y con el nombre de la red escrito. */
  .pie-red {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    min-height: 50px;
    padding: 0 20px;
    border: 1px solid rgba(255, 255, 255, 0.45);
    border-radius: 999px;
    font-size: 17px;
    font-weight: 600;
    text-decoration: none;
    transition: background 0.18s ease, border-color 0.18s ease, color 0.18s ease;
  }

  .pie-red:hover {
    background: #fff;
    border-color: #fff;
  }

  .pie-red:hover,
  .pie-red:hover :deep(*) {
    color: rgb(var(--v-theme-primary)) !important;
  }

  /* ---- Banda inferior ---- */
  .pie-legal {
    border-top: 1px solid rgba(255, 255, 255, 0.22);
  }

  .pie-legal-fila {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px 24px;
    padding-top: 22px;
    padding-bottom: 28px;
    /* el botón flotante de WhatsApp (fijo abajo a la derecha) tapaba
       "Volver arriba" cuando la caja llega al borde de la ventana */
    padding-right: max(32px, calc(104px - max(0px, (100vw - 1304px) / 2)));
  }

  .pie-legal-id {
    margin: 0;
    font-size: 17px;
    line-height: 1.5;
  }

  .pie-arriba {
    appearance: none;
    display: inline-flex;
    align-items: center;
    gap: 10px;
    min-height: 48px;
    padding: 0 22px;
    border: 1px solid rgba(255, 255, 255, 0.45);
    border-radius: 999px;
    background: transparent;
    font: inherit;
    font-size: 17px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.18s ease, border-color 0.18s ease;
  }

  /* shop.css oscurece con !important todo lo que tenga "arrow" en la clase
     (pensado para flechas de carrusel sobre blanco); mdi-arrow-up cae ahí. */
  .pie-arriba :deep(.v-icon) {
    color: #fff !important;
  }

  .pie-arriba:hover {
    background: #fff;
    border-color: #fff;
  }

  .pie-arriba:hover,
  .pie-arriba:hover :deep(*) {
    color: rgb(var(--v-theme-primary)) !important;
  }
}

/* Cuatro columnas cuando entra el mail a 19 px sin cortarse. */
@media (min-width: 1200px) {
  .pie-grilla {
    grid-template-columns: minmax(0, 0.9fr) minmax(0, 1fr) minmax(0, 1.15fr) minmax(0, 1.35fr);
  }
}

@media (prefers-reduced-motion: reduce) {
  .pie-esc * {
    transition: none !important;
  }
}
</style>
