import test from 'node:test';
import assert from 'node:assert/strict';
import {
  partWeight,
  materialCost,
  quote,
  containerLoad,
  mmToInch,
  inchToMm,
  kgToLb,
  lbToKg,
  cbmToCuFt,
  cuFtToCbm,
  round
} from '../src/index.js';

const close = (actual, expected, tolerance = 0.001) => {
  assert.ok(Math.abs(actual - expected) <= tolerance, `expected ${expected}, got ${actual}`);
};

test('partWeight: 120 x 60 x 5 mm acrylic part', () => {
  const r = partWeight({ lengthMm: 120, widthMm: 60, thicknessMm: 5, quantity: 1000 });
  close(r.volumeCm3, 36, 0.0001);
  close(r.unitWeightG, 42.84, 0.0001);
  close(r.totalWeightKg, 42.84, 0.0001);
});

test('partWeight: zero input is safe', () => {
  const r = partWeight({});
  assert.equal(r.volumeCm3, 0);
  assert.equal(r.unitWeightG, 0);
  assert.equal(r.totalWeightKg, 0);
});

test('partWeight: negative input is clamped to zero', () => {
  const r = partWeight({ lengthMm: -10, widthMm: 60, thicknessMm: 5, quantity: 1 });
  assert.equal(r.volumeCm3, 0);
});

test('partWeight: falls back to cast acrylic density', () => {
  const r = partWeight({ lengthMm: 100, widthMm: 100, thicknessMm: 10, density: 0 });
  close(r.unitWeightG, 119, 0.0001);
});

test('materialCost: 42.84 kg at 3.2 USD/kg', () => {
  const r = materialCost({
    lengthMm: 120, widthMm: 60, thicknessMm: 5, quantity: 1000, pricePerKg: 3.2
  });
  close(r.materialCostUsd, 137.088, 0.001);
  close(r.materialCostPerPartUsd, 0.137088, 0.000001);
});

test('quote: 0.45 + 0.35 + 0.18 with 5% waste and 22% margin', () => {
  const r = quote({
    materialPerPart: 0.45, processingPerPart: 0.35, packagingPerPart: 0.18,
    wastePercent: 5, marginPercent: 22, quantity: 1000
  });
  close(r.costPerPart, 1.029, 0.000001);
  close(r.fobPricePerPart, 1.25538, 0.00001);
  close(r.orderValue, 1255.38, 0.01);
  close(r.grossProfit, 226.38, 0.01);
  close(r.grossMarginPercent, 18.03, 0.01);
});

test('quote: zero margin means price equals cost', () => {
  const r = quote({ materialPerPart: 1, processingPerPart: 0, packagingPerPart: 0, wastePercent: 0, marginPercent: 0, quantity: 10 });
  assert.equal(r.fobPricePerPart, 1);
  assert.equal(r.grossProfit, 0);
});

test('containerLoad: 40x30x25 cm carton in 40HQ', () => {
  const r = containerLoad({
    cartonLengthCm: 40, cartonWidthCm: 30, cartonHeightCm: 25,
    piecesPerCarton: 20, container: '40HQ', weightPerPartG: 42.84
  });
  close(r.cartonCbm, 0.03, 0.000001);
  assert.equal(r.cartons, 2266);
  assert.equal(r.totalPieces, 45320);
  close(r.cargoTons, 1.941, 0.01);
  assert.equal(r.overload, false);
});

test('containerLoad: 20GP capacity is lower than 40HQ', () => {
  const base = { cartonLengthCm: 40, cartonWidthCm: 30, cartonHeightCm: 25, piecesPerCarton: 20 };
  const small = containerLoad({ ...base, container: '20GP' });
  const big = containerLoad({ ...base, container: '40HQ' });
  assert.ok(small.cartons < big.cartons);
  assert.equal(small.container, '20GP');
});

test('containerLoad: unknown container falls back to 40HQ', () => {
  const r = containerLoad({ cartonLengthCm: 40, cartonWidthCm: 30, cartonHeightCm: 25, piecesPerCarton: 1, container: '99XX' });
  assert.equal(r.container, '40HQ');
});

test('containerLoad: overweight flag triggers above payload', () => {
  const r = containerLoad({
    cartonLengthCm: 10, cartonWidthCm: 10, cartonHeightCm: 10,
    piecesPerCarton: 1000, container: '40HQ', weightPerPartG: 1000
  });
  assert.equal(r.overload, true);
});

test('unit conversions round-trip', () => {
  close(inchToMm(mmToInch(25.4)), 25.4, 0.000001);
  close(lbToKg(kgToLb(10)), 10, 0.000001);
  close(cuFtToCbm(cbmToCuFt(1)), 1, 0.000001);
  close(mmToInch(25.4), 1, 0.000001);
  close(cbmToCuFt(1), 35.3147, 0.0001);
});

test('round handles non finite input', () => {
  assert.equal(round(NaN), 0);
  assert.equal(round(undefined), 0);
  assert.equal(round(1.005, 2), 1.01);
});
