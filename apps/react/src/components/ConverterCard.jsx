import React, { useState } from 'react';
import {
  mmToInch,
  inchToMm,
  kgToLb,
  lbToKg,
  cbmToCuFt,
  cuFtToCbm
} from '@jayi/acrylic-core';

const clean = (value) => {
  const n = Number(value.toFixed(6));
  return String(n);
};

function Pair({ unitA, unitB, forward, backward, labels }) {
  const [a, setA] = useState('');
  const [b, setB] = useState('');

  const onA = (value) => {
    setA(value);
    const n = parseFloat(value);
    setB(Number.isFinite(n) ? clean(forward(n)) : '');
  };

  const onB = (value) => {
    setB(value);
    const n = parseFloat(value);
    setA(Number.isFinite(n) ? clean(backward(n)) : '');
  };

  return (
    <div>
      <label>{labels}</label>
      <div className="row">
        <input type="number" step="0.01" placeholder={unitA} value={a} onChange={(e) => onA(e.target.value)} />
        <span>{unitA}</span>
      </div>
      <div className="row" style={{ marginTop: 8 }}>
        <input type="number" step="0.001" placeholder={unitB} value={b} onChange={(e) => onB(e.target.value)} />
        <span>{unitB}</span>
      </div>
    </div>
  );
}

export default function ConverterCard() {
  return (
    <section className="card">
      <h2><span className="n">04</span> Unit converter</h2>
      <p className="hint">Type in either field and the other side updates.</p>
      <div className="conv">
        <Pair labels="Length" unitA="mm" unitB="in" forward={mmToInch} backward={inchToMm} />
        <Pair labels="Weight" unitA="kg" unitB="lb" forward={kgToLb} backward={lbToKg} />
        <Pair labels="Volume" unitA="CBM" unitB="ft3" forward={cbmToCuFt} backward={cuFtToCbm} />
      </div>
    </section>
  );
}
