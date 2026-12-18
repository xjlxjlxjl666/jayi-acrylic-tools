/**
 * @jayi/acrylic-core
 * Framework-agnostic calculation core shared by every UI of the
 * Jayi Acrylic Trade Toolkit (vanilla web, React, Vue 2, Vue 3, Flutter, desktop).
 *
 * All functions are pure, side-effect free and unit-explicit in their names.
 *
 * Developed by the JayiAcrylicGames team.
 * https://jayiacrylicgames.com
 */

/** Density of cast PMMA acrylic sheet in g/cm3. Extruded sheet is close to 1.18. */
export const ACRYLIC_DENSITY_G_CM3 = 1.19;

/** Density range considered plausible for acrylic sheet, used by the UI hint. */
export const ACRYLIC_DENSITY_MIN = 1.15;
export const ACRYLIC_DENSITY_MAX = 1.22;

/**
 * Usable cargo volume and typical payload per container type.
 * Values are planning figures, not carrier guarantees.
 */
export const CONTAINERS = {
  '20GP': { label: '20GP', usableCbm: 28, payloadKg: 26000 },
  '40GP': { label: '40GP', usableCbm: 58, payloadKg: 26000 },
  '40HQ': { label: '40HQ', usableCbm: 68, payloadKg: 26000 }
};

export const CONTAINER_OPTIONS = Object.keys(CONTAINERS).map((key) => ({
  value: key,
  label: `${key} (${CONTAINERS[key].usableCbm} CBM)`
}));

/** Round to a fixed number of decimals without string coercion surprises. */
export function round(value, decimals = 2) {
  if (!Number.isFinite(value)) return 0;
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

function num(value, fallback = 0) {
  const parsed = typeof value === 'number' ? value : parseFloat(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function clampNonNegative(value) {
  return Math.max(0, num(value));
}

/**
 * Volume and weight of acrylic parts.
 * Volume per part (cm3) = (L/10) * (W/10) * (T/10)
 * Weight per part (g)   = volume * density
 */
export function partWeight({
  lengthMm = 0,
  widthMm = 0,
  thicknessMm = 0,
  quantity = 1,
  density = ACRYLIC_DENSITY_G_CM3
} = {}) {
  const L = clampNonNegative(lengthMm);
  const W = clampNonNegative(widthMm);
  const T = clampNonNegative(thicknessMm);
  const qty = clampNonNegative(quantity);
  const d = num(density, ACRYLIC_DENSITY_G_CM3) || ACRYLIC_DENSITY_G_CM3;

  const volumeCm3 = (L / 10) * (W / 10) * (T / 10);
  const unitWeightG = volumeCm3 * d;
  const totalWeightKg = (unitWeightG * qty) / 1000;

  return {
    volumeCm3: round(volumeCm3, 3),
    unitWeightG: round(unitWeightG, 3),
    totalWeightKg: round(totalWeightKg, 4),
    density: d,
    quantity: qty
  };
}

/** Material cost in USD from geometry, quantity, density and price per kilogram. */
export function materialCost({
  lengthMm = 0,
  widthMm = 0,
  thicknessMm = 0,
  quantity = 1,
  density = ACRYLIC_DENSITY_G_CM3,
  pricePerKg = 0
} = {}) {
  const weight = partWeight({ lengthMm, widthMm, thicknessMm, quantity, density });
  const price = clampNonNegative(pricePerKg);
  const totalCostUsd = weight.totalWeightKg * price;
  const costPerPartUsd = weight.quantity > 0 ? totalCostUsd / weight.quantity : 0;

  return {
    ...weight,
    pricePerKg: price,
    materialCostUsd: round(totalCostUsd, 4),
    materialCostPerPartUsd: round(costPerPartUsd, 6)
  };
}

/**
 * FOB quotation build-up.
 * cost per part = (material + processing + packaging) * (1 + waste%)
 * FOB per part  = cost per part * (1 + margin%)
 */
export function quote({
  materialPerPart = 0,
  processingPerPart = 0,
  packagingPerPart = 0,
  wastePercent = 0,
  marginPercent = 0,
  quantity = 0
} = {}) {
  const mat = clampNonNegative(materialPerPart);
  const proc = clampNonNegative(processingPerPart);
  const pack = clampNonNegative(packagingPerPart);
  const waste = clampNonNegative(wastePercent);
  const margin = clampNonNegative(marginPercent);
  const qty = clampNonNegative(quantity);

  const costPerPart = (mat + proc + pack) * (1 + waste / 100);
  const fobPricePerPart = costPerPart * (1 + margin / 100);
  const orderValue = fobPricePerPart * qty;
  const grossProfit = (fobPricePerPart - costPerPart) * qty;
  const grossMarginPercent = fobPricePerPart > 0
    ? ((fobPricePerPart - costPerPart) / fobPricePerPart) * 100
    : 0;

  return {
    costPerPart: round(costPerPart, 6),
    fobPricePerPart: round(fobPricePerPart, 6),
    orderValue: round(orderValue, 2),
    grossProfit: round(grossProfit, 2),
    grossMarginPercent: round(grossMarginPercent, 2),
    quantity: qty
  };
}

/**
 * Volume based container loading estimate.
 * carton CBM = L * W * H / 1,000,000 (cm)
 */
export function containerLoad({
  cartonLengthCm = 0,
  cartonWidthCm = 0,
  cartonHeightCm = 0,
  piecesPerCarton = 0,
  container = '40HQ',
  weightPerPartG = 0
} = {}) {
  const key = CONTAINERS[container] ? container : '40HQ';
  const capacity = CONTAINERS[key];
  const cbm = (clampNonNegative(cartonLengthCm) * clampNonNegative(cartonWidthCm) * clampNonNegative(cartonHeightCm)) / 1000000;
  const perCarton = clampNonNegative(piecesPerCarton);
  const cartons = cbm > 0 ? Math.floor(capacity.usableCbm / cbm) : 0;
  const totalPieces = cartons * perCarton;
  const cargoTons = (totalPieces * clampNonNegative(weightPerPartG)) / 1000000;
  const usedCbm = cbm * cartons;

  return {
    container: key,
    cartonCbm: round(cbm, 5),
    cartons,
    totalPieces,
    cargoTons: round(cargoTons, 3),
    usedCbm: round(usedCbm, 2),
    capacityCbm: capacity.usableCbm,
    utilisationPercent: capacity.usableCbm > 0 ? round((usedCbm / capacity.usableCbm) * 100, 1) : 0,
    overload: cargoTons * 1000 > capacity.payloadKg,
    payloadKg: capacity.payloadKg
  };
}

export const mmToInch = (mm) => num(mm) / 25.4;
export const inchToMm = (inch) => num(inch) * 25.4;
export const kgToLb = (kg) => num(kg) * 2.2046226218;
export const lbToKg = (lb) => num(lb) / 2.2046226218;
export const cbmToCuFt = (cbm) => num(cbm) * 35.3146667215;
export const cuFtToCbm = (cuft) => num(cuft) / 35.3146667215;

/** Density sanity hint used by the UIs. Returns an empty string when in range. */
export function densityHint(density) {
  const d = num(density);
  if (d === 0) return '';
  if (d < ACRYLIC_DENSITY_MIN || d > ACRYLIC_DENSITY_MAX) {
    return 'Note: cast PMMA is usually 1.19-1.20 g/cm3, extruded sheet close to 1.18.';
  }
  return '';
}

export default {
  ACRYLIC_DENSITY_G_CM3,
  CONTAINERS,
  CONTAINER_OPTIONS,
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
  densityHint,
  round
};
