const { expect, test } = require('@playwright/test');

test.use({
  baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:1430',
  channel: process.env.PLAYWRIGHT_CHANNEL,
  viewport: { width: 1366, height: 768 }
});

test('после очистки нуля поле пустое, 4,4 и 4.4 сохраняются числом', async ({ page }) => {
  const user = { id: 1, role: 'admin', login: 'Tester', serviceNumber: '001', token: 'fixture' };
  const writes = [];
  let rule = {
    id: 1, title: 'Порог давления', description: 'Проверка', severity: 'emergency',
    trigger: { kind: 'condition', leftId: 16, operator: 'reached', right: { kind: 'number', value: 0 } }
  };
  await page.addInitScript(actor => localStorage.setItem('auth', JSON.stringify(actor)), user);
  await page.routeWebSocket('**/socket.io/**', () => {});
  await page.route(url => url.pathname.startsWith('/api/'), async route => {
    const req = route.request();
    const path = new URL(req.url()).pathname;
    if (path === '/api/system-messages/1' && req.method() === 'PUT') {
      rule = { ...rule, ...req.postDataJSON() };
      writes.push(rule.trigger);
      return route.fulfill({ json: rule });
    }
    const responses = {
      '/api/auth/check': { ok: true, user },
      '/api/health': { status: 'ok' },
      '/api/system-settings': { workMode: null },
      '/api/system-messages': { rules: [rule], events: {}, operations: [] },
      '/api/system-messages/feed': { cursor: '0', messages: [] },
      '/api/variables': [{ id: 16, registerAddress: 10, registerCount: 2, name: 'Pшток' }]
    };
    return route.fulfill({ json: responses[path] ?? [] });
  });

  await page.goto('/settings/system-messages');
  const field = page.locator('.operation-value-input input');
  const save = page.getByTestId('SystemMessage-Save');
  const row = page.getByTestId('SystemMessages-Row-1');
  for (const [index, input] of ['4,4', '4.4'].entries()) {
    await row.click();
    await page.getByTestId('SystemMessages-Edit').click();
    await expect(field).toHaveValue(index ? '4.4' : '0');
    await field.fill('');
    await expect(field).toHaveValue('');
    await save.click();
    await expect(page.getByText(/введите корректное число/).first()).toBeVisible();
    expect(writes).toHaveLength(index);
    await expect(field).toHaveValue('');
    await field.pressSequentially(input);
    await expect(field).toHaveValue(input);
    await save.click();
    await expect(field).toHaveCount(0);
    expect(writes[index]).toEqual({
      kind: 'condition', leftId: 16, operator: 'reached', right: { kind: 'number', value: 4.4 }
    });
    await page.reload();
    await expect(row).toContainText('4.4');
  }
});
