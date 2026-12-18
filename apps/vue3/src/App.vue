<script setup>
import WeightCard from './components/WeightCard.vue';
import QuoteCard from './components/QuoteCard.vue';
import ContainerCard from './components/ContainerCard.vue';
import ConverterCard from './components/ConverterCard.vue';

const brand = {
  site: 'https://jayiacrylicgames.com',
  mail: 'games@jayiacrylic.com',
  repo: 'https://github.com/xjlxjlxjl666/jayi-acrylic-tools'
};

const builds = ['Vanilla web', 'React', 'Vue 2', 'Vue 3', 'Flutter', 'Windows desktop'];
</script>

<template>
  <div class="topbar">
    <a class="brand" href="../../index.html"><span class="mark"></span> JayiAcrylicGames</a>
    <nav class="topnav">
      <a href="../../index.html">All builds</a>
      <a :href="brand.site" target="_blank" rel="noopener">Website</a>
      <a :href="'mailto:' + brand.mail">Contact</a>
      <a :href="brand.repo" target="_blank" rel="noopener">GitHub</a>
    </nav>
  </div>

  <header class="hero">
    <div class="badge">Vue 3 build &middot; Composition API</div>
    <h1>Acrylic Trade Toolkit</h1>
    <p>
      Weight and material cost, FOB quotation, container loading and unit conversion for acrylic
      board games and custom acrylic parts. The same framework-free calculation core powers this
      Vue 3 front end.
    </p>
    <div class="chips">
      <span v-for="name in builds" :key="name" :class="name === 'Vue 3' ? 'chip active' : 'chip'">
        {{ name }}
      </span>
    </div>
  </header>

  <main class="container">
    <WeightCard />
    <QuoteCard />
    <ContainerCard />
    <ConverterCard />
  </main>

  <footer class="site">
    <div class="foot-links">
      <a :href="brand.site" target="_blank" rel="noopener">jayiacrylicgames.com</a>
      <a :href="'mailto:' + brand.mail">{{ brand.mail }}</a>
      <a href="../../index.html">All builds</a>
    </div>
    <div>Acrylic board games, custom game pieces and OEM projects since 2004.</div>
    <p class="note">
      Figures are indicative planning values only. Density, material price, packaging and container
      capacity vary - confirm the final offer with our sales team. Developed by the JayiAcrylicGames
      team.
    </p>
  </footer>
</template>
