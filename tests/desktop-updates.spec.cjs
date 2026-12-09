const { test, expect } = require('@playwright/test');

test.use({
  baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:8080',
  channel: process.env.PLAYWRIGHT_CHANNEL
});

test('shows native window controls on desktop before login', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('Authorization-Section')).toBeVisible();
  const controls = page.getByRole('group', { name: 'Управление окном' });
  await expect(controls).toHaveCount(0);

  await page.addInitScript(() => {
    let maximized = true;
    window.windowActions = [];
    const core = {
      metadata: { currentWindow: { label: 'main' } },
      invoke: async command => {
        if (command === 'plugin:window|is_maximized') return maximized;
        if (!command.startsWith('plugin:window|')) return null;

        window.windowActions.push(command);
        if (command === 'plugin:window|toggle_maximize') maximized = !maximized;
      }
    };
    window.__TAURI__ = { core };
    window.__TAURI_INTERNALS__ = core;
  });
  await page.reload();
  await controls.getByRole('button', { name: 'Восстановить размер' }).click();
  await controls.getByRole('button', { name: 'Развернуть' }).click();
  await controls.getByRole('button', { name: 'Свернуть' }).click();
  await controls.getByRole('button', { name: 'Закрыть окно' }).click();
  expect(await page.evaluate(() => window.windowActions)).toEqual([
    'plugin:window|toggle_maximize', 'plugin:window|toggle_maximize',
    'plugin:window|minimize', 'plugin:window|close'
  ]);
});

test('downloads automatically, honors deferral and retries installation on confirmation', async ({
  page
}) => {
  await page.setViewportSize({ width: 800, height: 480 });
  await page.clock.install();
  await page.addInitScript(() => {
    const calls = [];
    let failInstall = true;
    window.updateCalls = calls;
    window.__TAURI_INTERNALS__ = {
      metadata: { currentWindow: { label: 'main' } },
      transformCallback: () => 1,
      invoke: async command => {
        if (command === 'plugin:window|is_maximized') return true;
        if (command === 'can_shutdown_computer') return true;
        calls.push(command);
        if (command === 'plugin:updater|check') {
          return {
            rid: 1,
            currentVersion: '1.0.0',
            version: '1.1.0',
            rawJson: {}
          };
        }
        if (command === 'plugin:updater|download') {
          await new Promise(resolve => {
            window.finishUpdateDownload = resolve;
          });
          return 2;
        }
        if (command === 'plugin:updater|install' && failInstall) {
          failInstall = false;
          throw new Error('fixture installer busy');
        }
      }
    };
    window.__TAURI__ = { core: window.__TAURI_INTERNALS__ };
  });
  await page.goto('/');
  const yes = page.getByTestId('DesktopUpdate-Install-Content-Buttons-Yes');
  await expect(
    page.getByRole('button', { name: 'Проверить обновления' })
  ).toHaveCount(0);
  const power = page.getByTestId('Authorization-Shutdown');
  await expect(power).toBeVisible();
  const panel = await page.getByTestId('Authorization-Section').boundingBox();
  const button = await power.boundingBox();
  expect(button.y + button.height).toBeLessThanOrEqual(
    panel.y + panel.height + 1
  );
  expect(button.y + button.height).toBeLessThanOrEqual(480);
  await expect
    .poll(() => page.evaluate(() => window.updateCalls))
    .toEqual(['plugin:updater|check', 'plugin:updater|download']);
  await expect(yes).toHaveCount(0);
  const updateButton = page.getByRole('button', { name: 'Обновить', exact: true });
  await expect(updateButton).toHaveCount(0);
  await page.evaluate(() => window.finishUpdateDownload());
  await expect(updateButton).toBeVisible();
  await expect(yes).toHaveCount(0);
  await updateButton.click();
  await expect(yes).toBeVisible();
  await page.getByTestId('DesktopUpdate-Install-Content-Buttons-No').click();
  await expect(yes).toHaveCount(0);
  await page.clock.fastForward('06:00:00');
  await expect(yes).toHaveCount(0);
  await updateButton.click();
  await expect(yes).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => window.updateCalls))
    .toEqual(['plugin:updater|check', 'plugin:updater|download']);
  await yes.click();
  await expect(page.getByText(/fixture installer busy/)).toBeVisible();
  await expect(yes).toBeVisible();
  await yes.click();
  await expect
    .poll(() => page.evaluate(() => window.updateCalls))
    .toEqual([
      'plugin:updater|check',
      'plugin:updater|download',
      'plugin:updater|install',
      'plugin:updater|install',
      'plugin:resources|close',
      'restart_after_update'
    ]);
});

test('omits the power controls in a browser', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('Authorization-Section')).toBeVisible();
  await expect(page.getByTestId('Authorization-Shutdown')).toHaveCount(0);
  await expect(page.locator('.authorization__power')).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: 'Проверить обновления' })
  ).toHaveCount(0);
});

test('requires a native shutdown capability and explicit confirmation', async ({
  page
}) => {
  await page.addInitScript(() => {
    window.powerCalls = [];
    const core = {
      metadata: { currentWindow: { label: 'main' } },
      invoke: async command => {
        if (command === 'plugin:window|is_maximized') return true;
        if (command === 'plugin:updater|check') return null;
        window.powerCalls.push(command);
        if (command === 'can_shutdown_computer')
          return sessionStorage.getItem('canShutdown') === 'yes';
      }
    };
    window.__TAURI__ = { core };
    window.__TAURI_INTERNALS__ = core;
  });
  await page.goto('/');
  const button = page
    .getByTestId('Authorization-Section')
    .getByTestId('Authorization-Shutdown');
  await expect
    .poll(() => page.evaluate(() => window.powerCalls))
    .toEqual(['can_shutdown_computer']);
  await expect(button).toHaveCount(0);
  await page.evaluate(() => sessionStorage.setItem('canShutdown', 'yes'));
  await page.reload();
  await expect(
    button.getByTestId('Authorization-Shutdown-LeftIcon').locator('svg')
  ).toBeVisible();
  await button.click();
  await page
    .getByTestId('Authorization-ShutdownConfirm-Content-Buttons-No')
    .click();
  await expect
    .poll(() => page.evaluate(() => window.powerCalls))
    .toEqual(['can_shutdown_computer']);
  await button.click();
  await page
    .getByTestId('Authorization-ShutdownConfirm-Content-Buttons-Yes')
    .click();
  await expect
    .poll(() => page.evaluate(() => window.powerCalls))
    .toEqual(['can_shutdown_computer', 'shutdown_computer']);
});

test('silently retries an unavailable update feed during the next check', async ({
  page
}) => {
  await page.clock.install();
  await page.addInitScript(() => {
    window.updateChecks = 0;
    window.__TAURI_INTERNALS__ = {
      metadata: { currentWindow: { label: 'main' } },
      invoke: async command => {
        if (command === 'plugin:window|is_maximized') return true;
        if (command !== 'plugin:updater|check') throw new Error(command);
        if (++window.updateChecks === 1)
          throw new Error('fixture feed offline');
        return null;
      }
    };
    window.__TAURI__ = { core: window.__TAURI_INTERNALS__ };
  });
  await page.goto('/');
  await expect.poll(() => page.evaluate(() => window.updateChecks)).toBe(1);
  await expect(page.getByText(/fixture feed offline/)).toHaveCount(0);
  await page.clock.fastForward('06:00:00');
  await expect.poll(() => page.evaluate(() => window.updateChecks)).toBe(2);
  await expect(
    page.getByTestId('DesktopUpdate-Install-Content-Buttons-Yes')
  ).toHaveCount(0);
});
