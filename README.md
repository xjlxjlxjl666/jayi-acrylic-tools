# Acrylic Trade Toolkit

A free, single page calculator set for buyers, sourcing agents and suppliers working with **acrylic board games** and **custom acrylic components** — part weight, material cost, FOB quotation, container loading and unit conversion, all in the browser with no installation.

Live tool: https://xjlxjlxjl666.github.io/jayi-acrylic-tools/

---

## About the factory

**JayiAcrylicGames** (JAYI ACRYLIC INDUSTRY LIMITED) is an acrylic game manufacturer based in Huizhou, Guangdong, China. The company was founded in **2004** and has more than two decades of experience in cutting, polishing, laser engraving, printing and assembling acrylic game products for overseas B2B customers.

We work as an **OEM / ODM supplier**: customers send artwork, drawings or reference samples, and we handle material selection, prototyping, tooling, mass production, quality inspection and export packing.

**Factory:** Building 7, Area C, Wanyang Zhongchuang City, Shuangyang Road No.1, Yangqiao Town, Boluo County, Huizhou, Guangdong, China
**Office:** Room 910, Zhonghui International Building, Jiangbei, Huicheng District, Huizhou, Guangdong, China

Website: **https://jayiacrylicgames.com**
Email: **games@jayiacrylic.com**

## Products

| Category | Typical items |
| --- | --- |
| Acrylic mahjong | Mahjong tile sets, racks, dice, tile trays, travel cases |
| Board games | Backgammon sets, dominoes, chess and checkers, dice games, custom game boards |
| Game accessories | Tokens, markers, score pads, card holders, tile stands, inserts |
| Display & frames | Puzzle frames, photo blocks, display stands, desk accessories |
| Custom OEM | Laser cut and engraved parts, printed acrylic panels, multi layer laminated pieces, custom packaging |

Available material options include clear, coloured, frosted, mirror and glitter acrylic sheet, normally from 2 mm to 20 mm thickness, with laser engraving, UV printing, screen printing or inlay decoration.

## FAQ

**1. Are you a factory or a trading company?**
We are a manufacturer. Our own production is in Boluo County, Huizhou, Guangdong, and we have been running acrylic game production since 2004. You are welcome to visit the factory or ask for a video tour.

**2. What is your minimum order quantity?**
MOQ depends on the item, the material and how much customization is involved. Small trial orders are possible for standard items, while fully custom designs need a larger run to cover setup. Send us the item and the quantity you have in mind and we will confirm the exact MOQ.

**3. Can you produce our own design, logo and packaging?**
Yes. We work as an OEM supplier: your artwork, logo, colour matching, tile layout, rules sheet and retail box can all be customized. Files in AI, PDF, CDR or high resolution PNG are the most convenient for us.

**4. What information do you need to quote?**
Product photo or drawing, size and thickness, material and colour, quantity, logo or printing requirement, packaging requirement and the destination port. With those details we can normally come back with a quotation and a lead time.

**5. Do you provide samples before mass production?**
Yes. For standard items we can send existing samples, and for custom projects we make a pre-production sample for your approval before the bulk run starts.

**6. How do you ship, and which terms do you work on?**
We quote EXW, FOB (usually Shenzhen or Guangzhou) and CIF. Shipments go by sea for bulk orders, by air or express for samples and small urgent orders. Packing is export carton with inner protection; palletizing and retail-ready packing are available on request.

**7. How do I contact you?**
Email **games@jayiacrylic.com** or visit **https://jayiacrylicgames.com**. Please include the item, quantity and destination so we can reply with a useful quote.

## What the tool does

The page `index.html` contains four independent calculators. Everything runs locally in the browser — no data is uploaded anywhere.

### 1. Part weight and material cost
Input length, width and thickness in millimetres, the quantity, the acrylic density and the material price per kilogram.

- Volume per part (cm³) = (L ÷ 10) × (W ÷ 10) × (T ÷ 10)
- Weight per part (g) = volume × density (cast PMMA is normally 1.19–1.20 g/cm³)
- Total weight (kg) and material cost (USD) follow from quantity and price per kilogram

Useful for checking freight weight, carton weight limits and raw material budgets before a quote is issued.

### 2. FOB quotation builder
Input material cost per part, processing cost per part, packaging cost per part, a waste and scrap percentage, the target margin and the order quantity.

- Cost per part = (material + processing + packaging) × (1 + waste %)
- FOB price per part = cost per part × (1 + margin %)
- Order value and gross profit are calculated from the quantity

This is a quick sanity check on whether a quoted price still leaves a margin after scrap, packing and freight prep.

### 3. Container loading estimate
Input the export carton dimensions in centimetres, the pieces per carton and the container type. Usable capacities used: 20GP ≈ 28 CBM, 40GP ≈ 58 CBM, 40HQ ≈ 68 CBM.

- Carton volume (CBM) = L × W × H ÷ 1,000,000
- Cartons per container = usable capacity ÷ carton volume, rounded down
- Total pieces = cartons × pieces per carton

If you also enter the weight per part, the tool reports the estimated cargo tonnage and warns when it passes a typical ~26 t payload.

### 4. Unit converter
Two-way conversion for length (mm ↔ inch), weight (kg ↔ lb) and volume (CBM ↔ cubic feet). Type in either field and the other side updates.

### Notes
All results are indicative planning figures. Actual density varies slightly between cast and extruded sheet, container capacity depends on the carrier and the loading pattern, and material prices move with the market. Please treat the output as an estimate and confirm the final offer with our sales team.

## Usage

Open `index.html` in any modern browser, or use the hosted version:

```
https://xjlxjlxjl666.github.io/jayi-acrylic-tools/
```

No build step, no dependencies, no tracking. The page can also be saved and opened offline, or embedded in an intranet page.

## Repository contents

```
index.html   the toolkit (self contained HTML, CSS and JavaScript)
README.md    this document
```

## License

MIT. You are free to use, copy and modify the code.

---

Developed by the **JayiAcrylicGames** team.

https://jayiacrylicgames.com · games@jayiacrylic.com
