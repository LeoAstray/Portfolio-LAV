const { test, expect } = require('@playwright/test');

for (const [lang, ruta, proyectos] of [['ES', '/', '#proyectos'], ['EN', '/en.html', '#projects']]) {
  test(lang + ' · enlaces directos y copia de las cuatro fichas', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', { value: {
        writeText: async url => { window.copia = url; },
      } });
    });
    await page.goto(ruta + proyectos);
    const ids = await page.locator('.project-sheet').evaluateAll(items => items.map(d => d.id));
    expect(ids).toHaveLength(4);
    for (const id of ids) {
      await page.goto('about:blank');
      await page.goto(ruta + '#' + id);
      const ficha = page.locator('#' + id);
      await expect(ficha.locator('.district-close')).toBeFocused();
      await ficha.locator('.sheet-share button').press('Enter');
      expect(await page.evaluate(() => window.copia)).toBe(page.url());
      await expect(ficha.locator('[role="status"]')).not.toBeEmpty();
      await page.reload();
      await expect(ficha).toBeVisible();
      await ficha.locator('.district-close').press('Enter');
      const cartel = page.locator(`.project-link[data-sheet="${id}"]`);
      const galeria = page.locator(`.project-archive [data-sheet="${id}"]`);
      const destino = await cartel.count() ? cartel : galeria;
      await expect(destino).toBeFocused();
      await expect(destino).toBeInViewport();
      const objetivo = await cartel.count() ? await cartel.evaluate(a => {
        const i = [...document.querySelectorAll('.project-link')].indexOf(a);
        return document.querySelectorAll('.walk-stop')[i].id;
      }) : proyectos.slice(1);
      await expect(page).toHaveURL(ruta + '#' + objetivo);
      if (destino === galeria) {
        await page.keyboard.press('Escape');
        await expect(page.locator('.archive-open')).toBeFocused();
      }
    }
  });

  test(lang + ' · cierre inmediato antes del primer fotograma del cartel', async ({ page }) => {
    await page.goto(ruta + proyectos);
    const cartel = page.locator('.project-lav .project-link');
    const id = await cartel.getAttribute('data-sheet');
    // Reproduce el cierre antes de que el recorrido actualice la parada activa.
    await page.goto('about:blank');
    await page.addInitScript(() => {
      document.addEventListener('DOMContentLoaded', () => {
        document.querySelector('.project-sheet[open] .district-close').click();
      });
    });
    await page.goto(ruta + '#' + id);
    await expect(page).toHaveURL(ruta + '#lav');
    await expect(cartel).toBeFocused();
    await expect(cartel).toBeInViewport();
  });

  test(lang + ' · historial de ficha desde cartel y copia manual', async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
    await page.goto(ruta + '#lav');
    const cartel = page.locator('.project-lav .project-link');
    const id = await cartel.getAttribute('data-sheet');
    await cartel.press('Enter');
    await expect(page).toHaveURL(ruta + '#' + id);
    const ficha = page.locator('#' + id);
    await ficha.locator('.sheet-share button').press('Enter');
    await expect(ficha.locator('input')).toHaveValue(page.url());
    await expect(ficha.locator('input')).toBeFocused();
    await page.goBack();
    await expect(cartel).toBeFocused();
    await expect(page).toHaveURL(ruta + '#lav');
    await page.goForward();
    await expect(ficha.locator('.district-close')).toBeFocused();
    await page.reload();
    await expect(ficha).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(cartel).toBeFocused();
    await expect(page).toHaveURL(ruta + '#lav');
  });

  test(lang + ' · cierre inmediato de ficha y galería durante la carga', async ({ page }) => {
    await page.goto(ruta + proyectos);
    const id = await page.locator('.project-archive [data-sheet]').last().getAttribute('data-sheet');
    await page.goto('about:blank');
    await page.addInitScript(() => {
      document.addEventListener('DOMContentLoaded', () => {
        document.querySelector('.project-sheet[open] .district-close').click();
        document.querySelector('.project-archive[open] .district-close').click();
      });
    });
    await page.goto(ruta + '#' + id);
    await expect(page.locator('dialog[open]')).toHaveCount(0);
    await expect(page.locator('.archive-open')).toBeFocused();
    await expect(page).toHaveURL(ruta + proyectos);
  });

  test(lang + ' · la galería vuelve al cartel de origen tras recargar', async ({ page }) => {
    await page.goto(ruta + '#spring-boot');
    const abrir = page.locator('.archive-open');
    await abrir.press('Enter');
    const enlace = page.locator('.project-archive [data-sheet]').first();
    await enlace.press('Enter');
    await page.reload();
    await expect(page.locator('.project-sheet[open]')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(enlace).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(abrir).toBeFocused();
    await expect(page).toHaveURL(ruta + '#spring-boot');
    await expect(page.locator('.project-spring .project-link')).toBeInViewport();
  });

  for (const view of ['grid', 'list']) {
    test(lang + ' · historial desde galería ' + view, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 680 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(ruta + proyectos);
      const abrir = page.locator('.archive-open');
      await abrir.press('Enter');
      const galeria = page.locator('.project-archive');
      await galeria.locator(`[data-layout="${view}"]`).press('Enter');
      const enlace = galeria.locator('[data-sheet]').last();
      await enlace.scrollIntoViewIfNeeded();
      const top = await galeria.evaluate(el => el.scrollTop);
      const id = await enlace.getAttribute('data-sheet');
      await enlace.press('Enter');
      await expect(page).toHaveURL(ruta + '#' + id);
      await page.goBack();
      await expect(enlace).toBeFocused();
      await page.goForward();
      await expect(page.locator('#' + id)).toBeVisible();
      await page.reload();
      await expect(page.locator('#' + id)).toBeVisible();
      await page.locator('#' + id + ' .district-close').press('Enter');
      await expect(galeria).toHaveAttribute('data-view', view);
      await expect(enlace).toBeFocused();
      await expect(enlace).toBeInViewport();
      await expect(page).toHaveURL(ruta + proyectos);
      expect(Math.abs(await galeria.evaluate(el => el.scrollTop) - top)).toBeLessThan(3);
      await page.keyboard.press('Escape');
      await expect(abrir).toBeFocused();
    });
  }
}
