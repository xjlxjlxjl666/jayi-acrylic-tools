import React from 'react';

export function TopBar({ repo, site, mail }) {
  return (
    <div className="topbar">
      <a className="brand" href="../../index.html">
        <span className="mark" />
        JayiAcrylicGames
      </a>
      <nav className="topnav">
        <a href="../../index.html">All builds</a>
        <a href={site} target="_blank" rel="noopener noreferrer">Website</a>
        <a href={`mailto:${mail}`}>Contact</a>
        <a href={repo} target="_blank" rel="noopener noreferrer">GitHub</a>
      </nav>
    </div>
  );
}

export function Hero({ title, description, current, builds }) {
  return (
    <header className="hero">
      <div className="badge">React build &middot; React 18 + Vite</div>
      <h1>{title}</h1>
      <p>{description}</p>
      <div className="chips">
        {builds.map((name) => (
          <span key={name} className={name === current ? 'chip active' : 'chip'}>{name}</span>
        ))}
      </div>
    </header>
  );
}

export function Footer({ site, mail }) {
  return (
    <footer className="site">
      <div className="foot-links">
        <a href={site} target="_blank" rel="noopener noreferrer">{site.replace(/^https?:\/\//, '')}</a>
        <a href={`mailto:${mail}`}>{mail}</a>
        <a href="../../index.html">All builds</a>
      </div>
      <div>Acrylic board games, custom game pieces and OEM projects since 2004.</div>
      <p className="note">
        Figures are indicative planning values only. Density, material price, packaging and
        container capacity vary - confirm the final offer with our sales team.
        Developed by the JayiAcrylicGames team.
      </p>
    </footer>
  );
}

export function Field({ label, value, onChange, step = '1' }) {
  return (
    <div>
      <label>{label}</label>
      <input
        type="number"
        min="0"
        step={step}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}

export function Output({ label, value, unit }) {
  return (
    <div>
      <span className="k">{label}</span>
      <span className="v">{value}<small>{unit}</small></span>
    </div>
  );
}

export const BRAND = {
  site: 'https://jayiacrylicgames.com',
  mail: 'games@jayiacrylic.com',
  repo: 'https://github.com/xjlxjlxjl666/jayi-acrylic-tools'
};

export const BUILD_NAMES = ['Vanilla web', 'React', 'Vue 2', 'Vue 3', 'Flutter', 'Windows desktop'];
