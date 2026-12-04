<!-- ✅ COPY-PASTE FINAL COMPLETO -->
<!-- src/modules/shop/components/shop/ShopCategoryFilters.vue -->
<template>
  <aside class="mlf" aria-label="Filtros">
    <div class="mlf-card">
      <!-- SUBCATS -->
      <section v-if="subcats?.length" class="mlf-sec">
        <div class="mlf-title">Subcategorías</div>

        <div class="mlf-list">
          <button
            class="mlf-item"
            :class="{ on: selectedSubId == null }"
            type="button"
            :disabled="loading"
            @click="emit('selectSub', null)"
          >
            <span class="mlf-name">Ver todas</span>
          </button>

          <button
            v-for="s in subcats"
            :key="String(s?.id)"
            class="mlf-item"
            :class="{ on: String(selectedSubId) === String(s?.id) }"
            type="button"
            :disabled="loading"
            @click="emit('selectSub', String(s?.id))"
            :title="s?.name || ''"
          >
            <span class="mlf-name">{{ s?.name || "Sin nombre" }}</span>
          </button>
        </div>
      </section>

      <!-- MARCA -->
      <section v-if="brands?.length" class="mlf-sec">
        <div class="mlf-title">Marca</div>

        <div class="mlf-list">
          <button
            v-for="b in visibleBrands"
            :key="String(b?.key)"
            class="mlf-row"
            :class="{ on: isBrandOn(b?.key) }"
            type="button"
            :disabled="loading"
            @click="toggleBrand(b?.key)"
            :title="b?.label || ''"
          >
            <span class="mlf-row-name">{{ b?.label || "Sin marca" }}</span>
            <span class="mlf-row-count">{{ typeof b?.count === "number" ? b.count : "" }}</span>
          </button>
        </div>

        <button
          v-if="brands.length > brandFold"
          class="mlf-more"
          type="button"
          :disabled="loading"
          @click="showMoreBrands = !showMoreBrands"
        >
          {{ showMoreBrands ? "Mostrar menos" : "Mostrar más" }}
        </button>
      </section>

      <!-- ✅ MODELO (LISTA COMO ML) -->
      <section v-if="models?.length" class="mlf-sec">
        <div class="mlf-title">Modelo</div>

        <div class="mlf-list">
          <button
            class="mlf-row"
            :class="{ on: !modelLocal }"
            type="button"
            :disabled="loading"
            @click="setModel('')"
          >
            <span class="mlf-row-name">Ver todos</span>
            <span class="mlf-row-count">{{ modelsCountTotal }}</span>
          </button>

          <button
            v-for="m in visibleModels"
            :key="String(m?.key)"
            class="mlf-row"
            :class="{ on: isModelOn(m?.key) }"
            type="button"
            :disabled="loading"
            @click="setModel(String(m?.key))"
            :title="m?.label || ''"
          >
            <span class="mlf-row-name">{{ m?.label || m?.key || "Sin modelo" }}</span>
            <span class="mlf-row-count">{{ typeof m?.count === "number" ? m.count : "" }}</span>
          </button>
        </div>

        <button
          v-if="models.length > modelFold"
          class="mlf-more"
          type="button"
          :disabled="loading"
          @click="showMoreModels = !showMoreModels"
        >
          {{ showMoreModels ? "Mostrar menos" : "Mostrar más" }}
        </button>
      </section>

      <!-- CAPACIDAD -->
      <section class="mlf-sec">
        <div class="mlf-title">Capacidad en volumen</div>

        <div class="mlf-minmax">
          <input
            class="mlf-mm"
            inputmode="numeric"
            placeholder="Mínimo"
            aria-label="Capacidad mínima"
            :value="String(volumeMinLocal ?? '')"
            :disabled="loading"
            @input="volumeMinLocal = $event.target.value"
          />
          <span class="mlf-sep">a</span>
          <input
            class="mlf-mm"
            inputmode="numeric"
            placeholder="Máximo"
            aria-label="Capacidad máxima"
            :value="String(volumeMaxLocal ?? '')"
            :disabled="loading"
            @input="volumeMaxLocal = $event.target.value"
          />
          <button class="mlf-go" type="button" :disabled="loading" @click="applyVolume" aria-label="Aplicar capacidad">
            <span class="mlf-go-ico">›</span>
          </button>
        </div>

        <div class="mlf-muted">Ej: 600</div>
      </section>

      <div class="mlf-bottom">
        <button class="mlf-reset" type="button" :disabled="loading" @click="emit('clearAll')">
          LIMPIAR FILTROS
        </button>
      </div>
    </div>
  </aside>
</template>

<script setup>
import { computed, ref, watch } from "vue";

const props = defineProps({
  loading: { type: Boolean, default: false },

  subcats: { type: Array, default: () => [] },
  selectedSubId: { type: [Number, String, null], default: null },

  brands: { type: Array, default: () => [] },
  selectedBrands: { type: Array, default: () => [] },

  models: { type: Array, default: () => [] },
  model: { type: String, default: "" },

  volumeMin: { type: [Number, String, null], default: null },
  volumeMax: { type: [Number, String, null], default: null },
});

/**
 * ✅ IMPORTANTÍSIMO:
 * Estos nombres coinciden con tu ShopCategory.vue:
 * @selectSub, @clearAll, @update:selectedBrands, @update:model, @update:volume
 */
const emit = defineEmits([
  "selectSub",
  "clearAll",
  "update:selectedBrands",
  "update:model",
  "update:volume",
]);

/* ===== Marca ===== */
const brandFold = 9;
const showMoreBrands = ref(false);

const visibleBrands = computed(() => {
  const arr = Array.isArray(props.brands) ? props.brands : [];
  return showMoreBrands.value ? arr : arr.slice(0, brandFold);
});

function isBrandOn(key) {
  const k = String(key ?? "");
  return (props.selectedBrands || []).map(String).includes(k);
}

function toggleBrand(key) {
  const k = String(key ?? "");
  const set = new Set((props.selectedBrands || []).map(String));
  if (set.has(k)) set.delete(k);
  else set.add(k);
  emit("update:selectedBrands", Array.from(set));
}

/* ===== Modelo (lista) ===== */
const modelFold = 9;
const showMoreModels = ref(false);

const visibleModels = computed(() => {
  const arr = Array.isArray(props.models) ? props.models : [];
  return showMoreModels.value ? arr : arr.slice(0, modelFold);
});

const modelLocal = ref(String(props.model || ""));
watch(
  () => props.model,
  (v) => {
    const nv = String(v || "");
    if (nv !== modelLocal.value) modelLocal.value = nv;
  }
);

function isModelOn(key) {
  const k = String(key ?? "");
  return String(modelLocal.value || "") === k;
}

function setModel(v) {
  modelLocal.value = String(v || "");
  emit("update:model", modelLocal.value);
}

const modelsCountTotal = computed(() => {
  const arr = Array.isArray(props.models) ? props.models : [];
  let sum = 0;
  for (const m of arr) sum += Number(m?.count || 0);
  return sum > 0 ? sum : "";
});

/* ===== Volumen ===== */
const volumeMinLocal = ref(props.volumeMin ?? "");
const volumeMaxLocal = ref(props.volumeMax ?? "");

watch(() => props.volumeMin, (v) => (volumeMinLocal.value = v ?? ""));
watch(() => props.volumeMax, (v) => (volumeMaxLocal.value = v ?? ""));

function applyVolume() {
  const minStr = String(volumeMinLocal.value ?? "").trim();
  const maxStr = String(volumeMaxLocal.value ?? "").trim();

  const min = minStr === "" ? null : Number(minStr);
  const max = maxStr === "" ? null : Number(maxStr);

  emit("update:volume", {
    min: Number.isFinite(min) ? min : null,
    max: Number.isFinite(max) ? max : null,
  });
}
</script>

<style scoped>
.mlf { width: 100%; }

.mlf-card{
  background:#fff;border-radius:14px;border:1px solid rgba(0,0,0,.08);
  box-shadow:0 1px 2px rgba(0,0,0,.04);padding:14px 12px;
}
.mlf-sec + .mlf-sec{ margin-top:16px; }

.mlf-title{
  font-weight: 600;font-size: var(--a11y-fs-body, 15px);color:#111;margin-bottom:10px;
}
.mlf-list{ display:grid; gap:6px; }

.mlf-item{
  border:0;background:transparent;text-align:left;
  min-height: var(--a11y-toque, 44px);
  padding:9px 10px;border-radius:10px;cursor:pointer;
  font-size: var(--a11y-fs-body, 15px);color:#1a1a1a;
}
.mlf-item:hover{ background:#f5f5f5; }
.mlf-item.on{ background:#efefef; font-weight: 600; }
.mlf-name{ overflow:hidden;text-overflow:ellipsis;white-space:nowrap; }

.mlf-row{
  border:0;background:transparent;width:100%;
  min-height: var(--a11y-toque, 44px);
  padding:8px 10px;border-radius:10px;cursor:pointer;
  display:flex;align-items:center;justify-content:space-between;gap:10px;
  font-size: var(--a11y-fs-body, 15px);color:#1a1a1a;
}
.mlf-row:hover{ background:#f5f5f5; }
.mlf-row.on{ background:#efefef; font-weight: 600; }
.mlf-row-name{ overflow:hidden;text-overflow:ellipsis;white-space:nowrap; }
.mlf-row-count{ color: var(--a11y-gris, #5f6368); font-size: var(--a11y-fs-sec, 14px); flex:0 0 auto; }

.mlf-more{
  margin-top:6px;border:0;background:transparent;color:rgb(var(--v-theme-primary));
  font-size: var(--a11y-fs-sec, 14px);
  min-height: var(--a11y-toque, 44px);
  font-weight: 500;cursor:pointer;padding:2px 2px;text-align:left;
}

.mlf-minmax{
  display:grid;grid-template-columns:1fr auto 1fr auto;gap:8px;align-items:center;
}
.mlf-mm{
  width:100%;border:1px solid #8a8f96;background:#fff;border-radius:10px;
  min-height: var(--a11y-toque, 44px);
  padding:10px 12px;font-size: var(--a11y-fs-body, 15px);outline:none;min-width:0;
}
.mlf-mm:focus{ border-color: rgb(var(--v-theme-primary)); }
.mlf-sep{ color: var(--a11y-gris, #5f6368); font-size: var(--a11y-fs-sec, 14px); }
.mlf-go{
  width: var(--a11y-toque, 44px);height: var(--a11y-toque, 44px);border-radius:999px;border:1px solid #8a8f96;
  background:#fff;cursor:pointer;display:grid;place-items:center;
}
.mlf-go-ico{ font-size:20px;line-height:1;margin-top:-1px; }

.mlf-muted{ margin-top:8px;font-size: var(--a11y-fs-min, 13px);color: var(--a11y-gris, #5f6368); }

.mlf-bottom{ margin-top:16px; }
.mlf-reset{
  width:100%;border:0;background:transparent;padding:10px 0;cursor:pointer;
  min-height: var(--a11y-toque, 44px);font-size: var(--a11y-fs-sec, 14px);
  font-weight: 500;letter-spacing:.4px;color:#111;text-transform:uppercase;
}
</style>
