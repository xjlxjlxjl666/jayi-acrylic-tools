<template>
  <section class="card">
    <h2><span class="n">03</span> Container loading estimate</h2>
    <p class="hint">Usable capacity used: 20GP &asymp; 28 CBM, 40GP &asymp; 58 CBM, 40HQ &asymp; 68 CBM.</p>

    <div class="field-grid">
      <div><label>Carton L (cm)</label><input v-model="form.length" type="number" min="0" step="0.1"></div>
      <div><label>Carton W (cm)</label><input v-model="form.width" type="number" min="0" step="0.1"></div>
      <div><label>Carton H (cm)</label><input v-model="form.height" type="number" min="0" step="0.1"></div>
      <div><label>Pieces / carton</label><input v-model="form.pieces" type="number" min="0" step="1"></div>
      <div>
        <label>Container</label>
        <select v-model="form.container">
          <option v-for="option in options" :key="option.value" :value="option.value">
            {{ option.label }}
          </option>
        </select>
      </div>
      <div><label>Weight / part (g, optional)</label><input v-model="form.weight" type="number" min="0" step="0.1"></div>
    </div>

    <div class="out">
      <div><span class="k">Carton volume</span><span class="v">{{ fmt(result.cartonCbm, 4) }}<small> CBM</small></span></div>
      <div><span class="k">Cartons</span><span class="v">{{ fmt(result.cartons, 0) }}<small> ctns</small></span></div>
      <div><span class="k">Total pieces</span><span class="v">{{ fmt(result.totalPieces, 0) }}<small> pcs</small></span></div>
      <div><span class="k">Cargo weight</span><span class="v">{{ fmt(result.cargoTons, 2) }}<small> t</small></span></div>
    </div>

    <p class="warn">{{ notes }}</p>
  </section>
</template>

<script>
import { containerLoad, CONTAINER_OPTIONS } from '@jayi/acrylic-core';
import { fmt, toNumber } from '../format.js';

export default {
  name: 'ContainerCard',
  data() {
    return {
      options: CONTAINER_OPTIONS,
      form: {
        length: '40',
        width: '30',
        height: '25',
        pieces: '20',
        container: '40HQ',
        weight: '0'
      }
    };
  },
  computed: {
    result() {
      return containerLoad({
        cartonLengthCm: toNumber(this.form.length),
        cartonWidthCm: toNumber(this.form.width),
        cartonHeightCm: toNumber(this.form.height),
        piecesPerCarton: toNumber(this.form.pieces),
        container: this.form.container,
        weightPerPartG: toNumber(this.form.weight)
      });
    },
    notes() {
      const list = [];
      const r = this.result;
      if (r.cartonCbm > 0) {
        list.push(`Space utilisation: ${fmt(r.usedCbm, 1)} of ${r.capacityCbm} CBM (${fmt(r.utilisationPercent, 1)}%).`);
      }
      if (r.overload) {
        list.push('Estimated cargo weight is above the typical payload for this container - check with your forwarder.');
      }
      return list.join(' ');
    }
  },
  methods: { fmt }
};
</script>
