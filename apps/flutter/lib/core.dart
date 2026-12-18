/// Framework-agnostic calculation core for the Flutter build.
///
/// Mirrors packages/core (the JavaScript core shared by the web, React and Vue builds) so every
/// build of the toolkit produces identical numbers.
///
/// Developed by the JayiAcrylicGames team - https://jayiacrylicgames.com
library jayi_core;

const double acrylicDensityGCm3 = 1.19;
const double acrylicDensityMin = 1.15;
const double acrylicDensityMax = 1.22;

class ContainerSpec {
  const ContainerSpec(this.key, this.usableCbm, this.payloadKg);
  final String key;
  final double usableCbm;
  final double payloadKg;
}

const List<ContainerSpec> containers = [
  ContainerSpec('20GP', 28, 26000),
  ContainerSpec('40GP', 58, 26000),
  ContainerSpec('40HQ', 68, 26000),
];

double numOf(Object? value, [double fallback = 0]) {
  if (value is num) return value.toDouble();
  final parsed = double.tryParse(value?.toString().trim() ?? '');
  return parsed ?? fallback;
}

double nonNegative(Object? value) => numOf(value) < 0 ? 0 : numOf(value);

double roundTo(double value, [int digits = 2]) {
  final factor = _pow10(digits);
  return (value * factor).round() / factor;
}

double _pow10(int digits) {
  var result = 1.0;
  for (var i = 0; i < digits; i++) {
    result *= 10;
  }
  return result;
}

class WeightResult {
  WeightResult({
    required this.volumeCm3,
    required this.unitWeightG,
    required this.totalWeightKg,
    required this.density,
    required this.quantity,
  });

  final double volumeCm3;
  final double unitWeightG;
  final double totalWeightKg;
  final double density;
  final double quantity;
}

WeightResult partWeight({
  Object? lengthMm,
  Object? widthMm,
  Object? thicknessMm,
  Object? quantity = 1,
  Object? density = acrylicDensityGCm3,
}) {
  final l = nonNegative(lengthMm);
  final w = nonNegative(widthMm);
  final t = nonNegative(thicknessMm);
  final qty = nonNegative(quantity);
  final d = numOf(density, acrylicDensityGCm3) == 0 ? acrylicDensityGCm3 : numOf(density, acrylicDensityGCm3);

  final volumeCm3 = (l / 10) * (w / 10) * (t / 10);
  final unitWeightG = volumeCm3 * d;
  return WeightResult(
    volumeCm3: roundTo(volumeCm3, 3),
    unitWeightG: roundTo(unitWeightG, 3),
    totalWeightKg: roundTo(unitWeightG * qty / 1000, 4),
    density: d,
    quantity: qty,
  );
}

class MaterialCostResult extends WeightResult {
  MaterialCostResult({
    required super.volumeCm3,
    required super.unitWeightG,
    required super.totalWeightKg,
    required super.density,
    required super.quantity,
    required this.materialCostUsd,
    required this.materialCostPerPartUsd,
  });

  final double materialCostUsd;
  final double materialCostPerPartUsd;
}

MaterialCostResult materialCost({
  Object? lengthMm,
  Object? widthMm,
  Object? thicknessMm,
  Object? quantity,
  Object? density,
  Object? pricePerKg,
}) {
  final weight = partWeight(
    lengthMm: lengthMm,
    widthMm: widthMm,
    thicknessMm: thicknessMm,
    quantity: quantity,
    density: density,
  );
  final price = nonNegative(pricePerKg);
  final total = weight.totalWeightKg * price;
  final perPart = weight.quantity > 0 ? total / weight.quantity : 0.0;
  return MaterialCostResult(
    volumeCm3: weight.volumeCm3,
    unitWeightG: weight.unitWeightG,
    totalWeightKg: weight.totalWeightKg,
    density: weight.density,
    quantity: weight.quantity,
    materialCostUsd: roundTo(total, 4),
    materialCostPerPartUsd: roundTo(perPart, 6),
  );
}

class QuoteResult {
  QuoteResult({
    required this.costPerPart,
    required this.fobPricePerPart,
    required this.orderValue,
    required this.grossProfit,
    required this.grossMarginPercent,
  });

  final double costPerPart;
  final double fobPricePerPart;
  final double orderValue;
  final double grossProfit;
  final double grossMarginPercent;
}

QuoteResult quote({
  Object? materialPerPart,
  Object? processingPerPart,
  Object? packagingPerPart,
  Object? wastePercent,
  Object? marginPercent,
  Object? quantity,
}) {
  final mat = nonNegative(materialPerPart);
  final proc = nonNegative(processingPerPart);
  final pack = nonNegative(packagingPerPart);
  final waste = nonNegative(wastePercent);
  final margin = nonNegative(marginPercent);
  final qty = nonNegative(quantity);

  final costPerPart = (mat + proc + pack) * (1 + waste / 100);
  final fob = costPerPart * (1 + margin / 100);
  final orderValue = fob * qty;
  final grossProfit = (fob - costPerPart) * qty;
  return QuoteResult(
    costPerPart: roundTo(costPerPart, 6),
    fobPricePerPart: roundTo(fob, 6),
    orderValue: roundTo(orderValue, 2),
    grossProfit: roundTo(grossProfit, 2),
    grossMarginPercent: fob > 0 ? roundTo((fob - costPerPart) / fob * 100, 2) : 0,
  );
}

class ContainerResult {
  ContainerResult({
    required this.container,
    required this.cartonCbm,
    required this.cartons,
    required this.totalPieces,
    required this.cargoTons,
    required this.usedCbm,
    required this.capacityCbm,
    required this.utilisationPercent,
    required this.overload,
  });

  final String container;
  final double cartonCbm;
  final int cartons;
  final double totalPieces;
  final double cargoTons;
  final double usedCbm;
  final double capacityCbm;
  final double utilisationPercent;
  final bool overload;
}

ContainerResult containerLoad({
  Object? cartonLengthCm,
  Object? cartonWidthCm,
  Object? cartonHeightCm,
  Object? piecesPerCarton,
  String container = '40HQ',
  Object? weightPerPartG,
}) {
  final spec = containers.firstWhere(
    (item) => item.key == container,
    orElse: () => containers.last,
  );
  final cbm = (nonNegative(cartonLengthCm) * nonNegative(cartonWidthCm) * nonNegative(cartonHeightCm)) / 1000000;
  final perCarton = nonNegative(piecesPerCarton);
  final cartons = cbm > 0 ? (spec.usableCbm / cbm).floor() : 0;
  final totalPieces = cartons * perCarton;
  final cargoTons = totalPieces * nonNegative(weightPerPartG) / 1000000;
  final usedCbm = cbm * cartons;
  return ContainerResult(
    container: spec.key,
    cartonCbm: roundTo(cbm, 5),
    cartons: cartons,
    totalPieces: totalPieces,
    cargoTons: roundTo(cargoTons, 3),
    usedCbm: roundTo(usedCbm, 2),
    capacityCbm: spec.usableCbm,
    utilisationPercent: spec.usableCbm > 0 ? roundTo(usedCbm / spec.usableCbm * 100, 1) : 0,
    overload: cargoTons * 1000 > spec.payloadKg,
  );
}

double mmToInch(Object? mm) => numOf(mm) / 25.4;
double inchToMm(Object? inch) => numOf(inch) * 25.4;
double kgToLb(Object? kg) => numOf(kg) * 2.2046226218;
double lbToKg(Object? lb) => numOf(lb) / 2.2046226218;
double cbmToCuFt(Object? cbm) => numOf(cbm) * 35.3146667215;
double cuFtToCbm(Object? cuft) => numOf(cuft) / 35.3146667215;

String densityHint(Object? density) {
  final d = numOf(density);
  if (d == 0) return '';
  if (d < acrylicDensityMin || d > acrylicDensityMax) {
    return 'Note: cast PMMA is usually 1.19-1.20 g/cm3, extruded sheet close to 1.18.';
  }
  return '';
}
