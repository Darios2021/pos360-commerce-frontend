<template>
  <v-card class="pm-card" rounded="xl" elevation="0" variant="outlined">
    <v-card-text class="pm-pad">
      <div class="pm-title">Medios de pago</div>

      <!-- Rediseño 2026-12-08 (pedido del usuario: logos más grandes): cada medio
           en su propia pieza de 80x56 con el logo ocupando la pieza. -->
      <section class="pm-section">
        <div class="pm-sub">Cuotas sin tarjeta</div>
        <div class="pm-row">
          <span class="pm-pz" title="Mercado Pago"><img :src="icons.mercadopago" alt="Mercado Pago" /></span>
          <span class="pm-pz pm-pz--sjt" title="Crédito San Juan"><img :src="icons.creditoSjt" alt="Crédito San Juan" /></span>
        </div>
      </section>

      <section class="pm-section">
        <div class="pm-sub">Tarjetas de crédito</div>
        <div class="pm-hint">Mismo precio en cuotas con bancos seleccionados.</div>
        <div class="pm-row">
          <span class="pm-pz pm-pz--visa" title="Visa"><img :src="icons.visa" alt="Visa crédito" /></span>
          <span class="pm-pz pm-pz--naranja" title="Naranja X"><img :src="icons.naranja" alt="Naranja X" /></span>
        </div>
      </section>

      <section class="pm-section">
        <div class="pm-sub">Tarjetas de débito</div>
        <div class="pm-row">
          <span class="pm-pz pm-pz--visa" title="Visa débito"><img :src="icons.visa" alt="Visa débito" /></span>
          <span class="pm-tag">Débito</span>
        </div>
      </section>

      <section class="pm-section">
        <div class="pm-sub">Efectivo</div>
        <div class="pm-row">
          <span class="pm-pz pm-pz--ico"><v-icon size="28">mdi-storefront-outline</v-icon></span>
          <span class="pm-cash">Pago en el local</span>
        </div>
      </section>

      <a class="pm-more" href="javascript:void(0)" @click.prevent="emit('more')">
        Conocé otros medios de pago
      </a>
    </v-card-text>
  </v-card>
</template>

<script setup>
const emit = defineEmits(["more"]);

const icons = {
  mercadopago:
    "https://storage-files.cingulado.org/pos360/media/1769785611712-ef532460bf2a0059.webp",
  visa:
    "https://storage-files.cingulado.org/pos360/media/1769785603289-8ef15a33274405c8.webp",
  naranja:
    "https://storage-files.cingulado.org/pos360/media/1769785599197-627b0a0bac168cee.webp",
  creditoSjt:
    "https://storage-files.cingulado.org/pos360/media/1769958150069-55eff4121596f9f8.webp",
};
</script>

<style scoped>
.pm-card {
  background: #fff;
  border-color: rgba(0, 0, 0, 0.08);
  /* Limitamos el ancho como sidebar estilo ML — el padre controla la posición. */
  max-width: 360px;
  width: 100%;
  margin-left: auto;
  margin-right: 0;
}
.pm-pad {
  padding: 22px 24px 24px;
}

.pm-title {
  font-size: 18px;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: #1a1a1a;
  margin-bottom: 18px;
}

/* Apilado vertical estilo ML sidebar */
.pm-section + .pm-section { margin-top: 22px; }
.pm-sub {
  font-size: var(--a11y-fs-body);
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 10px;
  letter-spacing: -0.005em;
}
.pm-hint {
  font-size: var(--a11y-fs-sec);
  color: var(--a11y-gris);
  margin: -6px 0 12px;
  line-height: 1.3;
}

/* Piezas de logo: grandes, con borde, el logo llena la pieza */
.pm-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}
.pm-pz {
  width: 80px;
  height: 56px;
  flex: none;
  position: relative;
  display: grid;
  place-items: center;
  border: 1px solid rgba(0, 0, 0, 0.12);
  border-radius: 10px;
  background: #fff;
  overflow: hidden;
}
.pm-pz img {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 52px;
  height: 52px;
  object-fit: contain;
  display: block;
}
/* Los archivos son cuadrados con aire alrededor: se compensa por logo */
.pm-pz--visa img { width: 72px; height: 72px; }
.pm-pz--sjt img { width: 74px; height: 74px; transform: translate(-50%, calc(-50% - 4px)); }
.pm-pz--naranja img { width: 50px; height: 50px; }
.pm-pz--ico .v-icon { color: rgb(var(--v-theme-primary)); }

.pm-tag,
.pm-cash {
  font-size: var(--a11y-fs-body);
  font-weight: 500;
  color: rgba(0, 0, 0, 0.75);
}

/* Link "Conocé otros..." */
.pm-more {
  /* zona táctil de 44 px: el padding se come parte del margen de arriba */
  display: inline-flex;
  align-items: center;
  min-height: var(--a11y-toque);
  margin-top: 10px;
  margin-bottom: -12px;
  font-size: var(--a11y-fs-body);
  font-weight: 500;
  color: rgb(var(--v-theme-primary));
  text-decoration: none;
}
.pm-more:hover { text-decoration: underline; }

/* mobile */
@media (max-width: 600px) {
  .pm-card {
    max-width: none;
    margin-left: 0;
    margin-right: 0;
  }
  .pm-pad { padding: 16px 16px 18px; }
  .pm-title { font-size: 16px; margin-bottom: 14px; }
  .pm-section + .pm-section { margin-top: 18px; }
  .pm-row { gap: 10px; }
}
</style>
