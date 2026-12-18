import React from 'react';
import { TopBar, Hero, Footer, BRAND, BUILD_NAMES } from './components/Layout.jsx';
import WeightCard from './components/WeightCard.jsx';
import QuoteCard from './components/QuoteCard.jsx';
import ContainerCard from './components/ContainerCard.jsx';
import ConverterCard from './components/ConverterCard.jsx';

export default function App() {
  return (
    <>
      <TopBar repo={BRAND.repo} site={BRAND.site} mail={BRAND.mail} />
      <Hero
        title="Acrylic Trade Toolkit"
        description="Weight and material cost, FOB quotation, container loading and unit conversion for acrylic board games and custom acrylic parts. Built with React 18 and Vite on top of a shared, framework-free calculation core."
        current="React"
        builds={BUILD_NAMES}
      />
      <main className="container">
        <WeightCard />
        <QuoteCard />
        <ContainerCard />
        <ConverterCard />
      </main>
      <Footer site={BRAND.site} mail={BRAND.mail} />
    </>
  );
}
