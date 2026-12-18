import React, { useMemo, useState } from 'react';
import { materialCost, densityHint } from '@jayi/acrylic-core';
import { Field, Output } from './Layout.jsx';
import { fmt, toNumber } from '../format.js';

const INITIAL = {
  length: '120',
  width: '60',
  thickness: '5',
  quantity: '1000',
  density: '1.19',
  price: '3.2'
};

export default function WeightCard() {
  const [form, setForm] = useState(INITIAL);
  const set = (key) => (value) => setForm((prev) => ({ ...prev, [key]: value }));

  const result = useMemo(() => materialCost({
    lengthMm: toNumber(form.length),
    widthMm: toNumber(form.width),
    thicknessMm: toNumber(form.thickness),
    quantity: toNumber(form.quantity),
    density: toNumber(form.density),
    pricePerKg: toNumber(form.price)
  }), [form]);

  const hint = densityHint(toNumber(form.density));

  return (
    <section className="card">
      <h2><span className="n">01</span> Part weight &amp; material cost</h2>
      <p className="hint">
        Volume = L &times; W &times; T. Weight = volume &times; density; cast PMMA is normally
        1.19-1.20 g/cm&sup3;.
      </p>

      <div className="field-grid">
        <Field label="Length (mm)" value={form.length} onChange={set('length')} step="0.1" />
        <Field label="Width (mm)" value={form.width} onChange={set('width')} step="0.1" />
        <Field label="Thickness (mm)" value={form.thickness} onChange={set('thickness')} step="0.1" />
        <Field label="Quantity (pcs)" value={form.quantity} onChange={set('quantity')} />
        <Field label="Density (g/cm³)" value={form.density} onChange={set('density')} step="0.01" />
        <Field label="Acrylic price (USD/kg)" value={form.price} onChange={set('price')} step="0.1" />
      </div>

      <div className="out">
        <Output label="Volume / part" value={fmt(result.volumeCm3, 2)} unit=" cm³" />
        <Output label="Weight / part" value={fmt(result.unitWeightG, 2)} unit=" g" />
        <Output label="Total weight" value={fmt(result.totalWeightKg, 3)} unit=" kg" />
        <Output label="Material cost" value={fmt(result.materialCostUsd, 2)} unit=" USD" />
        <Output label="Material / part" value={fmt(result.materialCostPerPartUsd, 3)} unit=" USD" />
      </div>

      <p className="warn">{hint}</p>
    </section>
  );
}
