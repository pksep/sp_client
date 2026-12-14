const { test, expect: baseExpect } = require('@playwright/test');

const expect = baseExpect.configure({ timeout: 15000 });

test.use({
  baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:8080',
  channel: process.env.PLAYWRIGHT_CHANNEL,
  viewport: { width: 1366, height: 768 }
});

async function fixture(page, role) {
  const user = { id: 1, role, login: 'Tester', serviceNumber: '001', token: 'fixture' };
  const cycles = [
    { id: 9, name: 'Проверка давления', description: 'Проверить показания', isTest: true, passed: true },
    { id: 7, name: 'Проверка датчика', description: 'Второй тест', isTest: true, passed: false },
    { id: 6, name: 'Рабочий цикл', isTest: false },
    { id: 5, name: 'Другой рабочий цикл', isTest: false }
  ];

  await page.addInitScript(actor => localStorage.setItem('auth', JSON.stringify(actor)), user);
  await page.routeWebSocket('**/socket.io/**', () => {});
  await page.route(url => url.pathname.startsWith('/api/'), async route => {
    const url = new URL(route.request().url());
    const responses = {
      '/api/auth/check': { ok: true, user },
      '/api/health': { status: 'ok' },
      '/api/journals/auto/entry': { id: 11 },
      '/api/journals/manual/entry': { id: 12 },
      '/api/system-settings': { workMode: null },
      '/api/users/pagination/all': { rows: [], count: 0 },
      '/api/stop-button/settings/readiness': { ready: true },
      '/api/automatic-mode': cycles.filter(c => c.isTest === (url.searchParams.get('isTest') === 'true')),
      '/api/automatic-mode/tests': cycles.filter(c => c.isTest),
      '/api/automatic-mode/7': cycles.find(c => c.id === 7),
      '/api/automatic-mode/order': { success: true }
    };
    return route.fulfill({ json: responses[url.pathname] ?? [] });
  });

  return cycles;
}

test('оператор выбирает тест из правого окна без автоматического запуска', async ({ page }) => {
  const cycles = await fixture(page, 'operator');
  await page.goto('/');
  const button = page.getByTestId('MainPage-Testing');
  await expect(button).toContainText('Пройдено 1 из 2');
  await button.click();
  const panel = page.getByTestId('CycleTesting');
  await expect(panel).toBeVisible();
  await expect(panel.locator('h3')).toHaveText(['Проверка давления', 'Проверка датчика']);
  await expect(panel).toContainText('Второй тест');
  await panel.getByTestId('CycleTesting-7').getByRole('button', { name: 'Запустить' }).click();
  await expect(page).toHaveURL(/production\/auto\?testCycle=7/);
  await expect(page.getByTestId('AutoMode-CycleFilter')).toContainText('Проверка датчика');
  await expect(page.locator('.auto-mode__status-row')).toHaveCount(0);
  cycles[1].passed = true;
  await page.goto('/');
  await expect(button).toContainText('Тесты пройдены · 2 из 2');
  await button.click();
  await expect(panel.getByText('Пройден', { exact: true })).toHaveCount(2);
});

test('наблюдатель видит отчёты и наблюдение, но не может перейти к управлению', async ({ page }) => {
  await fixture(page, 'observer');
  await page.goto('/');
  const cards = page.locator('.main-page__card-text');
  await expect(cards).toHaveText(['Отчёты', 'Режим наблюдателя']);
  await page.getByTestId('MainPage-Testing').click();
  await expect(page.getByTestId('CycleTesting')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Запустить' })).toHaveCount(0);
  await page.goto('/production/auto');
  await expect(page.getByTestId('MainPage')).toBeVisible();
  await page.goto('/storage');
  await expect(page.getByTestId('ReportsToolbar')).toBeVisible();
});

const modeBusy = 'Страницу «Автоматический режим» сейчас использует другой сотрудник (Иванов И.И.). Дождитесь его выхода из режима.';

test('при отказе во входе в занятый режим сохраняется прежняя страница и сеанс', async ({ page }) => {
  await fixture(page, 'admin');
  let occupied = true;
  const exits = [];
  page.on('request', request => {
    if (request.url().includes('/sessions/12/exit')) exits.push(request.url());
  });
  await page.route('**/api/journals/auto/entry', route =>
    route.fulfill(occupied ? { status: 409, json: { message: modeBusy } } : { json: { id: 11 } })
  );

  await page.goto('/production/manual');
  await expect(page.getByTestId('ManualMode')).toBeVisible();
  const nav = page.getByRole('navigation', { name: 'Быстрый доступ' });
  const switchMode = async () => {
    const link = nav.getByRole('link', { name: 'Автоматический режим' });
    if (!(await link.isVisible())) await nav.getByRole('button', { name: 'Режимы' }).click();
    await link.click();
  };
  await switchMode();
  await expect(page.getByRole('status').filter({ hasText: modeBusy })).toBeVisible();
  await expect(page).toHaveURL(/production\/manual$/);
  await expect(page.getByTestId('AutoMode')).toHaveCount(0);
  expect(exits).toHaveLength(0);

  occupied = false;
  await switchMode();
  await expect(page.getByTestId('AutoMode')).toBeVisible();
});

test('прямая ссылка на занятый режим ведёт на главную с инициалами сотрудника', async ({ page }) => {
  await fixture(page, 'operator');
  await page.route('**/api/journals/auto/entry', route =>
    route.fulfill({ status: 409, json: { message: modeBusy } })
  );
  await page.goto('/production/auto?testCycle=7');
  await expect(page.getByTestId('MainPage')).toBeVisible();
  await expect(page.getByRole('status').filter({ hasText: modeBusy })).toBeVisible();
  await expect(page.getByTestId('AutoMode')).toHaveCount(0);
});

test('без подтверждения сервера страница управления не открывается', async ({ page }) => {
  await fixture(page, 'admin');
  await page.route('**/api/journals/manual/entry', route =>
    route.fulfill({ status: 201, body: 'null', contentType: 'application/json' })
  );
  await page.goto('/');
  await page.locator('.main-page__card-text').filter({ hasText: 'Ручной режим' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Не удалось проверить доступ к режиму' })).toBeVisible();
  await expect(page.getByTestId('MainPage')).toBeVisible();
  await expect(page.getByTestId('ManualMode')).toHaveCount(0);
});

test('после потери сеанса занятая страница закрывается при подтверждении активности', async ({ page }) => {
  await fixture(page, 'admin');
  await page.goto('/production/auto');
  await expect(page.getByTestId('AutoMode')).toBeVisible();
  await page.route('**/api/journals/auto/entry', route =>
    route.fulfill({ status: 409, json: { message: modeBusy } })
  );
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await expect(page.getByTestId('MainPage')).toBeVisible();
  await expect(page.getByRole('status').filter({ hasText: modeBusy })).toBeVisible();
});

test('сортировка тестов сохраняет порядок только тестового каталога', async ({ page }) => {
  await fixture(page, 'admin');
  await page.goto('/settings/test-cycles');
  const first = page.getByTestId('CyclesPage-DragHandle-9');
  const second = page.getByTestId('CyclesPage-DragHandle-7');
  await expect(first).toBeVisible();
  await expect(page.getByTestId('CyclesPage-Row-6')).toHaveCount(0);
  const request = page.waitForRequest('**/api/automatic-mode/order', { timeout: 8000 });
  await first.dragTo(second, { targetPosition: { x: 10, y: 29 } });
  expect((await request).postDataJSON()).toEqual({ isTest: true, ids: [7, 9] });
  await page.getByTestId('CyclesPage-CreateBtn').click();
  await expect(page).toHaveURL(/test-cycles\/editor/);
  await expect(page.getByTestId('CycleEditor-Name')).toBeVisible();
});

test('копия теста остаётся в своём редакторе, порядок рабочих циклов независим', async ({ page }) => {
  await fixture(page, 'admin');
  await page.goto('/settings/test-cycles');
  await page.getByTestId('CyclesPage-Row-7').click();
  await page.getByTestId('CyclesPage-CopyBtn').click();
  await expect(page).toHaveURL(/test-cycles\/editor\?copyFrom=7/);
  const title = page.getByTestId('CycleEditor-Name');
  await expect(title.locator('input')).toHaveValue('Проверка датчика (копия)');
  await page.getByTestId('CycleEditor-DescriptionToggle').click();
  await expect(page.getByTestId('CycleEditor-Description').locator('textarea')).toHaveValue('Второй тест');
  await page.goto('/settings/cycles');
  const first = page.getByTestId('CyclesPage-DragHandle-6');
  const second = page.getByTestId('CyclesPage-DragHandle-5');
  await expect(first).toBeVisible();
  await expect(page.getByTestId('CyclesPage-Row-7')).toHaveCount(0);
  const request = page.waitForRequest('**/api/automatic-mode/order', { timeout: 8000 });
  await first.dragTo(second, { targetPosition: { x: 10, y: 29 } });
  expect((await request).postDataJSON()).toEqual({ isTest: false, ids: [5, 6] });
});

test('список должностей укладывается в поле на узком экране', async ({ page }) => {
  await fixture(page, 'admin');
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto('/settings/employee');
  await page.getByTestId('UsersPage-Content-Buttons-Button-1').click();
  const field = page.locator('.stable-contact-info__row-dropdown-wrapper');
  await expect(field).toContainText('Наблюдатель');
  await field.click();
  const list = field.locator('.select-list-yui-kit__list');
  await expect(list).toBeVisible();
  const rect = await list.boundingBox();
  const box = await field.boundingBox();
  expect(rect.width).toBeLessThanOrEqual(box.width + 1);
  expect(rect.x + rect.width).toBeLessThanOrEqual(1024);
});
