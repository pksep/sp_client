const { expect, test } = require('@playwright/test');

test.use({
  baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:8080',
  channel: process.env.PLAYWRIGHT_CHANNEL
});

test('shows connection loss and recovery in the standard top notification', async ({ page }) => {
  let online = false;
  await page.route('**/api/health?*', route =>
    route.fulfill({ status: online ? 200 : 503, body: '{}' })
  );
  await page.goto('/');

  const offlineText = 'Нет связи с сервером. Восстанавливаем соединение.';
  const offline = page.getByTestId('Notification').filter({ hasText: offlineText });
  await expect(offline).toBeVisible();
  await expect(page.getByText(offlineText, { exact: true })).toHaveCount(1);
  expect((await offline.boundingBox()).y).toBeLessThan(80);
  await expect(offline.getByRole('button')).toHaveCount(1);
  await expect(offline.getByRole('button', { name: 'Закрыть уведомление' })).toBeVisible();

  const navigation = page.waitForEvent('framenavigated', frame => frame === page.mainFrame());
  online = true;
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  const recovered = page.getByTestId('Notification').filter({
    hasText: 'Связь с сервером восстановлена. Обновляем страницу.'
  });
  await expect(recovered).toBeVisible();
  await expect(offline).toHaveCount(0);
  await navigation;
  await expect(page.getByPlaceholder('Введите табельный номер')).toBeEnabled();
});
