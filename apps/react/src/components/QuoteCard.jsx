import React, { useMemo, useState } from 'react';
import { quote } from '@jayi/acrylic-core';
import { Field, Output } from './Layout.jsx';
import { fmt, toNumber } from '../format.js';

const INITIAL = {
  material: '0.45',
  processing: '0.35',
  packaging: '0.18',
  waste: '5',
  margin: '22',
  quantity: '1000'
};

export default function QuoteCard() {
  const [form, setForm] = useState(INITIAL);
  const set = (key) => (value) => setForm((prev) => ({ ...prev, [key]: value }));

  const result = useMemo(() => quote({
    materialPerPart: toNumber(form.material),
    processingPerPart: toNumber(form.processing),
    packagingPerPart: toNumber(form.packaging),
    wastePercent: toNumber(form.waste),
    marginPercent: toNumber(form.margin),
    quantity: toNumber(form.quantity)
  }), [form]);

  return (
    <section className="card">
      <h2><span className="n">02</span> FOB quotation builder</h2>
      <p className="hint">
        Cost / part = (material + processing + packaging) &times; (1 + waste). FOB / part adds
        the target margin.
      </p>

      <div className="field-grid">
        <Field label="Material / part (USD)" value={form.material} onChange={set('material')} step="0.01" />
        <Field label="Processing / part (USD)" value={form.processing} onChange={set('processing')} step="0.01" />
        <Field label="Packaging / part (USD)" value={form.packaging} onChange={set('packaging')} step="0.01" />
        <Field label="Waste and scrap (%)" value={form.waste} onChange={set('waste')} step="0.5" />
        <Field label="Target margin (%)" value={form.margin} onChange={set('margin')} step="0.5" />
        <Field label="Order quantity (pcs)" value={form.quantity} onChange={set('quantity')} />
      </div>

      <div className="out">
        <Output label="Cost / part" value={fmt(result.costPerPart, 3)} unit=" USD" />
        <Output label="FOB price / part" value={fmt(result.fobPricePerPart, 3)} unit=" USD" />
        <Output label="Order value" value={fmt(result.orderValue, 2)} unit=" USD" />
        <Output label="Gross profit" value={fmt(result.grossProfit, 2)} unit=" USD" />
      </div>

      <p className="warn">
        {result.grossMarginPercent > 0
          ? `Gross margin on FOB price: ${fmt(result.grossMarginPercent, 1)}%.`
          : ''}
      </p>
    </section>
  );
}
