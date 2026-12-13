const { test, expect } = require('@playwright/test');
const { AxeBuilder } = require('@axe-core/playwright');

async function revisar(page, vista) {
  // Medir el contraste final, una vez termina el fundido de los diálogos.
  await page.locator('dialog[open]').evaluateAll(dialogos => Promise.all(
    dialogos.flatMap(d => d.getAnimations({ subtree: true }))
      .filter(a => a.effect.getTiming().iterations !== Infinity)
      .map(a => a.finished.catch(() => {}))
  ));
  const { violations, incomplete } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  for (const aviso of incomplete) {
    test.info().annotations.push({
      type: 'Revisión manual',
      description: `${vista} · ${aviso.id} · ${aviso.nodes.map(n => n.target).join(', ')}`,
    });
  }
  const fallos = violations.flatMap(regla => regla.nodes.map(n =>
    `${regla.id} · ${n.target} · ${n.failureSummary}`));
  expect.soft(fallos, vista).toEqual([]);
}

for (const [idioma, ruta] of [['ES', '/#inicio'], ['EN', '/en.html#home']]) {
  test(`${idioma} · teclado y movimiento reducido a 320 px`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 200 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(ruta);
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('#intro')).toBeHidden();
    await expect(page.locator('.hero .sound-toggle')).toHaveAttribute('aria-pressed', 'false');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    const selector = page.locator('.language-picker summary');
    await expect(selector).toHaveAccessibleName(new RegExp('^' + idioma + '\\b'));
    await selector.press('Enter');
    await page.locator('.language-picker a').first().press('Escape');
    await expect(selector).toBeFocused();
    await expect(page.locator('.language-picker ul')).toBeHidden();

    await expect(page.locator('.mural-art')).toHaveAccessibleName(/LAV/);
    const muro = page.locator('.paint-surface');
    await expect(muro).toHaveAccessibleDescription(/Espacio|Space/i);
    await page.locator('[data-ink="carbon"]').press('Enter');
    await expect(page.locator('[data-ink="carbon"]')).toHaveAttribute('aria-pressed', 'true');
    await muro.press('ArrowRight');
    await muro.press('Space');
    const pintado = () => muro.locator('canvas').evaluate(canvas =>
      canvas.getContext('2d').getImageData(480, 330, 40, 40).data.some(value => value > 0));
    expect(await pintado()).toBe(true);
    await page.locator('.paint-clear').press('Enter');
    expect(await pintado()).toBe(false);
    await expect(page.locator('#wall-paint-status')).not.toBeEmpty();
    await expect(page.locator('.order-time dd')).toHaveText(['5 h', '30 min']);

    const abrir = page.locator('.hero .district-open');
    await abrir.press('Enter');
    await page.keyboard.press('ArrowLeft');
    const foto = page.locator('.district-viewer [aria-pressed="true"]');
    await expect(foto).toBeFocused();
    await expect(foto).toBeInViewport();
    await page.keyboard.press('Escape');
    await expect(abrir).toBeFocused();
    await page.setViewportSize({ width: 390, height: 680 });
    await revisar(page, 'Lista con movimiento reducido');
  });

  test(`${idioma} · accesibilidad con axe`, async ({ page }) => {
    test.setTimeout(90000);
    await page.goto(ruta);
    await page.evaluate(() => document.fonts.ready);
    await revisar(page, 'Portada');
    const abrir = page.locator('.hero .district-open');
    await abrir.press('Enter');
    const visor = page.locator('.district-viewer');
    await visor.locator('figure:visible img').evaluate(img => img.decode());
    await revisar(page, 'Visor');
    await page.keyboard.press('ArrowRight');
    await expect(visor.locator('[aria-pressed="true"]')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(abrir).toBeFocused();

    await page.locator('.hero-copy .button-primary').press('Enter');
    await expect(page.locator('.project-link').first()).toBeFocused();
    await revisar(page, 'Recorrido');
    const galeria = page.locator('.archive-open');
    await galeria.press('Enter');
    await revisar(page, 'Mosaico');
    await page.locator('[data-layout="list"]').press('Enter');
    await revisar(page, 'Lista');
    for (const enlace of await page.locator('.project-archive [data-sheet]').all()) {
      await enlace.press('Enter');
      const ficha = page.locator('.project-sheet[open]');
      await expect(ficha.locator('.district-close')).toBeFocused();
      await revisar(page, await ficha.getAttribute('id'));
      await page.keyboard.press('ArrowRight');
      await expect(ficha.locator('[aria-pressed="true"]')).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(enlace).toBeFocused();
    }
    await page.keyboard.press('Escape');
    await expect(galeria).toBeFocused();
  });
}
