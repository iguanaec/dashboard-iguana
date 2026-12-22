// Genera panel-iguana.html: el panel completo (modo diseño, datos de ejemplo) en UN solo archivo.
// Uso: node build-demo.mjs [ruta-salida-artifact]
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const read = (f) => readFileSync(join(here, f), 'utf8');
const b64 = (f, mime) => `data:${mime};base64,${readFileSync(join(here, f)).toString('base64')}`;
const safe = (js) => js.replace(/<\/script/gi, '<\\/script');

const css = ['design-system/tokens.css', 'styles.css'].map(read).join('\n')
  .replace(/url\("images\/([\w-]+)\.webp"\)/g, (_m, n) => `url("${b64(`images/${n}.webp`, 'image/webp')}")`);

let html = read('index.html')
  .replace(/<link href="design-system\/tokens\.css"[^>]*>\n<link href="styles\.css"[^>]*>/, () => `<style>\n${css}\n</style>`)
  .replace('<script src="design-system/icons.js"></script>', () => `<script>\n${safe(read('design-system/icons.js'))}\n</script>`)
  .replace('<script src="demo-api.js"></script>', () => `<script>\n${safe(read('demo-api.js'))}\n</script>`)
  .replace('<script src="whatsapp-settings.js"></script>', () => `<script>\n${safe(read('whatsapp-settings.js'))}\n</script>`)
  .replace(/href="images\/favicon-32\.png"/, () => `href="${b64('images/favicon-32.png', 'image/png')}"`)
  .replace(/href="images\/apple-touch-icon\.png"/, () => `href="${b64('images/apple-touch-icon.png', 'image/png')}"`)
  .replace(/src="images\/apple-touch-icon\.png"/g, () => `src="${b64('images/apple-touch-icon.png', 'image/png')}"`)
  .replace(/src="images\/(banner-\d)\.jpg"/g, (_m, n) => `src="${b64(`images/${n}.jpg`, 'image/jpeg')}"`)
  .replace(/src="images\/logo-iguana\.webp"/g, () => `src="${b64('images/logo-iguana.webp', 'image/webp')}"`);

writeFileSync(join(here, 'panel-iguana.html'), html);
console.log('panel-iguana.html', (html.length / 1024).toFixed(0) + ' KB');

// Variante para publicar como Artifact: documento completo, con una descripción para el buscador de artefactos.
if (process.argv[2]) {
  const search = '<meta name="claude:search" content="Diseño de un panel de citas para un negocio, con datos de ejemplo: inicio con widget personalizable, calendario, clientes, ingresos, gastos y ajustes. Estilo Iguana: azul, verde lima e iconos, para celular y escritorio.">';
  const art = html.replace('</title>', () => `</title>\n${search}`);
  writeFileSync(process.argv[2], art);
  console.log('artifact', (art.length / 1024).toFixed(0) + ' KB');
}
