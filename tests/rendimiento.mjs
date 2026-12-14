import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname } from 'node:path';
import { gzipSync } from 'node:zlib';
import { launch } from 'chrome-launcher';
import lighthouse from 'lighthouse';
import desktop from 'lighthouse/core/config/desktop-config.js';

// Las mediciones de la fase 4.3 usaron gzip para los recursos de texto.
const tipos = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
  '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.avif': 'image/avif',
  '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg',
};
const servidor = createServer(async (req, res) => {
  const ruta = new URL(req.url, 'http://localhost').pathname;
  const archivo = ruta === '/' ? '/index.html' : ruta;
  const tipo = tipos[extname(archivo)];
  if (!tipo || !/^\/(?:index\.html|en\.html|(?:assets|scripts|styles)\/)/.test(archivo)) {
    res.writeHead(404).end();
    return;
  }
  try {
    let contenido = await readFile('.' + archivo);
    if (/\.(html|css|js|svg)$/.test(archivo)) {
      contenido = gzipSync(contenido);
      res.setHeader('Content-Encoding', 'gzip');
    }
    res.writeHead(200, { 'Content-Type': tipo, 'Content-Length': contenido.length });
    res.end(contenido);
  } catch {
    res.writeHead(404).end();
  }
});

const mediana = valores => valores.sort((a, b) => a - b)[1];

async function medir(port, idioma, ruta, movil) {
  const etiqueta = `Chrome · ${idioma} · ${movil ? 'móvil' : 'escritorio'}`;
  const muestras = [];
  for (let i = 0; i < 3; i++) {
    const url = `http://127.0.0.1:${servidor.address().port}${ruta}`;
    const { lhr } = await lighthouse(url, {
      port, onlyCategories: ['performance', 'seo'], logLevel: 'error',
    }, movil ? undefined : desktop);
    if (lhr.runtimeError) throw Error(`${etiqueta} · ${lhr.runtimeError.message}`);
    muestras.push(lhr);
  }

  function comprobar(nombre, valor, limite, minimo = false) {
    const ok = Number.isFinite(valor) && (minimo ? valor >= limite : valor <= limite);
    const mensaje = `${etiqueta} · ${nombre} = ${valor}, esperado ${minimo ? '>=' : '<='} ${limite}`;
    if (ok) console.log(mensaje);
    else {
      console.error(mensaje);
      process.exitCode = 1;
    }
  }

  const metrica = id => mediana(muestras.map(m => m.audits[id].numericValue));
  comprobar('Rendimiento', mediana(muestras.map(m => m.categories.performance.score * 100)), movil ? 95 : 98, true);
  comprobar('SEO', mediana(muestras.map(m => m.categories.seo.score * 100)), 100, true);
  if (movil) {
    comprobar('LCP (ms)', metrica('largest-contentful-paint'), 2500);
    comprobar('Transferencia (KiB)', metrica('total-byte-weight') / 1024, 800);
    comprobar('CLS', metrica('cumulative-layout-shift'), 0.05);
  }
}

await new Promise(resolve => servidor.listen(0, '127.0.0.1', resolve));
let chrome;
try {
  chrome = await launch({ chromeFlags: ['--headless=new', '--disable-extensions'] });
  for (const [idioma, ruta] of [['ES', '/'], ['EN', '/en.html']]) {
    await medir(chrome.port, idioma, ruta, true);
    await medir(chrome.port, idioma, ruta, false);
  }
} finally {
  servidor.close();
  await chrome?.kill();
}
