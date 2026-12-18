import React, { useMemo, useState } from 'react';
import { containerLoad, CONTAINER_OPTIONS } from '@jayi/acrylic-core';
import { Field, Output } from './Layout.jsx';
import { fmt, toNumber } from '../format.js';

const INITIAL = {
  length: '40',
  width: '30',
  height: '25',
  pieces: '20',
  container: '40HQ',
  weight: '0'
};

export default function ContainerCard() {
  const [form, setForm] = useState(INITIAL);
  const set = (key) => (value) => setForm((prev) => ({ ...prev, [key]: value }));

  const result = useMemo(() => containerLoad({
    cartonLengthCm: toNumber(form.length),
    cartonWidthCm: toNumber(form.width),
    cartonHeightCm: toNumber(form.height),
    piecesPerCarton: toNumber(form.pieces),
    container: form.container,
    weightPerPartG: toNumber(form.weight)
  }), [form]);

  const notes = [];
  if (result.cartonCbm > 0) {
    notes.push(`Space utilisation: ${fmt(result.usedCbm, 1)} of ${result.capacityCbm} CBM (${fmt(result.utilisationPercent, 1)}%).`);
  }
  if (result.overload) {
    notes.push('Estimated cargo weight is above the typical payload for this container - check with your forwarder.');
  }

  return (
    <section className="card">
      <h2><span className="n">03</span> Container loading estimate</h2>
      <p className="hint">Usable capacity used: 20GP ≈ 28 CBM, 40GP ≈ 58 CBM, 40HQ ≈ 68 CBM.</p>

      <div className="field-grid">
        <Field label="Carton L (cm)" value={form.length} onChange={set('length')} step="0.1" />
        <Field label="Carton W (cm)" value={form.width} onChange={set('width')} step="0.1" />
        <Field label="Carton H (cm)" value={form.height} onChange={set('height')} step="0.1" />
        <Field label="Pieces / carton" value={form.pieces} onChange={set('pieces')} />
        <div>
          <label htmlFor="container-type">Container</label>
          <select
            id="container-type"
            value={form.container}
            onChange={(event) => set('container')(event.target.value)}
          >
            {CONTAINER_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>
        <Field label="Weight / part (g, optional)" value={form.weight} onChange={set('weight')} step="0.1" />
      </div>

      <div className="out">
        <Output label="Carton volume" value={fmt(result.cartonCbm, 4)} unit=" CBM" />
        <Output label="Cartons" value={fmt(result.cartons, 0)} unit=" ctns" />
        <Output label="Total pieces" value={fmt(result.totalPieces, 0)} unit=" pcs" />
        <Output label="Cargo weight" value={fmt(result.cargoTons, 2)} unit=" t" />
      </div>

      <p className="warn">{notes.join(' ')}</p>
    </section>
  );
}
