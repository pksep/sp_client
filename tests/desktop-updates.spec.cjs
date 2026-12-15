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
    let fullscreen = true;
    window.windowActions = [];
    const core = {
      metadata: { currentWindow: { label: 'main' } },
      invoke: async (command, args) => {
        if (command === 'plugin:window|is_maximized') return maximized;
        if (command === 'plugin:window|is_fullscreen') return fullscreen;
        if (command === 'set_report_fullscreen') {
          fullscreen = args.expand;
          window.windowActions.push([command, fullscreen]);
          return;
        }
        if (!command.startsWith('plugin:window|')) return null;

        window.windowActions.push(command);
        if (command === 'plugin:window|toggle_maximize') maximized = !maximized;
      }
    };
    window.__TAURI__ = { core };
    window.__TAURI_INTERNALS__ = core;
  });
  await page.reload();
  const icon = page.getByTestId('Header').getByRole('img', { name: 'Smart Press' });
  await expect(icon).toBeVisible();
  expect(await icon.evaluate(image => image.complete && image.naturalWidth > 0)).toBe(true);
  const fullscreenButton = page.getByTestId('Header-Fullscreen');
  await expect(fullscreenButton).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Escape');
  await expect(fullscreenButton).toHaveAttribute('aria-pressed', 'false');
  await fullscreenButton.click();
  await expect(fullscreenButton).toHaveAttribute('aria-pressed', 'true');
  await controls.getByRole('button', { name: 'Восстановить размер' }).click();
  await controls.getByRole('button', { name: 'Развернуть' }).click();
  await controls.getByRole('button', { name: 'Свернуть' }).click();
  await controls.getByRole('button', { name: 'Закрыть окно' }).click();
  expect(await page.evaluate(() => window.windowActions)).toEqual([
    ['set_report_fullscreen', false], ['set_report_fullscreen', true],
    'plugin:window|toggle_maximize', 'plugin:window|toggle_maximize',
    'plugin:window|minimize', 'plugin:window|close'
  ]);
});

test('only a local Tauri window shows the beta badge before login', async ({ context }) => {
  for (const [desktop, local] of [[false, true], [true, false], [true, true]]) {
    const page = await context.newPage();
    const badge = page.getByTestId('Header-Beta');
    await page.addInitScript(({ desktop, local }) => {
      window.__SMART_PRESS_LOCAL__ = local;
      if (!desktop) return;

      const core = {
        metadata: { currentWindow: { label: 'main' } },
        invoke: async () => null
      };
      window.__TAURI__ = { core };
      window.__TAURI_INTERNALS__ = core;
    }, { desktop, local });
    await page.goto('/');
    await expect(page.getByTestId('Authorization-Section')).toBeVisible();
    if (desktop && local) {
      await expect(badge).toBeVisible();
      await expect(badge).toHaveText('БЕТА');
    } else {
      await expect(badge).toHaveCount(0);
    }
    await page.close();
  }
});

test('resource warnings use strict thresholds and preserve the header layout', async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 480 });
  await page.clock.install();
  await page.addInitScript(() => {
    window.resourceSample = { cpu: 9, usedMiB: 1024, totalMiB: 20 * 1024 };
    const core = {
      metadata: { currentWindow: { label: 'main' } },
      invoke: async command => command === 'terminal_resources' ? { ...window.resourceSample } : null
    };
    window.__TAURI__ = { core };
    window.__TAURI_INTERNALS__ = core;
  });
  await page.goto('/');

  const header = page.getByTestId('Header-Resources');
  const metrics = header.locator(':scope > span:not([aria-hidden])');
  await expect(metrics.first()).toHaveText(/9%/);
  await expect(metrics).toHaveCount(2);
  await expect(metrics.last()).toContainText('ОЗУ');
  const divider = header.getByText('|', { exact: true });
  await expect(divider).toHaveCount(1);
  await page.evaluate(() => document.fonts.ready.then(() => {}));
  const positions = () => metrics.evaluateAll(elements => elements.map(element => {
    const { x, y, width, height } = element.getBoundingClientRect();
    return [x, y, width, height];
  }));
  const initial = await positions();
  const bar = await divider.boundingBox();
  expect(bar.x - initial[0][0] - initial[0][2]).toBeCloseTo(initial[1][0] - bar.x - bar.width, 1);
  const normal = await header.evaluate(el => getComputedStyle(el).color);
  for (const [cpu, usedMiB, cpuAlert, memoryAlert] of [
    [80, 16384, false, false],
    [81, 16383, true, false],
    [100, 16385, true, true],
    [9, 20480, false, true],
    [0, 0, false, false]
  ]) {
    await page.evaluate(sample => Object.assign(window.resourceSample, sample), { cpu, usedMiB });
    await page.clock.fastForward(10_000);
    await expect(metrics.first()).toHaveText(new RegExp(cpu + '%'));
    const colors = await metrics.evaluateAll(elements => elements.map(el => getComputedStyle(el).color));
    expect(colors.map(color => color !== normal)).toEqual([cpuAlert, memoryAlert]);
    expect(await positions()).toEqual(initial);
  }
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
        if (command === 'plugin:window|is_fullscreen') return false;
        if (command === 'can_shutdown_computer') return true;
        if (command === 'terminal_resources') return null;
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
  await page.clock.fastForward(15_000);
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

test('desktop menu opens logs and reports manual update results to an operator', async ({
  page
}) => {
  await page.clock.install();
  const user = {
    id: 18,
    serviceNumber: '018',
    login: 'Fixture',
    role: 'operator',
    token: 'fixture'
  };
  await page.addInitScript(auth => {
    localStorage.setItem('auth', JSON.stringify(auth));
    window.openedFolders = 0;
    window.__SMART_PRESS_LOCAL__ = true;
    window.updateChecks = 0;
    const core = {
      metadata: { currentWindow: { label: 'main' } },
      transformCallback: () => 1,
      invoke: async command => {
        if (command === 'open_log_folder') {
          window.openedFolders++;
          return;
        }
        if (command === 'plugin:updater|check') {
          window.updateChecks++;
          if (window.updateChecks === 3)
            throw new Error('fixture feed offline');
          if (window.updateChecks === 4)
            return {
              rid: 1,
              version: '1.2.0',
              currentVersion: '1.0.0',
              rawJson: {}
            };
          return null;
        }
        if (command === 'plugin:updater|download') return 2;
      }
    };
    window.__TAURI__ = { core };
    window.__TAURI_INTERNALS__ = core;
  }, user);
  await page.route('**/api/auth/check', route =>
    route.fulfill({ json: { ok: true, user } })
  );
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/');
  await expect(page.getByTestId('Header-Beta')).toBeVisible();
  await page.clock.fastForward(15_000);
  await expect.poll(() => page.evaluate(() => window.updateChecks)).toBe(1);
  const menu = page.getByRole('button', { name: 'Остальное' });
  await expect(page.getByTestId('Header-Beta')).toHaveText('БЕТА');
  const check = page.getByRole('button', { name: 'Проверить обновления' });
  await menu.click();
  await expect(page.getByRole('link', { name: 'Тестирование' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Открыть папку с логами' }).click();
  await expect.poll(() => page.evaluate(() => window.openedFolders)).toBe(1);
  await menu.click();
  await check.click();
  await expect(
    page.getByText('Установлена актуальная версия Smart Press.')
  ).toBeVisible();
  await menu.click();
  await check.click();
  await expect(page.getByText(/fixture feed offline/)).toBeVisible();
  await menu.click();
  await check.click();
  await expect(page.getByText('Обновление Smart Press 1.2.0')).toBeVisible();
  await page.getByRole('button', { name: 'Позже' }).click();
  await menu.click();
  await check.click();
  await expect(page.getByText('Обновление Smart Press 1.2.0')).toBeVisible();
  expect(await page.evaluate(() => window.updateChecks)).toBe(4);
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
        if (command === 'plugin:window|is_fullscreen') return false;
        if (command === 'plugin:updater|check') return null;
        if (command === 'terminal_resources') return null;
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
  await expect(page.getByTestId('Header')).toBeVisible();
  await page.clock.fastForward(15_000);
  await expect.poll(() => page.evaluate(() => window.updateChecks)).toBe(1);
  await expect(page.getByText(/fixture feed offline/)).toHaveCount(0);
  await page.clock.fastForward('06:00:00');
  await expect.poll(() => page.evaluate(() => window.updateChecks)).toBe(2);
  await expect(
    page.getByTestId('DesktopUpdate-Install-Content-Buttons-Yes')
  ).toHaveCount(0);
});
