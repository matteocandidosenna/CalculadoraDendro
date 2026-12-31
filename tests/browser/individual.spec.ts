import { chromium, expect, test } from '@playwright/test';
import { mkdirSync, mkdtempSync } from 'node:fs';
import { join } from 'node:path';

test.beforeEach(async ({ request, browser }, testInfo) => {
  testInfo.annotations.push({ type: 'browser-version', description: browser.version() });
  await request.post('/__test__/scenario');
});

test('cálculo, memória, precisão e retirada do resultado após edição', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Valor de DAP').fill('20');
  await page.getByRole('button', { name: 'Calcular', exact: true }).click();
  await expect(page.getByTestId('cap-result')).toHaveText('62,83 cm');
  await expect(page.getByTestId('area-result')).toHaveText('0,0314 m²');
  await expect(page.getByRole('heading', { name: 'Memória de cálculo' })).toBeVisible();
  const areaFormula = page.getByText('g = π × DAP² / 4', { exact: true });
  await expect(areaFormula).toBeHidden();
  for (const label of ['Normalização da medida', 'Conversão para CAP', 'Área basal individual']) {
    const title = page.locator('summary').filter({ hasText: label });
    const details = title.locator('..');
    await expect(details).not.toHaveAttribute('open');
    await title.focus();
    await title.press('Enter');
    await expect(details).toHaveAttribute('open', '');
    await title.click();
    await expect(details).not.toHaveAttribute('open');
  }
  await page.locator('summary').filter({ hasText: 'Área basal individual' }).click();
  await expect(areaFormula).toBeVisible();
  await page.getByText('Casas decimais da apresentação', { exact: true }).click();
  await page.getByLabel('Área basal', { exact: true }).selectOption('8');
  await expect(page.getByTestId('area-result')).toHaveText('0,03141593 m²');
  await page.getByLabel('Valor de DAP').fill('1.234,56');
  await expect(page.getByTestId('area-result')).toHaveCount(0);
  await page.getByRole('button', { name: 'Calcular', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('sem milhares');
  await expect(page.getByLabel('Valor de DAP')).toBeFocused();
  await page.getByRole('button', { name: 'Limpar', exact: true }).click();
  await expect(page.getByLabel('Valor de DAP')).toHaveValue('');
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('troca de unidade preserva medida e CAP funciona com ponto ou vírgula', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Valor de DAP').fill('12,34567890123456789');
  await page.getByLabel('Unidade', { exact: true }).selectOption('m');
  await expect(page.getByLabel('Valor de DAP')).toHaveValue('0,1234567890123456789');
  await page.getByLabel('Unidade', { exact: true }).selectOption('cm');
  await expect(page.getByLabel('Valor de DAP')).toHaveValue('12,34567890123456789');
  await page.getByRole('radio', { name: 'CAP · circunferência' }).check();
  await page.getByLabel('Valor de CAP').fill('62.83185307179586');
  await page.getByRole('button', { name: 'Calcular', exact: true }).click();
  await expect(page.getByTestId('dap-result')).toHaveText('20,00 cm');
  await expect(page.getByTestId('area-result')).toHaveText('0,0314 m²');
  await page.getByLabel('Valor de CAP').fill('20cm');
  await page.getByLabel('Unidade', { exact: true }).selectOption('m');
  await expect(page.getByLabel('Unidade', { exact: true })).toHaveValue('cm');
  await expect(page.getByRole('alert')).toContainText('Corrija');
});

test('abre em nova aba offline, calcula e consulta a memória local', async ({ page, context }) => {
  await page.goto('/');
  await expect(page.getByRole('status')).toHaveText('Disponível offline neste dispositivo');
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  const offlinePage = await context.newPage();
  await page.close();
  await offlinePage.goto('/');
  await offlinePage.getByLabel('Valor de DAP').fill('20');
  await offlinePage.getByRole('button', { name: 'Calcular', exact: true }).click();
  await expect(offlinePage.getByTestId('area-result')).toHaveText('0,0314 m²');
  await expect(offlinePage.getByText('José Antônio Aleixo da Silva e Francisco de Paula Neto.', { exact: false })).toBeVisible();
  await offlinePage.reload();
  await expect(offlinePage.getByRole('heading', { name: 'CAP, DAP e área basal' })).toBeVisible();
});

test('primeiro preparo incompleto não anuncia offline e recupera após reconectar', async ({ page, request }) => {
  await request.post('/__test__/scenario?failIcon=true');
  await page.goto('/');
  await expect(page.getByRole('status')).toContainText('Preparo offline incompleto');
  await expect.poll(() => page.evaluate(async () => (await caches.keys()).filter(key => key.startsWith('dendrocalc-shell-')).length)).toBe(0);
  await request.post('/__test__/scenario');
  await page.reload();
  await expect(page.getByRole('status')).toHaveText('Disponível offline neste dispositivo');
});

test('atualização interrompida preserva versão anterior e atualização completa aguarda fechamento', async ({ page, request, context }) => {
  await page.goto('/');
  await expect(page.getByRole('status')).toHaveText('Disponível offline neste dispositivo');
  const original = await page.evaluate(() => caches.keys());
  await request.post('/__test__/scenario?revision=failed&failIcon=true');
  await page.evaluate(async () => { await (await navigator.serviceWorker.ready).update(); });
  await expect(page.getByRole('status')).toContainText('versão offline anterior foi preservada');
  expect(await page.evaluate(() => caches.keys())).toEqual(original);
  await context.setOffline(true);
  await page.reload();
  await page.getByLabel('Valor de DAP').fill('30');
  await page.getByRole('button', { name: 'Calcular', exact: true }).click();
  await expect(page.getByTestId('area-result')).toHaveText('0,0707 m²');
  await context.setOffline(false);
  await request.post('/__test__/scenario?revision=complete');
  await page.evaluate(async () => { await (await navigator.serviceWorker.ready).update(); });
  await expect(page.getByRole('status')).toContainText('Atualização pronta');
  await expect(page.getByTestId('area-result')).toHaveText('0,0707 m²');
  await page.close();
  const reopened = await context.newPage();
  await reopened.goto('/');
  await expect.poll(() => reopened.evaluate(() => caches.keys())).toEqual([original[0] + '-complete']);
});

test('tela estreita, teclado e indicação de valor pequeno', async ({ page }, testInfo) => {
  await page.goto('/');
  await page.getByLabel('Valor de DAP').focus();
  await page.keyboard.type('0.001');
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('area-result')).toHaveText('< 0,0001 m²');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: testInfo.outputPath('individual.png'), fullPage: true });
});

test('reinício completo do navegador preserva o aplicativo offline', async ({}, testInfo) => {
  const channel = testInfo.project.name === 'edge-windows' ? 'msedge' : 'chrome';
  // Keep Chromium's nested disk-cache paths short on Windows.
  const profileRoot = join(process.cwd(), '.playwright');
  mkdirSync(profileRoot, { recursive: true });
  const profile = mkdtempSync(join(profileRoot, 'p-'));
  const online = await chromium.launchPersistentContext(profile, { channel, headless: true });
  try {
    const page = await online.newPage();
    await page.goto('http://127.0.0.1:4173');
    await expect(page.getByRole('status')).toHaveText('Disponível offline neste dispositivo');
  } finally { await online.close(); }
  const offline = await chromium.launchPersistentContext(profile, { channel, headless: true, offline: true });
  try {
    const page = await offline.newPage();
    await page.goto('http://127.0.0.1:4173');
    await page.getByLabel('Valor de DAP').fill('20');
    await page.getByRole('button', { name: 'Calcular', exact: true }).click();
    await expect(page.getByTestId('area-result')).toHaveText('0,0314 m²');
  } finally { await offline.close(); }
});

test('manifesto e ícones locais são utilizáveis para instalação', async ({ page, request }) => {
  await page.goto('/');
  const response = await request.get('/manifest.webmanifest');
  const manifest = await response.json();
  expect(manifest.display).toBe('standalone');
  expect(manifest.start_url).toBe('./');
  for (const icon of manifest.icons) {
    const dimensions = await page.evaluate(async (source: string) => {
      const image = new Image();
      image.src = source;
      await image.decode();
      return image.naturalWidth + 'x' + image.naturalHeight;
    }, icon.src);
    expect(dimensions).toBe(icon.sizes);
  }
});

test('salva e reabre histórico local após recarregar', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Valor de DAP').fill('20');
  await page.getByRole('button', { name: 'Calcular', exact: true }).click();
  await page.getByRole('button', { name: 'Salvar no histórico', exact: true }).click();
  await expect(page.getByText('Cálculo salvo no histórico local.', { exact: true })).toBeVisible();
  await expect(page.getByText('DAP · 20 cm', { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText('DAP · 20 cm', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Abrir', exact: true }).click();
  await expect(page.getByTestId('area-result')).toHaveText('0,0314 m²');
  page.once('dialog', dialog => dialog.accept());
  await page.getByRole('button', { name: 'Excluir', exact: true }).click();
  await expect(page.getByText('Nenhum cálculo salvo ainda.', { exact: true })).toBeVisible();
});

test('exporta Excel, PDF e cópia JSON e importa a cópia', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Valor de DAP').fill('30');
  await page.getByRole('button', { name: 'Calcular', exact: true }).click();
  await page.getByRole('button', { name: 'Salvar no histórico', exact: true }).click();
  const downloadPdf = page.waitForEvent('download');
  await page.getByRole('button', { name: 'PDF', exact: true }).click();
  expect((await downloadPdf).suggestedFilename()).toMatch(/\.pdf$/);
  const downloadXlsx = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Excel', exact: true }).click();
  expect((await downloadXlsx).suggestedFilename()).toMatch(/\.xlsx$/);
  const downloadJson = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exportar histórico', exact: true }).click();
  const backup = await downloadJson;
  expect(backup.suggestedFilename()).toMatch(/\.json$/);
  page.once('dialog', dialog => dialog.accept());
  await page.getByRole('button', { name: 'Excluir', exact: true }).click();
  await expect(page.getByText('Nenhum cálculo salvo ainda.', { exact: true })).toBeVisible();
  const backupPath = await backup.path();
  if (!backupPath) throw new Error('O arquivo de cópia não foi criado.');
  await page.setInputFiles('input[type=file]', backupPath);
  await expect(page.getByText('1 cálculo(s) importado(s).', { exact: true })).toBeVisible();
});
