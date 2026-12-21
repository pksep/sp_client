import { expect, test } from '@playwright/test';

test('reports keep the active login when the cookie is stale and request a new login when the session ends', async ({
  page,
  context,
  baseURL
}): Promise<void> => {
  const serviceNumber = process.env.SP_REPORT_TEST_USER;
  const password = process.env.SP_REPORT_TEST_PASSWORD;
  test.skip(
    !serviceNumber || !password,
    'Нужна локальная тестовая учётная запись'
  );
  expect(['localhost', '127.0.0.1', 'smart-press.localhost']).toContain(
    new URL(baseURL!).hostname
  );

  const login = await context.request.post('/api/auth/login', {
    data: { serviceNumber, password }
  });
  expect(login.status()).toBe(201);
  const user: { token: string } = await login.json();

  await page.goto('/');
  await page.evaluate(
    auth => localStorage.setItem('auth', JSON.stringify(auth)),
    user
  );
  await context.addCookies([
    {
      url: baseURL!,
      name: 'access_token',
      value: 'obsolete-test-session',
      httpOnly: true
    }
  ]);

  const sessions = page.waitForResponse(response =>
    response.url().includes('/api/journals/manual/sessions?')
  );
  await page.goto('/storage');
  expect((await sessions).status()).toBe(200);

  const overview = page.waitForResponse(response =>
    response.url().includes('/api/reports/timeline/activity?')
  );
  const history = page.waitForResponse(response =>
    response.url().includes('/api/reports/timeline/history?')
  );
  await page
    .getByTestId('StorageJournal-ViewSwitch')
    .getByText('График', { exact: true })
    .click();
  expect((await overview).status()).toBe(200);
  expect((await history).status()).toBe(200);

  const logout = await context.request.post('/api/auth/logout', {
    headers: { Authorization: 'Bearer ' + user.token }
  });
  expect(logout.status()).toBe(201);
  let rejectedChecks = 0;
  page.on('response', response => {
    if (response.url().endsWith('/api/auth/check') && response.status() === 401)
      rejectedChecks++;
  });
  const canvas = page.getByTestId('TimelineDayChart').locator('canvas');
  await canvas.click({ position: { x: 180, y: 12 } });
  await expect(page.getByTestId('Authorization')).toBeVisible();
  await expect(
    page.getByText('Сеанс завершён. Войдите снова.', { exact: true })
  ).toHaveCount(1);
  expect(rejectedChecks).toBe(1);
  expect(await page.evaluate(() => sessionStorage.getItem('redirectUrl'))).toBe(
    '/storage?view=chart'
  );
});
