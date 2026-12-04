import { expect, test, type Page } from '@playwright/test';
import * as XLSX from 'xlsx';
import { readFile } from 'node:fs/promises';
import type { IProductionJournalRecord } from '../../src/api/journals';

interface TestPrintWindow extends Window {
  reportPrintHtml?: string;
}

interface ExportedSection {
  name: string;
  columns: string[];
  rows: string[][];
}

const workbookSections = (
  workbook: XLSX.WorkBook,
  names: string[]
): ExportedSection[] => {
  const values = XLSX.utils.sheet_to_json<Array<string | number>>(
    workbook.Sheets.Отчёт,
    { header: 1, defval: '' }
  );

  return names.map(name => {
    const headingIndex = values.findIndex(
      (row, index) => index > 0 && row[0] === name
    );
    expect(headingIndex, name).toBeGreaterThan(0);
    const header = values[headingIndex + 1];
    const indexes = header
      .map((value, index) => (value !== '' ? index : -1))
      .filter(index => index !== -1);
    const rows: string[][] = [];

    for (let index = headingIndex + 2; index < values.length; index++) {
      const row = values[index];

      if (row.every(value => value === '')) break;

      rows.push(indexes.map(column => String(row[column] ?? '')));
    }

    return {
      name,
      columns: indexes.map(index => String(header[index])),
      rows
    };
  });
};

const printedSections = async (page: Page): Promise<ExportedSection[]> =>
  page.evaluate(() => {
    const html = (window as TestPrintWindow).reportPrintHtml ?? '';
    const document = new DOMParser().parseFromString(html, 'text/html');

    return [...document.querySelectorAll('h2')].map(heading => {
      const table = heading.nextElementSibling!;

      return {
        name: heading.textContent ?? '',
        columns: [...table.querySelectorAll('th')].map(
          cell => cell.textContent ?? ''
        ),
        rows: [...table.querySelectorAll('tbody tr')].map(row =>
          [...row.querySelectorAll('td')].map(cell => cell.textContent ?? '')
        )
      };
    });
  });

const records = (
  mode: 'manual' | 'auto',
  userId: number
): IProductionJournalRecord[] =>
  Array.from({ length: 215 }, (_, index) => ({
    id: index + 1,
    journal: mode,
    userId,
    sessionId: 101,
    createdAt: '2026-11-20T08:00:00.000Z',
    action:
      index === 0
        ? 'Переключен тумблер ручного режима toggle-test-opaque'
        : 'Изменён параметр',
    success: true,
    details:
      index === 0
        ? {
            eventType: 'manual_action',
            controlId: 'toggle-test-opaque',
            controlLabel: 'Насос',
            blockId: 4,
            blockName: 'Блок насоса',
            configurationName: 'Панель пресса',
            variableId: 12,
            previousValue: 0,
            newValue: 1
          }
        : {
            eventType: 'variable_change',
            variableId: 12,
            variableName: `Параметр ${index + 1}`,
            previousValue: index,
            newValue: index + 1
          }
  }));

const numberedRows = (sheet: XLSX.WorkSheet): Array<Array<string | number>> =>
  XLSX.utils
    .sheet_to_json<Array<string | number>>(sheet, { header: 1 })
    .filter(row => typeof row[0] === 'number');

test.beforeEach(async ({ page, baseURL }): Promise<void> => {
  test.skip(
    !process.env.SP_REPORT_TEST_USER || !process.env.SP_REPORT_TEST_PASSWORD,
    'Нужна локальная тестовая учётная запись'
  );
  const target = new URL(baseURL!);

  expect(['smart-press.localhost', 'localhost', '127.0.0.1']).toContain(
    target.hostname
  );
  const response = await page.request.post('/api/auth/login', {
    data: {
      serviceNumber: process.env.SP_REPORT_TEST_USER,
      password: process.env.SP_REPORT_TEST_PASSWORD
    }
  });

  expect(response.status()).toBe(201);
  const auth: { id: number; login: string; token: string; role: string } =
    await response.json();

  expect(auth.id).toBeGreaterThan(0);
  await page.addInitScript(
    user => localStorage.setItem('auth', JSON.stringify(user)),
    auth
  );
  await page.addInitScript((): void => {
    window.print = (): void => {
      const target = window.top as TestPrintWindow | null;

      if (target) target.reportPrintHtml = document.body.innerHTML;
    };
  });
  await page.route('**/api/journals/**', async route => {
    const url = new URL(route.request().url());
    const mode = url.pathname.includes('/manual') ? 'manual' : 'auto';
    const pageNumber = Number(url.searchParams.get('page') ?? 1);
    const limit = Number(url.searchParams.get('limit') ?? 50);

    if (url.pathname.endsWith('/sessions')) {
      await route.fulfill({
        json: {
          rows: [
            {
              id: 101,
              mode,
              userId: auth.id,
              startedAt: '2026-11-20T08:00:00.000Z',
              endedAt: '2026-11-20T08:00:30.000Z',
              lastSeenAt: '2026-11-20T08:00:30.000Z',
              closedReason: 'left',
              user: { id: auth.id, initial: 'Тестовый оператор' }
            }
          ],
          count: 1,
          page: pageNumber,
          limit
        }
      });

      return;
    }

    let rows = records(mode, auth.id);

    if (url.pathname.includes('/events'))
      rows = rows.filter(row => row.sessionId !== null);

    await route.fulfill({
      json: {
        rows: rows.slice((pageNumber - 1) * limit, pageNumber * limit),
        count: rows.length,
        page: pageNumber,
        limit
      }
    });
  });
  await page.route('**/api/action-history/get-by-params', async route => {
    const query: { page?: number; limit?: number } = route
      .request()
      .postDataJSON();
    const pageNumber = query.page ?? 1;
    const limit = query.limit ?? 50;
    const rows = Array.from({ length: 205 }, (_, index) => ({
      id: index + 1,
      eventType: 'operation_create',
      entityType: 'operation',
      entityId: 10,
      createdAt: '2026-11-20T08:00:00.000Z',
      responsibleId: auth.id,
      responsible: { id: auth.id, login: 'Тестовый оператор' },
      action: [{ text: `Запись истории ${index + 1}`, keys: [] }]
    }));

    await route.fulfill({
      json: {
        rows: rows.slice((pageNumber - 1) * limit, pageNumber * limit),
        count: rows.length,
        page: pageNumber,
        limit
      }
    });
  });
});

test.afterEach(async ({ page }): Promise<void> => {
  if (process.env.SP_REPORT_TEST_USER && process.env.SP_REPORT_TEST_PASSWORD) {
    await page.request.post('/api/auth/logout');
  }
});

test('суточный график открывается в ширину страницы и восстанавливает данные после ошибки загрузки', async ({
  page
}): Promise<void> => {
  let overviewCalls = 0;
  let windowCalls = 0;
  await page.route('**/api/reports/timeline?**', route => {
    overviewCalls++;

    return route.fulfill({
      status: overviewCalls === 1 ? 503 : 200,
      json: { bucketMs: 600_000, buckets: [], sessions: [] }
    });
  });
  await page.route('**/api/reports/timeline/window?**', route => {
    windowCalls++;

    return route.fulfill({
      status: windowCalls === 1 ? 503 : 200,
      json: {
        variables: [{ id: 1, name: 'Давление', unit: 'number' }],
        frames: [],
        legacySamples: [],
        events: [],
        actions: [],
        extraEvents: 0,
        maxReadingAgeMs: 15_000
      }
    });
  });

  await page.goto('/storage');
  const views = page.getByTestId('StorageJournal-ViewSwitch');
  const tableCalendar = page.locator('.reports-page__calendar');
  await expect(tableCalendar).toBeVisible();
  const calendarHeight = (await tableCalendar.boundingBox())!.height;
  const calendarInset = await tableCalendar.evaluate(
    field => getComputedStyle(field).paddingInlineStart
  );
  await views.getByText('График', { exact: true }).click();
  const timeline = page.getByTestId('ReportsTimeline');
  const expand = timeline.getByRole('button', {
    name: 'На весь экран',
    exact: true
  });
  await expect(expand).toBeVisible();
  expect(await page.evaluate(() => Boolean(document.fullscreenElement))).toBe(
    false
  );
  await expect(page.getByTestId('StorageJournalPage')).not.toHaveClass(
    /reports-page_fullscreen/
  );
  await expect(
    timeline.getByRole('heading', { name: 'Активность за сутки' })
  ).toHaveCount(0);
  const dateField = timeline.locator(
    '.timeline__calendar .date-picker-yui-kit__header-btn'
  );
  await expect(dateField).toHaveCSS('height', `${calendarHeight}px`);
  await expect(dateField).toHaveCSS('padding-inline-start', calendarInset);
  await expect(dateField).toHaveCSS('padding-inline-end', calendarInset);
  const clearDate = dateField.locator('.date-picker-close-yui-kit');
  await expect(clearDate).toHaveCSS('width', '24px');
  await expect(clearDate).toHaveCSS('height', '24px');
  await expect(clearDate).toHaveCSS('padding', '0px');
  expect(
    (await timeline.locator('.timeline__overview').boundingBox())!.width
  ).toBeCloseTo((await timeline.boundingBox())!.width, 0);
  await expect(timeline.locator('canvas')).toHaveCount(1);
  await expect(timeline.getByRole('alert')).toHaveCount(0);
  await expect(timeline.getByRole('button', { name: 'Повторить' })).toHaveCount(
    0
  );

  const tables = timeline.getByRole('table');
  await expect(tables).toHaveCount(3);
  await expect(timeline.locator('th input')).toHaveCount(3);
  const reading = tables
    .first()
    .getByRole('row')
    .filter({ hasText: 'Давление' });
  await expect(reading).toBeVisible({ timeout: 12_000 });
  expect(overviewCalls).toBeGreaterThan(1);
  await expect(reading.getByRole('cell').last()).toBeEmpty();
  await tables.first().getByPlaceholder('Поиск переменной').fill('Отсутствует');
  await expect(timeline.locator('tbody tr')).toHaveCount(0);

  await expand.click();
  await expect(
    timeline.getByRole('button', { name: 'Выйти из полноэкранного режима' })
  ).toBeVisible();
  await views.getByText('Таблицы', { exact: true }).click();
  await expect(page.getByTestId('Reports-all-Sessions')).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => Boolean(document.fullscreenElement)))
    .toBe(false);
});

for (const mode of ['manual', 'auto'] as const) {
  test(`reports ${mode}: selected row, all its events in Excel, and displayed events in print`, async ({
    page
  }): Promise<void> => {
    await page.setViewportSize({ width: 375, height: 900 });
    await page.goto('/storage');

    await page
      .getByText(mode === 'auto' ? 'Автоматический режим' : 'Ручной режим', {
        exact: true
      })
      .click();

    const session = page.getByTestId(`Reports-${mode}-Session-101`);
    const open = session.getByRole('button', { name: 'Открыть', exact: true });
    await open.hover();
    const hoverColor = await session.evaluate(async (row): Promise<string> => {
      await Promise.all(
        row.getAnimations().map(animation => animation.finished)
      );

      return getComputedStyle(row).backgroundColor;
    });

    await open.click();
    await page.mouse.move(0, 0);
    await expect(session).toHaveCSS('background-color', hoverColor);
    const hide = session.getByRole('button', { name: 'Скрыть', exact: true });
    await expect(hide).toHaveAttribute('aria-expanded', 'true');
    const offsets = await hide.evaluate(button => {
      const cell = button.closest('td')!.getBoundingClientRect();
      const control = button.getBoundingClientRect();

      return {
        x: Math.abs(
          cell.left + cell.width / 2 - control.left - control.width / 2
        ),
        y: Math.abs(
          cell.top + cell.height / 2 - control.top - control.height / 2
        )
      };
    });
    expect(offsets.x).toBeLessThan(2);
    expect(offsets.y).toBeLessThan(2);
    const details = page.locator('.reports-page__session-details');

    await expect(details).toContainText(
      'Панель «Панель пресса» / Блок «Блок насоса»'
    );
    await expect(details).not.toContainText('toggle-test-opaque');
    const requestPromise = page.waitForRequest(
      request =>
        request.url().includes(`/journals/${mode}/sessions/101/events?`) &&
        request.url().includes('limit=200')
    );
    const downloadPromise = page.waitForEvent('download');

    await page.getByTestId('Reports-ExportExcel').click();
    const request = await requestPromise;
    const query = new URL(request.url()).searchParams;

    expect(query.get('dateTo')).toBeTruthy();
    const download = await downloadPromise;
    const downloadedPath = await download.path();

    expect(downloadedPath).not.toBeNull();
    const workbook = XLSX.read(await readFile(downloadedPath!), {
      type: 'buffer'
    });

    expect(workbook.SheetNames).toEqual(['Отчёт']);
    const sections = workbookSections(workbook, [
      'Выбранный сеанс № 101',
      'События сеанса'
    ]);

    expect(sections[0].rows).toHaveLength(1);
    expect(sections[0].rows[0]).toContain('Тестовый оператор');
    expect(sections[1].rows).toHaveLength(215);
    expect(sections[1].rows[0][4]).toBe('0');
    await expect(
      page.getByRole('heading', { name: 'События вне сеансов' })
    ).toHaveCount(0);
    await page.getByTestId('Reports-Print').click();
    await expect
      .poll(() =>
        page.evaluate(() => (window as TestPrintWindow).reportPrintHtml ?? '')
      )
      .toContain('Параметр 50');
    const printed = await printedSections(page);

    expect(printed).toHaveLength(2);
    expect(printed[0].name).toBe('Сеансы пользователей');
    expect(printed[1].name).toContain('События сеанса · Тестовый оператор');
    expect(printed[1].columns).toEqual(sections[1].columns);
    expect(printed[1].rows).toEqual(sections[1].rows.slice(0, 50));
    await hide.click();
    await page.mouse.move(0, 0);
    await expect(details).toHaveCount(0);
    await expect(session).not.toHaveCSS('background-color', hoverColor);
    await expect(open).toHaveAttribute('aria-expanded', 'false');
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth)
    ).toBe(375);
  });
}

test('reports fill the viewport until a session opens with taller tables', async ({
  page
}): Promise<void> => {
  await page.setViewportSize({ width: 1056, height: 893 });
  await page.route('**/api/journals/all/sessions?**', async route => {
    const rows = Array.from({ length: 14 }, (_, index) => ({
      id: 101 + index,
      mode: 'manual',
      userId: 42,
      user: { id: 42, initial: 'Тестовый оператор' },
      startedAt: '2026-11-20T08:00:00.000Z',
      endedAt: '2026-11-20T08:10:00.000Z',
      closedReason: 'left'
    }));

    await route.fulfill({ json: { rows, count: rows.length } });
  });
  await page.goto('/storage');
  const report = page.getByTestId('StorageJournalPage');
  const session = page.getByTestId('Reports-all-Session-107');
  const open = session.getByRole('button', { name: 'Открыть', exact: true });
  await expect(open).toBeInViewport();

  const sessions = report.locator(
    '.reports-page__sessions-table .scroll-wrapper__slot'
  );
  const events = report.locator(
    '.reports-page__events-table .scroll-wrapper__slot'
  );
  const separator = report.getByRole('separator');
  const fullHeight = (await sessions.boundingBox())!.height;
  expect(fullHeight).toBeGreaterThan(500);
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(
    893
  );
  await expect(separator).toHaveCount(0);

  await open.click();
  await expect(
    report.getByRole('heading', { name: /События сеанса.*Тестовый оператор/ })
  ).toBeVisible();
  await expect(separator).toHaveCSS('border-top-color', 'rgb(231, 231, 231)');
  const hide = session.getByRole('button', { name: 'Скрыть', exact: true });
  await expect(hide).toBeInViewport({ ratio: 0.95 });

  const upper = (await sessions.boundingBox())!;
  const line = (await separator.boundingBox())!;
  const lower = (await events.boundingBox())!;
  expect(upper.height).toBeLessThan(fullHeight);
  expect(upper.height).toBeGreaterThan(330);
  expect(upper.y + upper.height).toBeLessThan(line.y);
  expect(line.y).toBeLessThan(lower.y);
  expect(lower.height).toBeGreaterThan(365);

  for (const viewport of [
    { width: 1056, height: 893 },
    { width: 1280, height: 600 },
    { width: 375, height: 760 }
  ]) {
    await page.setViewportSize(viewport);

    const layout = await page.evaluate(() => ({
      pageHeight: document.documentElement.scrollHeight,
      pageWidth: document.documentElement.scrollWidth
    }));

    expect(layout.pageHeight).toBeGreaterThan(viewport.height);
    expect(layout.pageWidth).toBeLessThanOrEqual(viewport.width);
    expect((await sessions.boundingBox())!.height).toBeGreaterThan(200);
    expect((await events.boundingBox())!.height).toBeGreaterThan(220);
  }

  const print = report.getByTestId('Reports-Print');
  await print.scrollIntoViewIfNeeded();
  await expect(print).toBeInViewport();

  await page.setViewportSize({ width: 1056, height: 893 });
  await hide.click();
  await expect(events).toHaveCount(0);
  await expect(separator).toHaveCount(0);
  expect((await sessions.boundingBox())!.height).toBeCloseTo(fullHeight, 0);
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(
    893
  );
});

test('action history fits its table and export buttons to the viewport', async ({
  page
}): Promise<void> => {
  await page.goto('/settings/action-history');
  await expect(page.getByTestId('ActionHistory-Row-1')).toBeVisible();

  for (const viewport of [
    { width: 1056, height: 893 },
    { width: 1280, height: 600 },
    { width: 375, height: 650 }
  ]) {
    await page.setViewportSize(viewport);

    const layout = await page
      .getByTestId('ActionHistoryPage')
      .evaluate(history => {
        const headers = history.querySelectorAll('thead th');
        const scroll = history.querySelector('.scroll-wrapper__slot')!;
        const table = history.querySelector(
          '.action-history-page__list-wrapper'
        )!;
        const buttons = history.querySelector('.action-history-page__buttons')!;
        const buttonBounds = buttons.getBoundingClientRect();
        const tableBounds = table.getBoundingClientRect();

        return {
          numberWidth: headers[0].getBoundingClientRect().width,
          descriptionWidth:
            headers[headers.length - 1].getBoundingClientRect().width,
          tableHeight: scroll.clientHeight,
          tableOverflow: scroll.scrollHeight - scroll.clientHeight,
          pageHeight: document.documentElement.scrollHeight,
          pageWidth: document.documentElement.scrollWidth,
          bottomGap: window.innerHeight - buttonBounds.bottom,
          footerGap: buttonBounds.top - tableBounds.bottom
        };
      });

    expect(layout.numberWidth).toBeLessThanOrEqual(65);
    expect(layout.descriptionWidth).toBeGreaterThan(layout.numberWidth * 4);
    expect(layout.tableHeight).toBeGreaterThan(190);
    expect(layout.tableOverflow).toBeGreaterThan(0);
    expect(layout.pageHeight).toBe(viewport.height);
    expect(layout.pageWidth).toBe(viewport.width);
    expect(layout.bottomGap).toBeGreaterThanOrEqual(0);
    expect(layout.bottomGap).toBeLessThanOrEqual(20);
    expect(layout.footerGap).toBeLessThanOrEqual(12);
  }

  await page
    .locator('.action-history-page__table .scroll-wrapper__slot')
    .evaluate(scroll => {
      scroll.scrollTop = scroll.scrollHeight;
    });
  await expect(page.getByTestId('ActionHistory-Row-51')).toBeAttached();
});

test('action history exports every filtered page and prints without a refresh button', async ({
  page
}): Promise<void> => {
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto('/settings/action-history');
  await expect(page.getByTestId('ActionHistory-Row-1')).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Обновить', exact: true })
  ).toHaveCount(0);
  await page.getByTestId('ActionHistory-EventFilter-Current').click();
  await page
    .getByTestId('ActionHistory-EventFilter-OptionsList')
    .getByText('Создание действия', { exact: true })
    .click();
  const requestPromise = page.waitForRequest(
    request =>
      request.url().includes('/action-history/get-by-params') &&
      request.postDataJSON()?.limit === 200
  );
  const downloadPromise = page.waitForEvent('download');

  await page.getByTestId('ActionHistory-ExportExcel').click();
  const request = await requestPromise;

  expect(request.postDataJSON()).toMatchObject({
    eventType: 'operation_create',
    limit: 200
  });
  expect(request.postDataJSON().dateTo).toBeTruthy();
  const downloadedPath = await (await downloadPromise).path();
  const workbook = XLSX.read(await readFile(downloadedPath!), {
    type: 'buffer'
  });

  expect(numberedRows(workbook.Sheets.Отчёт)).toHaveLength(205);
  expect(numberedRows(workbook.Sheets.Отчёт).at(-1)?.[5]).toBe(
    'Запись истории 205'
  );
  await page.getByTestId('ActionHistory-Print').click();
  await expect
    .poll(() =>
      page.evaluate(() => (window as TestPrintWindow).reportPrintHtml ?? '')
    )
    .toContain('Запись истории 205');
  expect(workbookSections(workbook, ['История действий'])).toEqual(
    await printedSections(page)
  );
});

test('Excel exports events from the selected session within the date filter', async ({
  page
}): Promise<void> => {
  await page.clock.install({ time: new Date('2026-11-23T09:00:00.000Z') });
  await page.route('**/api/users/list', async route => {
    await route.fulfill({
      json: [
        {
          id: 42,
          login: 'Оператор фильтра',
          initial: 'Оператор фильтра',
          serviceNumber: 'filter-42',
          ban: false
        }
      ]
    });
  });
  const included = records('manual', 42).map(record => ({
    ...record,
    user: { id: 42, initial: 'Оператор фильтра' }
  }));
  const dataset = [
    ...included,
    {
      ...included[1],
      id: 9001,
      userId: 43,
      sessionId: 102,
      action: 'Чужой пользователь вне выборки'
    },
    {
      ...included[1],
      id: 9002,
      createdAt: '2026-11-19T08:00:00.000Z',
      action: 'Старая дата вне выборки'
    }
  ];
  const exportQueries: URLSearchParams[] = [];

  await page.route('**/api/journals/manual**', async route => {
    const url = new URL(route.request().url());
    const pageNumber = Number(url.searchParams.get('page') ?? 1);
    const limit = Number(url.searchParams.get('limit') ?? 50);

    if (limit === 200) exportQueries.push(url.searchParams);

    if (url.pathname.endsWith('/sessions')) {
      await route.fulfill({
        json: {
          rows: [
            {
              id: 101,
              mode: 'manual',
              userId: 42,
              startedAt: '2026-11-20T08:00:00.000Z',
              endedAt: '2026-11-20T08:00:30.000Z',
              lastSeenAt: '2026-11-20T08:00:30.000Z',
              closedReason: 'left',
              user: { id: 42, initial: 'Оператор фильтра' }
            }
          ],
          count: 1,
          page: pageNumber,
          limit
        }
      });

      return;
    }

    const rows = dataset.filter(record => {
      const from = url.searchParams.get('dateFrom');
      const to = url.searchParams.get('dateTo');

      return (
        url.pathname.endsWith(`/sessions/${record.sessionId}/events`) &&
        (!from || new Date(record.createdAt) >= new Date(from)) &&
        (!to || new Date(record.createdAt) <= new Date(to))
      );
    });

    await route.fulfill({
      json: {
        rows: rows.slice((pageNumber - 1) * limit, pageNumber * limit),
        count: rows.length,
        page: pageNumber,
        limit
      }
    });
  });
  await page.goto('/storage');
  await page.getByText('Ручной режим', { exact: true }).click();
  await expect(page.getByTestId('Reports-manual-Session-101')).toBeVisible();
  await page.getByText('Все пользователи', { exact: true }).click();
  await page
    .locator('.filter__options:visible')
    .getByText('Оператор фильтра', { exact: true })
    .click();
  await page
    .getByTestId(
      'StorageJournal-DateRange-DataPickerRange-Component-Start-Choose-HeaderBtn-Trigger'
    )
    .click();
  await page.getByRole('gridcell', { name: 'November 20th, 2026' }).click();
  await page
    .getByTestId(
      'StorageJournal-DateRange-DataPickerRange-Component-End-Choose-HeaderBtn-Trigger'
    )
    .click();
  await page.getByRole('gridcell', { name: 'November 22nd, 2026' }).click();
  const filterSizes = await page.evaluate(() =>
    [
      '.reports-page__calendar',
      '.reports-page__filter .filter__header',
      '.reports-page__mode-switch'
    ].map(
      selector =>
        document.querySelector(selector)?.getBoundingClientRect().height
    )
  );
  expect(filterSizes).toEqual([44, 44, 44]);
  await page
    .getByTestId('Reports-manual-Session-101')
    .getByRole('button', { name: 'Открыть', exact: true })
    .click();
  const downloadPromise = page.waitForEvent('download');

  await page.getByTestId('Reports-ExportExcel').click();
  const downloadedPath = await (await downloadPromise).path();
  const workbook = XLSX.read(await readFile(downloadedPath!), {
    type: 'buffer'
  });
  const sections = workbookSections(workbook, [
    'Выбранный сеанс № 101',
    'События сеанса'
  ]);
  const fileText = XLSX.utils.sheet_to_csv(workbook.Sheets.Отчёт);

  expect(sections[1].rows).toHaveLength(215);
  expect(fileText).not.toContain('Чужой пользователь вне выборки');
  expect(fileText).not.toContain('Старая дата вне выборки');
  expect(fileText).toContain('Пользователь: Оператор фильтра');
  expect(fileText).toContain('20.11.2026');
  expect(fileText).toContain('22.11.2026');
  expect(exportQueries).toHaveLength(2);

  for (const query of exportQueries) {
    expect(query.get('dateFrom')).toBeTruthy();
    expect(query.get('dateTo')).toBeTruthy();
  }
});

test('with details closed, Excel exports only sessions and print uses the loaded rows', async ({
  page
}): Promise<void> => {
  const sample = {
    userId: 42,
    startedAt: '2026-11-20T08:00:00.000Z',
    endedAt: null,
    closeAfter: '2026-11-20T08:30:00.000Z',
    closedReason: null,
    user: { id: 42, initial: 'Демо оператор' }
  };

  const sessionRows = [
    { ...sample, id: 101, mode: 'manual' },
    { ...sample, id: 102, mode: 'auto', endedAt: '2026-11-20T08:10:00.000Z' },
    ...Array.from({ length: 50 }, (_, index) => ({
      ...sample,
      id: 103 + index,
      mode: 'manual',
      endedAt: '2026-11-20T08:10:00.000Z',
      user: { id: 42, initial: `Тестовый сеанс ${index + 3}` }
    }))
  ];
  const journalRequests: string[] = [];
  page.on('request', request => {
    const path = new URL(request.url()).pathname;

    if (path.includes('/journals/') && !path.endsWith('/session-status')) {
      journalRequests.push(path);
    }
  });
  await page.route('**/api/journals/all/sessions?**', async route => {
    const query = new URL(route.request().url()).searchParams;
    const limit = Number(query.get('limit') ?? 50);
    const offset = (Number(query.get('page') ?? 1) - 1) * limit;

    await route.fulfill({
      json: {
        rows: sessionRows.slice(offset, offset + limit),
        count: sessionRows.length
      }
    });
  });

  await page.goto('/storage');
  await expect(page.getByTestId('Reports-all-Session-101')).toContainText(
    'Ручной'
  );
  await expect(page.getByTestId('Reports-all-Session-102')).toContainText(
    'Автоматический'
  );
  await expect(page.getByTestId('Reports-all-Session-101')).toContainText(
    'Активный'
  );
  await expect(page.getByTestId('Reports-all-Session-102')).toContainText(
    'Завершён'
  );
  const download = page.waitForEvent('download');
  await page.getByTestId('Reports-ExportExcel').click();
  const file = await (await download).path();
  const workbook = XLSX.read(await readFile(file!), { type: 'buffer' });
  const [sessions] = workbookSections(workbook, ['Сеансы пользователей']);

  expect(sessions.rows).toHaveLength(52);
  expect(sessions.rows.slice(0, 2).map(row => row[3])).toEqual([
    'Ручной',
    'Автоматический'
  ]);
  expect(XLSX.utils.sheet_to_csv(workbook.Sheets.Отчёт)).not.toContain(
    'События сеанса'
  );
  await page.getByTestId('Reports-Print').click();
  await expect
    .poll(() => printedSections(page))
    .toEqual([{ ...sessions, rows: sessions.rows.slice(0, 50) }]);
  expect(journalRequests).toEqual([
    '/api/journals/all/sessions',
    '/api/journals/all/sessions'
  ]);
});

test('a failed second page shows a notification and never downloads a partial report', async ({
  page
}): Promise<void> => {
  await page.goto('/storage');
  await page.getByText('Ручной режим', { exact: true }).click();
  await page
    .getByTestId('Reports-manual-Session-101')
    .getByRole('button', { name: 'Открыть', exact: true })
    .click();
  await page.route(
    '**/api/journals/manual/sessions/101/events?**',
    async route => {
      const query = new URL(route.request().url()).searchParams;

      if (query.get('limit') === '200' && query.get('page') === '2') {
        await route.fulfill({
          status: 500,
          json: { message: 'Сервис временно недоступен' }
        });
      } else {
        await route.fallback();
      }
    }
  );
  let downloaded = false;

  page.on('download', () => {
    downloaded = true;
  });
  await page.getByTestId('Reports-ExportExcel').click();
  await expect(
    page
      .getByRole('status')
      .getByText(/Сервис временно недоступен|Не удалось получить полный отчёт/)
  ).toBeVisible();
  await expect(page.getByTestId('Reports-ExportExcel')).toBeEnabled();
  expect(downloaded).toBe(false);
});
