const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    return url.origin === 'http://127.0.0.1:8098'
      ? route.continue()
      : route.abort();
  });
  await page.goto('/tests/variables/fixture.html');
  await expect(page.getByTestId('VariablesPage-Row-101')).toBeVisible();
});

test('shows PLC ownership and filters duplicate input names', async ({
  page
}) => {
  await expect(page.getByTestId('VariablesPage-Row-101')).toContainText(
    'Основной пресс'
  );
  await expect(page.getByTestId('VariablesPage-Row-89')).toContainText(
    'Главный ПЛК'
  );
  await page.getByTestId('VariablesPage-PlcFilter-Title').click();
  await page.getByTestId('VariablesPage-PlcFilter-Options-2').click();
  await expect(page.locator('[data-testid^="VariablesPage-Row-"]')).toHaveCount(
    3
  );
  await expect(page.getByTestId('VariablesPage-Row-89')).toHaveCount(0);
  await expect(page.getByTestId('VariablesPage-Row-101')).toBeVisible();
});

test('keeps system variables read-only without the extra warning', async ({
  page
}) => {
  await page.getByTestId('VariablesPage-Row-101').click();
  await expect(page.getByTestId('VariablesPage-DeleteBtn')).toBeDisabled();
  await expect(page.getByTestId('VariablesPage-EditBtn')).toBeDisabled();
  await expect(page.getByTestId('VariablesPage-ReadOnlyReason')).toHaveCount(0);
  await expect(
    page.getByText(/Редактирование и удаление запрещены/)
  ).toHaveCount(0);
  await expect(page.getByTestId('VariablesPage-EditBtn')).not.toHaveAttribute(
    'title',
    /Системная переменная/
  );
  await page.getByTestId('VariablesPage-Row-61').click();
  await expect(page.getByTestId('VariablesPage-DeleteBtn')).toBeDisabled();
  await expect(page.getByTestId('VariablesPage-EditBtn')).toBeDisabled();
  await expect(page.getByTestId('VariablesPage-ReadOnlyReason')).toHaveCount(0);
  await expect(page.getByTestId('VariablesPage-DeleteBtn')).not.toHaveAttribute(
    'title',
    /Системная переменная/
  );
  await expect
    .poll(() =>
      page.evaluate(
        () => window.fixture.requests.filter(r => r.method !== 'GET').length
      )
    )
    .toBe(0);
});

test('clears hidden selection and retains ordinary variable actions', async ({
  page
}) => {
  await page.getByTestId('VariablesPage-Row-131').click();
  await expect(page.getByTestId('VariablesPage-DeleteBtn')).toBeEnabled();
  await expect(page.getByTestId('VariablesPage-EditBtn')).toBeEnabled();
  await expect(page.getByTestId('VariablesPage-ReadOnlyReason')).toHaveCount(0);
  await page.getByTestId('VariablesPage-PlcFilter-Title').click();
  await page.getByTestId('VariablesPage-PlcFilter-Options-1').click();
  await expect(page.locator('[data-testid^="VariablesPage-Row-"]')).toHaveCount(
    1
  );
  await expect(page.getByTestId('VariablesPage-Row-55')).toBeVisible();
  await expect(page.getByTestId('VariablesPage-DeleteBtn')).toBeDisabled();
});

test('combines PLC and name search and supports empty results', async ({
  page
}) => {
  await page.getByTestId('VariablesPage-PlcFilter-Title').click();
  await page.getByTestId('VariablesPage-PlcFilter-Options-2').click();
  const search = page.getByPlaceholder('Поиск по названию');
  await search.fill('AI4');
  await search.press('Enter');
  await expect(page.locator('[data-testid^="VariablesPage-Row-"]')).toHaveCount(
    1
  );
  await expect(page.getByTestId('VariablesPage-Row-101')).toBeVisible();
  await search.fill('missing');
  await search.press('Enter');
  await expect(page.getByTestId('VariablesPage-Empty')).toBeVisible();
});

test('mapping retains protection for older input payloads', async ({
  page
}) => {
  const values = await page.evaluate(() =>
    [
      { sourceInputId: 1 },
      { isSystem: true },
      { isSystem: false },
      { isSystem: false, sourceInputId: 1 }
    ].map(
      value =>
        window.fixture.mapServerVariable({
          id: 1,
          name: 'Test',
          registerAddress: 1,
          ...value
        }).readOnly
    )
  );
  expect(values).toEqual([true, true, false, true]);
});

test('hides system variables without writes and clears hidden selection', async ({
  page
}) => {
  const checkbox = page.getByRole('checkbox', {
    name: 'Показать системные'
  });
  await expect(checkbox).toBeChecked();
  await page.getByTestId('VariablesPage-Row-101').click();
  await page.getByText('Показать системные', { exact: true }).click();
  await expect(checkbox).not.toBeChecked();
  await expect(page.locator('[data-testid^="VariablesPage-Row-"]')).toHaveCount(
    2
  );
  for (const id of [101, 89, 77, 61]) {
    await expect(page.getByTestId(`VariablesPage-Row-${id}`)).toHaveCount(0);
  }
  await expect(page.getByTestId('VariablesPage-ReadOnlyReason')).toHaveCount(0);
  await expect(page.getByTestId('VariablesPage-EditBtn')).toBeDisabled();
  await expect(page.getByTestId('VariablesPage-DeleteBtn')).toBeDisabled();
  await page.getByTestId('VariablesPage-Row-131').click();
  await expect(page.getByTestId('VariablesPage-EditBtn')).toBeEnabled();
  await expect(page.getByTestId('VariablesPage-DeleteBtn')).toBeEnabled();
  await page.getByText('Показать системные', { exact: true }).click();
  await expect(checkbox).toBeChecked();
  await expect(page.locator('[data-testid^="VariablesPage-Row-"]')).toHaveCount(
    6
  );
  await expect(page.getByTestId('VariablesPage-DeleteBtn')).toBeEnabled();
  expect(
    await page.evaluate(() =>
      window.fixture.requests.filter(request => request.method !== 'GET')
    )
  ).toEqual([]);
});

test('combines system visibility with PLC and name filters', async ({
  page
}) => {
  await page.getByTestId('VariablesPage-PlcFilter-Title').click();
  await page.getByTestId('VariablesPage-PlcFilter-Options-2').click();
  await page.getByText('Показать системные', { exact: true }).click();
  await expect(page.locator('[data-testid^="VariablesPage-Row-"]')).toHaveCount(
    1
  );
  await expect(page.getByTestId('VariablesPage-Row-131')).toBeVisible();
  const search = page.getByPlaceholder('Поиск по названию');
  await search.fill('AI4');
  await search.press('Enter');
  await expect(page.getByTestId('VariablesPage-Empty')).toBeVisible();
  await page.getByText('Показать системные', { exact: true }).click();
  await expect(page.getByTestId('VariablesPage-Row-101')).toBeVisible();
  await expect(page.locator('[data-testid^="VariablesPage-Row-"]')).toHaveCount(
    1
  );
  await expect(page.getByTestId('VariablesPage-Empty')).toHaveCount(0);
});

test('system visibility checkbox supports the keyboard', async ({ page }) => {
  const checkbox = page.getByRole('checkbox', {
    name: 'Показать системные'
  });
  await checkbox.focus();
  await checkbox.press('Space');
  await expect(checkbox).not.toBeChecked();
  await expect(page.getByTestId('VariablesPage-Row-101')).toHaveCount(0);
  await checkbox.press('Space');
  await expect(checkbox).toBeChecked();
  await expect(page.getByTestId('VariablesPage-Row-101')).toBeVisible();
});

test('remembers both checkbox states after reload and reopening the section', async ({
  page
}) => {
  const checkbox = page.getByRole('checkbox', {
    name: 'Показать системные'
  });
  for (const visible of [false, true]) {
    await checkbox.setChecked(visible);
    expect(
      await page.evaluate(() => localStorage.getItem('variables-show-system'))
    ).toBe(String(visible));

    for (const reopen of [
      () => page.evaluate(() => window.fixture.remount()),
      () => page.reload()
    ]) {
      await reopen();
      await expect(page.getByTestId('VariablesPage-Row-131')).toBeVisible();
      await expect(checkbox).toBeChecked({ checked: visible });
      await expect(page.getByTestId('VariablesPage-Row-101')).toHaveCount(
        visible ? 1 : 0
      );
      expect(
        await page.evaluate(() =>
          window.fixture.requests.filter(request => request.method !== 'GET')
        )
      ).toEqual([]);
    }
  }
});

test('uses the default for an invalid saved value', async ({ page }) => {
  await page.evaluate(() =>
    localStorage.setItem('variables-show-system', 'invalid')
  );
  await page.reload();
  await expect(
    page.getByRole('checkbox', { name: 'Показать системные' })
  ).toBeChecked();
  await expect(page.getByTestId('VariablesPage-Row-101')).toBeVisible();
});

test('keeps filtering usable when browser storage is blocked', async ({
  page
}) => {
  await page.addInitScript(() => {
    const getItem = Storage.prototype.getItem;
    const setItem = Storage.prototype.setItem;
    Storage.prototype.getItem = function (key) {
      if (key === 'variables-show-system') {
        throw new DOMException('Storage is blocked', 'SecurityError');
      }
      return getItem.call(this, key);
    };
    Storage.prototype.setItem = function (key, value) {
      if (key === 'variables-show-system') {
        throw new DOMException('Storage is blocked', 'SecurityError');
      }
      return setItem.call(this, key, value);
    };
  });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.reload();
  const checkbox = page.getByRole('checkbox', {
    name: 'Показать системные'
  });
  await expect(checkbox).toBeChecked();
  await checkbox.uncheck();
  await expect(page.getByTestId('VariablesPage-Row-101')).toHaveCount(0);
  await expect(page.getByTestId('VariablesPage-Row-131')).toBeVisible();
  await checkbox.check();
  await expect(page.getByTestId('VariablesPage-Row-101')).toBeVisible();
  expect(errors).toEqual([]);
});

for (const width of [1280, 720, 390]) {
  test(`layout fits ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 });
    await page.getByTestId('VariablesPage-Row-101').click();
    await expect(page.getByTestId('VariablesPage-ReadOnlyReason')).toHaveCount(
      0
    );
    const filter = await page
      .locator('.variables-page__system-filter')
      .boundingBox();
    const table = await page.locator('.variables-page__table').boundingBox();
    const header = await page
      .locator('.variables-page__head-row')
      .boundingBox();
    const rightEdge = Math.min(table.x + table.width, header.x + header.width);
    expect(Math.abs(filter.x + filter.width - rightEdge)).toBeLessThanOrEqual(
      1
    );
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth + 1
    );
    expect(overflow).toBe(false);
    await page.screenshot({
      path: info.outputPath(`variables-${width}.png`),
      fullPage: true
    });
  });
}
