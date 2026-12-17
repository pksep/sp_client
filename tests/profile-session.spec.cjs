const { expect, test } = require('@playwright/test');

test.use({
  baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:8086',
  channel: process.env.PLAYWRIGHT_CHANNEL,
  viewport: { width: 1366, height: 768 }
});

const employee = {
  id: 7,
  login: 'Tester',
  serviceNumber: '007',
  initial: 'Тестовый Сотрудник',
  role: 'admin',
  requisites: [],
  note: ''
};

test.beforeEach(async ({ page }) => {
  await page.routeWebSocket('**/socket.io/**', () => {});
  await page.route(
    url => url.pathname.startsWith('/api/'),
    async route => {
      const path = new URL(route.request().url()).pathname;
      const responses = {
        '/api/health': { status: 'ok' },
        '/api/users/list': [employee],
        '/api/system-settings': { workMode: null },
        '/api/system-messages/feed': { cursor: '1', history: [], messages: [] }
      };

      await route.fulfill({ json: responses[path] ?? [] });
    }
  );
});

test('пароль совпадает по высоте с полями входа на широком и узком экране', async ({
  page
}) => {
  await page.goto('/');
  const form = page.getByTestId('LoginForm-Block');
  const password = form.locator('fieldset.authorization__input');
  const fields = form.locator('.authorization__combobox');

  await expect(password).toBeVisible();
  await page.evaluate(() => document.fonts.ready);

  for (const width of [1366, 768, 390]) {
    await page.setViewportSize({ width, height: 800 });

    for (const type of ['password', 'text']) {
      await expect(password.locator('input')).toHaveAttribute('type', type);
      const { height } = await fields.first().boundingBox();

      await expect
        .poll(async () => (await password.boundingBox()).height)
        .toBe(height);
      for (const field of await fields.all()) {
        expect((await field.boundingBox()).height).toBe(height);
      }

      await form.getByTestId('Password-Inputs-Wrapper').locator('svg').click();
    }
  }
});

test.describe('Вход на сенсорном экране', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

  test('при фокусе текст остаётся крупным без изменения высоты полей', async ({
    page
  }) => {
    await page.goto('/');
    const form = page.getByTestId('LoginForm-Block');
    const password = form.getByPlaceholder('Введите пароль');
    const fields = form.locator(
      '.filter__header, fieldset.authorization__input'
    );

    await expect(password).toBeVisible();
    const { height } = await fields.first().boundingBox();

    await password.focus();
    await expect(password).toBeFocused();
    for (const field of await fields.all()) {
      await expect(field.locator('input')).toHaveCSS('font-size', '16px');
      expect((await field.boundingBox()).height).toBe(height);
    }
  });
});

test('смена телефона сохраняет сеанс до его реального завершения', async ({
  page
}) => {
  const token = 'fixture-session';
  let profile = employee;
  let expired = false;

  await page.route('**/api/auth/login', route =>
    route.fulfill({ status: 201, json: { ...employee, token } })
  );
  await page.route('**/api/auth/check', route => {
    if (expired || route.request().postDataJSON().token !== token) {
      return route.fulfill({ status: 401, json: { ok: false } });
    }

    return route.fulfill({ json: { ok: true, user: employee } });
  });
  await page.route('**/api/users/7', route => route.fulfill({ json: profile }));
  await page.route('**/api/users/update', route => {
    profile = { ...profile, ...route.request().postDataJSON() };

    return route.fulfill({ status: 201, json: profile });
  });

  await page.goto('/');
  await page
    .getByPlaceholder('Введите табельный номер')
    .fill(employee.serviceNumber);
  await page.getByText(employee.serviceNumber, { exact: true }).last().click();
  await page.getByPlaceholder('Введите пароль').fill('fixture');
  const serviceNumber = page.getByTestId('LoginForm-TabelNumber-Combobox');
  const { height } = await serviceNumber.boundingBox();

  await page.getByTestId('LoginForm-Login-Button').click();
  await expect(page.getByTestId('MainPage')).toBeVisible();
  await page.goto('/profile/7');

  const phone = page.getByPlaceholder('Введите номер', { exact: true }).first();
  const number = '79100001122';

  await expect(
    page.getByPlaceholder('Введите логин', { exact: true })
  ).toHaveValue(employee.login);
  await expect(page.getByTestId('ProfilePage-Component-Loader')).toBeHidden();
  await phone.click();
  await phone.fill(number);
  await expect(phone).toHaveValue(number);

  const saved = page.waitForResponse('**/api/users/update');
  await page.getByTestId('UsersBlock-Bottom-Save').click();
  expect((await saved).ok()).toBe(true);
  await expect(page.getByTestId('ProfilePage-Component-Loader')).toBeHidden();
  expect(profile.requisites[0].value).toBe(number);
  expect(
    await page.evaluate(() => JSON.parse(localStorage.getItem('auth'))?.token)
  ).toBe(token);

  const [nextRead] = await Promise.all([
    page.waitForRequest('**/api/users/7'),
    page.reload()
  ]);

  await expect(phone).toHaveValue(number);
  expect(nextRead.headers().authorization).toBe('Bearer ' + token);
  await expect(page.getByTestId('Authorization')).toBeHidden();

  expired = true;
  await page.reload();
  await expect(page.getByTestId('Authorization')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('auth'))).toBeNull();

  await page.getByTestId('Authorization-SelectList-Title').click();
  const remembered = page
    .getByTestId('Authorization-SelectList-Password')
    .locator('fieldset');

  await expect(remembered).toBeVisible();
  expect((await remembered.boundingBox()).height).toBe(height);
});
