const { test, expect } = require('@playwright/test');

test.use({
  baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:8080',
  channel: process.env.PLAYWRIGHT_CHANNEL
});

for (const role of ['admin', 'operator']) {
  test(`quick access respects the ${role} role and the selected work mode`, async ({
    page
  }) => {
    const auth = {
      id: 18,
      login: 'Fixture',
      serviceNumber: '018',
      role,
      token: 'fixture'
    };
    await page.addInitScript(
      user => localStorage.setItem('auth', JSON.stringify(user)),
      auth
    );
    await page.route('**/api/health*', route =>
      route.fulfill({ json: { status: 'ok' } })
    );
    await page.route('**/api/auth/check', route =>
      route.fulfill({ json: { ok: true, user: auth } })
    );
    await page.route('**/api/automatic-mode/tests', route =>
      route.fulfill({ json: [] })
    );
    await page.route('**/api/system-settings', route =>
      route.fulfill({
        json: { workMode: role === 'operator' ? 'manual' : null }
      })
    );
    await page.route('**/api/system-messages/**', route =>
      route.fulfill({ json: { rows: [], history: [], items: [] } })
    );
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: 'Быстрый доступ' });
    const modes = nav.getByRole('button', { name: 'Режимы' });
    const analytics = nav.getByRole('button', { name: 'Аналитика' });
    const other = nav.getByRole('button', { name: 'Остальное' });
    await modes.click();
    await expect(
      nav.getByRole('link', { name: 'Ручной режим' })
    ).toHaveAttribute('href', '/production/manual');
    if (role === 'admin') {
      await expect(
        nav.getByRole('link', { name: 'Автоматический режим' })
      ).toHaveAttribute('href', '/production/auto');
      await expect(other).toHaveCount(0);
      await expect(nav.getByRole('link', { name: 'Тестирование' })).toHaveCount(0);
    } else {
      await expect(nav.getByText('Автоматический')).toHaveAttribute(
        'aria-disabled',
        'true'
      );
      await expect(other).toHaveCount(0);
    }
    await analytics.click();
    for (const [name, href] of [
      ['Отчёты', '/storage'],
      ['Режим наблюдателя', '/production/observer'],
      ['История действий', '/settings/action-history']
    ]) {
      const link = nav.getByRole('link', { name });
      if (role === 'admin') await expect(link).toHaveAttribute('href', href);
      else await expect(link).toHaveCount(0);
    }
    await page.keyboard.press('Escape');
    await expect(analytics).toBeFocused();
    await page.setViewportSize({ width: 420, height: 720 });
    const sections = nav.getByRole('button', { name: 'Разделы' });
    await sections.click();
    await page.keyboard.press('Escape');
    await expect(sections).toBeFocused();
    await sections.click();
    await analytics.click();
    await nav.getByRole('link', { name: 'Мониторинг' }).click();
    await expect(page).toHaveURL(/\/monitoring$/);
    await expect(sections).toHaveAttribute('aria-expanded', 'false');
    await page.setViewportSize({ width: 1280, height: 720 });
    await analytics.click();
    await expect(nav.getByRole('link', { name: 'Мониторинг' })).toHaveAttribute(
      'aria-current',
      'page'
    );
  });
}
