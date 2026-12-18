<template>
  <section class="card">
    <h2><span class="n">04</span> Unit converter</h2>
    <p class="hint">Type in either field and the other side updates.</p>

    <div class="conv">
      <div>
        <label>Length</label>
        <div class="row">
          <input v-model="lengthMm" type="number" step="0.01" placeholder="mm" @input="fromMm">
          <span>mm</span>
        </div>
        <div class="row" style="margin-top:8px">
          <input v-model="lengthIn" type="number" step="0.001" placeholder="inch" @input="fromInch">
          <span>in</span>
        </div>
      </div>
      <div>
        <label>Weight</label>
        <div class="row">
          <input v-model="weightKg" type="number" step="0.001" placeholder="kg" @input="fromKg">
          <span>kg</span>
        </div>
        <div class="row" style="margin-top:8px">
          <input v-model="weightLb" type="number" step="0.001" placeholder="lb" @input="fromLb">
          <span>lb</span>
        </div>
      </div>
      <div>
        <label>Volume</label>
        <div class="row">
          <input v-model="volumeCbm" type="number" step="0.0001" placeholder="CBM" @input="fromCbm">
          <span>CBM</span>
        </div>
        <div class="row" style="margin-top:8px">
          <input v-model="volumeCft" type="number" step="0.01" placeholder="cu ft" @input="fromCft">
          <span>ft&sup3;</span>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import {
  mmToInch,
  inchToMm,
  kgToLb,
  lbToKg,
  cbmToCuFt,
  cuFtToCbm,
  round
} from '@jayi/acrylic-core';

export default {
  name: 'ConverterCard',
  data() {
    return {
      lengthMm: '',
      lengthIn: '',
      weightKg: '',
      weightLb: '',
      volumeCbm: '',
      volumeCft: ''
    };
  },
  methods: {
    convert(value, fn) {
      const n = parseFloat(value);
      return Number.isFinite(n) ? String(round(fn(n), 6)) : '';
    },
    fromMm() { this.lengthIn = this.convert(this.lengthMm, mmToInch); },
    fromInch() { this.lengthMm = this.convert(this.lengthIn, inchToMm); },
    fromKg() { this.weightLb = this.convert(this.weightKg, kgToLb); },
    fromLb() { this.weightKg = this.convert(this.weightLb, lbToKg); },
    fromCbm() { this.volumeCft = this.convert(this.volumeCbm, cbmToCuFt); },
    fromCft() { this.volumeCbm = this.convert(this.volumeCft, cuFtToCbm); }
  }
};
</script>
