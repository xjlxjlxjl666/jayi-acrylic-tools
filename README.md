# Jayi Acrylic Trade Toolkit

Practical calculators for acrylic board games and custom acrylic parts, published by
[JayiAcrylicGames](https://jayiacrylicgames.com). The toolkit covers acrylic part weight and
material cost, FOB quotation, container loading and unit conversion.

The maths is implemented once in a shared core and shipped in six builds, so the sales team, the
workshop and customers all read the same numbers:

| Build | Stack | Where |
| --- | --- | --- |
| Vanilla web | HTML, CSS, native ES modules, no dependencies | `apps/web` |
| React | React 18 + Vite 5 | `apps/react` |
| Vue 3 | Vue 3 + Vite 5, Composition API | `apps/vue3` |
| Vue 2 | Vue 2.7 + Vite 5, Options API | `apps/vue2` |
| Flutter | Dart 3 / Flutter 3, one codebase for Windows, Android, iOS and web | `apps/flutter` |
| Windows desktop | Packaged `.exe` from the Python + tkinter build, or from the Electron shell | `desktop` |

Static builds of the React, Vue 3 and Vue 2 apps are committed under `site/` so that GitHub Pages
can serve them without a build step.

## Live demos

The builds are published through GitHub Pages:

| Build | URL |
| --- | --- |
| Landing page | `https://xjlxjlxjl666.github.io/jayi-acrylic-tools/` |
| Vanilla web | `https://xjlxjlxjl666.github.io/jayi-acrylic-tools/apps/web/index.html` |
| React | `https://xjlxjlxjl666.github.io/jayi-acrylic-tools/site/react/index.html` |
| Vue 3 | `https://xjlxjlxjl666.github.io/jayi-acrylic-tools/site/vue3/index.html` |
| Vue 2 | `https://xjlxjlxjl666.github.io/jayi-acrylic-tools/site/vue2/index.html` |

## Downloadable builds

| Build | Package | Link |
| --- | --- | --- |
| Windows 10/11 (64-bit) | Portable single-file `.exe`, no installation and no Python required | [v2.0.0 release](https://github.com/xjlxjlxjl666/jayi-acrylic-tools/releases/tag/v2.0.0) |
| Flutter | Source project in `apps/flutter` | `flutter build windows --release` |

The Flutter and Windows desktop builds are also kept in the repository as source; see the sections
below.

## Repository layout

```
jayi-acrylic-tools/
├─ index.html                  Landing page listing every build
├─ packages/
│  ├─ core/                    Framework-agnostic calculation core (single source of truth)
│  │  ├─ src/index.js          Weight, material cost, quotation, container, conversions
│  │  └─ test/core.test.mjs    Node test runner suite
│  └─ ui/styles.css            Shared design layer used by the web, React and Vue builds
├─ apps/
│  ├─ web/                     Vanilla HTML + ES module build
│  ├─ react/                   React 18 + Vite
│  ├─ vue3/                    Vue 3 + Vite
│  ├─ vue2/                    Vue 2.7 + Vite
│  └─ flutter/                 Flutter app (Dart core mirrors packages/core)
├─ desktop/
│  ├─ python/                  Python + tkinter build, packaged with PyInstaller
│  └─ electron/                Electron shell around the web build, packaged with electron-builder
├─ site/                       Committed static output for GitHub Pages (react, vue3, vue2)
├─ LICENSE                     MIT
└─ README.md
```

## Requirements

| Tool | Version | Needed for |
| --- | --- | --- |
| Node.js | 18 or newer (20 LTS recommended) | Core tests, React / Vue dev servers, builds, Electron packaging |
| Python | 3.9 or newer with tkinter | Desktop build and `.exe` packaging |
| Flutter | 3.24 or newer (Dart 3.4) | Flutter build only |

The vanilla web build needs nothing but a browser. PyInstaller is installed automatically by the
packaging script.

## Quick start

```bash
# from the repository root
npm install          # install workspace dependencies
npm test             # run the core calculation tests
npm run build        # rebuild site/react, site/vue3 and site/vue2

npm run dev:react    # React dev server   -> http://localhost:5173
npm run dev:vue3     # Vue 3 dev server   -> http://localhost:5174
npm run dev:vue2     # Vue 2 dev server   -> http://localhost:5175
```

Open `apps/web/index.html` directly in a browser for the dependency-free build, or open
`index.html` in the repository root for the landing page that links every build.

## The calculators

### 1. Part weight and material cost

| Step | Formula |
| --- | --- |
| Volume per part | `(L / 10) x (W / 10) x (T / 10)` cm³, for L, W, T in mm |
| Weight per part | `volume x density`, cast PMMA default `1.19 g/cm³` |
| Total weight | `weight per part x quantity / 1000` kg |
| Material cost | `total weight x price per kg` |

The form warns when the density leaves the plausible sheet range of `1.15 - 1.22 g/cm³`.

### 2. FOB quotation builder

```
cost per part = (material + processing + packaging) x (1 + waste%)
FOB per part  = cost per part x (1 + margin%)
order value   = FOB per part x quantity
gross profit  = (FOB per part - cost per part) x quantity
```

Waste is applied before the margin, so the margin is always measured against the true FOB price.

### 3. Container loading estimate

| Container | Usable volume | Typical payload |
| --- | --- | --- |
| 20GP | 28 CBM | 26,000 kg |
| 40GP | 58 CBM | 26,000 kg |
| 40HQ | 68 CBM | 26,000 kg |

```
carton volume = L x W x H / 1,000,000   (CBM, for cm inputs)
cartons       = floor(usable CBM / carton volume)
total pieces  = cartons x pieces per carton
```

The estimate is volume-driven and floors to whole cartons; the weight check only warns, because the
real payload depends on the carrier and the road limits at destination.

### 4. Unit converter

| Conversion | Factor |
| --- | --- |
| mm to inch | `1 inch = 25.4 mm` |
| kg to lb | `1 kg = 2.2046226218 lb` |
| CBM to cu ft | `1 CBM = 35.3146667215 cu ft` |

Both directions update as you type in either field.

## Core API (`packages/core`)

```js
import {
  ACRYLIC_DENSITY_G_CM3, CONTAINERS, CONTAINER_OPTIONS,
  partWeight, materialCost, quote, containerLoad, densityHint,
  mmToInch, inchToMm, kgToLb, lbToKg, cbmToCuFt, cuFtToCbm, round,
} from '@jayi/acrylic-core';

materialCost({ lengthMm: 120, widthMm: 60, thicknessMm: 5, quantity: 1000, density: 1.19, pricePerKg: 3.2 });
quote({ materialPerPart: 0.45, processingPerPart: 0.35, packagingPerPart: 0.18, wastePercent: 5, marginPercent: 22, quantity: 1000 });
containerLoad({ cartonLengthCm: 40, cartonWidthCm: 30, cartonHeightCm: 25, piecesPerCarton: 20, container: '40HQ', weightPerPartG: 100 });
```

Every build consumes the same formulas. The React, Vue and web builds import `packages/core`
directly; the Flutter build mirrors the core in `apps/flutter/lib/core.dart`; the desktop build
mirrors it in `desktop/python/app.py`.

## Windows desktop build

Two packaging routes are provided; both produce a standalone executable.

### Python + tkinter (recommended, offline capable)

```powershell
cd desktop\python
python app.py                       # run from source
powershell -ExecutionPolicy Bypass -File .\build_exe.ps1
```

The script installs PyInstaller and emits `desktop\python\dist\AcrylicTradeToolkit.exe`, a single
windowed executable with no runtime to install.

### Electron (wraps the web build)

```powershell
cd desktop\electron
npm install
npm run start                       # run the Electron shell
npm run dist                        # NSIS installer and portable exe in dist/
```

The Electron main process serves `apps/web` over a loopback HTTP server instead of using `file://`,
so ES modules and shared styles load exactly as they do in a browser.

## Flutter build

```bash
cd apps/flutter
flutter create . --platforms=windows,android,ios,web   # once, to generate platform folders
flutter pub get
flutter run -d windows                                 # or -d chrome, or a connected device
flutter test                                           # core calculation tests
flutter build windows --release
```

Only the Dart sources are committed; platform runner folders are generated locally so the
repository stays small and does not carry machine-specific build files.

## Testing

```bash
npm test        # Node test runner, packages/core/test/core.test.mjs
cd apps/flutter && flutter analyze && flutter test
```

The test suites cover part weight, material cost, waste-before-margin quotation, carton flooring,
the overload warning and round-trip unit conversions.

## Deployment

GitHub Pages serves this repository from the `main` branch root. The landing page is `index.html`;
the React, Vue 3 and Vue 2 output is committed under `site/`, and every app is built with a relative
asset base so it also works from a subdirectory or from disk.

## Contributing

1. Keep new formulas in `packages/core` first, with a test, then wire them into each build.
2. Match the existing English UI copy and the shared class names in `packages/ui/styles.css`.
3. Run `npm test` and rebuild `site/` (`npm run build`) before opening a pull request.

## About JayiAcrylicGames

JAYI ACRYLIC INDUSTRY LIMITED has produced acrylic games since 2004, working with importers,
distributors and game brands on OEM and ODM projects.

- Products: acrylic mahjong sets, board games, game pieces and accessories, display stands and
  picture frames, fully custom acrylic components.
- Capabilities: cutting, laser engraving, polishing, printing and colour matching, retail-ready
  packaging and export documentation.
- Website: [jayiacrylicgames.com](https://jayiacrylicgames.com)
- Email: [games@jayiacrylic.com](mailto:games@jayiacrylic.com)
- Factory: Yangqiao, Boluo County, Huizhou, Guangdong, China
- Office: Zhonghui International Building, Jiangbei, Huizhou, Guangdong, China

## FAQ

### Toolkit

**Are the figures a binding quotation?**
No. Every build states that results are indicative planning values. Density, sheet price, packaging
cost and container capacity vary by order, so confirm the final offer with the sales team.

**Can I use the toolkit in my own quotation flow?**
Yes. The code is MIT licensed. Fork it, replace the density and capacity defaults with your own, and
keep the JayiAcrylicGames attribution in the footer.

**Which build should I use?**
The vanilla web build for a quick quote on any machine, the React or Vue builds if you want to embed
the calculators in an existing app, the Flutter build for mobile, and the Windows executable for the
office desktops where nothing else is installed.

**Do I need to install anything to open the online builds?**
No. The published Pages builds are static; the browser is enough.

### Manufacturing and craftsmanship

**Which processes do you run in your own plant?**
Sheet cutting on laser and CNC, edge polishing, laser engraving, UV and screen printing, colour
matching, bending, laminating and final assembly are all done in the Huizhou factory. Bought-in
hardware such as hinges, latches, dice, bags and printed rulebooks is inspected on arrival before it
enters a set.

**Which acrylic do you work with?**
Cast and extruded sheet in clear, colour, frosted, mirror and glitter finishes, most commonly between
2 mm and 20 mm. PETG, PVC foam board and MDF backing are available where a project calls for them.

**How is the artwork applied?**
Laser engraving for marks that cannot wear off, UV printing for full-colour graphics and photographic
detail, screen printing for solid colour on flat runs, plus inlay and foil work for premium sets.
Lines thinner than 0.3 mm and very small text are reviewed in pre-production, because engraving can
close them up.

**Can you match our brand colour?**
Yes. Send a Pantone reference or a physical sample; the colour is matched on both sheet and print,
and the match is approved on a sample before the production run starts.

**Can you reproduce an existing game or component?**
Yes, from a sample, drawing or 3D file. Anything that cannot be reproduced faithfully - closed
moulds, discontinued hardware, third-party artwork - is flagged before quoting rather than after.

### Quality

**What does your quality control actually cover?**
Incoming sheet inspection, first-article approval against the drawing, in-process checks at cutting,
engraving and printing, 100% visual inspection of printed and assembled parts, and AQL sampling of
packed cartons before shipment. New packaging is drop tested before it is released.

**What tolerances can you hold?**
Tolerances are agreed per drawing at quotation and frozen on the first article, because they depend
on thickness, part size and finishing. Press-fit joints, stacked parts and fine engraved lines are
the cases where they are set tightest.

**How are the parts protected in transit?**
Masking film or PE film on polished faces, interleaving between stacked parts, individual bags where
the set is retail packed, and cartons with corner protection. Retail-ready boxes can carry printing,
hang tabs, barcodes and marketplace labels.

**Do you supply material or compliance documents?**
Sheet mill certificates and order-specific declarations can be provided on request. If your market
needs a particular test, raise it at quotation stage so it can be scheduled into production instead
of being discovered at the border.

### Company

**Who is JayiAcrylicGames?**
JAYI ACRYLIC INDUSTRY LIMITED has produced acrylic games and components since 2004 - more than 20
years - for importers, distributors and game brands. Production sits in Yangqiao, Boluo County,
Huizhou, with the sales office in Jiangbei, Huizhou, Guangdong.

**Are you a factory or a trading company?**
A factory. Cutting, polishing, engraving, printing, assembly and packing are under one roof, so a
design change goes to the production floor instead of to a subcontractor.

**Do you do private label?**
Yes. Product, packaging and documentation can carry your brand with no Jayi brand anywhere, and an
NDA can be signed before drawings are shared.

**What is the product range?**
Acrylic mahjong sets, board games, game pieces and accessories, display stands and picture frames,
and fully custom acrylic components - including the sort of OEM and ODM work that starts from a
sketch and ends in a retail carton.

### Pre-sales consultation

**What do I need to send for a quotation?**
Artwork or a drawing (AI, PDF, DXF or STEP), finished size and thickness, material and colour,
quantity per SKU, packaging requirement, destination and required date. If all you have is a
photograph, send it - the sales team will ask the questions that are missing.

**How quickly will I hear back?**
Enquiries are answered during Guangdong business hours (UTC+8), normally within one working day.
Costing a new custom set with new packaging takes longer, because sheet yield and print setup have to
be worked out line by line.

**Can I see something before placing a production order?**
Yes. A 3D render or dimensioned drawing comes first for form and fit, then a physical pre-production
sample for material, colour and finish. Sample cost and lead time are quoted per project.

**Can you check my numbers before I commit?**
That is what this toolkit is for: sheet yield, cost per set, carton count and container loading. Take
your figures into the enquiry and the sales team will confirm or correct them.

### Low MOQ

**What is your minimum order quantity?**
MOQ is set per item rather than per company: it depends on material, thickness, finishing and
packaging. Catalogue items and small trial runs are welcome, and the number is quoted line by line
with your enquiry - ask for it and you get a figure, not a range.

**Why can you run small orders?**
Parts are cut and engraved from sheet, so a short run needs no mould and no full production setup.
The same reason a single prototype is possible is the reason a trial order is possible.

**Do small orders cost much more per unit?**
Per-unit cost falls with volume mainly because of sheet yield and print setup, not machine time. Ask
for pricing at two or three quantities, so the step is visible instead of assumed.

**Can I combine items to build a first order?**
Yes. A first order can mix items, colours and packaging versions as long as each line meets its own
minimum. This is how most new buyers test a market before committing.

**Is there a tooling or setup fee?**
Cutting and engraving need no tooling. A setup charge applies only to print plates, hot-stamp dies
and custom packaging.

### After-sales service

**What happens if something arrives damaged or wrong?**
Photograph the carton, the shipping label and the affected parts, send them with the packing list,
and the sales team will confirm replacement, remake or credit. Report it as soon as the carton is
opened, so the cause can still be traced to packing, handling or production.

**What is covered after delivery?**
Manufacturing defects: wrong size, wrong colour, missing pieces, print or engraving errors and
assembly faults. Damage caused by the carrier is handled with the freight party, and replacement
parts are supplied at cost so the set can still be completed.

**Can I reorder spare pieces later?**
Yes. Replacement parts are made against the original drawing, so a set shipped this year can still be
serviced next year, or after the next production run of that item.

**What if my customers complain about the packaging?**
Tell us what failed in the market. Packaging is the fastest thing to change and it is changed on the
following run, which costs far less than handling the same complaint twice.

**Where do I report a problem with the toolkit itself?**
Open an issue on GitHub. Product, sample and order questions go to
[games@jayiacrylic.com](mailto:games@jayiacrylic.com).

## License

MIT. See [LICENSE](LICENSE).

Developed by the JayiAcrylicGames team.
