const { test, expect } = require('@playwright/test');

test.use({
  baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:8080',
  channel: process.env.PLAYWRIGHT_CHANNEL,
  viewport: { width: 1366, height: 768 }
});

const conflict = { id: 56, name: 'k', registerAddress: 16470, registerCount: 2 };

/** @returns {Promise<object[]>} */
async function setup(page, systemInput = false) {
  const saved = [];
  let existing = { ...conflict, plcId: 3, sourceInputId: systemInput ? 12 : null, isSystem: systemInput };
  const user = { id: 1, role: 'admin', login: 'Tester', token: 'fixture' };
  await page.addInitScript(actor => localStorage.setItem('auth', JSON.stringify(actor)), user);
  await page.routeWebSocket('**/socket.io/**', () => {});
  await page.route('**/api/**', async route => {
    const req = route.request();
    const url = new URL(req.url());
    const path = url.pathname;
    if (path === '/api/variables/register-conflicts') {
      const draft = req.postDataJSON();
      const conflicts = draft.registerAddress === 16471 ? [conflict] : [];

      return route.fulfill({ json: { plcId: 3, registerCount: 1, conflicts } });
    }
    if (path === '/api/variables' && req.method() === 'POST') {
      saved.push(req.postDataJSON());

      return route.fulfill({ json: { ...req.postDataJSON(), id: 57 } });
    }
    if (path === '/api/variables/56' && req.method() === 'PUT') {
      const update = req.postDataJSON();
      saved.push(update);
      existing = { ...existing, ...update };

      return route.fulfill({ json: existing });
    }

    const responses = {
      '/api/auth/check': { ok: true, user },
      '/api/health': { status: 'ok' },
      '/api/system-settings': { workMode: null },
      '/api/variables': [existing],
      '/api/plc': [{ id: 3, name: 'Основной пресс', ip: '127.0.0.1' }],
      '/api/variables/56/usage': [
        { category: 'Настройки → Действия', names: ['«k» (№39) → Переменные (Результат) → строка 1 · запись'] },
        { category: 'Автоматический режим · Настройки → Циклы', names: ['Неактивные → «Проверка» (№8) → Запуск → шаг 1 «k»'] }
      ],
      '/api/automatic-mode': [{ id: 8, name: 'Проверка', isTest: url.searchParams.get('isTest') === 'true' }]
    };

    return route.fulfill({ json: responses[path] ?? [] });
  });

  return saved;
}

for (const [name, path, button, selector] of [
  ['переменной', 'variables', 'VariablesPage-CreateBtn', '.variable-edit-modal'],
  ['контроллера', 'plc', 'PlcPage-CreateBtn', '.plc-edit-modal']
]) {
  test(`поля в окне создания ${name} используют общий голубой фон`, async ({ page }) => {
    await setup(page);
    await page.goto('/settings/' + path);
    await page.getByTestId(button).click();

    const modal = page.locator(selector);
    const blue = 'rgb(248, 249, 253)';

    await expect(modal.getByPlaceholder('Введите название')).toBeEditable();
    await expect(modal.locator('fieldset.input-yui-kit_number').first()).toHaveCSS('background-color', blue);

    if (path === 'variables') {
      await expect(modal.locator('textarea')).toHaveCSS('background-color', blue);
    }

    for (const field of await modal.locator('fieldset.input-yui-kit:has(:read-write)').all()) {
      await expect(field).toHaveCSS('background-color', blue);
    }
  });
}

test('системный вход доступен только для просмотра', async ({ page }) => {
  const saved = await setup(page, true);
  await page.goto('/settings/variables');
  await expect(page.getByTestId('VariablesPage-CreateBtn')).toBeVisible();
  if (!(await page.locator('.variables-page__system-filter input').isChecked()))
    await page.getByText('Показать системные').click();

  await page.getByTestId('VariablesPage-Row-56').click();
  await expect(page.getByTestId('VariablesPage-EditBtn')).toBeDisabled();
  await expect(page.getByTestId('VariablesPage-DeleteBtn')).toBeDisabled();
  expect(saved).toEqual([]);
});

test('изменение переменной не требует выбора режима опроса', async ({ page }) => {
  const saved = await setup(page);
  await page.goto('/settings/variables');
  await page.getByTestId('VariablesPage-Row-56').click();
  await page.getByTestId('VariablesPage-EditBtn').click();
  await expect(page.locator('.variable-edit-modal').getByText(/постоянный опрос/i)).toHaveCount(0);
  await page.getByPlaceholder('Введите название').fill('Давление');
  await page.getByTestId('VariablesModal-Save').click();
  await expect(page.locator('.variable-edit-modal')).toHaveCount(0);
  expect(saved[0].name).toBe('Давление');
  expect(Object.keys(saved[0]).some(key => /polling/i.test(key))).toBe(false);
});

test('overlap shows the other name and range, cancel preserves input, consent applies once', async ({ page }) => {
  const saved = await setup(page);
  await page.goto('/settings/variables');
  await page.getByTestId('VariablesPage-CreateBtn').click();
  const name = page.getByPlaceholder('Введите название');
  await name.fill('Новая');
  await expect(page.locator('.variable-edit-modal').getByText(/постоянный опрос/i)).toHaveCount(0);
  const address = page.locator('[data-testid="VariablesModal-RegisterAddress"] input, input[data-testid="VariablesModal-RegisterAddress"]').first();
  await address.fill('16471');
  await address.blur();
  const save = page.getByTestId('VariablesModal-Save');
  await save.click();
  const question = page.getByTestId('VariablesPage-Duplicate-Content');
  await expect(question).toContainText('Основной пресс');
  await expect(question).toContainText('«k» · регистры 16470–16471');
  await question.getByRole('button', { name: 'Отмена' }).click();
  await expect(name).toHaveValue('Новая');
  await expect(question).toHaveCount(0);
  expect(saved).toEqual([]);

  await save.click();
  await question.getByRole('button', { name: 'Всё равно создать' }).click();
  await expect(page.getByTestId('VariablesPage-Row-57')).toBeVisible();
  expect(saved).toHaveLength(1);
  expect(saved[0]).toMatchObject({ name: 'Новая', registerAddress: 16471, confirmedConflicts: [conflict] });
});

test('free address saves immediately', async ({ page }) => {
  const saved = await setup(page);
  await page.goto('/settings/variables');
  await page.getByTestId('VariablesPage-CreateBtn').click();
  await page.getByPlaceholder('Введите название').fill('Новая');
  await page.getByTestId('VariablesModal-Save').click();
  await expect(page.getByTestId('VariablesPage-Row-57')).toBeVisible();
  expect(saved).toHaveLength(1);
  expect(saved[0].confirmedConflicts).toBeUndefined();
  expect(Object.keys(saved[0]).some(key => /polling/i.test(key))).toBe(false);
});

test('a linked variable shows precise paths and no confirmation to delete', async ({ page }) => {
  await setup(page);
  await page.goto('/settings/variables');
  await page.getByTestId('VariablesPage-Row-56').click();
  await page.getByRole('button', { name: 'Удалить', exact: true }).click();
  const dialog = page.getByTestId('ModalConfirm-Content');
  await expect(dialog).toContainText('Настройки → Действия');
  await expect(dialog).toContainText('Переменные (Результат) → строка 1');
  await expect(dialog).toContainText('Неактивные → «Проверка» (№8) → Запуск → шаг 1');
  await expect(dialog.getByRole('button', { name: 'Удалить' })).toHaveCount(0);
});

for (const path of ['cycles', 'test-cycles']) {
  test('delete label and confirmation on ' + path, async ({ page }) => {
    await setup(page);
    await page.goto('/settings/' + path);
    await page.getByTestId('CyclesPage-Row-8').click();
    await page.getByRole('button', { name: 'Удалить', exact: true }).click();
    await expect(page.getByText('Удалить цикл?', { exact: true })).toBeVisible();
  });
}
