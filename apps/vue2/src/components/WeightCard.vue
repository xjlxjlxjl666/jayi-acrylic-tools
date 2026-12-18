<template>
  <section class="card">
    <h2><span class="n">01</span> Part weight &amp; material cost</h2>
    <p class="hint">
      Volume = L &times; W &times; T. Weight = volume &times; density; cast PMMA is normally
      1.19-1.20 g/cm&sup3;.
    </p>

    <div class="field-grid">
      <div><label>Length (mm)</label><input v-model="form.length" type="number" min="0" step="0.1"></div>
      <div><label>Width (mm)</label><input v-model="form.width" type="number" min="0" step="0.1"></div>
      <div><label>Thickness (mm)</label><input v-model="form.thickness" type="number" min="0" step="0.1"></div>
      <div><label>Quantity (pcs)</label><input v-model="form.quantity" type="number" min="0" step="1"></div>
      <div><label>Density (g/cm&sup3;)</label><input v-model="form.density" type="number" min="0" step="0.01"></div>
      <div><label>Acrylic price (USD/kg)</label><input v-model="form.price" type="number" min="0" step="0.1"></div>
    </div>

    <div class="out">
      <div><span class="k">Volume / part</span><span class="v">{{ fmt(result.volumeCm3, 2) }}<small> cm&sup3;</small></span></div>
      <div><span class="k">Weight / part</span><span class="v">{{ fmt(result.unitWeightG, 2) }}<small> g</small></span></div>
      <div><span class="k">Total weight</span><span class="v">{{ fmt(result.totalWeightKg, 3) }}<small> kg</small></span></div>
      <div><span class="k">Material cost</span><span class="v">{{ fmt(result.materialCostUsd, 2) }}<small> USD</small></span></div>
      <div><span class="k">Material / part</span><span class="v">{{ fmt(result.materialCostPerPartUsd, 3) }}<small> USD</small></span></div>
    </div>

    <p class="warn">{{ hint }}</p>
  </section>
</template>

<script>
import { materialCost, densityHint } from '@jayi/acrylic-core';
import { fmt, toNumber } from '../format.js';

export default {
  name: 'WeightCard',
  data() {
    return {
      form: {
        length: '120',
        width: '60',
        thickness: '5',
        quantity: '1000',
        density: '1.19',
        price: '3.2'
      }
    };
  },
  computed: {
    result() {
      return materialCost({
        lengthMm: toNumber(this.form.length),
        widthMm: toNumber(this.form.width),
        thicknessMm: toNumber(this.form.thickness),
        quantity: toNumber(this.form.quantity),
        density: toNumber(this.form.density),
        pricePerKg: toNumber(this.form.price)
      });
    },
    hint() {
      return densityHint(toNumber(this.form.density));
    }
  },
  methods: { fmt }
};
</script>
