const { test, expect } = require('@playwright/test');

const idiomas = {
  es: { ruta: '/', inicio: 'inicio', proyectos: 'proyectos', secciones: ['trayectoria', 'formacion', 'contacto'] },
  en: { ruta: '/en.html', inicio: 'home', proyectos: 'projects', secciones: ['experience', 'education', 'contact'] },
};

// El HTML original conserva los id que el recorrido traslada a .walk-stop.
async function leerPagina(page, ruta) {
  const respuesta = await page.request.get(ruta);
  expect(respuesta.ok(), ruta).toBeTruthy();
  return page.evaluate(html => {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const todos = selector => [...doc.querySelectorAll(selector)];
    const errores = [];
    const ids = new Set();
    for (const { id } of todos('[id]')) {
      if (!id || ids.has(id)) errores.push(`id="${id}" debe ser único y no vacío`);
      ids.add(id);
    }
    for (const atributo of ['aria-controls', 'aria-labelledby', 'aria-describedby']) {
      for (const el of todos('[' + atributo + ']')) {
        for (const id of el.getAttribute(atributo).split(/\s+/)) {
          if (!ids.has(id)) errores.push(`${el.localName} ${atributo}="${id}" requiere un id existente`);
        }
      }
    }
    for (const link of todos('[href^="#"]')) {
      const href = link.getAttribute('href');
      if (!ids.has(href.slice(1))) errores.push(`${link.localName} href="${href}" requiere un destino en el HTML`);
    }
    for (const link of todos('[data-sheet], .project-link, .archive-open')) {
      const id = link.dataset.sheet;
      const tipo = link.matches('.archive-open') ? 'dialog.project-archive' : 'dialog.project-sheet';
      if (!doc.getElementById(id)?.matches(tipo)) {
        errores.push(`${link.textContent.trim()} data-sheet="${id}" debe apuntar a ${tipo}`);
      }
    }
    for (const item of todos('[data-photo], .hero .district-open, .project-grid article')) {
      const id = item.dataset.photo;
      const foto = doc.getElementById(id);
      if (!foto?.matches('.district-viewer figure') || !foto.querySelector('img[data-src]')?.dataset.src) {
        errores.push(`${item.id || item.className} data-photo="${id}" requiere una figura del visor con imagen`);
      }
    }
    const carteles = todos('.project-grid article').map(item => {
      const link = item.querySelector('.project-link');
      const copia = todos('.project-archive a').find(a => a.getAttribute('href') === link?.getAttribute('href'));
      if (!item.id || !item.dataset.stop || !link || !copia || copia.dataset.sheet !== link.dataset.sheet) {
        errores.push(`Cartel ${item.id}: se esperan id, data-stop y la misma ficha que en la galería`);
      }
      return { id: item.id, nombre: item.dataset.stop, ficha: link?.dataset.sheet };
    });
    return {
      errores, carteles,
      traducciones: todos('[data-alt-id]').map(el => [el.id, el.dataset.altId]),
      recursos: ['src', 'href', 'data-src', 'data-bg', 'data-bg-small'].flatMap(attr =>
        todos('[' + attr + ']').map(el => el.getAttribute(attr))),
      estilos: todos('link[rel="stylesheet"]').map(link => link.getAttribute('href')),
      modulos: todos('script[type="module"][src]').map(script => script.getAttribute('src')),
    };
  }, await respuesta.text());
}

// Recorre las dependencias locales sin consultar sitios externos en CI.
async function comprobarRecursos(request, baseURL, recursos) {
  const local = new URL(baseURL).origin;
  const pendientes = new Map();
  function agregar(ruta, origen) {
    if (!ruta || ruta.startsWith('#')) return;
    const url = new URL(ruta, origen);
    if (url.origin !== local) return;
    url.hash = '';
    if (!pendientes.has(url.href)) pendientes.set(url.href, origen);
  }
  for (const ruta of recursos) agregar(ruta, baseURL);
  for (const [url, origen] of pendientes) {
    const respuesta = await request.get(url, { maxRedirects: 0 });
    const contexto = `${origen} → ${url}`;
    expect(respuesta.status(), contexto + ' debe responder HTTP 200').toBe(200);
    expect((await respuesta.body()).length, contexto + ' debe tener contenido').toBeGreaterThan(0);
    const ruta = new URL(url).pathname;
    if (ruta.endsWith('.css')) {
      for (const [, archivo] of (await respuesta.text()).matchAll(/url\(\s*["']?([^"')\s]+)/g)) {
        agregar(archivo, url);
      }
    }
    if (ruta.endsWith('.js')) {
      const codigo = await respuesta.text();
      for (const [, modulo] of codigo.matchAll(/(?:import|from)\s*['"]([^'"]+)['"]/g)) agregar(modulo, url);
      // El audio se resuelve desde el HTML, no desde el directorio del módulo.
      for (const [, audio] of codigo.matchAll(/['"](assets\/audio\/[^'"]+)['"]/g)) agregar(audio, baseURL);
    }
  }
}

test('ES y EN comparten rutas y versiones de estilos y módulos', async ({ page }) => {
  const es = await leerPagina(page, idiomas.es.ruta);
  const en = await leerPagina(page, idiomas.en.ruta);
  for (const tipo of ['estilos', 'modulos']) {
    expect(es[tipo].length, tipo).toBeGreaterThan(0);
    expect(en[tipo], `EN debe usar los mismos ${tipo} que ES`).toEqual(es[tipo]);
    for (const url of es[tipo]) expect((await page.request.get(url)).ok(), url).toBeTruthy();
  }
  expect(en.carteles.map(c => c.id)).toEqual(es.carteles.map(c => c.id));
  expect(en.traducciones).toEqual(es.traducciones.map(([local, alternativo]) => [alternativo, local]));
});

for (const [idioma, { ruta, inicio, proyectos, secciones }] of Object.entries(idiomas)) {
  test.describe(idioma.toUpperCase(), () => {
    test('destinos del HTML, fichas y fotos', async ({ page, baseURL }) => {
      const { errores, recursos, carteles } = await leerPagina(page, ruta);
      expect(errores, `${idioma} · ${ruta}`).toEqual([]);
      expect(carteles.length).toBeGreaterThan(0);
      await comprobarRecursos(page.request, baseURL, recursos);
    });

    async function paradas(page) {
      const { carteles } = await leerPagina(page, ruta);
      expect(carteles.length).toBeGreaterThan(0);
      return carteles.map((cartel, i) => ({
        ...cartel, indice: i, hash: '#' + (i ? cartel.id : proyectos),
      }));
    }

    async function comprobarParada(page, { indice, hash, nombre }, teclado = false) {
      await expect(page).toHaveURL(ruta + hash);
      const parada = page.locator('.walk-stop').nth(indice);
      await expect(parada).toHaveId(hash.slice(1));
      // El cartel puede verse completo aunque el navegador haya parado a mitad de tramo.
      await expect.poll(() => parada.evaluate(el => Math.abs(el.getBoundingClientRect().top)),
        { message: `La parada ${hash} debe quedar alineada con el borde superior` }).toBeLessThanOrEqual(1);
      const activo = page.locator('.walk-map a[aria-current="step"]');
      await expect(activo).toHaveAttribute('href', hash);
      await expect(activo).toHaveText(nombre);
      const cartel = page.locator('.project-grid article').nth(indice);
      if (teclado) await expect(cartel.locator('.project-link')).toBeFocused();
      await expect(cartel).toBeInViewport();
      await expect(cartel).toHaveCSS('opacity', '1');
      // Durante el giro pueden coincidir dos carteles en pantalla.
      const visibles = page.locator('.project-grid article:visible');
      await expect(visibles).toHaveCount(1);
      await expect(visibles).toHaveAttribute('data-stop', nombre);
      await expect(page.locator('.projects .district-open')).toHaveAttribute('data-photo', await cartel.getAttribute('data-photo'));
    }

    for (const [width, height] of [[1280, 900], [390, 680]]) {
      test(`teclado de ida y vuelta a ${width} px`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        const recorrido = await paradas(page);
        await page.goto(ruta + '#' + inicio);
        await page.locator('.hero-copy .button-primary').press('Enter');
        await comprobarParada(page, recorrido[0], true);
        for (const parada of recorrido.slice(1)) {
          await page.keyboard.press('ArrowRight');
          await comprobarParada(page, parada, true);
        }
        for (const parada of recorrido.slice(0, -1).reverse()) {
          await page.keyboard.press('ArrowLeft');
          await comprobarParada(page, parada, true);
        }
        await page.keyboard.press('ArrowLeft');
        await expect(page.locator('.hero h1')).toBeFocused();
        await expect(page).toHaveURL(ruta + '#' + inicio);
      });
    }

    test('enlaces directos a carteles y secciones', async ({ page }) => {
      const recorrido = await paradas(page);
      // Forzar una carga nueva para probar el arranque con fragmento.
      for (const parada of recorrido) {
        await page.goto('about:blank');
        await page.goto(ruta + parada.hash);
        await comprobarParada(page, parada);
      }
      await page.locator('.project-link:visible').press('ArrowRight');
      await expect(page).toHaveURL(ruta + '#' + secciones[0]);
      await expect(page.locator('.trajectory h2')).toBeFocused();
      if (idioma === 'en') {
        await page.goto('about:blank');
        await page.goto('/en.html#proyectos');
        await comprobarParada(page, recorrido[0]);
      }
      for (const id of [inicio, ...secciones]) {
        await page.goto('about:blank');
        await page.goto(ruta + '#' + id);
        await expect(page.locator('#' + id)).toBeInViewport();
        await expect(page).toHaveURL(ruta + '#' + id);
      }
    });

    test('fondos móviles y original del visor en la primera visita', async ({ page, browserName }) => {
      await page.setViewportSize({ width: 390, height: 680 });
      const fotos = [];
      page.on('response', response => {
        const path = new URL(response.url()).pathname;
        if (path.startsWith('/assets/barrio/')) fotos.push(path.slice(1));
      });
      await page.goto(ruta);
      const iniciales = await page.locator('.hero .district-open, .project-grid article').evaluateAll(items =>
        items.slice(0, 2).map(item => {
          const { src, bgSmall } = document.getElementById(item.dataset.photo).querySelector('img').dataset;
          return { src, bgSmall };
        }));
      await expect(page.locator('#intro')).toBeHidden({ timeout: 10000 });
      await expect.poll(() => new Set(fotos).size).toBe(2);
      // WebKit en Windows puede elegir el JPEG de respaldo.
      for (const { src, bgSmall } of iniciales) {
        if (browserName === 'chromium') expect(fotos).toContain(bgSmall);
        else expect(fotos.some(foto => foto === bgSmall || foto === src)).toBeTruthy();
      }
      await page.locator('.hero .district-open').press('Enter');
      const original = page.locator('.district-viewer figure:visible img');
      await expect(original).toHaveAttribute('src', iniciales[0].src);
      await original.evaluate(img => img.decode());
      await page.keyboard.press('Escape');
      await expect(page.locator('.hero .district-open')).toBeFocused();
    });

    for (const [width, height] of [[1280, 720], [390, 680]]) {
      test(`lista y fichas con movimiento reducido a ${width} px`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await page.emulateMedia({ reducedMotion: 'reduce' });
        const fondos = new Set();
        page.on('request', request => {
          const path = new URL(request.url()).pathname;
          if (path.startsWith('/assets/barrio/')) fondos.add(path.slice(1));
        });
        const recorrido = await paradas(page);
        await page.goto(ruta + '#' + proyectos);
        await expect(page.locator('.walk-nav')).toBeHidden();
        await expect(page.locator('.projects')).toHaveId(proyectos);
        for (const { id, indice, ficha, hash } of recorrido) {
          const cartel = page.locator('.project-grid article').nth(indice);
          await expect(cartel).toHaveId(id);
          const enlace = cartel.locator('.project-link');
          // En escritorio dos carteles pueden compartir fila. El enlace directo
          // distingue sus anclas. En móvil se llega a cada fila por desplazamiento.
          if (width === 1280) await page.goto(ruta + hash);
          else await cartel.evaluate(el => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
          await expect(page).toHaveURL(ruta + hash);
          await expect(enlace).toBeInViewport();
          await enlace.press('Enter');
          const dialogo = page.locator('dialog[open]');
          await expect(dialogo).toHaveId(ficha);
          await expect(page).toHaveURL(ruta + '#' + ficha);
          await page.keyboard.press('Escape');
          await expect(dialogo).toHaveCount(0);
          await expect(enlace).toBeFocused();
          await expect(page).toHaveURL(ruta + hash);
        }
        const fachada = await page.locator('.hero .district-open').evaluate(button => {
          const { src, bg, bgSmall } = document.getElementById(button.dataset.photo).querySelector('img').dataset;
          return [src, bg, bgSmall];
        });
        expect(fondos.size).toBe(1);
        expect(fachada).toContain([...fondos][0]);
      });
    }

    test('carteles y controles de proyectos con zoom', async ({ page }) => {
      for (const [width, height] of [[956, 474], [478, 237], [320, 200]]) {
        await page.setViewportSize({ width, height });
        await page.goto(ruta + '#' + proyectos);
        await expect(page.locator('.language-picker')).toHaveClass(/is-pinned/);
        await page.evaluate(() => document.fonts.ready);

        const carteles = await page.locator('.project-poster').evaluateAll(elementos =>
          elementos.map(el => [el.offsetWidth, el.offsetHeight]));
        for (const [ancho, alto] of carteles) {
          expect(Math.abs(ancho - carteles[0][0])).toBeLessThanOrEqual(1);
          expect(Math.abs(alto - carteles[0][1])).toBeLessThanOrEqual(1);
        }

        const selector = await page.locator('.language-picker summary').boundingBox();
        const galeria = await page.locator('.project-actions .archive-open').boundingBox();
        expect(galeria.x + galeria.width).toBeLessThan(selector.x);
        if (width <= 478) {
          // Mide ambos elementos en el mismo fotograma durante el salto al ancla.
          const espacio = await page.locator('.projects .section-head').evaluate(cabecera => {
            const titulo = cabecera.querySelector('h2').getBoundingClientRect();
            const foto = cabecera.querySelector('.district-open').getBoundingClientRect();
            return foto.top - titulo.bottom;
          });
          expect(espacio).toBeGreaterThanOrEqual(20);
        }
      }
    });

    test('desplazamiento nativo y URL sin entradas adicionales', async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 800 });
      const recorrido = await paradas(page);
      await page.goto(ruta + recorrido[0].hash);
      await comprobarParada(page, recorrido[0]);
      const historial = await page.evaluate(() => history.length);
      await page.keyboard.press('PageDown');
      await expect(page).toHaveURL(ruta + recorrido[1].hash);
      await expect(page.locator('.walk-map [aria-current]')).toHaveText(recorrido[1].nombre);
      await page.keyboard.press('PageUp');
      await expect(page).toHaveURL(ruta + recorrido[0].hash);
      await page.keyboard.press('End');
      await expect(page).toHaveURL(ruta + '#' + secciones.at(-1));
      await page.keyboard.press('Home');
      await expect(page).toHaveURL(ruta + '#' + inicio);
      // Salto nativo sin pulsación ni rueda, como al mover la barra lateral.
      await page.locator('.walk-stop').nth(1).evaluate(el => el.scrollIntoView({ behavior: 'instant' }));
      await comprobarParada(page, recorrido[1]);
      expect(await page.evaluate(() => history.length)).toBe(historial);
      const copia = page.url();
      await page.goto('about:blank');
      await page.goto(copia);
      await comprobarParada(page, recorrido[1]);
    });

    test('Atrás y Adelante recuperan el cartel', async ({ page }) => {
      const recorrido = await paradas(page);
      await page.goto(ruta + '#' + inicio);
      await page.locator('.hero-copy .button-primary').press('Enter');
      await comprobarParada(page, recorrido[0], true);
      await page.keyboard.press('ArrowRight');
      await comprobarParada(page, recorrido[1], true);
      await page.goBack();
      await comprobarParada(page, recorrido[0]);
      await page.goForward();
      await comprobarParada(page, recorrido[1]);
    });

    test('una ráfaga de rueda avanza una sola parada', async ({ page }) => {
      const recorrido = await paradas(page);
      await page.goto(ruta + '#' + proyectos);
      await comprobarParada(page, recorrido[0]);
      await page.mouse.move(350, 350);
      for (let i = 0; i < 3; i++) await page.mouse.wheel(0, 350);
      await comprobarParada(page, recorrido[1]);
      await page.mouse.wheel(0, -350);
      await comprobarParada(page, recorrido[0]);
    });

    test('selector en la lista móvil con movimiento reducido', async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 680 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const recorrido = await paradas(page);
      const otro = idioma === 'es' ? 'en' : 'es';
      await page.goto(ruta + '#' + proyectos);
      await page.locator('.project').nth(1).evaluate(el => el.scrollIntoView());
      await expect(page).toHaveURL(ruta + recorrido[1].hash);
      await page.locator('.language-picker summary').press('Enter');
      await page.locator(`.language-picker a[hreflang="${otro}"]`).press('Enter');
      await expect(page).toHaveURL(idiomas[otro].ruta + recorrido[1].hash);
      await expect(page.locator(recorrido[1].hash)).toBeInViewport();
    });

    test('cambiar de idioma conserva cada destino', async ({ page }) => {
      const otro = idioma === 'es' ? 'en' : 'es';
      const destino = idiomas[otro];
      const recorrido = await paradas(page);
      const pares = [
        [inicio, destino.inicio], [proyectos, destino.proyectos],
        ...recorrido.slice(1).map(({ id }) => [id, id]),
        ...secciones.map((id, i) => [id, destino.secciones[i]]),
      ];
      for (const [origen, traducido] of pares) {
        await page.goto(ruta + '#' + origen);
        const selector = page.locator('.language-picker summary');
        await expect(selector).toBeInViewport();
        await selector.click();
        await page.locator(`.language-picker a[hreflang="${otro}"]`).click();
        await expect(page).toHaveURL(destino.ruta + '#' + traducido);
        await expect(page.locator('html')).toHaveAttribute('lang', otro);
        await expect(page.locator('.language-picker [aria-current="page"]')).toHaveAttribute('lang', otro);
        await expect(page.locator('#' + traducido)).toBeInViewport();
      }
    });

    test('descargas de CV y selector junto al CV', async ({ page }) => {
      await page.goto(ruta + '#' + inicio);
      const codigo = idioma.toUpperCase();
      const pdf = `CV_${codigo}_Leo_Astray_Villanueva.pdf`;
      for (const zona of ['.topbar', 'footer']) {
        const enlace = page.locator(zona + ' a[download]');
        await expect(enlace).toHaveAttribute('href', 'assets/' + pdf);
        await expect(enlace).toContainText('(' + codigo + ')');
        const descarga = page.waitForEvent('download');
        await enlace.click();
        const archivo = await descarga;
        expect(archivo.suggestedFilename()).toBe(pdf);
        expect(await archivo.failure()).toBeNull();
      }
      await expect(page.locator('html')).toHaveAttribute('lang', idioma);
      await expect(page.locator('.language-picker [aria-current="page"]')).toHaveAttribute('lang', idioma);
      for (const width of [320, 390, 1280]) {
        await page.setViewportSize({ width, height: 800 });
        await page.goto('about:blank');
        await page.goto(ruta + '#' + inicio);
        const cv = await page.locator('.cv-link').boundingBox();
        const selector = await page.locator('.language-picker summary').boundingBox();
        expect(selector.x).toBeGreaterThanOrEqual(cv.x + cv.width);
        expect(selector.x + selector.width).toBeLessThanOrEqual(width);
      }
    });
  });
}
