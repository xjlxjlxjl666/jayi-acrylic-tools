<script setup>
import { ref, computed } from 'vue';
import { quote } from '@jayi/acrylic-core';
import { fmt, toNumber } from '../format.js';

const form = ref({
  material: '0.45',
  processing: '0.35',
  packaging: '0.18',
  waste: '5',
  margin: '22',
  quantity: '1000'
});

const result = computed(() => quote({
  materialPerPart: toNumber(form.value.material),
  processingPerPart: toNumber(form.value.processing),
  packagingPerPart: toNumber(form.value.packaging),
  wastePercent: toNumber(form.value.waste),
  marginPercent: toNumber(form.value.margin),
  quantity: toNumber(form.value.quantity)
}));
</script>

<template>
  <section class="card">
    <h2><span class="n">02</span> FOB quotation builder</h2>
    <p class="hint">
      Cost / part = (material + processing + packaging) &times; (1 + waste). FOB / part adds the
      target margin.
    </p>

    <div class="field-grid">
      <div><label>Material / part (USD)</label><input v-model="form.material" type="number" min="0" step="0.01"></div>
      <div><label>Processing / part (USD)</label><input v-model="form.processing" type="number" min="0" step="0.01"></div>
      <div><label>Packaging / part (USD)</label><input v-model="form.packaging" type="number" min="0" step="0.01"></div>
      <div><label>Waste and scrap (%)</label><input v-model="form.waste" type="number" min="0" step="0.5"></div>
      <div><label>Target margin (%)</label><input v-model="form.margin" type="number" min="0" step="0.5"></div>
      <div><label>Order quantity (pcs)</label><input v-model="form.quantity" type="number" min="0" step="1"></div>
    </div>

    <div class="out">
      <div><span class="k">Cost / part</span><span class="v">{{ fmt(result.costPerPart, 3) }}<small> USD</small></span></div>
      <div><span class="k">FOB price / part</span><span class="v">{{ fmt(result.fobPricePerPart, 3) }}<small> USD</small></span></div>
      <div><span class="k">Order value</span><span class="v">{{ fmt(result.orderValue, 2) }}<small> USD</small></span></div>
      <div><span class="k">Gross profit</span><span class="v">{{ fmt(result.grossProfit, 2) }}<small> USD</small></span></div>
    </div>

    <p class="warn">
      <template v-if="result.grossMarginPercent > 0">
        Gross margin on FOB price: {{ fmt(result.grossMarginPercent, 1) }}%.
      </template>
    </p>
  </section>
</template>
