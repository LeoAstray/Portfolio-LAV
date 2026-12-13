const { test, expect } = require('@playwright/test');

const raiz = 'https://leoastray.github.io/Portfolio-LAV/';
const paginas = { es: raiz, en: raiz + 'en.html' };

test.use({ javaScriptEnabled: false });

test('el sitemap contiene solo las dos canónicas', async ({ page }) => {
  const respuesta = await page.request.get('/sitemap.xml');
  expect(respuesta.ok()).toBeTruthy();
  const mapa = await page.evaluate(xml => {
    const doc = new DOMParser().parseFromString(xml, 'application/xml');
    return {
      espacio: doc.documentElement.namespaceURI,
      urls: [...doc.querySelectorAll('urlset > url > loc')].map(loc => loc.textContent),
    };
  }, await respuesta.text());
  expect(mapa.espacio).toBe('http://www.sitemaps.org/schemas/sitemap/0.9');
  expect(mapa.urls.sort()).toEqual(Object.values(paginas).sort());
});

for (const [idioma, url] of Object.entries(paginas)) {
  test(`${idioma} · SEO, perfil y tarjeta social sin JavaScript`, async ({ page }) => {
    await page.goto('/' + url.slice(raiz.length));
    const puesto = await page.locator('.hero-role').textContent();
    const nombre = 'Leo Astray Villanueva';
    const titulo = nombre + ' · ' + puesto;
    await expect(page).toHaveTitle(titulo);
    await expect(page.locator('html')).toHaveAttribute('lang', idioma);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', url);
    const alternativos = page.locator('head link[rel="alternate"][hreflang]');
    await expect(alternativos).toHaveCount(2);
    for (const [lang, destino] of Object.entries(paginas)) {
      await expect(page.locator(`head link[hreflang="${lang}"]`)).toHaveAttribute('href', destino);
    }

    const perfil = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
    const foto = await page.locator('.portrait').getAttribute('src');
    expect(perfil).toMatchObject({
      '@context': 'https://schema.org', '@type': 'ProfilePage', url, inLanguage: idioma,
      mainEntity: {
        '@type': 'Person', '@id': raiz + '#leo-astray-villanueva',
        name: nombre, jobTitle: puesto, image: raiz + foto,
        sameAs: ['https://github.com/LeoAstray', 'https://www.linkedin.com/in/l-a-villanueva/'],
      },
    });
    expect((await page.request.get('/' + foto)).ok()).toBeTruthy();
    for (const enlace of perfil.mainEntity.sameAs) {
      await expect(page.locator(`.hero-social a[href="${enlace}"]`)).toHaveCount(1);
    }

    const meta = clave => page.locator(`meta[property="${clave}"], meta[name="${clave}"]`).getAttribute('content');
    expect(await meta('description')).toContain(nombre);
    expect(await meta('og:url')).toBe(url);
    expect(await meta('og:title')).toBe(titulo);
    expect(await meta('twitter:card')).toBe('summary_large_image');
    for (const campo of ['title', 'description', 'image', 'image:alt']) {
      const contenido = await meta('og:' + campo);
      expect(contenido).toBeTruthy();
      expect(await meta('twitter:' + campo)).toBe(contenido);
    }
    const imagen = `assets/brand/portfolio-${idioma}.jpg`;
    expect(await meta('og:image')).toBe(raiz + imagen);
    expect(await meta('og:image:alt')).toContain(nombre);
    expect(await meta('og:image:width')).toBe('1200');
    expect(await meta('og:image:height')).toBe('630');
    const respuesta = await page.request.get('/' + imagen);
    expect(respuesta.ok()).toBeTruthy();
    expect(respuesta.headers()['content-type']).toContain('image/jpeg');
    // Carga el JPEG en el documento sin ejecutar los módulos del portfolio.
    await page.evaluate(src => {
      const img = document.createElement('img');
      img.id = 'tarjeta';
      img.src = src;
      document.body.append(img);
    }, imagen);
    await expect.poll(() => page.locator('#tarjeta').evaluate(img =>
      [img.naturalWidth, img.naturalHeight])).toEqual([1200, 630]);
  });
}
