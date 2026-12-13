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
      fotos: todos('.district-viewer img[data-src]').map(img => img.dataset.src),
      estilos: todos('link[rel="stylesheet"]').map(link => link.getAttribute('href')),
      modulos: todos('script[type="module"][src]').map(script => script.getAttribute('src')),
    };
  }, await respuesta.text());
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
});

for (const [idioma, { ruta, inicio, proyectos, secciones }] of Object.entries(idiomas)) {
  test.describe(idioma.toUpperCase(), () => {
    test('destinos del HTML, fichas y fotos', async ({ page }) => {
      const { errores, fotos, carteles } = await leerPagina(page, ruta);
      expect(errores, `${idioma} · ${ruta}`).toEqual([]);
      expect(carteles.length).toBeGreaterThan(0);
      for (const foto of fotos) expect((await page.request.get(foto)).ok(), foto).toBeTruthy();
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

    test('lista y fichas con movimiento reducido', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const recorrido = await paradas(page);
      await page.goto(ruta + '#' + proyectos);
      await expect(page.locator('.walk-nav')).toBeHidden();
      await expect(page.locator('.projects')).toHaveId(proyectos);
      for (const { id, indice, ficha } of recorrido) {
        const cartel = page.locator('.project-grid article').nth(indice);
        await expect(cartel).toHaveId(id);
        const enlace = cartel.locator('.project-link');
        await enlace.scrollIntoViewIfNeeded();
        await expect(enlace).toBeInViewport();
        await enlace.press('Enter');
        const dialogo = page.locator('dialog[open]');
        await expect(dialogo).toHaveId(ficha);
        await page.keyboard.press('Escape');
        await expect(dialogo).toHaveCount(0);
        await expect(enlace).toBeFocused();
        await expect(page).toHaveURL(ruta + '#' + proyectos);
      }
    });

    test('descargas de CV y cambio de idioma', async ({ page }) => {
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
      const otro = idioma === 'es' ? 'en' : 'es';
      await page.locator('.language-picker summary').click();
      await page.locator(`.language-picker a[hreflang="${otro}"]`).click();
      await expect(page).toHaveURL(idiomas[otro].ruta);
      await expect(page.locator('html')).toHaveAttribute('lang', otro);
      await expect(page.locator('.language-picker [aria-current="page"]')).toHaveAttribute('lang', otro);
    });
  });
}
