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
    await page.route('**/api/auth/check', route =>
      route.fulfill({ json: { ok: true, user: auth } })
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
    await expect(
      nav.getByRole('link', { name: 'Ручной режим' })
    ).toHaveAttribute('href', '/production/manual');
    if (role === 'admin') {
      await expect(
        nav.getByRole('link', { name: 'Автоматический' })
      ).toHaveAttribute('href', '/production/auto');
      await expect(
        nav.getByRole('link', { name: 'Тестирование' })
      ).toHaveAttribute('href', '/testing');
      await expect(nav.getByRole('link', { name: 'Отчёты' })).toHaveAttribute(
        'href',
        '/storage'
      );
    } else {
      await expect(nav.getByText('Автоматический')).toHaveAttribute(
        'aria-disabled',
        'true'
      );
      await expect(nav.getByText('Тестирование')).toHaveCount(0);
      await expect(nav.getByText('Отчёты')).toHaveCount(0);
    }
    await page.setViewportSize({ width: 420, height: 720 });
    const sections = nav.getByRole('button', { name: 'Разделы' });
    await sections.click();
    await page.keyboard.press('Escape');
    await expect(sections).toBeFocused();
    await sections.click();
    await nav.getByRole('link', { name: 'Мониторинг' }).click();
    await expect(page).toHaveURL(/\/monitoring$/);
    await expect(sections).toHaveAttribute('aria-expanded', 'false');
    await page.setViewportSize({ width: 1280, height: 720 });
    await expect(nav.getByRole('link', { name: 'Мониторинг' })).toHaveAttribute(
      'aria-current',
      'page'
    );
  });
}
