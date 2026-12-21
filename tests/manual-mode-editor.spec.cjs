const { expect, test } = require('@playwright/test');

test.use({
  baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:8080',
  channel: process.env.PLAYWRIGHT_CHANNEL,
  viewport: { width: 1920, height: 950 }
});

test('shows the block and every missing variable when saving, and keeps edits', async ({ page }) => {
  const auth = { id: 1, role: 'admin', login: 'Fixture', token: 'fixture' };
  const block = {
    id: 126, configurationId: 3, name: 'Управление клапанами ПР103',
    layout: { i: 'custom-valves', x: 0, y: 0, w: 17, h: 38 },
    controls: [
      { id: 'h1', type: 'heading', span: 2, label: 'Клапан 8' },
      { id: 'a', type: 'toggle', span: 2, label: 'Тумблер', mode: 'writeVariable', variableId: 130, onValue: 1, offValue: 0 },
      { id: 'h2', type: 'heading', span: 2, label: 'Клапан 9' },
      { id: 'b', type: 'toggle', span: 2, label: 'Тумблер', mode: 'writeVariable', variableId: 129, onValue: 1, offValue: 0 }
    ]
  };
  const message = 'Блок «Управление клапанами ПР103». «Клапан 8 / Тумблер». Переменная №130 не найдена. «Клапан 9 / Тумблер». Переменная №129 не найдена.';
  await page.addInitScript(user => localStorage.setItem('auth', JSON.stringify(user)), auth);
  await page.routeWebSocket('**/socket.io/**', () => {});
  await page.route(url => url.pathname.startsWith('/api/'), async route => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    if (path === '/api/manual-mode/blocks/126' && request.method() === 'PUT') {
      return route.fulfill({ status: 404, json: { statusCode: 404, message } });
    }

    const responses = {
      '/api/auth/check': { ok: true, user: auth },
      '/api/health': { status: 'ok' },
      '/api/system-settings': { workMode: 'manual' },
      '/api/manual-mode/configurations': [{ id: 3, name: 'Test' }],
      '/api/manual-mode/blocks': [block]
    };
    return route.fulfill({ json: responses[path] ?? [] });
  });

  await page.goto('/settings/manual-mode-editor/3');
  await expect(page.locator('.grid-stack-item[gs-id="custom-valves"]')).toBeVisible();
  await page.locator('.manual-builder__palette').getByRole('button', { name: 'Заголовок' }).click();
  const save = page.getByRole('button', { name: 'Сохранить изменения', exact: true });
  await save.click();
  await expect(page.getByRole('status').filter({ hasText: message })).toBeVisible();
  await expect(save).toBeEnabled();
});

test('reopens the manual editor at the saved block sizes and positions', async ({ page }) => {
  const auth = { id: 1, role: 'admin', login: 'Fixture', token: 'fixture' };
  const blocks = [
    {
      id: 1, configurationId: 3, name: 'Задание давления РЦ',
      layout: { i: 'custom-pressure', x: 0, y: 0, w: 17, h: 25 },
      controls: [
        { id: 'label', type: 'heading', span: 2, label: 'Задание в тоннах' },
        { id: 'value', type: 'watchValue', span: 2, label: 'Давление', variableId: 1, defaultValue: 15 }
      ]
    },
    {
      id: 2, configurationId: 3, name: 'Двигатель',
      layout: { i: 'custom-motor', x: 0, y: 26, w: 17, h: 34 },
      controls: [{ id: 'motor', type: 'heading', span: 2, label: 'Разрешение на запуск' }]
    }
  ];
  await page.addInitScript(user => localStorage.setItem('auth', JSON.stringify(user)), auth);
  await page.route(url => url.pathname.startsWith('/api/'), async route => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    if (path === '/api/manual-mode/blocks') return route.fulfill({ json: blocks });
    if (path.startsWith('/api/manual-mode/blocks/') && request.method() === 'PUT') {
      const block = blocks.find(item => path.endsWith('/' + item.id));
      Object.assign(block, request.postDataJSON());
      return route.fulfill({ json: block });
    }

    const responses = {
      '/api/auth/check': { ok: true, user: auth },
      '/api/health': { status: 'ok' },
      '/api/system-settings': { workMode: 'manual' },
      '/api/manual-mode/configurations': [{ id: 3, name: 'Test' }]
    };
    return route.fulfill({ json: responses[path] ?? [] });
  });

  const editor = '/settings/manual-mode-editor/3';
  const first = page.locator('.grid-stack-item[gs-id="custom-pressure"]');
  const second = page.locator('.grid-stack-item[gs-id="custom-motor"]');
  const save = page.getByRole('button', { name: 'Сохранить изменения', exact: true });

  await page.goto(editor);
  await expect(first).toHaveAttribute('gs-h', '25');
  await first.hover();
  const handle = first.locator('.ui-resizable-s');
  await handle.hover();
  const box = await handle.boundingBox();
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y - 60, { steps: 10 });
  await page.mouse.up();
  await expect(first).toHaveAttribute('gs-h', '19');
  await save.click();
  await expect(save).toHaveCount(0);
  expect(blocks.map(block => block.layout)).toEqual([
    { i: 'custom-pressure', x: 0, y: 0, w: 17, h: 19 },
    { i: 'custom-motor', x: 0, y: 26, w: 17, h: 34 }
  ]);

  await page.goto('/settings');
  await page.goto(editor);
  await expect(first.locator('.mm-widget__title')).toHaveText('Задание давления РЦ');
  await expect(first).toHaveAttribute('gs-h', '19');
  await expect(second).toHaveAttribute('gs-y', '26');
  await expect(second).toHaveAttribute('gs-h', '34');
  await expect(save).toHaveCount(0);

  const heading = page.locator('.manual-builder__palette').getByRole('button', { name: 'Заголовок' });
  await heading.click();
  await heading.click();
  await expect.poll(async () => Number(await first.getAttribute('gs-h'))).toBeGreaterThan(19);
});

test('редактор изолирован от выбора оператора и проверяет границы до сохранения', async ({ page }) => {
  const key = 'manual-mode-selected-configuration-id-v1:1';
  const auth = { id: 1, role: 'admin', login: 'Fixture', token: 'fixture' };
  const block = {
    id: 122, configurationId: 1, name: 'Показания датчиков',
    layout: { i: 'custom-position', x: 0, y: 0, w: 17, h: 30 },
    controls: [
      { id: 'h', type: 'heading', span: 2, label: 'Задание положения' },
      { id: 'pos', type: 'numberInput', label: 'Числовое поле', span: 2, variableId: 62, defaultValue: 0, max: 150 }
    ]
  };
  const saves = [];
  await page.addInitScript(({ auth, key }) => {
    localStorage.setItem('auth', JSON.stringify(auth));
    localStorage.setItem(key, '3');
  }, { auth, key });
  await page.routeWebSocket('**/socket.io/**', () => {});
  await page.route(url => url.pathname.startsWith('/api/'), async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.pathname === '/api/manual-mode/blocks/122' && request.method() === 'PUT') {
      saves.push(request.postDataJSON());
      return route.fulfill({ json: Object.assign(block, saves.at(-1)) });
    }

    const replies = {
      '/api/auth/check': { ok: true, user: auth },
      '/api/health': { status: 'ok' },
      '/api/system-settings': { workMode: 'manual' },
      '/api/variables': [{ id: 62, name: 'Положение штока', registerAddress: 16438, minValue: 30, maxValue: 440 }],
      '/api/manual-mode/configurations': [{ id: 1, name: 'Основная' }, { id: 3, name: 'test' }],
      '/api/manual-mode/blocks': url.searchParams.get('configurationId') === '1' ? [block] : []
    };

    return route.fulfill({ json: replies[url.pathname] ?? [] });
  });

  await page.goto('/settings/manual-mode-editor/1');
  await expect(page.locator('[gs-id="custom-position"]')).toBeVisible();
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe('3');
  await page.locator('.manual-builder__palette').getByRole('button', { name: 'Заголовок' }).click();
  const save = page.getByRole('button', { name: 'Сохранить изменения', exact: true });
  await save.click();
  const warning = page.getByRole('status').filter({ hasText: /Показания датчиков.*Задание положения.*62.*0.*30/ });
  await expect(warning).toBeVisible();
  await warning.getByRole('button').click();

  const input = page.locator('.manual-builder__field').filter({ hasText: 'По умолчанию' }).locator('input').first();
  await input.fill('151');
  await input.blur();
  await save.click();
  const maxWarning = page.getByRole('status').filter({ hasText: /151.*150/ });
  await expect(maxWarning).toBeVisible();
  await maxWarning.getByRole('button').click();
  expect(saves).toEqual([]);

  await input.clear();
  await input.blur();
  await expect(input).toHaveValue('');
  await input.fill('100');
  await input.blur();
  await save.click();
  await expect.poll(() => saves.length).toBe(1);
  expect(saves[0].controls.find(item => item.id === 'pos').defaultValue).toBe(100);
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe('3');
});
