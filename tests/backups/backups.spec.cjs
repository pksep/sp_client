const { test, expect } = require('@playwright/test');
const { mkdirSync } = require('node:fs');
const { resolve } = require('node:path');
const reportDir =
  process.env.BACKUPS_SCREENSHOT_DIR ||
  resolve(__dirname, '../../test-results/backups-screenshots');
const fixture = '/tests/backups/fixture.html';
const rows = page => page.getByTestId('BackupTable-Row');
const requests = page => page.evaluate(() => window.fixture.requests);
const toggle = (page, label) =>
  page
    .locator('.backups-page__toggle-row')
    .filter({ hasText: label })
    .locator('.toggle-yui-kit-label');

test.beforeEach(async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    return url.origin === 'http://127.0.0.1:8106'
      ? route.continue()
      : route.abort();
  });
  page.on('close', () => expect(errors).toEqual([]));
});

test('shared table, row selection and no numbered pagination', async ({
  page
}) => {
  await page.goto(fixture);
  await expect(rows(page)).toHaveCount(3);
  await expect(
    page.getByRole('button', { name: 'Восстановить', exact: true })
  ).toBeDisabled();
  await expect(
    page.getByText('Строк на странице', { exact: true })
  ).toHaveCount(0);
  await expect(
    page.getByRole('heading', { name: 'Список резервных копий', exact: true })
  ).toHaveCount(0);
  await expect(page.getByText('3 из 3', { exact: true })).toHaveCount(0);
  await expect(page.locator('.backups-page__list-status')).toHaveCount(0);
  await expect(page.locator('.backups-page__settings')).toHaveCSS(
    'background-color',
    'rgb(255, 255, 255)'
  );
  await expect(
    page.getByRole('button', { name: 'Следующая страница' })
  ).toHaveCount(0);
  await rows(page).first().click();
  await expect(rows(page).first()).toHaveAttribute('aria-selected', 'true');
  await expect(
    page.getByRole('button', { name: 'Восстановить', exact: true })
  ).toBeEnabled();
  await rows(page).first().press('Space');
  await expect(rows(page).first()).toHaveAttribute('aria-selected', 'false');
});

test('restore requires confirmation and locks controls during the operation', async ({
  page
}) => {
  await page.goto(fixture);
  await rows(page).first().click();
  await page.getByRole('button', { name: 'Восстановить', exact: true }).click();
  await expect(page.getByRole('dialog')).toContainText(
    'Все текущие данные будут заменены'
  );
  expect((await requests(page)).filter(r => r.method === 'POST')).toHaveLength(
    0
  );
  await page.getByRole('button', { name: 'Отмена', exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.getByRole('button', { name: 'Восстановить', exact: true }).click();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Восстановить', exact: true })
    .click();
  await expect(page.getByRole('progressbar')).toHaveAttribute('value', '35');
  await expect(
    page.getByRole('button', { name: 'Создать копию', exact: true })
  ).toBeDisabled();
  await expect(
    page.locator('.backups-page__form input[type="checkbox"]').first()
  ).toBeDisabled();
  expect(
    (await requests(page)).filter(r => r.path === '/backups/restore')
  ).toEqual([
    {
      method: 'POST',
      path: '/backups/restore',
      body: {
        destinationKey: 'default',
        fileName: 'smart-press-backup-20261208-000000-798fcada.dump'
      }
    }
  ]);
});

test('deleting a selected file requires confirmation and refreshes the list', async ({
  page
}) => {
  await page.goto(fixture);
  await rows(page).first().click();
  await page.getByRole('button', { name: 'Удалить', exact: true }).click();
  await expect(page.getByRole('dialog')).toContainText('798fcada.dump');
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Удалить', exact: true })
    .click();
  await expect(page.getByRole('progressbar')).toBeVisible();
  await page.evaluate(() => {
    const { emitStatus, requests } = window.fixture;
    emitStatus({
      operationId: `fixture-${requests.length}`,
      type: 'delete',
      status: 'completed',
      progress: 100,
      message: 'Копия удалена'
    });
  });
  await expect(rows(page)).toHaveCount(2);
  await expect(
    page.getByRole('button', { name: 'Восстановить', exact: true })
  ).toBeDisabled();
});

test('backup uses the selected destination and displays a server error', async ({
  page
}) => {
  await page.goto(fixture);
  await page
    .getByRole('button', { name: 'Создать копию', exact: true })
    .click();
  await expect(page.getByRole('progressbar')).toBeVisible();
  expect(
    (await requests(page)).filter(r => r.path === '/backups/backup')
  ).toHaveLength(1);
  await page.evaluate(() =>
    window.fixture.emitStatus({
      operationId: 'fixture-2',
      type: 'backup',
      status: 'error',
      progress: 35,
      message: 'Не удалось создать копию: нет места на диске'
    })
  );
  await expect(page.locator('.backups-page__status')).toContainText(
    'нет места на диске'
  );
  await expect(
    page.getByRole('button', { name: 'Создать копию', exact: true })
  ).toBeEnabled();
});

test('schedule and retention settings keep their API format', async ({
  page
}) => {
  await page.goto(fixture);
  await expect(rows(page)).toHaveCount(3);
  await expect(page.locator('.backups-page__number input')).toBeDisabled();
  await page.getByLabel('Время запуска', { exact: true }).fill('10:30');
  await toggle(page, 'Автоматическая очистка').click();
  await expect(page.locator('.backups-page__number input')).toBeEnabled();
  await page.locator('.backups-page__number input').fill('5');
  await page.locator('.backups-page__number input').blur();
  expect((await requests(page)).filter(r => r.method === 'PUT')).toHaveLength(
    0
  );
  await page.getByRole('button', { name: 'Сохранить', exact: true }).click();
  await expect
    .poll(
      async () => (await requests(page)).filter(r => r.method === 'PUT').length
    )
    .toBe(1);
  expect((await requests(page)).find(r => r.method === 'PUT').body).toEqual({
    enabled: true,
    scheduleTime: '10:30',
    destinationKey: 'default',
    rotationEnabled: true,
    retentionMaxFiles: 5,
    retentionDays: null
  });
  await toggle(page, 'Ежедневное копирование').click();
  await expect(
    page.getByLabel('Время запуска', { exact: true })
  ).toBeDisabled();
});

test('rotation confirmation uses saved retention, not unsaved input', async ({
  page
}) => {
  await page.goto(fixture);
  await expect(rows(page)).toHaveCount(3);
  await toggle(page, 'Автоматическая очистка').click();
  await page.locator('.backups-page__number input').fill('5');
  await page
    .getByRole('button', { name: 'Очистить сейчас', exact: true })
    .click();
  await expect(page.getByRole('dialog')).toContainText(
    'Останется последних копий: 30'
  );
  expect((await requests(page)).filter(r => r.method === 'PUT')).toHaveLength(
    0
  );
  await page.getByRole('button', { name: 'Отмена', exact: true }).click();
  expect(
    (await requests(page)).filter(r => r.path === '/backups/rotation')
  ).toHaveLength(0);
});

test('number steppers and Enter in an input do not save settings', async ({
  page
}) => {
  await page.goto(fixture);
  await expect(rows(page)).toHaveCount(3);
  await toggle(page, 'Автоматическая очистка').click();
  await page.getByTestId('InputNumber-UpButton').click();
  await expect(page.locator('.backups-page__number input')).toHaveValue('31');
  await page.getByTestId('InputNumber-DownButton').click();
  await expect(page.locator('.backups-page__number input')).toHaveValue('30');
  await page.locator('.backups-page__number input').press('Enter');
  expect((await requests(page)).filter(r => r.method === 'PUT')).toHaveLength(
    0
  );
  await page
    .getByRole('button', { name: 'Сохранить', exact: true })
    .press('Enter');
  await expect
    .poll(
      async () => (await requests(page)).filter(r => r.method === 'PUT').length
    )
    .toBe(1);
  expect(
    (await requests(page)).find(r => r.method === 'PUT').body.retentionMaxFiles
  ).toBe(30);
});

test('scroll appends the next pages once, without duplicates', async ({
  page
}) => {
  await page.goto(`${fixture}?many&slow`);
  await expect(rows(page)).toHaveCount(20);
  const scroller = page
    .getByTestId('BackupTable-ScrollWrapper')
    .locator('.scroll-wrapper__slot');
  await scroller.evaluate(element => {
    element.scrollTop = element.scrollHeight;
    for (let i = 0; i < 10; i++) element.dispatchEvent(new Event('scroll'));
  });
  await expect(rows(page)).toHaveCount(40);
  await scroller.evaluate(element => {
    element.scrollTop = element.scrollHeight;
    element.dispatchEvent(new Event('scroll'));
  });
  await expect(rows(page)).toHaveCount(43);
  const urls = (await requests(page))
    .filter(r => r.method === 'GET')
    .map(r => r.path);
  expect(urls).toEqual(
    [1, 2, 3].map(page => `/backups?page=${page}&pageSize=20`)
  );
});

test('operator cannot change backup settings or start an operation', async ({
  page
}) => {
  await page.goto(`${fixture}?operator`);
  await expect(rows(page)).toHaveCount(3);
  await rows(page).first().click();
  for (const name of [
    'Создать копию',
    'Восстановить',
    'Удалить',
    'Сохранить',
    'Очистить сейчас'
  ]) {
    await expect(
      page.getByRole('button', { name, exact: true })
    ).toBeDisabled();
  }
  for (const input of await page.locator('.backups-page__form input').all())
    await expect(input).toBeDisabled();
});

test('empty archive and isolated preview do not connect to equipment', async ({
  page
}) => {
  await page.goto(`${fixture}?empty`);
  await expect(
    page.getByText('Резервных копий пока нет', { exact: true })
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Восстановить', exact: true })
  ).toBeDisabled();
  expect(
    await page.evaluate(async () => (await fetch('/api/health')).status)
  ).toBe(403);
});

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 1280, height: 800 },
  { width: 390, height: 844 }
]) {
  test(`layout and screenshot ${viewport.width}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto(`${fixture}?windows`);
    await expect(rows(page)).toHaveCount(3);
    await rows(page).first().click();
    await expect(
      page.getByRole('button', { name: 'Восстановить', exact: true })
    ).toBeEnabled();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth
      )
    ).toBe(true);
    for (const button of await page.getByRole('button').all()) {
      if (!(await button.isVisible())) continue;
      const box = await button.boundingBox();
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(viewport.width + 1);
    }
    await expect(
      page.getByRole('button', { name: 'Обновить список' })
    ).toHaveCount(0);
    mkdirSync(reportDir, { recursive: true });
    await page.screenshot({
      path: `${reportDir}/backups-${viewport.width}.png`,
      fullPage: true
    });
  });
}
