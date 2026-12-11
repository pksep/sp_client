const { expect, test } = require('@playwright/test');

test.use({
  baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:8080',
  channel: process.env.PLAYWRIGHT_CHANNEL,
  viewport: { width: 1920, height: 950 }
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
  await page.route('**/api/**', async route => {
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
