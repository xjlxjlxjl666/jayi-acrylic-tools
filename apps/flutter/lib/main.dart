import 'package:flutter/material.dart';

import 'core.dart';

const String brandSite = 'https://jayiacrylicgames.com';
const String contactMail = 'games@jayiacrylic.com';
const String repoUrl = 'https://github.com/xjlxjlxjl666/jayi-acrylic-tools';

void main() => runApp(const JayiApp());

class JayiApp extends StatelessWidget {
  const JayiApp({super.key});

  @override
  Widget build(BuildContext context) {
    final base = ThemeData.dark(useMaterial3: true);
    return MaterialApp(
      title: 'Acrylic Trade Toolkit',
      debugShowCheckedModeBanner: false,
      theme: base.copyWith(
        scaffoldBackgroundColor: const Color(0xFF0D1117),
        colorScheme: base.colorScheme.copyWith(
          primary: const Color(0xFF4ADE80),
          surface: const Color(0xFF161B22),
        ),
      ),
      home: const ToolkitPage(),
    );
  }
}

class ToolkitPage extends StatefulWidget {
  const ToolkitPage({super.key});

  @override
  State<ToolkitPage> createState() => _ToolkitPageState();
}

class _ToolkitPageState extends State<ToolkitPage> {
  final Map<String, TextEditingController> _f = {};

  static const Map<String, String> _defaults = {
    'wLength': '120',
    'wWidth': '60',
    'wThickness': '5',
    'wQty': '1000',
    'wDensity': '1.19',
    'wPrice': '3.2',
    'qMaterial': '0.45',
    'qProcessing': '0.35',
    'qPackaging': '0.18',
    'qWaste': '5',
    'qMargin': '22',
    'qQty': '1000',
    'cLength': '40',
    'cWidth': '30',
    'cHeight': '25',
    'cPieces': '20',
    'cWeight': '0',
    'uMm': '',
    'uInch': '',
    'uKg': '',
    'uLb': '',
    'uCbm': '',
    'uCft': '',
  };

  String _container = '40HQ';

  @override
  void initState() {
    super.initState();
    _defaults.forEach((key, value) {
      _f[key] = TextEditingController(text: value)..addListener(_refresh);
    });
  }

  void _refresh() => setState(() {});

  void _setPair(String source, String target, double Function(double) convert) {
    final raw = _f[source]!.text.trim();
    final parsed = double.tryParse(raw);
    if (parsed == null || parsed == 0) {
      _f[target]!.text = '';
      return;
    }
    final value = roundTo(convert(parsed), 6);
    final text = value == value.roundToDouble() ? value.toStringAsFixed(0) : value.toString();
    if (_f[target]!.text != text) _f[target]!.text = text;
  }

  @override
  void dispose() {
    for (final controller in _f.values) {
      controller.dispose();
    }
    super.dispose();
  }

  double _v(String key) => numOf(_f[key]!.text);

  String _money(double value, [int digits = 2]) {
    final text = value.toStringAsFixed(digits);
    final parts = text.split('.');
    final buffer = StringBuffer();
    for (var i = 0; i < parts[0].length; i++) {
      if (i > 0 && (parts[0].length - i) % 3 == 0) buffer.write(',');
      buffer.write(parts[0][i]);
    }
    return parts.length > 1 ? '$buffer.${parts[1]}' : buffer.toString();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        backgroundColor: const Color(0xFF161B22),
        title: const Text('Acrylic Trade Toolkit', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
        actions: const [
          Padding(
            padding: EdgeInsets.only(right: 16),
            child: Center(
              child: Text('Flutter build 2.0.0', style: TextStyle(fontSize: 12, color: Color(0xFF8B949E))),
            ),
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(16, 16, 16, 28),
        children: [
          _hero(),
          const SizedBox(height: 14),
          _weightCard(),
          const SizedBox(height: 14),
          _quoteCard(),
          const SizedBox(height: 14),
          _containerCard(),
          const SizedBox(height: 14),
          _converterCard(),
          const SizedBox(height: 18),
          footer(),
        ],
      ),
    );
  }

  Widget _hero() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
          decoration: BoxDecoration(
            color: const Color(0x334ADE80),
            borderRadius: BorderRadius.circular(20),
            border: Border.all(color: const Color(0x554ADE80)),
          ),
          child: const Text('Flutter build - Windows, Android, iOS, web', style: TextStyle(fontSize: 11, color: Color(0xFF4ADE80))),
        ),
        const SizedBox(height: 10),
        const Text('Acrylic Trade Toolkit', style: TextStyle(fontSize: 26, fontWeight: FontWeight.w700)),
        const SizedBox(height: 6),
        const Text(
          'Weight and material cost, FOB quotation, container loading and unit conversion for acrylic '
          'board games and custom acrylic parts.',
          style: TextStyle(fontSize: 13, color: Color(0xFF8B949E), height: 1.5),
        ),
      ],
    );
  }

  Widget card({required String number, required String title, required String hint, required List<Widget> children}) {
    return Container(
      padding: const EdgeInsets.fromLTRB(16, 14, 16, 16),
      decoration: BoxDecoration(
        color: const Color(0xFF161B22),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: const Color(0xFF21262D)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Text(number, style: const TextStyle(fontSize: 12, color: Color(0xFF4ADE80), fontWeight: FontWeight.w700)),
              const SizedBox(width: 8),
              Expanded(
                child: Text(title, style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w600)),
              ),
            ],
          ),
          const SizedBox(height: 4),
          Text(hint, style: const TextStyle(fontSize: 11.5, color: Color(0xFF8B949E), height: 1.45)),
          const SizedBox(height: 12),
          ...children,
        ],
      ),
    );
  }

  Widget field(String key, String label, {bool wide = false}) {
    return SizedBox(
      width: wide ? double.infinity : 150,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(label, style: const TextStyle(fontSize: 11, color: Color(0xFF8B949E))),
          const SizedBox(height: 4),
          SizedBox(
            height: 38,
            child: TextField(
              controller: _f[key],
              style: const TextStyle(fontSize: 13),
              decoration: const InputDecoration(
                isDense: true,
                contentPadding: EdgeInsets.symmetric(horizontal: 10, vertical: 10),
                border: OutlineInputBorder(),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget metrics(List<MapEntry<String, String>> items) {
    return Wrap(
      spacing: 22,
      runSpacing: 10,
      children: items
          .map((item) => Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(item.key, style: const TextStyle(fontSize: 10.5, color: Color(0xFF8B949E))),
                  const SizedBox(height: 2),
                  Text(item.value, style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w600, color: Color(0xFF4ADE80))),
                ],
              ))
          .toList(),
    );
  }

  Widget note(String text) {
    if (text.isEmpty) return const SizedBox(height: 0);
    return Padding(
      padding: const EdgeInsets.only(top: 10),
      child: Text(text, style: const TextStyle(fontSize: 11.5, color: Color(0xFFD29922), height: 1.45)),
    );
  }

  Widget _weightCard() {
    final result = materialCost(
      lengthMm: _v('wLength'),
      widthMm: _v('wWidth'),
      thicknessMm: _v('wThickness'),
      quantity: _v('wQty'),
      density: _v('wDensity'),
      pricePerKg: _v('wPrice'),
    );
    return card(
      number: '01',
      title: 'Part weight and material cost',
      hint: 'Volume = L x W x T. Weight = volume x density; cast PMMA is normally 1.19-1.20 g/cm3.',
      children: [
        Wrap(
          spacing: 10,
          runSpacing: 10,
          children: [
            field('wLength', 'Length (mm)'),
            field('wWidth', 'Width (mm)'),
            field('wThickness', 'Thickness (mm)'),
            field('wQty', 'Quantity (pcs)'),
            field('wDensity', 'Density (g/cm3)'),
            field('wPrice', 'Acrylic price (USD/kg)'),
          ],
        ),
        const SizedBox(height: 14),
        metrics([
          MapEntry('Volume / part (cm3)', _money(result.volumeCm3, 2)),
          MapEntry('Weight / part (g)', _money(result.unitWeightG, 2)),
          MapEntry('Total weight (kg)', _money(result.totalWeightKg, 3)),
          MapEntry('Material cost (USD)', _money(result.materialCostUsd, 2)),
          MapEntry('Material / part (USD)', _money(result.materialCostPerPartUsd, 3)),
        ]),
        note(densityHint(_v('wDensity'))),
      ],
    );
  }

  Widget _quoteCard() {
    final result = quote(
      materialPerPart: _v('qMaterial'),
      processingPerPart: _v('qProcessing'),
      packagingPerPart: _v('qPackaging'),
      wastePercent: _v('qWaste'),
      marginPercent: _v('qMargin'),
      quantity: _v('qQty'),
    );
    final noteText = result.grossMarginPercent > 0
        ? 'Gross margin on FOB price: ${_money(result.grossMarginPercent, 1)}%.'
        : '';
    return card(
      number: '02',
      title: 'FOB quotation builder',
      hint: 'Cost per part = (material + processing + packaging) x (1 + waste). FOB adds the target margin.',
      children: [
        Wrap(
          spacing: 10,
          runSpacing: 10,
          children: [
            field('qMaterial', 'Material / part (USD)'),
            field('qProcessing', 'Processing / part (USD)'),
            field('qPackaging', 'Packaging / part (USD)'),
            field('qWaste', 'Waste and scrap (%)'),
            field('qMargin', 'Target margin (%)'),
            field('qQty', 'Order quantity (pcs)'),
          ],
        ),
        const SizedBox(height: 14),
        metrics([
          MapEntry('Cost / part (USD)', _money(result.costPerPart, 3)),
          MapEntry('FOB price / part (USD)', _money(result.fobPricePerPart, 3)),
          MapEntry('Order value (USD)', _money(result.orderValue, 2)),
          MapEntry('Gross profit (USD)', _money(result.grossProfit, 2)),
        ]),
        note(noteText),
      ],
    );
  }

  Widget _containerCard() {
    final result = containerLoad(
      cartonLengthCm: _v('cLength'),
      cartonWidthCm: _v('cWidth'),
      cartonHeightCm: _v('cHeight'),
      piecesPerCarton: _v('cPieces'),
      container: _container,
      weightPerPartG: _v('cWeight'),
    );

    final notes = <String>[
      if (result.cartonCbm > 0)
        'Space utilisation: ${_money(result.usedCbm, 1)} of ${result.capacityCbm.toStringAsFixed(0)} CBM '
            '(${_money(result.utilisationPercent, 1)}%).',
      if (result.overload)
        'Estimated cargo weight is above the typical payload for this container - check with your forwarder.',
    ];

    return card(
      number: '03',
      title: 'Container loading estimate',
      hint: 'Usable capacity used: 20GP about 28 CBM, 40GP about 58 CBM, 40HQ about 68 CBM.',
      children: [
        Wrap(
          spacing: 10,
          runSpacing: 10,
          children: [
            field('cLength', 'Carton L (cm)'),
            field('cWidth', 'Carton W (cm)'),
            field('cHeight', 'Carton H (cm)'),
            field('cPieces', 'Pieces / carton'),
            field('cWeight', 'Weight / part (g, optional)'),
            SizedBox(
              width: 150,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('Container', style: TextStyle(fontSize: 11, color: Color(0xFF8B949E))),
                  const SizedBox(height: 4),
                  Container(
                    height: 38,
                    padding: const EdgeInsets.symmetric(horizontal: 10),
                    decoration: BoxDecoration(
                      border: Border.all(color: const Color(0xFF3D444D)),
                      borderRadius: BorderRadius.circular(4),
                    ),
                    child: DropdownButtonHideUnderline(
                      child: DropdownButton<String>(
                        value: _container,
                        isExpanded: true,
                        style: const TextStyle(fontSize: 13, color: Colors.white),
                        items: containers
                            .map((spec) => DropdownMenuItem(
                                  value: spec.key,
                                  child: Text('${spec.key} (${spec.usableCbm.toStringAsFixed(0)} CBM)'),
                                ))
                            .toList(),
                        onChanged: (value) {
                          if (value != null) setState(() => _container = value);
                        },
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
        const SizedBox(height: 14),
        metrics([
          MapEntry('Carton volume (CBM)', _money(result.cartonCbm, 4)),
          MapEntry('Cartons', '${result.cartons}'),
          MapEntry('Total pieces', _money(result.totalPieces, 0)),
          MapEntry('Cargo weight (t)', _money(result.cargoTons, 2)),
        ]),
        note(notes.join(' ')),
      ],
    );
  }

  Widget _converterCard() {
    return card(
      number: '04',
      title: 'Unit converter',
      hint: 'Type in either field and the paired field updates.',
      children: [
        Wrap(
          spacing: 10,
          runSpacing: 10,
          children: [
            _pairField('uMm', 'Length (mm)', 'uInch', inchToMm),
            _pairField('uInch', 'Length (inch)', 'uMm', mmToInch),
            _pairField('uKg', 'Weight (kg)', 'uLb', lbToKg),
            _pairField('uLb', 'Weight (lb)', 'uKg', kgToLb),
            _pairField('uCbm', 'Volume (CBM)', 'uCft', cuFtToCbm),
            _pairField('uCft', 'Volume (cu ft)', 'uCbm', cbmToCuFt),
          ],
        ),
      ],
    );
  }

  Widget _pairField(String key, String label, String target, double Function(Object?) convert) {
    return SizedBox(
      width: 150,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(label, style: const TextStyle(fontSize: 11, color: Color(0xFF8B949E))),
          const SizedBox(height: 4),
          SizedBox(
            height: 38,
            child: TextField(
              controller: _f[key],
              style: const TextStyle(fontSize: 13),
              onChanged: (_) => _setPair(key, target, (value) => convert(value)),
              decoration: const InputDecoration(
                isDense: true,
                contentPadding: EdgeInsets.symmetric(horizontal: 10, vertical: 10),
                border: OutlineInputBorder(),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget footer() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Wrap(
          spacing: 16,
          children: [
            Text(brandSite, style: const TextStyle(fontSize: 11.5, color: Color(0xFF4ADE80))),
            Text(contactMail, style: const TextStyle(fontSize: 11.5, color: Color(0xFF4ADE80))),
            Text(repoUrl, style: const TextStyle(fontSize: 11.5, color: Color(0xFF8B949E))),
          ],
        ),
        const SizedBox(height: 8),
        const Text(
          'Figures are indicative planning values only. Density, material price, packaging and '
          'container capacity vary - confirm the final offer with our sales team. '
          'Developed by the JayiAcrylicGames team.',
          style: TextStyle(fontSize: 10.5, color: Color(0xFF6E7681), height: 1.5),
        ),
      ],
    );
  }
}
