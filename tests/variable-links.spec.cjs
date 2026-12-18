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
  let existing = { ...conflict, plcId: 3, continuousPolling: false, sourceInputId: systemInput ? 12 : null, isSystem: systemInput };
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

test('у системного входа редактируется только постоянный опрос', async ({ page }) => {
  const saved = await setup(page, true);
  const label = page.locator('.variable-edit-modal__polling');

  for (const enabled of [true, false]) {
    await page.goto('/settings/variables');
    const row = page.getByTestId('VariablesPage-Row-56');
    await expect(page.getByTestId('VariablesPage-CreateBtn')).toBeVisible();
    if (!(await page.locator('[data-testid="VariablesPage-ShowSystem"] input, input[data-testid="VariablesPage-ShowSystem"]').first().isChecked()))
      await page.getByText('Показать системные').click();
    await row.click();
    await page.getByTestId('VariablesPage-EditBtn').click();
    await expect(label).toHaveText('Постоянно опрашивать');
    await expect(label.locator('input')).toBeChecked({ checked: !enabled });
    await label.getByText('Постоянно опрашивать').click();
    await expect(label.locator('input')).toBeChecked({ checked: enabled });
    await page.getByTestId('VariablesModal-Save').click();
    await expect(label).toHaveCount(0);
    expect(saved.at(-1)).toEqual({ continuousPolling: enabled });

    await page.getByTestId('VariablesPage-CreateBtn').click();
    await expect(label.locator('input')).toBeChecked();
  }
});

test('изменение обычной переменной сохраняет флажок и не сбрасывает его при повторном открытии', async ({ page }) => {
  const saved = await setup(page);
  await page.goto('/settings/variables');
  for (const enabled of [true, false]) {
    if (enabled) await page.getByTestId('VariablesPage-Row-56').click();
    await page.getByTestId('VariablesPage-EditBtn').click();
    const label = page.locator('.variable-edit-modal__polling');
    await expect(label.locator('input')).toBeChecked({ checked: !enabled });
    await label.getByText('Постоянно опрашивать').click();
    await page.getByTestId('VariablesModal-Save').click();
    await expect(label).toHaveCount(0);
    expect(saved.at(-1).continuousPolling).toBe(enabled);
  }
});

test('запрет отключения показывает причину поверх формы и сохраняет черновик', async ({ page }) => {
  await setup(page);
  await page.route('**/api/variables/56', route => route.fulfill({
    status: 409, json: { message: 'Нельзя отключить постоянный опрос. Пульт → Стоп (16468).' }
  }));
  await page.goto('/settings/variables');
  await page.getByTestId('VariablesPage-Row-56').click();
  await page.getByTestId('VariablesPage-EditBtn').click();
  await page.getByTestId('VariablesModal-Save').click();
  await expect(page.getByText(/Пульт → Стоп/).first()).toBeVisible();
  await expect(page.locator('.variable-edit-modal__polling input')).not.toBeChecked();
  await expect(page.getByTestId('VariablesModal-Save')).toBeVisible();
});

test('overlap shows the other name and range, cancel preserves input, consent applies once', async ({ page }) => {
  const saved = await setup(page);
  await page.goto('/settings/variables');
  await page.getByTestId('VariablesPage-CreateBtn').click();
  const name = page.getByPlaceholder('Введите название');
  await name.fill('Новая');
  await expect(page.locator('.variable-edit-modal__polling input')).toBeChecked();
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
  expect(saved[0].continuousPolling).toBe(true);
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
