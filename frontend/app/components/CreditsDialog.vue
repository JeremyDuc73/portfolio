<!-- The credits dialog, opened by the footer's « Crédits » button (night/page.js). Open-Meteo asks for a link next to
     the displayed weather (the weather line itself) and for a credit: here it is. -->
<template>
  <dialog class="credits" aria-labelledby="credits-title">
    <div class="credits-body">
      <h2 id="credits-title">Crédits</h2>
      <dl>
        <dt>Relief</dt>
        <dd>Données Copernicus financées par l'Union européenne (EU-DEM), SRTM et GMTED2010 de l'U.S. Geological Survey, via les <a href="https://github.com/tilezen/joerd" target="_blank" rel="noopener">AWS Terrain Tiles</a></dd>
        <dt>Sommets</dt>
        <dd><a href="https://www.wikidata.org/" target="_blank" rel="noopener">Wikidata</a></dd>
        <dt>Étoiles</dt>
        <dd>Yale Bright Star Catalog (Hoffleit et Warren), version JSON de <a href="https://github.com/brettonw/YaleBrightStarCatalog" target="_blank" rel="noopener">Bretton Wade</a> (MIT)</dd>
        <dt>Météo</dt>
        <dd><a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo.com</a> (<a href="https://creativecommons.org/licenses/by/4.0/deed.fr" target="_blank" rel="noopener">CC BY 4.0</a>)</dd>
      </dl>
      <form method="dialog"><button class="close" autofocus>Fermer</button></form>
    </div>
  </dialog>
</template>
