// Gera site/partilha.png (1200×630, pré-visualização de partilha) e site/apple-touch-icon.png (180×180)
// a partir do logótipo em vetor. Só é preciso voltar a correr se o logótipo mudar.
//   npm i -D playwright && npx playwright install chromium   (uma vez)
//   node ferramentas/partilha.cjs
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

const molde = pathToFileURL(path.join(__dirname, 'partilha.html')).href;
const site = path.join(__dirname, '..', 'site');

(async () => {
  const browser = await chromium.launch();
  const pagina = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await pagina.goto(molde, { waitUntil: 'networkidle' });
  await pagina.screenshot({ path: path.join(site, 'partilha.png'), clip: { x: 0, y: 0, width: 1200, height: 630 } });

  const icone = await browser.newPage({ viewport: { width: 180, height: 180 }, deviceScaleFactor: 1 });
  await icone.goto(molde + '#icone', { waitUntil: 'networkidle' });
  await icone.screenshot({ path: path.join(site, 'apple-touch-icon.png'), clip: { x: 0, y: 0, width: 180, height: 180 } });
  await browser.close();
  console.log('feito: site/partilha.png e site/apple-touch-icon.png');
})();
