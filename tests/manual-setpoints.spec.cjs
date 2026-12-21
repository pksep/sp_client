const { expect, test } = require('@playwright/test');

test.use({
  baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:8086',
  channel: process.env.PLAYWRIGHT_CHANNEL,
  viewport: { width: 1366, height: 768 }
});

async function motorFixture(page, { fromAuto = true, reject = false, occupied = false, gate, verifyGate, startId = 3, readings, missingKey = false } = {}) {
  const auth = { id: 1, role: 'operator', login: 'Fixture', token: 'fixture' };
  const writes = [];
  const plc = { actual: 0 };
  const entryRequests = [];
  const entries = [];
  const verifications = [];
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
  if (readings) {
    block.controls.push(
      { id: 'sensor', type: 'watchValue', span: 2, label: 'Давление', variableId: 5 },
      { id: 'stroke', type: 'watchValue', span: 2, label: 'Положение', variableId: 3 },
      { id: 'flag', type: 'booleanIndicator', span: 2, label: 'Состояние', variableId: 15 }
    );
  }

  await page.addInitScript(({ actor, startId }) => {
    localStorage.setItem('auth', JSON.stringify(actor));
    localStorage.setItem('manual-mode-selected-configuration-id-v1:' + actor.id, String(startId));
  }, { actor: auth, startId });
  await page.routeWebSocket('**/socket.io/**', () => {});
  await page.route(url => url.pathname.startsWith('/api/'), async route => {
    const req = route.request();
    const path = new URL(req.url()).pathname;
    if (readings && path.endsWith('/state')) {
      return route.fulfill({ json: { blockId: block.id, values: readings.values } });
    }
    const responses = {
      '/api/auth/check': { ok: true, user: auth },
      '/api/health': { status: 'ok' },
      '/api/system-settings': { workMode: null },
      '/api/variables': [{ id: 8, name: 'Частота', registerAddress: 10 }],
      '/api/manual-mode/configurations': [{ id: 1, name: 'Основная' }, { id: 3, name: 'test' }],
      '/api/manual-mode/blocks': new URL(req.url()).searchParams.get('configurationId') === '1'
        ? [{ ...block, id: 122, configurationId: 1, name: 'Другая панель' }]
        : [block]
    };
    if (path === '/api/journals/auto/entry') {
      return route.fulfill({ json: { id: 41 } });
    }
    if (path === '/api/journals/manual/entry') {
      if (occupied) return route.fulfill({ status: 409, json: { message: 'Режим занят' } });
      const { applyManualDefaults } = req.postDataJSON();
      entries.push(applyManualDefaults);
      const manualEntryKey = applyManualDefaults === true && !missingKey ? 'key' : undefined;

      return route.fulfill({ json: { id: 42, manualEntryKey } });
    }
    if (path.endsWith('/verify-entry')) {
      verifications.push([path, req.postDataJSON()]);
      const expected = req.postDataJSON().corrections[0]?.value ?? 25;
      const sampled = plc.actual;
      if (verifyGate) await verifyGate.promise;
      if (sampled === 30) return route.fulfill({ status: 503, json: { message: 'Нет актуального показания' } });
      if (sampled !== expected) return route.fulfill({
        status: 409,
        json: { message: `Блок «Двигатель», поле «Hz». Задано ${expected}, в контроллере ${sampled}.` }
      });

      return route.fulfill({ json: { verified: true } });
    }
    if (path.endsWith('/selection-key')) {
      return route.fulfill({ json: { key: 'selection-' + path.split('/').at(-2) } });
    }
    if (path.endsWith('/apply-entry')) {
      entryRequests.push([req.method(), path, req.postDataJSON()]);
      if (gate && await gate.promise === false) return route.abort();
      if (reject && (startId !== 1 || path.includes('/1/'))) return route.fulfill({ status: 400, json: { message: 'Блок «Двигатель», поле «Частота». Запись отклонена' } });
      plc.actual = 25;
      return route.fulfill({ json: [block] });
    }
    if (path === '/api/variables/8/value') {
      if (req.method() === 'POST') {
        const { value } = req.postDataJSON();
        writes.push(['Hz', value]);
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

  await page.goto(fromAuto ? '/production/auto' : '/production/manual');
  if (fromAuto) {
    await expect(page.getByTestId('AutoMode-EmergencyStop')).toBeVisible({ timeout: 18000 });
    await switchMode(page, 'Ручной режим');
  }

  const panel = page.locator('.grid-stack-item[gs-id="custom-motor"]');
  return {
    plc, writes, panel, entries, entryRequests, verifications,
    on: panel.getByRole('button', { name: 'Вкл', exact: true }),
    off: panel.getByRole('button', { name: 'Выкл', exact: true }),
    accept: page.getByRole('button', { name: 'Применить и включить' })
  };
}

async function switchMode(page, name) {
  const sections = page.getByRole('button', { name: 'Разделы', exact: true });
  if (await sections.isVisible()) await sections.click();
  await page.locator('#header-button-modes').click();
  await page.getByRole('link', { name, exact: true }).click();
}

test('при пропуске числа остаются без подсветки, индикация сбрасывается, ноль и новый сеанс обрабатываются сразу', async ({ page }) => {
  const readings = { values: [] };
  const { panel, writes, entryRequests } = await motorFixture(page, { fromAuto: false, readings });
  const values = panel.locator('.mm-pressure-value--watch');
  const active = panel.locator('.mm-boolean-indicator--on');
  const empty = ['\u2014', '\u2014'];

  await expect(values).toHaveText(empty);
  readings.values = [{ variableId: 5, value: 0.399 }, { variableId: 3, value: 75.704 }, { variableId: 15, value: 1 }];
  await expect(values).toHaveText(['0,399', '75,704']);
  await expect(active).toHaveCount(1);
  const original = await values.first().evaluate(element => {
    const { color, backgroundColor } = getComputedStyle(element);

    return { color, backgroundColor };
  });

  readings.values = [{ variableId: 3, value: 75.71 }];
  await expect(values).toHaveText(['0,399', '75,71']);
  await expect(active).toHaveCount(0);
  await expect(values.first()).toHaveCSS('color', original.color);
  await expect(values.first()).toHaveCSS('background-color', original.backgroundColor);

  readings.values = [];
  await page.waitForResponse(response => response.url().endsWith('/state'));
  await expect(values).toHaveText(['0,399', '75,71']);
  await expect(values.last()).toHaveCSS('color', original.color);
  await expect(values.last()).toHaveCSS('background-color', original.backgroundColor);
  await expect(panel.getByText('Нет обновления')).toHaveCount(0);
  await expect(panel.getByRole('button', { name: '25', exact: true })).toBeVisible();

  readings.values = [{ variableId: 5, value: 0 }, { variableId: 3, value: 0 }];
  await expect(values).toHaveText(['0', '0']);
  readings.values = [];
  await page.waitForResponse(response => response.url().endsWith('/state'));
  await expect(values).toHaveText(['0', '0']);
  await page.reload();
  await expect(values).toHaveText(empty);
  expect(writes).toEqual([]);
  expect(entryRequests).toEqual([]);
});

test('прямой переход применяет выбранную конфигурацию один раз, тумблеры не записывают соседние поля', async ({ page }) => {
  const { plc, writes, panel, entryRequests, on, off, accept } = await motorFixture(page);
  await expect(panel.getByRole('button', { name: '25', exact: true })).toBeVisible();
  expect(entryRequests).toEqual([['POST', '/api/manual-mode/configurations/3/apply-entry', { key: 'key' }]]);
  expect(plc.actual).toBe(25);
  expect(writes).toEqual([]);

  plc.actual = 0;
  await on.first().click();
  await expect(on.first()).toHaveAttribute('aria-pressed', 'true');
  await on.last().click();
  await expect(on.last()).toHaveAttribute('aria-pressed', 'true');
  await off.first().click();
  await expect(on.first()).toHaveAttribute('aria-pressed', 'false');
  await expect(accept).toHaveCount(0);
  expect(writes).toEqual([['allow', true], ['mode', true], ['allow', false]]);
  expect(entryRequests).toHaveLength(1);
});

test('выход сбрасывает экран, перезагрузка и восстановление связи не записывают параметры', async ({ page }) => {
  const { writes, entryRequests, on } = await motorFixture(page);
  await on.first().click();
  await expect(on.first()).toHaveAttribute('aria-pressed', 'true');
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await page.reload();
  await expect(on.first()).toHaveAttribute('aria-pressed', 'false');
  expect(entryRequests).toHaveLength(1);
  await switchMode(page, 'Автоматический режим');
  await expect(page).toHaveURL(/production\/auto/);
  expect(writes).toEqual([['allow', true]]);
  expect(entryRequests).toHaveLength(1);
  await switchMode(page, 'Ручной режим');
  await expect(on.first()).toHaveAttribute('aria-pressed', 'false');
  expect(entryRequests).toHaveLength(2);
});

test('прямая ссылка только открывает панель, вход с главной применяет выбранную конфигурацию один раз', async ({ page }) => {
  const { writes, entries, entryRequests, on, plc } = await motorFixture(page, { fromAuto: false });

  await expect(on.first()).toBeVisible();
  expect(entryRequests).toEqual([]);
  expect(entries).not.toContain(true);
  expect(plc.actual).toBe(0);

  await page.goto('/');
  await page.locator('.main-page__card').filter({ hasText: 'Ручной режим' }).click();
  await expect(on.first()).toBeVisible();
  expect(entries.filter(Boolean)).toHaveLength(1);
  expect(entryRequests).toEqual([['POST', '/api/manual-mode/configurations/3/apply-entry', { key: 'key' }]]);
  expect(plc.actual).toBe(25);
  expect(writes).toEqual([]);

  await page.goBack();
  await expect(page.getByTestId('MainPage')).toBeVisible();
  await page.goForward();
  await expect(on.first()).toBeVisible();
  expect(entryRequests).toHaveLength(1);

  await page.goBack();
  await expect(page.getByTestId('MainPage')).toBeVisible();
  await switchMode(page, 'Ручной режим');
  await expect(on.first()).toBeVisible();
  expect(entryRequests).toHaveLength(2);
  expect(writes).toEqual([]);
});

test('ошибка применения блокирует включение, оставляет выключение и показывает поле', async ({ page }) => {
  const { writes, on, off, accept } = await motorFixture(page, { reject: true });
  await expect(on.first()).toBeVisible();
  await on.first().click();
  await expect(page.getByRole('status').filter({ hasText: 'Запись отклонена' }).first()).toBeVisible();
  await expect(accept).toHaveCount(0);
  expect(writes).toEqual([]);
  await off.first().click();
  await expect.poll(() => writes.length).toBe(1);
  expect(writes).toEqual([['allow', false]]);
});

test('до ответа нет возможности включения, при выходе нет запоздалой команды', async ({ page }) => {
  const gate = Promise.withResolvers();
  const cancelled = page.waitForEvent('requestfailed', request =>
    request.url().endsWith('/apply-entry')
  );
  const { writes, entryRequests, on } = await motorFixture(page, { gate });
  await expect.poll(() => entryRequests.length).toBe(1);
  await expect(on).toHaveCount(0);
  await switchMode(page, 'Автоматический режим');
  await expect(page).toHaveURL(/production\/auto/);
  await cancelled;
  gate.resolve();
  await expect(on).toHaveCount(0);
  expect(writes).toEqual([]);
});

test('занятый ручной режим не приводит к записи', async ({ page }) => {
  const { writes, entryRequests } = await motorFixture(page, { occupied: true });
  await expect(page.getByText('Режим занят').first()).toBeVisible();
  await expect(page).toHaveURL(/production\/auto/);
  expect(entryRequests).toEqual([]);
  expect(writes).toEqual([]);
});

test('ошибка Основной не блокирует test и сохраняется при возврате к Основной', async ({ page }) => {
  const { writes, on, entryRequests, verifications } = await motorFixture(page, { reject: true, startId: 1 });
  const selector = page.getByTestId('ManualMode-ConfigurationFilter');
  const failure = page.getByRole('status').filter({ hasText: /Основная.*Запись отклонена/ });
  await expect(failure).toBeVisible();
  await failure.getByRole('button').click();
  await selector.click();
  await page.getByText('test', { exact: true }).last().click();
  await expect(selector).toContainText('test');
  await on.first().click();
  await expect.poll(() => writes.length).toBe(1);
  expect(writes).toEqual([['allow', true]]);
  await selector.click();
  await page.getByText('Основная', { exact: true }).last().click();
  await expect(selector).toContainText('Основная');
  await on.first().click();
  await expect(failure).toBeVisible();
  expect(writes).toEqual([['allow', true]]);
  expect(entryRequests).toEqual([
    ['POST', '/api/manual-mode/configurations/1/apply-entry', { key: 'key' }],
    ['POST', '/api/manual-mode/configurations/3/apply-entry', { key: 'selection-3' }],
    ['POST', '/api/manual-mode/configurations/1/apply-entry', { key: 'selection-1' }]
  ]);
  expect(verifications).toEqual([]);
});

test('после ручной записи включение доступно только после успешной сверки', async ({ page }) => {
  const { writes, on, panel, entryRequests, verifications } = await motorFixture(page, { reject: true });
  const failure = page.getByRole('status').filter({ hasText: 'Запись отклонена' });
  await failure.getByRole('button').click();

  for (const [before, value] of [[25, 30], [30, 31]]) {
    await panel.getByRole('button', { name: String(before), exact: true }).click();
    const input = page.locator('.operations-modal__value-input input:visible').first();
    if (value === 30) {
      await input.clear();
      await input.blur();
      await expect(input).toHaveValue('');
      expect(writes).toEqual([]);
    }
    await input.fill(String(value));
    await page.getByRole('button', { name: 'Сохранить', exact: true }).click();
    await expect.poll(() => verifications.length).toBe(value - 29);
    if (value === 30) {
      const missing = page.getByRole('status').filter({ hasText: 'Нет актуального показания' });
      await expect(missing).toBeVisible();
      await missing.getByRole('button').click();
      await on.first().click();
      await expect(missing).toBeVisible();
      expect(writes).toEqual([['Hz', 30]]);
    }
  }

  await expect(page.getByRole('status').filter({ hasText: 'Параметры ручного режима подтверждены' })).toBeVisible();
  await on.first().click();
  await expect.poll(() => writes.length).toBe(3);
  expect(writes).toEqual([['Hz', 30], ['Hz', 31], ['allow', true]]);
  expect(entryRequests).toHaveLength(1);
  expect(verifications.at(-1)).toEqual(['/api/manual-mode/configurations/3/verify-entry', {
    corrections: [{ variableId: 8, value: 31 }]
  }]);
});


async function setManualVisibility(page, hidden) {
  await page.evaluate(value => {
    Object.defineProperty(document, 'hidden', { configurable: true, value });
    Object.defineProperty(document, 'visibilityState', {
      configurable: true, value: value ? 'hidden' : 'visible'
    });
    document.dispatchEvent(new Event('visibilitychange'));
  }, hidden);
}

test('скрытие во время входа отменяет применение, возврат сверяет один раз без повтора Вкл', async ({ page }) => {
  const gate = Promise.withResolvers();
  const verifyGate = Promise.withResolvers();
  const cancelled = page.waitForEvent('requestfailed', req => req.url().endsWith('/apply-entry'));
  const { writes, on, off, entryRequests, verifications, plc } = await motorFixture(page, { gate, verifyGate });
  await expect.poll(() => entryRequests.length).toBe(1);
  await setManualVisibility(page, true);
  await cancelled;
  gate.resolve(false);
  await expect(on.first()).toBeVisible();
  expect(verifications).toEqual([]);

  plc.actual = 25;
  await setManualVisibility(page, false);
  await expect.poll(() => verifications.length).toBe(1);
  await on.first().click();
  await expect(page.getByText('Дождитесь проверки параметров ручного режима.').first()).toBeVisible();
  await off.first().click();
  await expect.poll(() => writes.length).toBe(1);
  expect(writes).toEqual([['allow', false]]);
  const response = page.waitForResponse(r => r.url().endsWith('/verify-entry'));
  verifyGate.resolve();
  await response;
  await expect(page.getByText('Переход прерван')).toHaveCount(0);
  expect(writes).toEqual([['allow', false]]);
  await on.first().click();
  await expect.poll(() => writes.length).toBe(2);
  expect(writes).toEqual([['allow', false], ['allow', true]]);
  expect(verifications).toEqual([['/api/manual-mode/configurations/3/verify-entry', { corrections: [] }]]);
  expect(entryRequests).toHaveLength(1);
});

test('прерванный вход с расхождением остаётся заблокирован после обновления и очищается после сверки', async ({ page }) => {
  const gate = Promise.withResolvers();
  const cancelled = page.waitForEvent('requestfailed', req => req.url().endsWith('/apply-entry'));
  const { writes, on, off, entryRequests, verifications, plc } = await motorFixture(page, { gate });
  await expect.poll(() => entryRequests.length).toBe(1);
  await setManualVisibility(page, true);
  await setManualVisibility(page, false);
  await cancelled;
  gate.resolve(false);
  const mismatch = page.getByRole('status').filter({ hasText: /test.*Двигатель.*Hz.*Задано 25, в контроллере 0/ });
  await expect(mismatch.first()).toBeVisible();
  await on.first().click();
  expect(verifications).toHaveLength(1);
  await page.reload();
  await expect(mismatch.first()).toBeVisible();
  await on.last().click();
  await off.first().click();
  await expect.poll(() => writes.length).toBe(1);
  expect(writes).toEqual([['allow', false]]);
  expect(verifications).toHaveLength(2);
  await setManualVisibility(page, true);
  plc.actual = 25;
  await setManualVisibility(page, false);
  await expect(page.getByText('Параметры ручного режима подтверждены').first()).toBeVisible();
  await on.last().click();
  await expect.poll(() => writes.length).toBe(2);
  expect(writes).toEqual([['allow', false], ['mode', true]]);
  expect(verifications).toHaveLength(3);
  expect(entryRequests).toHaveLength(1);
});

test('неподтверждённое разрешение на вход нельзя заменить сверкой при возврате', async ({ page }) => {
  const { on, plc, writes, entryRequests, verifications } = await motorFixture(page, { missingKey: true });
  await expect(on.first()).toBeVisible();
  plc.actual = 25;
  await setManualVisibility(page, true);
  await setManualVisibility(page, false);
  await on.first().click();
  await expect(page.getByText('Сервер не подтвердил применение значений при входе').first()).toBeVisible();
  expect(verifications).toEqual([]);
  expect(writes).toEqual([]);
  expect(entryRequests).toEqual([]);
});

test('смена конфигурации отменяет старую сверку и применяет только выбранную конфигурацию', async ({ page }) => {
  const verifyGate = Promise.withResolvers();
  const { on, writes, entryRequests, verifications } = await motorFixture(page, { fromAuto: false, startId: 1, verifyGate });
  await expect.poll(() => verifications.length).toBe(1);
  const cancelled = page.waitForEvent('requestfailed', req => req.url().endsWith('/1/verify-entry'));
  await page.getByTestId('ManualMode-ConfigurationFilter').click();
  await page.getByText('test', { exact: true }).last().click();
  await cancelled;
  verifyGate.resolve();
  await expect(on.first()).toBeVisible();
  await on.first().click();
  await expect.poll(() => writes.length).toBe(1);
  expect(writes).toEqual([['allow', true]]);
  expect(verifications).toHaveLength(1);
  expect(entryRequests).toEqual([['POST', '/api/manual-mode/configurations/3/apply-entry', { key: 'selection-3' }]]);
});

test('после возврата учитывается подтверждённое рабочее значение, повторной записи нет', async ({ page }) => {
  const { on, panel, entryRequests, verifications, writes } = await motorFixture(page);
  await panel.getByRole('button', { name: '25', exact: true }).click();
  await page.locator('.operations-modal__value-input input:visible').first().fill('31');
  await page.getByRole('button', { name: 'Сохранить', exact: true }).click();
  await expect(panel.getByRole('button', { name: '31', exact: true })).toBeVisible();
  await setManualVisibility(page, true);
  const response = page.waitForResponse(r => r.url().endsWith('/verify-entry'));
  await setManualVisibility(page, false);
  expect((await response).ok()).toBeTruthy();
  expect(verifications).toEqual([['/api/manual-mode/configurations/3/verify-entry', {
    corrections: [{ variableId: 8, value: 31 }]
  }]]);
  await on.first().click();
  await expect.poll(() => writes.length).toBe(2);
  expect(entryRequests).toHaveLength(1);
  expect(writes).toEqual([['Hz', 31], ['allow', true]]);
});
