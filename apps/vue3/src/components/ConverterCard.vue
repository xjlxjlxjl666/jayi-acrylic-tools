<script setup>
import { ref } from 'vue';
import {
  mmToInch,
  inchToMm,
  kgToLb,
  lbToKg,
  cbmToCuFt,
  cuFtToCbm,
  round
} from '@jayi/acrylic-core';

const lengthMm = ref('');
const lengthIn = ref('');
const weightKg = ref('');
const weightLb = ref('');
const volumeCbm = ref('');
const volumeCft = ref('');

function convert(value, fn) {
  const n = parseFloat(value);
  return Number.isFinite(n) ? String(round(fn(n), 6)) : '';
}

function fromMm() { lengthIn.value = convert(lengthMm.value, mmToInch); }
function fromInch() { lengthMm.value = convert(lengthIn.value, inchToMm); }
function fromKg() { weightLb.value = convert(weightKg.value, kgToLb); }
function fromLb() { weightKg.value = convert(weightLb.value, lbToKg); }
function fromCbm() { volumeCft.value = convert(volumeCbm.value, cbmToCuFt); }
function fromCft() { volumeCbm.value = convert(volumeCft.value, cuFtToCbm); }
</script>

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
