const { test, expect } = require('@playwright/test');

test.use({
  baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:8080',
  channel: process.env.PLAYWRIGHT_CHANNEL
});

const sections = [
  ['control-valve', 'ControlValvePage'],
  ['inputs', 'PlcInputsPage'],
  ['sensors', 'PlcOutputsPage'],
  ['inputs-outputs', 'StoragePage']
];

test('находит и выбирает переменную аварийного стопа с клавиатуры', async ({ page }) => {
  const user = { id: 1, role: 'admin', login: 'Fixture', serviceNumber: '001', token: 'fixture' };
  await page.addInitScript(auth => localStorage.setItem('auth', JSON.stringify(auth)), user);
  await page.route('**/api/auth/check', route => route.fulfill({ json: { ok: true, user } }));
  await page.route('**/api/variables', route => route.fulfill({
    json: [
      { id: 7, name: 'Насос подачи', registerAddress: 100 },
      { id: 8, name: 'Задвижка', registerAddress: 101 }
    ]
  }));
  let saved;
  await page.route('**/api/stop-button/settings', async route => {
    const settings = { inputAddress: 42, outputs: [{ variableId: 8, value: 0 }, { variableId: 8, value: 1 }] };
    if (route.request().method() === 'PUT') saved = route.request().postDataJSON();
    await route.fulfill({ json: settings });
  });

  await page.goto('/settings/emergency-stop');
  const field = page.getByRole('combobox', { name: /Переменная 1/ });
  await field.focus();
  await field.fill('подачи');
  await expect(page.getByRole('option', { name: 'Насос подачи' })).toBeVisible();
  await field.press('ArrowDown');
  await field.press('Enter');
  await page.getByRole('button', { name: 'Сохранить' }).click();
  await expect.poll(() => saved?.outputs[0].variableId).toBe(7);
});

test('поля входа и пароля сохраняют системный фон при фокусе', async ({ page }) => {
  await page.route('**/api/**', route => route.fulfill({ json: [] }));
  await page.goto('/');

  const form = page.getByTestId('LoginForm-Block');

  await expect(form.locator('input[type="password"]')).toBeVisible();
  await expect(form.locator('input[type="text"]').first()).toBeVisible();

  for (const field of await form.locator('fieldset.input-yui-kit:has(:read-write)').all()) {
    await field.locator('input').first().focus();
    await expect(field).toHaveCSS('background-color', 'rgb(248, 249, 253)');
  }
});

test('factory password protects each settings page and its configuration requests', async ({
  context,
  page,
  baseURL
}) => {
  const { SP_TEST_USER, SP_TEST_PASSWORD, FACTORY_PASSWORD } = process.env;
  test.slow();
  test.skip(
    !SP_TEST_USER || !SP_TEST_PASSWORD || !FACTORY_PASSWORD,
    'Нужны локальные тестовые пароли'
  );
  expect(['127.0.0.1', 'localhost']).toContain(new URL(baseURL).hostname);

  const login = await context.request.post('/api/auth/login', {
    data: { serviceNumber: SP_TEST_USER, password: SP_TEST_PASSWORD }
  });
  expect(login.status()).toBe(201);
  const {
    token,
    id,
    login: userLogin,
    role,
    serviceNumber
  } = await login.json();
  const headers = { Authorization: 'Bearer ' + token };
  try {
    await page.goto('/');
    await page.evaluate(
      auth => localStorage.setItem('auth', JSON.stringify(auth)),
      {
        token,
        id,
        login: userLogin,
        role,
        serviceNumber
      }
    );
    expect(
      (await context.request.get('/api/inputs', { headers })).status()
    ).toBe(403);

    await page.goto('/testing');
    const testing = page.getByTestId('CycleTesting');
    await expect(testing).toBeVisible();
    await expect(page.getByTestId('FactorySettings-Dialog')).toHaveCount(0);
    await expect(testing.getByRole('alert')).toHaveCount(0);

    const field = page.locator('input[type=password]');
    const protectedRequests = [];
    page.on('request', request => {
      if (
        /\/api\/(?:inputs|outputs|common-io-registers|plcs\/\d+\/(?:inputs|outputs))\b/.test(
          request.url()
        )
      ) {
        protectedRequests.push(
          request.headers()['x-factory-access'] ? 'confirmed' : 'missing'
        );
      }
    });
    await page.goto('/settings');
    await page.getByTestId('SettingsPage-Link-ControlValve').click();
    await expect(field).toBeVisible();
    await expect(page.getByTestId('FactorySettings-Password')).toHaveCSS(
      'background-color', 'rgb(248, 249, 253)'
    );
    await field.fill('incorrect-password-for-test');
    await field.press('Enter');
    await expect(
      page.getByRole('status').filter({ hasText: 'Неверный заводской пароль' })
    ).toBeVisible();
    await expect(page.getByTestId('ControlValvePage')).toHaveCount(0);
    await page.getByRole('button', { name: 'Отмена', exact: true }).click();
    await expect(page.getByTestId('SettingsPage')).toBeVisible();

    await page.getByTestId('SettingsPage-Link-ControlValve').click();
    await expect(field).toBeVisible();
    await field.fill(FACTORY_PASSWORD);
    await page.getByRole('button', { name: 'Открыть', exact: true }).click();
    await expect(page.getByTestId('ControlValvePage')).toBeVisible();

    for (const [path, testId] of sections) {
      const registers =
        path === 'inputs-outputs'
          ? page.waitForResponse(
              response =>
                new URL(response.url()).pathname === '/api/common-io-registers'
            )
          : undefined;
      await page.goto('/settings/' + path);
      await expect(page.getByTestId(testId)).toBeVisible();
      await expect(field).toHaveCount(0);
      if (registers) {
        const response = await registers;
        expect(response.status()).toBe(200);
        expect(response.headers()['cache-control']).toBe('no-store');
      }
    }
    await expect.poll(() => protectedRequests.length).toBeGreaterThan(0);
    expect(protectedRequests).not.toContain('missing');
    await page.reload();
    await expect(page.getByTestId('StoragePage')).toBeVisible();
    await expect(field).toHaveCount(0);
    await page.goto('/settings/variables');
    await expect(page.getByTestId('VariablesPage')).toBeVisible();
    await expect(field).toHaveCount(0);
    const nextLogin = await context.request.post('/api/auth/login', {
      data: { serviceNumber: SP_TEST_USER, password: SP_TEST_PASSWORD }
    });
    expect(nextLogin.status()).toBe(201);
    const nextUser = await nextLogin.json();
    try {
      await page.evaluate(
        user => localStorage.setItem('auth', JSON.stringify(user)),
        nextUser
      );
      await page.goto('/settings/inputs');
      await expect(field).toBeVisible();
      await expect(page.getByTestId('PlcInputsPage')).toHaveCount(0);
    } finally {
      await context.request.post('/api/auth/logout', {
        headers: { Authorization: 'Bearer ' + nextUser.token }
      });
    }
  } finally {
    await context.request.post('/api/auth/logout', { headers });
  }
});
