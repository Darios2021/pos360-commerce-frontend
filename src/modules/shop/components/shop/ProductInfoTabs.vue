<!-- ✅ COPY-PASTE FINAL COMPLETO -->
<!-- src/modules/shop/components/ProductInfoTabs.vue -->
<template>
  <v-card class="ti-card" variant="flat">
    <v-card-text class="ti-pad">
      <v-tabs v-model="tab" class="ti-tabs" density="comfortable">
        <v-tab value="desc">Descripción</v-tab>
        <v-tab value="sheet">Ficha técnica</v-tab>
        <v-tab value="specs">Características</v-tab>
      </v-tabs>

      <v-divider class="my-3" />

      <v-window v-model="tab" class="ti-window">
        <!-- DESCRIPCIÓN -->
        <v-window-item value="desc" class="ti-item">
          <div v-if="descText" class="ti-text">{{ descText }}</div>
          <div v-else-if="fallbackDescText" class="ti-text ti-text--fallback">
            {{ fallbackDescText }}
          </div>
          <div v-else class="ti-empty">
            Este producto todavía no tiene descripción cargada.
          </div>
        </v-window-item>

        <!-- FICHA -->
        <v-window-item value="sheet" class="ti-item">
          <div class="ti-grid">
            <div class="ti-row">
              <div class="ti-k">Marca</div>
              <div class="ti-v">{{ brandText || "—" }}</div>
            </div>
            <div class="ti-row">
              <div class="ti-k">Modelo</div>
              <div class="ti-v">{{ modelText || "—" }}</div>
            </div>
            <div class="ti-row">
              <div class="ti-k">Categoría</div>
              <div class="ti-v">{{ categoryText || "—" }}</div>
            </div>
            <div class="ti-row">
              <div class="ti-k">Subcategoría</div>
              <div class="ti-v">{{ subcategoryText || "—" }}</div>
            </div>
            <div class="ti-row">
              <div class="ti-k">Código</div>
              <div class="ti-v">{{ codeText || "—" }}</div>
            </div>
          </div>
        </v-window-item>

        <!-- CARACTERÍSTICAS -->
        <v-window-item value="specs" class="ti-item">
          <ul v-if="specsList.length" class="ti-list">
            <li v-for="(x, i) in specsList" :key="i">{{ x }}</li>
          </ul>
          <div v-else class="ti-empty">
            No hay características cargadas.
          </div>
        </v-window-item>
      </v-window>
    </v-card-text>
  </v-card>
</template>

<script setup>
import { computed, ref } from "vue";

const props = defineProps({
  product: { type: Object, default: null },
});

const tab = ref("desc");

function asText(v) {
  const s = String(v ?? "").trim();
  return s ? s : "";
}

const descText = computed(() => {
  const p = props.product || {};
  const t = asText(p.description || p.long_description || p.detail || p.details || "");
  return t.replace(/\s+/g, " ").trim();
});

const nameText = computed(() =>
  asText(props.product?.name || props.product?.title || props.product?.nombre)
);
const brandText = computed(() => asText(props.product?.brand || props.product?.marca));
const modelText = computed(() => asText(props.product?.model || props.product?.modelo));

const fallbackDescText = computed(() => {
  const name = nameText.value;
  const brand = brandText.value;
  const model = modelText.value;
  const category = categoryText.value;
  const subcategory = subcategoryText.value;
  const code = codeText.value;

  if (!name && !brand && !model && !category && !subcategory && !code) return "";

  const parts = [];

  // Frase principal: nombre + marca + modelo
  if (name) {
    let main = name;
    if (brand && model) main += ` de la marca ${brand}, modelo ${model}`;
    else if (brand) main += ` de la marca ${brand}`;
    else if (model) main += ` modelo ${model}`;
    parts.push(`${main}.`);
  } else if (brand || model) {
    const bm = [brand, model].filter(Boolean).join(" ");
    parts.push(`Producto ${bm}.`);
  }

  // Categoría / subcategoría
  if (category && subcategory) {
    parts.push(`Pertenece a la categoría ${category} (${subcategory}).`);
  } else if (category) {
    parts.push(`Pertenece a la categoría ${category}.`);
  } else if (subcategory) {
    parts.push(`Subcategoría: ${subcategory}.`);
  }

  // Código
  if (code) parts.push(`Código de referencia: ${code}.`);

  return parts.join(" ");
});

const categoryText = computed(() =>
  asText(props.product?.Category?.name || props.product?.category_name)
);
const subcategoryText = computed(() =>
  asText(props.product?.Subcategory?.name || props.product?.subcategory_name)
);

const codeText = computed(() =>
  asText(props.product?.code || props.product?.sku || props.product?.barcode || "")
);

const specsList = computed(() => {
  const p = props.product || {};

  if (Array.isArray(p.specs) && p.specs.length) {
    return p.specs.map(asText).filter(Boolean);
  }
  if (Array.isArray(p.features) && p.features.length) {
    return p.features.map(asText).filter(Boolean);
  }

  // fallback: si viene como objeto
  const obj = p.attributes || p.specifications || null;
  if (obj && typeof obj === "object" && !Array.isArray(obj)) {
    return Object.entries(obj)
      .map(([k, v]) => {
        const kk = asText(k);
        const vv = asText(v);
        return kk && vv ? `${kk}: ${vv}` : "";
      })
      .filter(Boolean);
  }

  return [];
});
</script>

<style scoped>
.ti-card {
  border-radius: 18px;
  background: #fff;
  border: 1px solid rgba(0,0,0,.06);
  box-shadow: 0 1px 2px rgba(0,0,0,.04);
  display: flex;
  flex-direction: column;
}
.ti-pad {
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-height: 420px;
}
.ti-window {
  flex: 1 1 auto;
  display: flex;
}
.ti-window :deep(.v-window__container) {
  width: 100%;
}
.ti-item {
  min-height: 320px;
}

/* A 15 px las tres pestañas no entran en 390 px: bajan de renglón en vez
   de quedar escondidas detrás de un scroll lateral. */
.ti-tabs {
  height: auto !important;
}
.ti-tabs :deep(.v-slide-group__container) {
  overflow: visible;
  contain: none;
}
.ti-tabs :deep(.v-slide-group__content) {
  flex: 1 1 auto;
  min-width: 0;
  flex-wrap: wrap;
}
.ti-tabs :deep(.v-tab) {
  font-weight: 500;
  font-size: var(--a11y-fs-body);
  letter-spacing: normal;
  text-transform: none;
}

.ti-text {
  font-size: var(--a11y-fs-body);
  color: rgba(0,0,0,.78);
  line-height: 1.55;
  white-space: pre-line;
}

.ti-text--fallback {
  color: rgba(0,0,0,.7);
}

.ti-empty {
  padding: 10px 2px;
  color: var(--a11y-gris);
  font-size: var(--a11y-fs-sec);
}

.ti-grid {
  display: grid;
  gap: 10px;
}

.ti-row {
  display: grid;
  grid-template-columns: 160px 1fr;
  gap: 12px;
  padding: 10px;
  border: 1px solid rgba(0,0,0,.08);
  border-radius: 14px;
  background: rgba(0,0,0,.01);
}

.ti-row { font-size: var(--a11y-fs-sec); }
.ti-k { font-weight: 500; color: rgba(0,0,0,.78); }
.ti-v { color: rgba(0,0,0,.78); }

.ti-list {
  margin: 0;
  padding-left: 18px;
  color: rgba(0,0,0,.78);
  font-size: var(--a11y-fs-body);
}
.ti-list li { margin: 6px 0; }

@media (max-width: 700px) {
  .ti-row { grid-template-columns: 1fr; }
}
</style>
