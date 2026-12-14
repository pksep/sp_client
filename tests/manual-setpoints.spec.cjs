const { expect, test } = require('@playwright/test');

test.use({
  baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:8086',
  channel: process.env.PLAYWRIGHT_CHANNEL,
  viewport: { width: 1366, height: 768 }
});

async function motorFixture(page, actual = 0) {
  const auth = { id: 1, role: 'operator', login: 'Fixture', token: 'fixture' };
  const writes = [];
  const plc = { actual, reject: false };
  const block = {
    id: 133, configurationId: 3, name: 'Двигатель',
    layout: { i: 'custom-motor', x: 0, y: 0, w: 17, h: 34 },
    controls: [
      { id: 'label1', type: 'heading', span: 2, label: 'Разрешение на запуск' },
      { id: 'allow', type: 'toggle', span: 2, label: 'Тумблер', mode: 'writeVariable', variableId: 15 },
      { id: 'label2', type: 'heading', span: 2, label: 'Hz' },
      { id: 'frequency', type: 'numberInput', span: 2, label: 'Числовое поле', variableId: 8, max: 50, defaultValue: 25 },
      { id: 'label3', type: 'heading', span: 2, label: 'ВКЛ режима работы по Hz' },
      { id: 'mode', type: 'toggle', span: 2, label: 'Тумблер', mode: 'writeVariable', variableId: 52 }
    ]
  };
  await page.addInitScript(actor => localStorage.setItem('auth', JSON.stringify(actor)), auth);
  await page.routeWebSocket('**/socket.io/**', () => {});
  await page.route(url => url.pathname.startsWith('/api/'), async route => {
    const req = route.request();
    const path = new URL(req.url()).pathname;
    const responses = {
      '/api/auth/check': { ok: true, user: auth },
      '/api/health': { status: 'ok' },
      '/api/system-settings': { workMode: 'manual' },
      '/api/journals/manual/entry': { id: 42 },
      '/api/manual-mode/configurations': [{ id: 3, name: 'Стенд' }],
      '/api/manual-mode/blocks': [block]
    };
    if (path === '/api/variables/8/value') {
      if (req.method() === 'POST') {
        const { value } = req.postDataJSON();
        writes.push(['Hz', value]);
        if (plc.reject) return route.fulfill({ status: 400, json: { message: 'Запись отклонена' } });
        plc.actual = value;
      }
      return route.fulfill({ json: { variableId: 8, value: plc.actual } });
    }
    if (path.endsWith('/switch')) {
      writes.push([path.split('/').at(-2), req.postDataJSON().enabled]);
      return route.fulfill({ json: { success: true } });
    }
    return route.fulfill({ json: responses[path] ?? [] });
  });

  await page.goto('/production/manual');
  const panel = page.locator('.grid-stack-item[gs-id="custom-motor"]');
  await expect(panel.getByRole('button', { name: '25', exact: true })).toBeVisible({ timeout: 18000 });
  expect(writes).toEqual([]);

  return {
    plc, writes, panel,
    on: panel.getByRole('button', { name: 'Вкл', exact: true }),
    off: panel.getByRole('button', { name: 'Выкл', exact: true }),
    accept: page.getByRole('button', { name: 'Применить и включить' })
  };
}

test('после сброса частоты подтверждённое значение уходит до включения, без повторного ввода', async ({ page }) => {
  const { plc, writes, on, off, accept } = await motorFixture(page);
  await on.first().click();
  await expect(page.getByText('0 → 25')).toBeVisible();
  expect(writes).toEqual([]);
  await accept.click();
  await expect(on.first()).toHaveAttribute('aria-pressed', 'true');
  expect(writes).toEqual([['Hz', 25], ['allow', true]]);
  await on.last().click();
  await expect(on.last()).toHaveAttribute('aria-pressed', 'true');
  expect(writes.slice(2)).toEqual([['mode', true]]);

  plc.actual = 0;
  await off.first().click();
  await expect(on.first()).toHaveAttribute('aria-pressed', 'false');
  expect(writes.at(-1)).toEqual(['allow', false]);
  await on.first().click();
  await expect(accept).toBeVisible();
  await page.getByRole('button', { name: 'Отмена' }).click();
  await expect(accept).toHaveCount(0);
  expect(writes).toHaveLength(4);
});

test('отклонённая запись уставки не включает тумблер', async ({ page }) => {
  const { plc, writes, on, accept } = await motorFixture(page);
  plc.reject = true;
  await on.last().click();
  await accept.click();
  await expect(page.getByRole('status').filter({ hasText: 'Запись отклонена' })).toBeVisible();
  await expect(on.last()).toHaveAttribute('aria-pressed', 'false');
  expect(writes).toEqual([['Hz', 25]]);
});

test('изменение значения во время подтверждения требует новой проверки', async ({ page }) => {
  const { plc, writes, on, accept } = await motorFixture(page);
  await on.first().click();
  await expect(accept).toBeVisible();
  plc.actual = 12;
  await accept.click();
  await expect(page.getByRole('status').filter({ hasText: 'Проверьте уставку' })).toBeVisible();
  expect(writes).toEqual([]);
});

test('выключение отменяет отложенное включение при задержке чтения', async ({ page }) => {
  const { writes, on, off, accept } = await motorFixture(page);
  const gate = Promise.withResolvers();
  await page.route('**/api/variables/8/value', async route => {
    await gate.promise;
    await route.fulfill({ json: { variableId: 8, value: 0 } });
  });
  const read = page.waitForRequest('**/api/variables/8/value');
  await on.first().click();
  await read;
  await off.first().click();
  await expect.poll(() => writes.length).toBe(1);
  gate.resolve();
  await expect(on.first()).toBeEnabled();
  await expect(accept).toHaveCount(0);
  expect(writes).toEqual([['allow', false]]);
});
