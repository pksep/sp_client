const { expect, test } = require('@playwright/test');
const { randomUUID } = require('node:crypto');

test.use({
  baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:8080',
  channel: process.env.PLAYWRIGHT_CHANNEL
});

test('configures event and variable messages and delivers them outside settings', async ({
  context,
  page,
  baseURL
}) => {
  test.slow();
  test.skip(
    !process.env.SP_TEST_USER || !process.env.SP_TEST_PASSWORD,
    'Требуется локальный тестовый пользователь'
  );
  expect(['127.0.0.1', 'localhost']).toContain(new URL(baseURL).hostname);
  const login = await context.request.post('/api/auth/login', {
    data: {
      serviceNumber: process.env.SP_TEST_USER,
      password: process.env.SP_TEST_PASSWORD
    }
  });
  expect(login.status()).toBe(201);
  const {
    id,
    token,
    login: userLogin,
    serviceNumber,
    role
  } = await login.json();
  const headers = { Authorization: 'Bearer ' + token };
  const title = 'Тест сообщений ' + randomUUID();
  const description = 'Описание события';
  let ruleId;
  let cycleId;
  async function choose(id, label) {
    await page.getByTestId(id + '-SelectedText').click();
    await page.getByText(label, { exact: true }).last().click();
  }
  try {
    await context.addInitScript(
      auth => localStorage.setItem('auth', JSON.stringify(auth)),
      { id, token, login: userLogin, serviceNumber, role }
    );
    await page.goto('/settings');
    await page.getByTestId('SettingsPage-Link-SystemMessages').click();
    await page.getByTestId('SystemMessages-Create').click();
    await page.getByTestId('SystemMessage-Title-Input').fill(title);
    await page
      .getByTestId('SystemMessage-Description-Textarea')
      .fill(description);
    await choose('SystemMessage-Severity', 'Предупреждение');
    await choose('SystemMessage-Event', 'Удаление цикла');
    const created = page.waitForResponse(
      r =>
        new URL(r.url()).pathname === '/api/system-messages' &&
        r.request().method() === 'POST'
    );
    await page.getByTestId('SystemMessage-Save').click();
    const result = await created;
    expect(result.status()).toBe(201);
    ruleId = (await result.json()).id;
    const row = page.getByTestId('SystemMessages-Row-' + ruleId);
    await expect(row).toContainText('Удаление цикла');

    const main = page.getByTestId('SystemMessagesPage');
    const search = main.getByRole('textbox');
    await search.fill(randomUUID());
    await expect(main.locator('tbody tr')).toHaveCount(0);
    await expect(main).not.toContainText('Сообщения не найдены');
    await expect(
      main.getByText('Когда показывать', { exact: true })
    ).toBeVisible();
    await search.fill('');
    await expect(row).toBeVisible();

    const viewer = await context.newPage();
    const feedStarted = viewer.waitForResponse(
      r => new URL(r.url()).pathname === '/api/system-messages/feed'
    );
    await viewer.goto('/');
    await feedStarted;
    const cycle = await context.request.post('/api/automatic-mode', {
      headers,
      data: { name: title, actionIds: [] }
    });
    expect(cycle.ok()).toBe(true);
    cycleId = (await cycle.json()).id;
    expect(
      (
        await context.request.delete('/api/automatic-mode/' + cycleId, {
          headers
        })
      ).ok()
    ).toBe(true);
    cycleId = undefined;
    const popup = viewer.locator('.notification-push-message').filter({ hasText: title });
    await expect(popup).toContainText(description);
    await expect(popup.getByRole('button', { name: 'Прочитать' })).toBeVisible();
    await expect(popup.getByRole('button', { name: 'Перейти' })).toBeVisible();

    const bell = viewer.getByTestId('Header-UserMenu-Notification');
    await expect(bell.locator('.notification__badge')).toBeVisible();
    await bell.click();
    const panel = viewer.getByTestId('NotificationModal', { exact: true });
    const card = panel.locator('article').filter({ hasText: title });
    await expect(card).toContainText(description);
    await expect(card).toHaveClass(/modal-notification--unread/);
    await expect(card.locator('time')).toBeVisible();
    await page.getByTestId('Header-UserMenu-Notification').click();
    const otherPanel = page.getByTestId('NotificationModal', { exact: true });
    const otherCard = otherPanel.locator('article').filter({ hasText: title });
    await expect(otherCard).toHaveClass(/modal-notification--unread/);
    await card.getByRole('button', { name: 'Отметить прочитанным' }).click();
    await expect(card).not.toHaveClass(/modal-notification--unread/);
    await expect(popup).toBeHidden();
    await expect(otherCard).not.toHaveClass(/modal-notification--unread/);
    await otherPanel.getByTestId('NotificationModal-Buttons-Close').click();
    await panel.getByTestId('NotificationModal-Buttons-Close').click();
    await expect(panel).toBeHidden();
    await viewer.reload();
    await bell.click();
    await expect(card).toBeVisible();
    await expect(card).not.toHaveClass(/modal-notification--unread/);
    await panel.getByTestId('NotificationModal-Main-CloseButton').click();
    await expect(panel).toBeHidden();

    await page.reload();
    await row.click();
    await page.getByTestId('SystemMessages-Edit').click();
    await expect(page.getByTestId('SystemMessage-Title-Input')).toHaveValue(
      title
    );
    await choose('SystemMessage-Source', 'Условие');
    const plcResponse = await context.request.get('/api/plc', { headers });
    expect(plcResponse.ok()).toBe(true);
    const emulator = (await plcResponse.json()).find(
      plc =>
        ['127.0.0.1', 'localhost', '::1'].includes(plc.ip) &&
        plc.port === Number(process.env.PLC_PORT || 502)
    );
    expect(emulator, 'Нужен локальный эмулятор ПЛК').toBeDefined();
    const variablesResponse = await context.request.get('/api/variables', {
      headers
    });
    expect(variablesResponse.ok()).toBe(true);
    const variable = (await variablesResponse.json()).find(
      item => item.plcId === emulator.id
    );
    expect(variable, 'Нужна переменная эмулятора ПЛК').toBeDefined();
    const choice = page.getByTestId(
      'SystemMessage-AddVariableRow-' + variable.id
    );

    await page.getByTestId('SystemMessage-AddVarResult').click();
    await choice.click();
    await page.getByTestId('SystemMessage-AddVariableConfirm').click();
    await choose(
      'SystemMessage-VarResultCompareSource-0',
      'Сравнение с Переменной'
    );
    await page.getByTestId('SystemMessage-VarResultCompareVariable-0').click();
    await choice.click();
    await page.getByTestId('SystemMessage-AddVariableConfirm').click();
    await choose('SystemMessage-Severity', 'Успешно');
    const updated = page.waitForResponse(
      r =>
        new URL(r.url()).pathname === '/api/system-messages/' + ruleId &&
        r.request().method() === 'PUT'
    );
    await page.getByTestId('SystemMessage-Save').click();
    const saved = await (await updated).json();
    expect(saved.trigger.kind).toBe('condition');
    expect(saved.trigger.right).toEqual({
      kind: 'variable',
      id: saved.trigger.leftId
    });
    await expect(
      viewer
        .locator('.push-notification-yui-kit_success')
        .filter({ hasText: title })
    ).toContainText(description);
    await page.getByTestId('SystemMessages-Delete').click();
    await page
      .getByTestId('SystemMessages-ConfirmRemove-Content-Buttons-Yes')
      .click();
    await expect(row).toHaveCount(0);
    ruleId = undefined;

    await page.route('**/api/system-messages', route =>
      route.fulfill({ json: { rules: [], events: {} } })
    );
    await page.reload();
    await expect(page.getByTestId('SystemMessages-Create')).toBeEnabled();
    await expect(main.locator('tbody tr')).toHaveCount(0);
    await expect(main).not.toContainText('Системных сообщений пока нет');
    await expect(page.getByTestId('SystemMessages-Edit')).toBeDisabled();
    await expect(page.getByTestId('SystemMessages-Delete')).toBeDisabled();
  } finally {
    if (ruleId)
      await context.request.delete('/api/system-messages/' + ruleId, {
        headers
      });
    if (cycleId)
      await context.request.delete('/api/automatic-mode/' + cycleId, {
        headers
      });
    await context.request.post('/api/auth/logout', { headers });
  }
});

test('selects, runs and clears a follow-up operation', async ({
  context,
  page,
  baseURL
}) => {
  test.skip(!process.env.SP_TEST_USER || !process.env.SP_TEST_PASSWORD);
  expect(['127.0.0.1', 'localhost']).toContain(new URL(baseURL).hostname);
  const api = context.request;
  const login = await api.post('/api/auth/login', {
    data: {
      serviceNumber: process.env.SP_TEST_USER,
      password: process.env.SP_TEST_PASSWORD
    }
  });
  expect(login.status()).toBe(201);
  const account = await login.json();
  const headers = { Authorization: 'Bearer ' + account.token };
  const title = 'Проверка сообщения ' + randomUUID();
  const action = 'Проверка действия ' + randomUUID();
  const actionDescription = 'Описание для поиска ' + randomUUID();
  let ruleId, operationId, cycleId;
  try {
    const operation = await api.post('/api/operations', {
      headers,
      data: {
        name: action,
        description: actionDescription,
        operationVariables: []
      }
    });
    expect(operation.ok()).toBe(true);
    operationId = (await operation.json()).id;
    await context.addInitScript(
      user => localStorage.setItem('auth', JSON.stringify(user)),
      account
    );
    await page.goto('/settings/system-messages');
    await page.getByTestId('SystemMessages-Create').click();
    const titleField = page.getByTestId('SystemMessage-Title-Input');
    await titleField.fill(title);
    const fillColor = field =>
      field.evaluate(
        el => getComputedStyle(el.closest('fieldset')).backgroundColor
      );
    const blue = await fillColor(titleField);
    expect(blue).not.toMatch(
      /^(transparent|rgba\(0, 0, 0, 0\)|rgb\(255, 255, 255\))$/
    );
    expect(
      await fillColor(page.getByTestId('SystemMessage-Description-Textarea'))
    ).toBe(blue);
    await page.getByTestId('SystemMessage-Source-SelectedText').click();
    await page.getByText('Условие', { exact: true }).last().click();
    await expect(
      page.locator('.operations-modal__conditions thead th').first()
    ).toHaveCSS('background-color', blue);
    await page.getByTestId('SystemMessage-Source-SelectedText').click();
    await page.getByText('Действие', { exact: true }).last().click();
    await page.getByTestId('SystemMessage-Event-SelectedText').click();
    await page.getByText('Удаление цикла', { exact: true }).last().click();
    const picker = page.getByTestId('SystemMessage-Operation');
    await picker.click();
    const modal = page.getByTestId('SystemMessage-AddModal');
    const row = page.getByTestId('SystemMessage-AddRow-' + operationId);
    await expect(
      modal.getByRole('heading', { name: 'Добавить действие' })
    ).toBeVisible();
    await page
      .getByTestId('SystemMessage-AddSearch')
      .locator('input')
      .fill(actionDescription);
    await expect(row).toContainText(action);
    for (const width of [1280, 430]) {
      await page.setViewportSize({ width, height: 800 });
      const bounds = await modal.boundingBox();
      expect(bounds.width).toBeLessThanOrEqual(width);
      expect(bounds.width).toBeGreaterThan(Math.min(850, width - 18));
      expect((await row.boundingBox()).height).toBeGreaterThanOrEqual(40);
      expect(
        (await row.locator('td').nth(1).boundingBox()).width
      ).toBeGreaterThan(bounds.width * 0.3);
      expect(
        (await row.locator('td').nth(2).boundingBox()).width
      ).toBeGreaterThan(bounds.width * 0.32);
    }
    await page.setViewportSize({ width: 1280, height: 800 });
    await row.click();
    await page.getByTestId('SystemMessage-AddCancel').click();
    await expect(picker).toHaveText('Выбрать действие');
    await picker.click();
    await row.click();
    await page.getByTestId('SystemMessage-AddConfirm').click();
    await expect(picker).toHaveText(action);
    const saved = page.waitForResponse(
      response =>
        response.url().endsWith('/api/system-messages') &&
        response.request().method() === 'POST'
    );
    await page.getByTestId('SystemMessage-Save').click();
    const rule = await (await saved).json();
    ruleId = rule.id;
    expect(rule.operationId).toBe(operationId);
    const cycle = await api.post('/api/automatic-mode', {
      headers,
      data: { name: title, actionIds: [] }
    });
    expect(cycle.ok()).toBe(true);
    cycleId = (await cycle.json()).id;
    expect(
      (await api.delete('/api/automatic-mode/' + cycleId, { headers })).ok()
    ).toBe(true);
    cycleId = undefined;
    await expect
      .poll(async () => {
        const journal = await (
          await api.get('/api/journals/auto?limit=30', { headers })
        ).json();
        return journal.rows.some(
          row =>
            row.details?.operationId === operationId &&
            row.details?.eventType === 'operation_start'
        );
      })
      .toBe(true);
    await page.reload();
    await page.getByTestId('SystemMessages-Row-' + ruleId).click();
    await page.getByTestId('SystemMessages-Edit').click();
    await expect(picker).toContainText(action);
    await picker.click();
    await page.keyboard.press('Escape');
    await expect(picker).toHaveText(action);
    await page.getByTestId('SystemMessage-OperationClear').click();
    const updated = page.waitForResponse(
      response =>
        response.url().endsWith('/api/system-messages/' + ruleId) &&
        response.request().method() === 'PUT'
    );
    await page.getByTestId('SystemMessage-Save').click();
    expect((await (await updated).json()).operationId).toBeNull();
    await page.goto('/settings/cycles/editor/0');
    await page.getByRole('button', { name: 'Добавить блок' }).first().click();
    await page.getByRole('button', { name: '+ Действие', exact: true }).click();
    await page
      .getByTestId('CycleEditor-AddSearch')
      .locator('input')
      .fill(actionDescription);
    await page.getByTestId('CycleEditor-AddRow-' + operationId).click();
    await page.getByTestId('CycleEditor-AddConfirm').click();
    await expect(
      page.locator('.cycle-action-node__title').filter({ hasText: action })
    ).toBeVisible();
  } finally {
    if (ruleId) await api.delete('/api/system-messages/' + ruleId, { headers });
    if (cycleId)
      await api.delete('/api/automatic-mode/' + cycleId, { headers });
    if (operationId)
      await api.delete('/api/operations/' + operationId, { headers });
    await api.post('/api/auth/logout', { headers });
  }
});

test('keeps the drawer controls visible while scrolling a long inbox', async ({
  page
}) => {
  const history = Array.from({ length: 40 }, (_, index) => ({
    id: String(40 - index),
    title: 'Событие ' + index,
    description: index === 0 ? 'Описание события '.repeat(100) : 'Описание',
    severity: ['info', 'emergency', 'warning', 'success'][index % 4],
    createdAt: '2026-12-08T09:00:00Z',
    isRead: index >= 10
  }));
  await page.route('**/api/system-messages/feed', route =>
    route.fulfill({ json: { cursor: '40', messages: [], history } })
  );
  await page.route('**/api/system-messages/feed/40/read', route =>
    route.fulfill({ status: 204 })
  );
  await page.setViewportSize({ width: 375, height: 640 });
  await page.goto('/tests/support-chat/fixture.html');
  const bell = page.getByTestId('Header-UserMenu-Notification');
  await bell.click();
  const panel = page.getByRole('dialog', { name: 'Системные сообщения' });
  const close = panel.getByTestId('NotificationModal-Buttons-Close');
  const first = panel.getByTestId('NotificationMessage-40', { exact: true });

  await expect(bell).toContainText('9+');
  await expect(bell.locator('.notification__badge')).toHaveCSS(
    'background-color', 'rgb(64, 123, 255)'
  );
  const accents = [
    'rgb(119, 166, 255)',
    'rgb(244, 44, 43)',
    'rgb(255, 184, 51)',
    'rgb(15, 190, 63)'
  ];
  const backgrounds = new Set();
  for (const [index, accent] of accents.entries()) {
    const card = panel.getByTestId('NotificationMessage-' + (40 - index), {
      exact: true
    });
    await expect(card).toHaveCSS('border-top-color', accent);
    await expect(card.locator('.modal-notification-title-text')).toHaveCSS(
      'color', accent
    );
    await expect(
      card.getByRole('button', { name: 'Отметить прочитанным' })
    ).toHaveCSS('border-top-color', accent);
    backgrounds.add(
      await card.evaluate(element => getComputedStyle(element).backgroundColor)
    );
  }
  expect(backgrounds.size).toBe(4);
  await expect(
    panel.getByRole('heading', { name: 'Системные сообщения' })
  ).toHaveCSS('font-weight', '400');
  await expect(close).toBeInViewport({ ratio: 1 });
  await expect(first).toBeInViewport({ ratio: 1 });
  await expect(panel).toHaveCSS('width', '375px');
  await first.getByRole('button', { name: 'Развернуть сообщение' }).click();
  await expect(first).toHaveClass(/modal-notification--expanded/);
  await first.getByRole('button', { name: 'Свернуть сообщение' }).click();
  await first.getByRole('button', { name: 'Отметить прочитанным' }).click();
  await expect(first).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await expect(first).toHaveCSS('border-top-color', accents[0]);
  await expect(bell.locator('.notification__badge')).toHaveText('9');
  await expect(panel.locator('article').first()).toHaveAttribute(
    'data-testid', 'NotificationMessage-39'
  );

  const list = panel.getByTestId('NotificationModal-Main', { exact: true });
  await list.evaluate(element => element.scrollTo(0, element.scrollHeight));
  await expect(panel.locator('article')).toHaveCount(40);
  await expect(close).toBeInViewport({ ratio: 1 });
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
});

test('filters the whole inbox by severity before pagination', async ({
  page
}) => {
  const types = [
    ...Array(35).fill('info'),
    'emergency',
    'emergency',
    'warning',
    'success'
  ];
  const history = types.map((severity, index) => ({
    id: String(types.length - index),
    severity,
    title: 'Сообщение ' + index,
    description: '',
    createdAt: '2026-12-08T09:00:00Z',
    isRead: index % 2 === 1
  }));
  await page.route('**/api/system-messages/feed', route =>
    route.fulfill({ json: { cursor: '39', messages: [], history } })
  );
  await page.goto('/tests/support-chat/fixture.html');
  const bell = page.getByRole('button', { name: 'Системные сообщения' });
  await bell.click();
  const panel = page.getByRole('dialog', { name: 'Системные сообщения' });
  const cards = panel.locator('article');
  const filterTitle = panel.getByTestId(
    'NotificationModal-SeverityFilter-Title'
  );

  await expect(cards).toHaveCount(30);
  for (const [label, severity] of [
    ['Авария', 'emergency'],
    ['Предупреждение', 'warning'],
    ['Успешно', 'success'],
    ['Информация', 'info']
  ]) {
    await filterTitle.click();
    await page.getByText(label, { exact: true }).click();
    const count = types.filter(type => type === severity).length;
    await expect(cards).toHaveCount(Math.min(30, count));
    await expect(
      panel.locator('article:not([data-severity="' + severity + '"])')
    ).toHaveCount(0);
  }
  await cards.last().scrollIntoViewIfNeeded();
  await expect(cards).toHaveCount(35);
  await filterTitle.click();
  await page.getByText('Все типы', { exact: true }).click();
  await expect(cards).toHaveCount(30);
  await expect(bell.locator('.notification__badge')).toHaveText('9+');
});
