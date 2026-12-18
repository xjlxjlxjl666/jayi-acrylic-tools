"""Jayi Acrylic Trade Toolkit - Windows desktop build (Python + tkinter).

A single-window, dependency-free desktop build of the acrylic trade calculators:
weight and material cost, FOB quotation, container loading and unit conversion.

The maths mirrors packages/core (the JavaScript core shared by the web, React and Vue builds),
so every build produces the same numbers.

Developed by the JayiAcrylicGames team - https://jayiacrylicgames.com
"""

from __future__ import annotations

import tkinter as tk
from tkinter import ttk

APP_TITLE = "Acrylic Trade Toolkit - JayiAcrylicGames"
APP_VERSION = "2.0.0"

BRAND_SITE = "https://jayiacrylicgames.com"
CONTACT_MAIL = "games@jayiacrylic.com"
REPO_URL = "https://github.com/xjlxjlxjl666/jayi-acrylic-tools"

ACRYLIC_DENSITY_G_CM3 = 1.19
ACRYLIC_DENSITY_MIN = 1.15
ACRYLIC_DENSITY_MAX = 1.22

CONTAINERS = {
    "20GP": {"usable_cbm": 28.0, "payload_kg": 26000.0},
    "40GP": {"usable_cbm": 58.0, "payload_kg": 26000.0},
    "40HQ": {"usable_cbm": 68.0, "payload_kg": 26000.0},
}

# ---------------------------------------------------------------- calculation core


def as_number(value, fallback: float = 0.0) -> float:
    try:
        return float(str(value).strip())
    except (TypeError, ValueError):
        return fallback


def non_negative(value, fallback: float = 0.0) -> float:
    return max(0.0, as_number(value, fallback))


def round_to(value: float, digits: int = 2) -> float:
    factor = 10 ** digits
    return round(value * factor) / factor


def part_weight(length_mm, width_mm, thickness_mm, quantity=1, density=ACRYLIC_DENSITY_G_CM3):
    length = non_negative(length_mm)
    width = non_negative(width_mm)
    thickness = non_negative(thickness_mm)
    qty = non_negative(quantity)
    dens = as_number(density, ACRYLIC_DENSITY_G_CM3) or ACRYLIC_DENSITY_G_CM3

    volume_cm3 = (length / 10.0) * (width / 10.0) * (thickness / 10.0)
    unit_weight_g = volume_cm3 * dens
    total_weight_kg = (unit_weight_g * qty) / 1000.0
    return {
        "volume_cm3": round_to(volume_cm3, 3),
        "unit_weight_g": round_to(unit_weight_g, 3),
        "total_weight_kg": round_to(total_weight_kg, 4),
        "density": dens,
        "quantity": qty,
    }


def material_cost(length_mm, width_mm, thickness_mm, quantity, density, price_per_kg):
    weight = part_weight(length_mm, width_mm, thickness_mm, quantity, density)
    price = non_negative(price_per_kg)
    total_cost = weight["total_weight_kg"] * price
    per_part = total_cost / weight["quantity"] if weight["quantity"] > 0 else 0.0
    return {
        **weight,
        "material_cost_usd": round_to(total_cost, 4),
        "material_cost_per_part_usd": round_to(per_part, 6),
    }


def quote(material_per_part, processing_per_part, packaging_per_part,
          waste_percent, margin_percent, quantity):
    mat = non_negative(material_per_part)
    proc = non_negative(processing_per_part)
    pack = non_negative(packaging_per_part)
    waste = non_negative(waste_percent)
    margin = non_negative(margin_percent)
    qty = non_negative(quantity)

    cost_per_part = (mat + proc + pack) * (1 + waste / 100.0)
    fob_per_part = cost_per_part * (1 + margin / 100.0)
    order_value = fob_per_part * qty
    gross_profit = (fob_per_part - cost_per_part) * qty
    gross_margin = ((fob_per_part - cost_per_part) / fob_per_part * 100.0) if fob_per_part > 0 else 0.0
    return {
        "cost_per_part": round_to(cost_per_part, 6),
        "fob_price_per_part": round_to(fob_per_part, 6),
        "order_value": round_to(order_value, 2),
        "gross_profit": round_to(gross_profit, 2),
        "gross_margin_percent": round_to(gross_margin, 2),
    }


def container_load(carton_l, carton_w, carton_h, pieces_per_carton, container, weight_per_part_g):
    key = container if container in CONTAINERS else "40HQ"
    capacity = CONTAINERS[key]
    cbm = (non_negative(carton_l) * non_negative(carton_w) * non_negative(carton_h)) / 1_000_000.0
    per_carton = non_negative(pieces_per_carton)
    cartons = int(capacity["usable_cbm"] // cbm) if cbm > 0 else 0
    total_pieces = cartons * per_carton
    cargo_tons = (total_pieces * non_negative(weight_per_part_g)) / 1_000_000.0
    used_cbm = cbm * cartons
    return {
        "container": key,
        "carton_cbm": round_to(cbm, 5),
        "cartons": cartons,
        "total_pieces": total_pieces,
        "cargo_tons": round_to(cargo_tons, 3),
        "used_cbm": round_to(used_cbm, 2),
        "capacity_cbm": capacity["usable_cbm"],
        "utilisation_percent": round_to(used_cbm / capacity["usable_cbm"] * 100.0, 1) if capacity["usable_cbm"] else 0.0,
        "overload": cargo_tons * 1000.0 > capacity["payload_kg"],
    }


def density_hint(density) -> str:
    value = as_number(density)
    if value == 0:
        return ""
    if value < ACRYLIC_DENSITY_MIN or value > ACRYLIC_DENSITY_MAX:
        return "Note: cast PMMA is usually 1.19-1.20 g/cm3, extruded sheet close to 1.18."
    return ""


def mm_to_inch(mm):
    return as_number(mm) / 25.4


def inch_to_mm(inch):
    return as_number(inch) * 25.4


def kg_to_lb(kg):
    return as_number(kg) * 2.2046226218


def lb_to_kg(lb):
    return as_number(lb) / 2.2046226218


def cbm_to_cuft(cbm):
    return as_number(cbm) * 35.3146667215


def cuft_to_cbm(cuft):
    return as_number(cuft) / 35.3146667215


# ---------------------------------------------------------------- UI helpers


def money(value, digits=2) -> str:
    return f"{value:,.{digits}f}"


class Card(ttk.Frame):
    """A titled block that holds input rows and an output panel."""

    def __init__(self, parent, title: str, subtitle: str = ""):
        super().__init__(parent, padding=(0, 0, 0, 12))
        header = ttk.Frame(self)
        header.pack(fill="x", pady=(10, 2))
        ttk.Label(header, text=title, style="Title.TLabel").pack(anchor="w")
        if subtitle:
            ttk.Label(self, text=subtitle, style="Hint.TLabel", wraplength=760, justify="left").pack(anchor="w", pady=(0, 8))

        self.body = ttk.Frame(self)
        self.body.pack(fill="x")
        self.body.columnconfigure(1, weight=1)

        self.outputs: dict[str, tk.StringVar] = {}
        self.out_frame = ttk.Frame(self)
        self.out_frame.pack(fill="x", pady=(10, 0))

        self.note = tk.StringVar(value="")
        ttk.Label(self, textvariable=self.note, style="Note.TLabel", wraplength=760, justify="left").pack(anchor="w", pady=(6, 0))

    def entry(self, row: int, label: str, default: str, onChange=None) -> tk.StringVar:
        var = tk.StringVar(value=default)
        ttk.Label(self.body, text=label).grid(row=row, column=0, sticky="w", padx=(0, 12), pady=3)
        widget = ttk.Entry(self.body, textvariable=var, width=18)
        widget.grid(row=row, column=1, sticky="we", pady=3)
        if onChange is not None:
            var.trace_add("write", lambda *_: onChange())
        return var

    def combo(self, row: int, label: str, values, default, onChange=None) -> tk.StringVar:
        var = tk.StringVar(value=default)
        ttk.Label(self.body, text=label).grid(row=row, column=0, sticky="w", padx=(0, 12), pady=3)
        widget = ttk.Combobox(self.body, textvariable=var, values=values, state="readonly", width=16)
        widget.grid(row=row, column=1, sticky="w", pady=3)
        if onChange is not None:
            var.trace_add("write", lambda *_: onChange())
        return var

    def output(self, key: str, label: str):
        frame = ttk.Frame(self.out_frame)
        frame.pack(side="left", padx=(0, 22), pady=2)
        var = tk.StringVar(value="-")
        ttk.Label(frame, text=label, style="OutKey.TLabel").pack(anchor="w")
        ttk.Label(frame, textvariable=var, style="OutValue.TLabel").pack(anchor="w")
        self.outputs[key] = var

    def set(self, key: str, text: str):
        self.outputs[key].set(text)


class App(tk.Tk):
    def __init__(self):
        super().__init__()
        self.title(f"{APP_TITLE} {APP_VERSION}")
        self.geometry("920x780")
        self.minsize(820, 640)
        self.configure(background="#f4f6f8")

        self._build_style()
        self._build_header()

        notebook = ttk.Notebook(self)
        notebook.pack(fill="both", expand=True, padx=16, pady=(4, 8))

        self.weight_card = Card(notebook, "Part weight and material cost",
                                "Volume = L x W x T. Weight = volume x density; cast PMMA is normally 1.19-1.20 g/cm3.")
        self.quote_card = Card(notebook, "FOB quotation builder",
                              "Cost per part = (material + processing + packaging) x (1 + waste). FOB adds the target margin.")
        self.container_card = Card(notebook, "Container loading estimate",
                                   "Usable capacity used: 20GP about 28 CBM, 40GP about 58 CBM, 40HQ about 68 CBM.")
        self.converter_card = Card(notebook, "Unit converter",
                                   "Type in either field and the paired field updates.")

        notebook.add(self.weight_card, text="  Weight & cost  ")
        notebook.add(self.quote_card, text="  FOB quotation  ")
        notebook.add(self.container_card, text="  Container  ")
        notebook.add(self.converter_card, text="  Converter  ")

        self._build_weight()
        self._build_quote()
        self._build_container()
        self._build_converter()
        self._build_footer()

        self.refresh_weight()
        self.refresh_quote()
        self.refresh_container()

    # -- chrome ------------------------------------------------------------
    def _build_style(self):
        style = ttk.Style(self)
        try:
            style.theme_use("clam")
        except tk.TclError:
            pass
        style.configure(".", font=("Segoe UI", 10))
        style.configure("Hero.TLabel", font=("Segoe UI Semibold", 18))
        style.configure("Sub.TLabel", font=("Segoe UI", 9), foreground="#4a5568")
        style.configure("Title.TLabel", font=("Segoe UI Semibold", 12))
        style.configure("Hint.TLabel", font=("Segoe UI", 9), foreground="#5a6577")
        style.configure("Note.TLabel", font=("Segoe UI", 9), foreground="#8a5a00")
        style.configure("OutKey.TLabel", font=("Segoe UI", 8), foreground="#6b7688")
        style.configure("OutValue.TLabel", font=("Segoe UI Semibold", 12), foreground="#0f3d2e")
        style.configure("Foot.TLabel", font=("Segoe UI", 8), foreground="#7a8494")
        style.configure("TNotebook.Tab", padding=(10, 6))

    def _build_header(self):
        header = ttk.Frame(self, padding=(16, 12, 16, 4))
        header.pack(fill="x")
        ttk.Label(header, text="Acrylic Trade Toolkit", style="Hero.TLabel").pack(anchor="w")
        ttk.Label(
            header,
            text=("Weight, cost, FOB quotation, container loading and unit conversion for acrylic "
                  "board games and custom acrylic parts."),
            style="Sub.TLabel",
            wraplength=820,
            justify="left",
        ).pack(anchor="w", pady=(2, 0))

    def _build_footer(self):
        footer = ttk.Frame(self, padding=(16, 0, 16, 10))
        footer.pack(fill="x")
        ttk.Label(
            footer,
            text=(f"{BRAND_SITE}   |   {CONTACT_MAIL}   |   {REPO_URL}\n"
                  "Indicative planning values only - confirm the final offer with our sales team. "
                  "Developed by the JayiAcrylicGames team."),
            style="Foot.TLabel",
            wraplength=860,
            justify="left",
        ).pack(anchor="w")

    # -- tabs --------------------------------------------------------------
    def _build_weight(self):
        card = self.weight_card
        self.w_length = card.entry(0, "Length (mm)", "120", self.refresh_weight)
        self.w_width = card.entry(1, "Width (mm)", "60", self.refresh_weight)
        self.w_thickness = card.entry(2, "Thickness (mm)", "5", self.refresh_weight)
        self.w_qty = card.entry(3, "Quantity (pcs)", "1000", self.refresh_weight)
        self.w_density = card.entry(4, "Density (g/cm3)", "1.19", self.refresh_weight)
        self.w_price = card.entry(5, "Acrylic price (USD/kg)", "3.2", self.refresh_weight)

        card.output("volume", "Volume / part (cm3)")
        card.output("unit", "Weight / part (g)")
        card.output("total", "Total weight (kg)")
        card.output("cost", "Material cost (USD)")
        card.output("per_part", "Material / part (USD)")

    def _build_quote(self):
        card = self.quote_card
        self.q_material = card.entry(0, "Material / part (USD)", "0.45", self.refresh_quote)
        self.q_processing = card.entry(1, "Processing / part (USD)", "0.35", self.refresh_quote)
        self.q_packaging = card.entry(2, "Packaging / part (USD)", "0.18", self.refresh_quote)
        self.q_waste = card.entry(3, "Waste and scrap (%)", "5", self.refresh_quote)
        self.q_margin = card.entry(4, "Target margin (%)", "22", self.refresh_quote)
        self.q_qty = card.entry(5, "Order quantity (pcs)", "1000", self.refresh_quote)

        card.output("cost", "Cost / part (USD)")
        card.output("fob", "FOB price / part (USD)")
        card.output("order", "Order value (USD)")
        card.output("profit", "Gross profit (USD)")

    def _build_container(self):
        card = self.container_card
        self.c_length = card.entry(0, "Carton L (cm)", "40", self.refresh_container)
        self.c_width = card.entry(1, "Carton W (cm)", "30", self.refresh_container)
        self.c_height = card.entry(2, "Carton H (cm)", "25", self.refresh_container)
        self.c_pieces = card.entry(3, "Pieces / carton", "20", self.refresh_container)
        self.c_container = card.combo(4, "Container", ["20GP", "40GP", "40HQ"], "40HQ", self.refresh_container)
        self.c_weight = card.entry(5, "Weight / part (g, optional)", "0", self.refresh_container)

        card.output("carton_cbm", "Carton volume (CBM)")
        card.output("cartons", "Cartons")
        card.output("pieces", "Total pieces")
        card.output("tons", "Cargo weight (t)")

    def _build_converter(self):
        card = self.converter_card
        self.v_mm = card.entry(0, "Length (mm)", "", lambda: self._convert("mm"))
        self.v_inch = card.entry(1, "Length (inch)", "", lambda: self._convert("inch"))
        self.v_kg = card.entry(2, "Weight (kg)", "", lambda: self._convert("kg"))
        self.v_lb = card.entry(3, "Weight (lb)", "", lambda: self._convert("lb"))
        self.v_cbm = card.entry(4, "Volume (CBM)", "", lambda: self._convert("cbm"))
        self.v_cuft = card.entry(5, "Volume (cu ft)", "", lambda: self._convert("cuft"))
        card.note.set("Conversions use 1 inch = 25.4 mm, 1 kg = 2.2046226218 lb, 1 CBM = 35.3146667215 cu ft.")

    # -- refresh handlers ---------------------------------------------------
    def refresh_weight(self, *_):
        result = material_cost(
            as_number(self.w_length.get()), as_number(self.w_width.get()),
            as_number(self.w_thickness.get()), as_number(self.w_qty.get(), 1),
            as_number(self.w_density.get(), ACRYLIC_DENSITY_G_CM3), as_number(self.w_price.get()),
        )
        card = self.weight_card
        card.set("volume", money(result["volume_cm3"], 2))
        card.set("unit", money(result["unit_weight_g"], 2))
        card.set("total", money(result["total_weight_kg"], 3))
        card.set("cost", money(result["material_cost_usd"], 2))
        card.set("per_part", money(result["material_cost_per_part_usd"], 3))
        card.note.set(density_hint(self.w_density.get()))

    def refresh_quote(self, *_):
        result = quote(
            as_number(self.q_material.get()), as_number(self.q_processing.get()),
            as_number(self.q_packaging.get()), as_number(self.q_waste.get()),
            as_number(self.q_margin.get()), as_number(self.q_qty.get()),
        )
        card = self.quote_card
        card.set("cost", money(result["cost_per_part"], 3))
        card.set("fob", money(result["fob_price_per_part"], 3))
        card.set("order", money(result["order_value"], 2))
        card.set("profit", money(result["gross_profit"], 2))
        if result["gross_margin_percent"] > 0:
            card.note.set(f"Gross margin on FOB price: {money(result['gross_margin_percent'], 1)}%.")
        else:
            card.note.set("")

    def refresh_container(self, *_):
        result = container_load(
            as_number(self.c_length.get()), as_number(self.c_width.get()),
            as_number(self.c_height.get()), as_number(self.c_pieces.get()),
            self.c_container.get(), as_number(self.c_weight.get()),
        )
        card = self.container_card
        card.set("carton_cbm", money(result["carton_cbm"], 4))
        card.set("cartons", f"{result['cartons']:,}")
        card.set("pieces", f"{result['total_pieces']:,}")
        card.set("tons", money(result["cargo_tons"], 2))

        notes = []
        if result["carton_cbm"] > 0:
            notes.append(
                f"Space utilisation: {money(result['used_cbm'], 1)} of {result['capacity_cbm']:.0f} CBM "
                f"({money(result['utilisation_percent'], 1)}%)."
            )
        if result["overload"]:
            notes.append("Estimated cargo weight is above the typical payload for this container - check with your forwarder.")
        card.note.set(" ".join(notes))

    def _convert(self, source: str, *_):
        if source == "mm":
            self.v_inch.set(self._fmt(mm_to_inch(self.v_mm.get())))
        elif source == "inch":
            self.v_mm.set(self._fmt(inch_to_mm(self.v_inch.get())))
        elif source == "kg":
            self.v_lb.set(self._fmt(kg_to_lb(self.v_kg.get())))
        elif source == "lb":
            self.v_kg.set(self._fmt(lb_to_kg(self.v_lb.get())))
        elif source == "cbm":
            self.v_cuft.set(self._fmt(cbm_to_cuft(self.v_cbm.get())))
        elif source == "cuft":
            self.v_cbm.set(self._fmt(cuft_to_cbm(self.v_cuft.get())))

    @staticmethod
    def _fmt(value: float) -> str:
        if value == 0:
            return ""
        return f"{round_to(value, 6):g}"


def main() -> None:
    App().mainloop()


if __name__ == "__main__":
    main()
