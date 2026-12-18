import 'package:flutter_test/flutter_test.dart';
import 'package:jayi_acrylic_toolkit/core.dart';

void main() {
  test('part weight uses volume times density', () {
    final result = partWeight(lengthMm: 120, widthMm: 60, thicknessMm: 5, quantity: 1000);
    // 12 x 6 x 0.5 = 36 cm3, x 1.19 = 42.84 g
    expect(result.volumeCm3, closeTo(36, 0.001));
    expect(result.unitWeightG, closeTo(42.84, 0.01));
    expect(result.totalWeightKg, closeTo(42.84, 0.01));
  });

  test('material cost multiplies total weight by price', () {
    final result = materialCost(lengthMm: 120, widthMm: 60, thicknessMm: 5, quantity: 1000, pricePerKg: 3.2);
    expect(result.materialCostUsd, closeTo(137.088, 0.01));
  });

  test('quote applies waste before margin', () {
    final result = quote(
      materialPerPart: 1,
      processingPerPart: 1,
      packagingPerPart: 0,
      wastePercent: 10,
      marginPercent: 25,
      quantity: 100,
    );
    expect(result.costPerPart, closeTo(2.2, 0.0001));
    expect(result.fobPricePerPart, closeTo(2.75, 0.0001));
    expect(result.orderValue, closeTo(275, 0.01));
  });

  test('container load floors cartons to full cartons', () {
    final result = containerLoad(
      cartonLengthCm: 40,
      cartonWidthCm: 30,
      cartonHeightCm: 25,
      piecesPerCarton: 20,
      container: '40HQ',
      weightPerPartG: 100,
    );
    // 0.03 CBM per carton, 68 / 0.03 = 2266 cartons
    expect(result.cartonCbm, closeTo(0.03, 0.00001));
    expect(result.cartons, 2266);
    expect(result.totalPieces, 45320);
    expect(result.overload, isFalse);
  });

  test('unit conversions round-trip', () {
    expect(inchToMm(mmToInch(25.4)), closeTo(25.4, 0.000001));
    expect(lbToKg(kgToLb(10)), closeTo(10, 0.000001));
    expect(cuFtToCbm(cbmToCuFt(1)), closeTo(1, 0.000001));
  });

  test('density hint only fires outside the plausible range', () {
    expect(densityHint(1.19), isEmpty);
    expect(densityHint(1.05), isNotEmpty);
  });
}
