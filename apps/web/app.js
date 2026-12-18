/**
 * Vanilla web front end for the Jayi Acrylic Trade Toolkit.
 * All maths lives in @jayi/acrylic-core so every build stays in sync.
 *
 * Developed by the JayiAcrylicGames team - https://jayiacrylicgames.com
 */
import {
  materialCost,
  quote,
  containerLoad,
  densityHint,
  mmToInch,
  inchToMm,
  kgToLb,
  lbToKg,
  cbmToCuFt,
  cuFtToCbm,
  CONTAINER_OPTIONS
} from '../../packages/core/src/index.js';

const $ = (id) => document.getElementById(id);

function num(id) {
  const el = $(id);
  if (!el) return 0;
  const v = parseFloat(el.value);
  return Number.isFinite(v) ? v : 0;
}

function fmt(value, digits) {
  if (!Number.isFinite(value)) return '-';
  return value.toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  });
}

function paint(id, value, digits, unit) {
  const el = $(id);
  if (!el) return;
  el.innerHTML = `${fmt(value, digits)}<small>${unit}</small>`;
}

/* ---------- 01 weight and material cost ---------- */
function calcWeight() {
  const r = materialCost({
    lengthMm: num('w-l'),
    widthMm: num('w-w'),
    thicknessMm: num('w-t'),
    quantity: num('w-q'),
    density: num('w-d'),
    pricePerKg: num('w-p')
  });
  paint('o-vol', r.volumeCm3, 2, ' cm\u00B3');
  paint('o-unitg', r.unitWeightG, 2, ' g');
  paint('o-totkg', r.totalWeightKg, 3, ' kg');
  paint('o-matcost', r.materialCostUsd, 2, ' USD');
  paint('o-matunit', r.materialCostPerPartUsd, 3, ' USD');
  $('w-warn').textContent = densityHint(num('w-d'));
}

/* ---------- 02 quotation ---------- */
function calcQuote() {
  const r = quote({
    materialPerPart: num('q-mat'),
    processingPerPart: num('q-proc'),
    packagingPerPart: num('q-pack'),
    wastePercent: num('q-waste'),
    marginPercent: num('q-margin'),
    quantity: num('q-qty')
  });
  paint('o-cost', r.costPerPart, 3, ' USD');
  paint('o-fob', r.fobPricePerPart, 3, ' USD');
  paint('o-order', r.orderValue, 2, ' USD');
  paint('o-profit', r.grossProfit, 2, ' USD');
}

/* ---------- 03 container ---------- */
function calcContainer() {
  const r = containerLoad({
    cartonLengthCm: num('c-l'),
    cartonWidthCm: num('c-w'),
    cartonHeightCm: num('c-h'),
    piecesPerCarton: num('c-n'),
    container: $('c-type').value,
    weightPerPartG: num('c-pw')
  });
  paint('o-cbm', r.cartonCbm, 4, ' CBM');
  paint('o-cartons', r.cartons, 0, ' ctns');
  paint('o-pieces', r.totalPieces, 0, ' pcs');
  paint('o-cargo', r.cargoTons, 2, ' t');

  const parts = [];
  if (r.cartonCbm > 0) {
    parts.push(`Space utilisation: ${fmt(r.usedCbm, 1)} of ${r.capacityCbm} CBM (${fmt(r.utilisationPercent, 1)}%).`);
  }
  if (r.overload) {
    parts.push('Estimated cargo weight is above the typical payload for this container - check with your forwarder.');
  }
  $('c-warn').textContent = parts.join(' ');
}

/* ---------- 04 unit converter ---------- */
function bindPair(aId, bId, forward, backward) {
  const a = $(aId);
  const b = $(bId);
  let lock = false;

  a.addEventListener('input', () => {
    if (lock) return;
    lock = true;
    const v = parseFloat(a.value);
    b.value = Number.isFinite(v) ? String(Number(forward(v).toFixed(6))) : '';
    lock = false;
  });

  b.addEventListener('input', () => {
    if (lock) return;
    lock = true;
    const v = parseFloat(b.value);
    a.value = Number.isFinite(v) ? String(Number(backward(v).toFixed(6))) : '';
    lock = false;
  });
}

function boot() {
  const select = $('c-type');
  CONTAINER_OPTIONS.forEach((option) => {
    const el = document.createElement('option');
    el.value = option.value;
    el.textContent = option.label;
    if (option.value === '40HQ') el.selected = true;
    select.appendChild(el);
  });

  const inputs = [
    'w-l', 'w-w', 'w-t', 'w-q', 'w-d', 'w-p',
    'q-mat', 'q-proc', 'q-pack', 'q-waste', 'q-margin', 'q-qty',
    'c-l', 'c-w', 'c-h', 'c-n', 'c-pw'
  ];
  inputs.forEach((id) => {
    const el = $(id);
    if (el) {
      el.addEventListener('input', () => {
        calcWeight();
        calcQuote();
        calcContainer();
      });
    }
  });
  select.addEventListener('change', calcContainer);

  bindPair('u-mm', 'u-in', mmToInch, inchToMm);
  bindPair('u-kg', 'u-lb', kgToLb, lbToKg);
  bindPair('u-cbm', 'u-cft', cbmToCuFt, cuFtToCbm);

  calcWeight();
  calcQuote();
  calcContainer();
}

boot();
