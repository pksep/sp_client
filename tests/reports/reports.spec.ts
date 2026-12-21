import { expect, test, type Page } from '@playwright/test';
import * as XLSX from 'xlsx';
import ExcelJS from 'exceljs';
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
  await page.route('**/api/variables', route => route.fulfill({ json: [] }));
  await page.route('**/api/reports/timeline/history?**', route =>
    route.fulfill({
      json: {
        events: [],
        messages: [],
        changes: [],
        actions: [],
        hasMore: false
      }
    })
  );
  await page.route('**/api/system-messages/monitoring?**', route =>
    route.fulfill({ json: { rows: [], next: null } })
  );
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
              cycleNames: mode === 'auto' ? ['Первый цикл', 'Второй цикл'] : [],
              user: {
                id: auth.id,
                initial: 'Смирнов Иван Андреевич',
                login: 'operator42'
              }
            }
          ],
          count: 1,
          page: pageNumber,
          limit
        }
      });

      return;
    }

    if (url.searchParams.has('unassignedEmergencies')) {
      await route.fulfill({ json: { rows: [], count: 0 } });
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

for (const view of ['chart', 'tables'] as const) {
  for (const action of ['excel', 'print'] as const) {
    test(`первый вход, ${view}, ${action}: принимает нажатие до загрузки отчёта`, async ({ page }): Promise<void> => {
      const release = Promise.withResolvers<void>();
      const lastPage = Promise.withResolvers<void>();
      const day = new Date(2026, 10, 24);
      await page.clock.setFixedTime(new Date(2026, 10, 24, 16));
      if (view === 'chart') {
        await page.route('**/api/variables', route => route.fulfill({ json: [
          { id: 12, name: 'Температура масла', unit: 'number' }
        ] }));
        await page.route('**/api/reports/timeline/activity?**', async route => {
          await release.promise;
          await route.fulfill({ json: { from: day.toISOString(), sessions: [], events: [], variables: [{
            id: 10, name: 'Пробный датчик', unit: 'number', firstValue: 0, lastValue: 0,
            lastAt: +day + 2000, lastValueAt: +day + 2000, marks: [], changes: 2
          }, {
            id: 11, name: 'Усилие', unit: 'tons', firstValue: 2, lastValue: 12.75,
            lastAt: +day + 2000, lastValueAt: +day + 2000, marks: [], changes: 1
          }, {
            id: 12, name: 'Температура масла', unit: 'number', firstValue: 0, lastValue: 0,
            lastAt: +day + 2000, lastValueAt: +day + 2000, marks: [], changes: 0
          }] } });
        });
        await page.route('**/api/reports/timeline/history?**', async route => {
          if (action === 'excel') {
            expect(new URL(route.request().url()).searchParams.get('series')).toBe('events');
            await route.fulfill({ json: { events: [], messages: [], actions: [], changes: [], points: [], deferredPoints: true, hasMore: false } });
            return;
          }
          const first = new URL(route.request().url()).searchParams.get('page') === '1';
          if (!first) await lastPage.promise;
          await route.fulfill({ json: {
            events: [], messages: [], actions: [], changes: [],
            points: [{ variableId: 10, previous: first ? 0 : 5, value: first ? 5 : 0,
              at: new Date(+day + (first ? 1000 : 2000)).toISOString(), connected: true },
              { variableId: 11, previous: null, value: first ? null : 12.75,
                at: new Date(+day + (first ? 1000 : 2000)).toISOString(), connected: false }],
            hasMore: first
          } });
        });
        await page.route('**/api/reports/timeline/points?**', async route => {
          const query = new URL(route.request().url()).searchParams;
          const ids = query.get('ids')!.split(',').map(Number);
          const first = query.get('page') === '1';
          if (!first) await lastPage.promise;
          const at = new Date(+day + (first ? 1000 : 2000)).toISOString();
          await route.fulfill({ json: {
            points: [
              { variableId: 10, previous: first ? 0 : 5, value: first ? 5 : 0, at, connected: true },
              { variableId: 11, previous: null, value: first ? null : 12.75, at, connected: false }
            ].filter(point => ids.includes(point.variableId)),
            hasMore: first
          } });
        });
      } else {
        await page.route('**/api/journals/manual/sessions?**', async route => {
          await release.promise;
          await route.fallback();
        });
      }

      await page.goto('/storage?view=' + view);
      const excel = page.getByTestId('Reports-ExportExcel');
      const print = page.getByTestId('Reports-Print');
      const button = action === 'excel' ? excel : print;
      await expect(excel).toBeEnabled();
      await expect(print).toBeEnabled();
      const download = action === 'excel' ? page.waitForEvent('download') : null;
      await button.click();
      await expect(button).toHaveText('Подготовка...');
      await expect(excel).toBeDisabled();
      await expect(print).toBeDisabled();
      release.resolve();
      lastPage.resolve();

      const sectionName = view === 'chart' ? 'Значения переменных' : 'Сеансы пользователей';
      const expected = view === 'chart' ? 'Пробный датчик' : 'Смирнов И.А.';
      if (download) {
        const path = await (await download).path();
        if (!path) throw new Error('Файл отчёта не сохранён');
        const workbook = XLSX.read(await readFile(path));
        const [section] = workbookSections(workbook, [sectionName]);
        expect(section.rows.flat().join(' ')).toContain(expected);
        if (view === 'chart') {
          expect(section.rows).toEqual([
            [expected, '0', '0', ''], ['Усилие', '2', '12.75', ''],
            ['Температура масла', '0', '0', '']
          ]);
          const illustrated = new ExcelJS.Workbook();
          await illustrated.xlsx.readFile(path);
          const sheet = illustrated.worksheets[0];
          expect(sheet.getImages()).toHaveLength(3);
          const force = sheet.getColumn(1).values.findIndex(value => value === 'Усилие');
          expect(sheet.getCell(force, 3).value).toBe(12.75);
          expect(sheet.getCell(force, 3).numFmt).toContain('" т"');
          expect(XLSX.utils.sheet_to_csv(workbook.Sheets.Отчёт)).not.toContain('Показания переменных');
        }
      } else {
        await expect.poll(async () => (await printedSections(page))
          .find(section => section.name === sectionName)?.rows.flat().join(' ')).toContain(expected);
        if (view === 'chart') {
          const html = await page.evaluate(() => (window as TestPrintWindow).reportPrintHtml!);
          const preview = await page.getByRole('button', { name: 'Открыть график · ' + expected }).locator('path').getAttribute('d');
          expect(html).toContain('d="' + preview + '"');
          expect(html).not.toContain('Показания переменных');
          expect((await printedSections(page)).find(section => section.name === sectionName)?.rows)
            .toEqual([
              [expected, '0', '0', ''], ['Усилие', '2 т', '12,75 т', ''],
              ['Температура масла', '0', '0', '']
            ]);
        }
      }
      await expect(excel).toBeEnabled();
      await expect(print).toBeEnabled();
      if (view === 'chart') {
        await page.getByRole('button', { name: 'Открыть график · Усилие' }).click();
        const rows = page.getByTestId('ReadingDetails-Table').locator('tbody tr');
        await expect(rows).toHaveCount(1);
        await expect(rows.last().getByRole('cell')).toHaveText([/00:00:02$/, '2 т', '12,75 т']);
      }
    });
  }
}

test('бар в секунду открывается после перезагрузки без ложного изменения 0 в 0', async ({ page }): Promise<void> => {
  const day = new Date(2026, 10, 24);
  await page.clock.setFixedTime(new Date(2026, 10, 24, 16));
  await page.route('**/api/reports/timeline/activity?**', route =>
    route.fulfill({
      json: {
        sessions: [], events: [], variables: [{
          id: 33, name: 'бар в секунду', unit: 'number', firstValue: 0, lastValue: 0,
          lastAt: +day - 1000, lastValueAt: +day - 1000, marks: [], changes: 0
        }]
      }
    })
  );
  await page.route('**/api/reports/timeline/history?**', route =>
    route.fulfill({
      json: {
        events: [], messages: [], actions: [], changes: [], points: [],
        deferredPoints: true, hasMore: false
      }
    })
  );
  await page.route('**/api/reports/timeline/points?**', route =>
    route.fulfill({ json: { points: [], hasMore: false } })
  );

  await page.goto('/storage?view=chart');
  for (const reload of [false, true]) {
    if (reload) await page.reload();

    const preview = page.getByRole('button', { name: 'Открыть график · бар в секунду' });
    await preview.click();
    const modal = page.getByTestId('ReadingDetails');
    await expect(modal.getByRole('img', { name: 'График показаний · бар в секунду' })).toBeVisible();
    await expect(modal.locator('dd')).toHaveText(['0', '0']);
    await expect(modal.locator('tbody tr')).toHaveCount(0);
    await modal.getByRole('button', { name: 'Закрыть', exact: true }).last().click();
    await expect(modal).toHaveCount(0);
  }
});

test('суточный график открывается в ширину страницы и восстанавливает данные после ошибки загрузки', async ({
  page
}): Promise<void> => {
  let overviewCalls = 0;
  let historyCalls = 0;
  await page.route('**/api/reports/timeline/activity?**', route => {
    overviewCalls++;
    const at = Date.parse(
      new URL(route.request().url()).searchParams.get('from')!
    );
    const variables = Array.from({ length: 24 }, (_, i) => ({
      id: i + 2,
      name: i === 0 ? 'Давление' : `Датчик ${i + 1}`,
      unit: 'number',
      lastAt: at,
      marks: i === 1 ? [[at, at]] : []
    }));

    return route.fulfill({
      status: overviewCalls === 1 ? 503 : 200,
      json: { variables, events: [], sessions: [] }
    });
  });
  await page.route('**/api/reports/timeline/history?**', route => {
    historyCalls++;
    return route.fulfill({
      status: historyCalls === 1 ? 503 : 200,
      json: {
        messages: [],
        events: [],
        actions: [],
        changes: [],
        hasMore: false
      }
    });
  });

  await page.goto('/settings/action-history');
  const standardTitle = page.getByRole('heading', {
    name: 'История действий',
    exact: true
  });
  await expect(standardTitle).toBeVisible();
  const reference = (await standardTitle.boundingBox())!;
  await page.goto('/storage');
  const reportTitle = page.getByRole('heading', {
    name: 'Отчёты',
    exact: true
  });
  const pagePosition = async (): Promise<number[]> => {
    const box = (await reportTitle.boundingBox())!;
    return [box.x, box.y, box.width];
  };
  const views = page.getByTestId('StorageJournal-ViewSwitch');
  const tableCalendar = page.locator('.reports-page__calendar');
  await expect(tableCalendar).toBeVisible();
  expect(await pagePosition()).toEqual([
    reference.x,
    reference.y,
    reference.width
  ]);
  const calendarHeight = (await tableCalendar.boundingBox())!.height;
  const calendarInset = await tableCalendar.evaluate(
    field => getComputedStyle(field).paddingInlineStart
  );
  await views.getByText('График', { exact: true }).click();
  const timeline = page.getByTestId('ReportsTimeline');
  const toolbar = page.getByTestId('ReportsToolbar');
  const header = page.getByTestId('Header');
  const expand = header.getByRole('button', {
    name: 'На весь экран',
    exact: true
  });
  await expect(expand).toBeVisible();
  await expect(toolbar.getByText('Переменные', { exact: true })).toHaveCount(0);
  await expect(toolbar.getByTestId('ReportsTimeline-Period')).toBeVisible();
  await expect(timeline.locator('.card-yui-kit')).toHaveCount(0);
  expect(await page.evaluate(() => Boolean(document.fullscreenElement))).toBe(
    false
  );
  await expect(
    toolbar.getByRole('button', { name: 'На весь экран' })
  ).toHaveCount(0);
  await expect(
    timeline.getByRole('heading', { name: 'Активность за сутки' })
  ).toHaveCount(0);
  await expect(tableCalendar).toHaveCSS('height', calendarHeight + 'px');
  await expect(tableCalendar).toHaveCSS('padding-inline-start', calendarInset);
  await expect(timeline.getByTestId('TimelineDayChart')).toHaveCSS(
    'background-color',
    'rgb(255, 255, 255)'
  );
  expect(await pagePosition()).toEqual([
    reference.x,
    reference.y,
    reference.width
  ]);
  const chart = timeline.getByTestId('TimelineDayChart');
  await expect(chart).toHaveCSS('height', '360px');
  expect((await chart.boundingBox())!.width).toBeCloseTo(
    (await timeline.boundingBox())!.width,
    0
  );
  await expect(timeline.locator('canvas')).toHaveCount(1);
  await expect(
    page
      .getByRole('status')
      .filter({ hasText: 'Не удалось загрузить график за период' })
  ).toBeVisible();
  await expect(
    page
      .getByRole('status')
      .filter({ hasText: 'Не удалось загрузить события за период' })
  ).toBeVisible();
  await expect(timeline.getByRole('alert')).toHaveCount(0);
  await expect
    .poll(() => chart.evaluate(el => el.scrollHeight > el.clientHeight), {
      timeout: 12000
    })
    .toBe(true);
  await expect(chart).toHaveCSS('height', '360px');
  await expect(timeline.getByRole('button', { name: 'Повторить' })).toHaveCount(
    0
  );

  const tables = timeline.getByRole('table');
  await expect(tables).toHaveCount(3);
  await expect(timeline.locator('th input')).toHaveCount(3);
  const reading = tables
    .nth(2)
    .getByRole('row')
    .filter({ hasText: 'Давление' });
  await expect(reading).toBeVisible({ timeout: 12_000 });
  expect(overviewCalls).toBeGreaterThan(1);
  const chartFilter = page.getByText('Показать только изменённые', { exact: true });
  await chartFilter.click();
  await expect.poll(() => chart.evaluate(el => el.scrollHeight > el.clientHeight)).toBe(false);
  await expect(reading).toBeVisible();
  await chartFilter.click();
  await expect.poll(() => chart.evaluate(el => el.scrollHeight > el.clientHeight)).toBe(true);
  await expect(reading.getByRole('cell').last()).toBeEmpty();
  await tables.nth(2).getByPlaceholder('Поиск переменной').fill('Отсутствует');
  await expect(timeline.locator('tbody tr')).toHaveCount(0);

  await expand.click();
  const root = page.locator('html');
  await expect
    .poll(() => root.evaluate(el => document.fullscreenElement === el))
    .toBe(true);
  expect(
    await root.evaluate(
      el => getComputedStyle(el, '::backdrop').backgroundColor
    )
  ).toBe('rgb(255, 255, 255)');
  await expect(chart).toHaveCSS('height', '360px');
  await expect(
    header.getByRole('button', { name: 'Выйти из полноэкранного режима' })
  ).toBeVisible();
  await views.getByText('Таблицы', { exact: true }).click();
  await expect(page.getByTestId('Reports-manual-Sessions')).toBeVisible();
  await expect(toolbar.getByTestId('TimelineToolbar')).toHaveCount(0);
  await expect(page.getByTestId('Reports-manual-Sessions')).not.toHaveClass(
    /card-yui-kit/
  );
  await expect(header.getByTestId('Header-Fullscreen')).toHaveAttribute(
    'aria-pressed',
    'false'
  );
  await expect
    .poll(() => page.evaluate(() => Boolean(document.fullscreenElement)))
    .toBe(false);
});

test('щелчок закрепляет линию и показания при движении мыши и обновлении графика', async ({
  page
}): Promise<void> => {
  await page.clock.install();
  await page.route('**/api/reports/timeline/activity?**', route =>
    route.fulfill({ json: { variables: [], events: [], sessions: [] } })
  );
  await page.route('**/api/reports/timeline/window?**', route => {
    const from = new URL(route.request().url()).searchParams.get('from')!;
    const variable = { id: 1, name: 'Давление', unit: 'number' };
    const value = new Date(from).getUTCHours();

    return route.fulfill({
      json: {
        variables: [variable],
        frames: [
          {
            recordedAt: from,
            checkpoint: true,
            changes: [{ ...variable, value }]
          }
        ],
        legacySamples: [],
        events: [],
        actions: [],
        extraEvents: 0,
        maxReadingAgeMs: 60_000
      }
    });
  });

  await page.goto('/storage');
  await page
    .getByTestId('StorageJournal-ViewSwitch')
    .getByText('График', { exact: true })
    .click();
  const timeline = page.getByTestId('ReportsTimeline');
  const clock = page
    .getByTestId('ReportsToolbar')
    .getByTestId('ReportsTimeline-Time');
  const pressure = timeline
    .getByRole('row')
    .filter({ hasText: 'Давление' })
    .getByRole('cell')
    .nth(2);
  await expect(pressure).toHaveCount(0);
  const canvas = timeline
    .getByTestId('TimelineDayChart')
    .locator('canvas')
    .first();
  const box = (await canvas.boundingBox())!;
  const firstX = Math.round(box.x + box.width * 0.31);
  const nextX = Math.round(box.x + box.width * 0.67);
  const y = Math.round(box.y + box.height * 0.45);
  const marker = (): Promise<Buffer> =>
    page.screenshot({
      clip: { x: firstX - 3, y: y - 22, width: 7, height: 45 }
    });
  await page.mouse.move(nextX, y);
  await page.mouse.move(0, 0);
  const background = await marker();

  await page.mouse.click(firstX, y);
  const pinnedMarker = timeline.locator('.waterfall__cursor_pinned');
  await expect(pinnedMarker).toBeVisible();
  const pinned = (await clock.getAttribute('datetime'))!;
  await expect(pressure).toHaveText(String(new Date(pinned).getUTCHours()));
  await page.mouse.move(nextX, y);
  await page.mouse.move(0, 0);
  await page.clock.fastForward(6_000);
  await expect(clock).toHaveAttribute('datetime', pinned);
  await expect(pressure).toHaveText(String(new Date(pinned).getUTCHours()));
  expect((await marker()).equals(background)).toBe(false);

  await page.mouse.click(nextX, y);
  await expect(clock).not.toHaveAttribute('datetime', pinned);
  const next = (await clock.getAttribute('datetime'))!;
  await expect(pressure).toHaveText(String(new Date(next).getUTCHours()));
  await page.mouse.move(firstX, y);
  await expect(clock).toHaveAttribute('datetime', next);
  await expect.poll(async () => (await marker()).equals(background)).toBe(true);

  await page.mouse.click(nextX, y);
  await page.mouse.move(firstX, y);
  await expect(clock).toHaveCount(0);
  await expect(page.getByTestId('ReportsTimeline-Period')).toBeVisible();
  await expect(pinnedMarker).toHaveCount(0);
  await canvas.focus();
  await page.keyboard.press('ArrowRight');
  await expect(clock).toHaveAttribute(
    'datetime',
    new Date(Date.parse(pinned) + 1000).toISOString()
  );
  await page.keyboard.press('Escape');
  await expect(pinnedMarker).toHaveCount(0);
});

test('shows a session emergency and an unassigned panel stop without mixing the records', async ({
  page
}): Promise<void> => {
  const createdAt = '2026-12-09T06:37:46Z';
  const fault = {
    id: 15,
    journal: 'auto',
    action: 'Операция РЦ вверх завершилась с ошибкой',
    details: {
      eventType: 'operation_error',
      error: 'Не удалось прочитать регистр 16409: Req timed out; err: Timeout'
    },
    success: false,
    isEmergency: true,
    createdAt
  };
  const panel = {
    ...fault,
    id: 16,
    action: 'Аварийный Стоп',
    success: true,
    details: { emergency: true, source: 'physical_panel' }
  };
  await page.route('**/api/journals/auto/sessions?**', route =>
    route.fulfill({
      json: {
        rows: [
          {
            id: 101,
            mode: 'auto',
            userId: 42,
            startedAt: createdAt,
            endedAt: createdAt,
            closedReason: 'left',
            user: {
              id: 42,
              initial: 'Администратор Администратор Администратор',
              login: 'Admin.A.A'
            },
            cycleNames: ['Первый цикл', 'Второй цикл'],
            chartRuns: [{ id: 1, cycleId: 6, cycleName: 'Первый цикл' }],
            lastEmergency: fault
          }
        ],
        count: 1
      }
    })
  );
  await page.route('**/api/journals/auto?**', route =>
    route.fulfill({ json: { rows: [panel], count: 1 } })
  );
  await page.route('**/api/journals/auto/sessions/101/events?**', route =>
    route.fulfill({ json: { rows: [fault], count: 1 } })
  );
  await page.goto('/storage');
  await page.getByTestId('StorageJournal-ModeSwitch-Item1').click();
  await expect(
    page.getByRole('columnheader', { name: 'Название цикла', exact: true })
  ).toBeVisible();
  const session = page.getByTestId('Reports-auto-Session-101');
  await expect(session).toContainText('Завершён с аварией');
  await expect(
    session.getByRole('cell', { name: 'Admin.A.A', exact: true })
  ).toBeVisible();
  await expect(
    session.getByRole('cell', { name: 'Первый цикл, Второй цикл', exact: true })
  ).toBeVisible();
  await page.route('**/automatic-chart-history/sessions/101/export', route =>
    route.fulfill({ contentType: 'application/octet-stream', body: 'fixture' })
  );
  const download = page.waitForEvent('download');
  await session.getByRole('button', { name: 'Скачать Excel' }).click();
  await download;
  await expect(
    session.getByRole('button', { name: /Подробности сеанса/ })
  ).toHaveAttribute('aria-expanded', 'false');
  await session
    .getByRole('button', { name: /^Подробности сеанса/ })
    .press('Enter');
  const details = page.locator('.reports-page__session-details');
  await expect(details).toContainText('Последняя авария сеанса');
  await expect(details).toContainText('16409: контроллер не прислал ответ');
  await expect(
    details.getByText('Авария', { exact: true }).last()
  ).toBeVisible();
  await expect(details).not.toContainText('С пульта');
  await page.getByText('Аварии вне сеансов (1)').click();
  await expect(page.locator('.reports-page__unassigned')).toContainText(
    'Аварийный Стоп. С пульта'
  );
});

test('табличный отчёт печатает сеансы без запроса системных аварий', async ({ page }): Promise<void> => {
  let status = 503;
  let monitoringRequests = 0;
  await page.route('**/api/system-messages/monitoring?**', route => {
    monitoringRequests++;
    return route.fulfill({ status: 503, json: {} });
  });
  const firstLoad = Promise.withResolvers<void>();
  await page.route('**/api/journals/manual/sessions?**', async route => {
    await firstLoad.promise;
    await route.fulfill({ status, json: { rows: [], count: 0 } });
  });
  const print = page.getByTestId('Reports-Print');
  const retry = page.getByRole('button', { name: 'Повторить загрузку' });
  await page.goto('/storage?view=tables');
  await print.click();
  await expect(print).toHaveText('Подготовка...');
  firstLoad.resolve();
  await expect(retry).toBeVisible();
  await expect(print).toHaveText('Печать');
  expect(await printedSections(page)).toEqual([]);
  await expect(print).toBeDisabled();

  status = 200;
  await retry.click();
  await expect(print).toBeEnabled();
  await print.click();
  await expect.poll(async () => (await printedSections(page)).map(section => section.name))
    .toEqual(['Сеансы пользователей']);
  const download = page.waitForEvent('download');
  await page.getByTestId('Reports-ExportExcel').click();
  const file = await (await download).path();
  if (!file) throw new Error('Файл отчёта не сохранён');
  const workbook = XLSX.read(await readFile(file));
  const sheet = XLSX.utils.sheet_to_csv(workbook.Sheets.Отчёт);
  expect(sheet).toContain('Сеансы пользователей');
  expect(sheet).not.toContain('Системные аварии без привязки к сеансу');
  expect(monitoringRequests).toBe(0);
});

test('старый сервер: ищет аварии вне сеансов и на следующих страницах', async ({ page }): Promise<void> => {
  let pages = 0;
  await page.route('**/api/journals/manual?**', async route => {
    const params = new URL(route.request().url()).searchParams;
    if (!params.has('unassignedEmergencies')) return route.fallback();

    pages++;
    const firstPage = params.get('page') === '1';
    const rows = firstPage ? records('manual', 1).slice(0, 50).map(event => ({
      ...event, isEmergency: true, action: 'Авария внутри сеанса'
    })) : [{ ...records('manual', 1)[0], id: 51, isEmergency: true, sessionId: null, action: 'Отдельная авария' }];
    await route.fulfill({ json: { rows, count: 51, limit: 50 } });
  });
  await page.goto('/storage?view=tables');
  const section = page.locator('details').filter({ hasText: 'Аварии вне сеансов' });
  await section.locator('summary').click();
  await expect(section.locator('li')).toHaveCount(0);
  await section.getByRole('button', { name: 'Показать ещё' }).click();
  await expect(section.locator('li')).toHaveCount(1);
  await expect(section).toContainText('Отдельная авария');
  await expect(section).not.toContainText('Авария внутри сеанса');
  expect(pages).toBeGreaterThanOrEqual(2);
});

test('старый сервер: показывает и экспортирует доступные события за минуту', async ({ page }): Promise<void> => {
  await page.route('**/api/reports/timeline/history?**', route => route.fulfill({
    status: 404, json: { message: 'Not found' }
  }));
  await page.route('**/api/reports/timeline/activity?**', route => route.fulfill({
    json: { from: new Date().toISOString(), variables: [], sessions: [], events: [] }
  }));
  await page.route('**/api/reports/timeline/window?**', route => route.fulfill({
    json: { alarms: [{ source: 'system', id: 'test', createdAt: new Date().toISOString(), title: 'Потеря связи', description: 'Канал 2' }],
      variables: [], frames: [], legacySamples: [], events: [], actions: [], extraEvents: 0, maxReadingAgeMs: 15000 }
  }));
  await page.goto('/storage?view=chart');
  await expect(page.getByRole('heading', { name: /События за минуту/ })).toBeVisible();
  await expect(page.getByTestId('ReportsTimeline')).toContainText('Потеря связи · Канал 2');
  await expect(page.getByTestId('Reports-ExportExcel')).toBeEnabled();
});

for (const mode of ['manual', 'auto'] as const) {
  test(`reports ${mode}: selected row, all its events in Excel, and displayed events in print`, async ({
    page
  }): Promise<void> => {
    await page.setViewportSize({ width: 375, height: 900 });
    await page.goto('/storage');

    await page
      .getByTestId(
        mode === 'auto'
          ? 'StorageJournal-ModeSwitch-Item1'
          : 'StorageJournal-ModeSwitch-Item0'
      )
      .click();

    const session = page.getByTestId(`Reports-${mode}-Session-101`);
    const open = session.getByRole('button', { name: /Подробности сеанса/ });
    await expect(
      page.getByRole('columnheader', { name: 'Режим', exact: true })
    ).toHaveCount(0);
    await expect(
      page.getByRole('columnheader', { name: 'Название цикла' })
    ).toHaveCount(mode === 'auto' ? 1 : 0);
    await expect(
      page.getByTestId('StorageJournal-ModeSwitch').getByRole('listitem')
    ).toHaveText(['Ручной режим', 'Автоматический режим']);
    await expect(
      page.locator('.reports-page__filter + .reports-page__mode-switch')
    ).toHaveAttribute('data-testid', 'StorageJournal-ViewSwitch');
    await expect(
      page.getByRole('columnheader', { name: 'Подробности' })
    ).toHaveCount(0);
    await open.hover();
    const hoverColor = await session.evaluate(async (row): Promise<string> => {
      await Promise.all(
        row.getAnimations().map(animation => animation.finished)
      );

      return getComputedStyle(row).backgroundColor;
    });

    await session.getByText('Смирнов И.А.').click();
    await page.mouse.move(0, 0);
    await expect(session).toHaveCSS('background-color', hoverColor);
    const hide = session.getByRole('button', { name: /Подробности сеанса/ });
    await expect(hide).toHaveAttribute('aria-expanded', 'true');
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
      'Выбранный сеанс',
      'События сеанса'
    ]);

    expect(sections[0].rows).toHaveLength(1);
    expect(sections[0].columns.includes('Название цикла')).toBe(
      mode === 'auto'
    );
    expect(sections[0].rows[0]).toContain('Смирнов И.А.');
    if (mode === 'auto')
      expect(sections[0].rows[0]).toContain('Первый цикл, Второй цикл');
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

    const readingCells = await details.locator('.timeline__readings tbody tr').evaluateAll(rows =>
      rows.map(row => [...row.querySelectorAll('td')].slice(0, 3).map(cell => cell.textContent?.trim())));
    expect(printed).toHaveLength(readingCells.length ? 3 : 2);
    if (readingCells.length) {
      expect(printed[2].name).toBe('Значения переменных');
      expect(printed[2].rows.map(row => row.slice(0, 3))).toEqual(readingCells);
      expect(workbookSections(workbook, ['Значения переменных'])[0].rows).toHaveLength(readingCells.length);
    }
    expect(printed[0].name).toBe('Сеансы пользователей');
    expect(printed[0].rows).toEqual(sections[0].rows);
    expect(printed[1].name).toContain('События сеанса · Смирнов И.А.');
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
  await page.route('**/api/journals/manual/sessions?**', async route => {
    const rows = Array.from({ length: 14 }, (_, index) => ({
      id: 101 + index,
      mode: 'manual',
      userId: 42,
      user: { id: 42, initial: 'Смирнов Иван Андреевич', login: 'operator42' },
      startedAt: '2026-11-20T08:00:00.000Z',
      endedAt: '2026-11-20T08:10:00.000Z',
      closedReason: 'left'
    }));

    await route.fulfill({ json: { rows, count: rows.length } });
  });
  await page.goto('/storage');
  const report = page.getByTestId('StorageJournalPage');
  const session = page.getByTestId('Reports-manual-Session-107');
  const open = session.getByRole('button', { name: /Подробности сеанса/ });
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
    report.getByRole('heading', { name: /События сеанса.*Смирнов И/ })
  ).toBeVisible();
  await expect(separator).toHaveCSS('border-top-color', 'rgb(231, 231, 231)');
  const hide = session.getByRole('button', { name: /Подробности сеанса/ });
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

    const readingsBox = (await report.locator('.reports-page__session-readings .timeline__table').boundingBox())!;
    const eventsBox = (await report.locator('.reports-page__session-events > .reports-page__table-wrapper').boundingBox())!;
    if (viewport.width >= 1056) {
      expect(readingsBox.x).toBeGreaterThanOrEqual(eventsBox.x + eventsBox.width);
      expect(Math.abs(readingsBox.y - eventsBox.y)).toBeLessThanOrEqual(1);
    } else {
      expect(readingsBox.y).toBeGreaterThan(eventsBox.y + eventsBox.height);
      expect(layout.pageHeight).toBeGreaterThan(viewport.height);
    }
    expect(layout.pageWidth).toBeLessThanOrEqual(viewport.width);
    expect((await sessions.boundingBox())!.height).toBeGreaterThan(200);
    expect((await events.boundingBox())!.height).toBeGreaterThan(220);
  }

  const print = report.getByTestId('ReportsToolbar').getByTestId('Reports-Print');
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
  await page.route('**/api/users/list/report', async route => {
    await route.fulfill({
      json: [
        {
          id: 42,
          login: 'Оператор фильтра',
          initial: 'Иванов Степан Сергеевич',
          serviceNumber: 'filter-42',
          ban: false
        }
      ]
    });
  });
  const included = records('manual', 42).map(record => ({
    ...record,
    user: { id: 42, initial: 'Иванов Степан Сергеевич' }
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
              user: { id: 42, initial: 'Иванов Степан Сергеевич' }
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
  await page.getByTestId('StorageJournal-ModeSwitch-Item0').click();
  await expect(page.getByTestId('Reports-manual-Session-101')).toBeVisible();
  await page.getByText('Все пользователи', { exact: true }).click();
  await page
    .locator('.filter__options:visible')
    .getByText('Иванов С.С.', { exact: true })
    .click();
  await page
    .getByTestId(
      'StorageJournal-DateRange-DataPickerRange-Component-Start-Choose-HeaderBtn-Trigger'
    )
    .click();
  await page
    .getByTestId(
      'StorageJournal-DateRange-DataPickerRange-Component-Start-Component'
    )
    .getByRole('gridcell', { name: 'November 20th, 2026' })
    .click();
  await page
    .getByTestId(
      'StorageJournal-DateRange-DataPickerRange-Component-End-Component'
    )
    .getByRole('gridcell', { name: 'November 22nd, 2026' })
    .click();
  await page
    .getByTestId('StorageJournal-DateRange-DataPickerRange-Save')
    .click();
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
  await page.getByTestId('Reports-manual-Session-101').click();
  const downloadPromise = page.waitForEvent('download');

  await page.getByTestId('Reports-ExportExcel').click();
  const downloadedPath = await (await downloadPromise).path();
  const workbook = XLSX.read(await readFile(downloadedPath!), {
    type: 'buffer'
  });
  const sections = workbookSections(workbook, [
    'Выбранный сеанс',
    'События сеанса'
  ]);
  const fileText = XLSX.utils.sheet_to_csv(workbook.Sheets.Отчёт);

  expect(sections[1].rows).toHaveLength(215);
  expect(fileText).not.toContain('Чужой пользователь вне выборки');
  expect(fileText).not.toContain('Старая дата вне выборки');
  expect(fileText).toContain('Пользователь: Иванов С.С.');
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
    { ...sample, id: 102, mode: 'manual', endedAt: '2026-11-20T08:10:00.000Z' },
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
  await page.route('**/api/journals/manual/sessions?**', async route => {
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
  await expect(
    page.getByRole('columnheader', { name: 'Название цикла' })
  ).toHaveCount(0);
  await expect(page.getByTestId('Reports-manual-Session-101')).toContainText(
    'Активный'
  );
  await expect(page.getByTestId('Reports-manual-Session-102')).toContainText(
    'Завершён'
  );
  const download = page.waitForEvent('download');
  await page.getByTestId('Reports-ExportExcel').click();
  const file = await (await download).path();
  const workbook = XLSX.read(await readFile(file!), { type: 'buffer' });
  const [sessions] = workbookSections(workbook, ['Сеансы пользователей']);

  expect(sessions.rows).toHaveLength(52);
  expect(sessions.columns).not.toContain('Режим');
  expect(XLSX.utils.sheet_to_csv(workbook.Sheets.Отчёт)).not.toContain(
    'События сеанса'
  );
  await page.getByTestId('Reports-Print').click();
  await expect
    .poll(() => printedSections(page))
    .toEqual([{ ...sessions, rows: sessions.rows.slice(0, 50) }]);
  expect(
    journalRequests.filter(path => path === '/api/journals/manual')
  ).toHaveLength(2);
  expect(
    journalRequests.filter(path => path !== '/api/journals/manual')
  ).toEqual(['/api/journals/manual/sessions', '/api/journals/manual/sessions']);
});

test('a failed second page shows a notification and never downloads a partial report', async ({
  page
}): Promise<void> => {
  await page.goto('/storage');
  await page.getByTestId('StorageJournal-ModeSwitch-Item0').click();
  await page.getByTestId('Reports-manual-Session-101').click();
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

test('график показывает все сеансы и переменные периода и приближает выбранный сеанс', async ({
  page
}): Promise<void> => {
  const day = new Date();
  day.setHours(0, 0, 0, 0);
  const start = +day + 120_000;
  const end = start + 12_000;
  const variable = { id: 91, name: 'Давление', unit: 'number' };
  const flag = { id: 92, name: 'Готовность', unit: 'flag' };
  const system = { ...flag, isSystem: true };
  const missing = { id: 93, name: 'Датчик', unit: 'number' };
  const historical = {
    id: 94,
    name: 'Архивная переменная',
    unit: 'number',
    isSystem: true
  };
  const catalogueResponse = Promise.withResolvers<void>();

  await page.route('**/api/variables', async route => {
    await catalogueResponse.promise;

    await route.fulfill({
      json: [
        {
          id: 95,
          name: 'Температура масла',
          measurementUnit: 'number',
          registerAddress: 102
        }
      ]
    });
  });
  let zoomed = false;
  await page.route('**/api/reports/timeline/activity?**', route => {
    const q = new URL(route.request().url()).searchParams;
    zoomed =
      Date.parse(q.get('from')!) === start &&
      Date.parse(q.get('to')!) === end + 1;
    return route.fulfill({
      json: {
        variables: [
          {
            ...historical,
            lastAt: start + 1000,
            marks: [],
            firstValue: 1,
            lastValue: 1,
            lastValueAt: start + 1000
          },
          {
            ...system,
            lastAt: start,
            marks: [],
            firstValue: 0,
            lastValue: 0,
            lastValueAt: start
          },
          {
            ...missing,
            lastAt: end - 2,
            marks: [],
            firstValue: 17,
            lastValue: 17,
            lastValueAt: start
          },
          {
            ...variable,
            firstValue: 4,
            lastValue: 0,
            lastValueAt: end - 1,
            changes: 1,
            lastAt: end - 1,
            marks: [[start + 1000, start + 1000]]
          }
        ],
        sessions: [
          {
            id: 44,
            name: 'operator42',
            initial: 'Смирнов Иван Андреевич',
            mode: 'manual',
            startedAt: new Date(start).toISOString(),
            endedAt: new Date(end).toISOString()
          }
        ],
        events: [[start, start]]
      }
    });
  });
  await page.route('**/api/reports/timeline/window?**', route => {
    const from = new URL(route.request().url()).searchParams.get('from');
    return route.fulfill({
      json: {
        variables: [variable, system, missing],
        frames: [
          {
            recordedAt: new Date(Date.parse(from!) - 3_600_000).toISOString(),
            checkpoint: true,
            changes: [{ ...missing, value: 17 }]
          },
          {
            recordedAt: from,
            checkpoint: true,
            changes: [
              { ...variable, value: 0 },
              { ...flag, value: 0 },
              { ...missing, value: null }
            ]
          }
        ],
        legacySamples: [],
        events: [],
        actions: [],
        extraEvents: 0,
        maxReadingAgeMs: 60001
      }
    });
  });
  await page.goto('/storage?view=network');
  await expect(page).toHaveURL(/view=chart/);
  await expect(
    page.getByTestId('StorageJournal-ViewSwitch').getByText('Монитор')
  ).toHaveCount(0);
  const tables = page.getByTestId('ReportsTimeline').getByRole('table');
  const values = tables.nth(2);
  const loader = values.getByTestId('TimelineReadingsLoader');

  await expect(tables.nth(0)).toContainText('Смирнов И.А.');
  await expect(loader).toBeVisible();
  await expect(values).not.toContainText(variable.name);
  catalogueResponse.resolve();
  await expect(loader).toHaveCount(0);
  await expect(values.locator('tbody tr td:first-child')).toHaveText([
    variable.name, historical.name, flag.name, missing.name, 'Температура масла'
  ]);

  const unmeasured = values
    .getByRole('row')
    .filter({ hasText: 'Температура масла' });
  await expect(unmeasured.getByRole('cell')).toHaveText(['Температура масла', '0', '0', '']);
  await page.getByTestId('TimelineChangedOnly').click();
  await expect(unmeasured).toHaveCount(0);
  await page.getByTestId('TimelineChangedOnly').click();
  await expect(
    values
      .getByRole('row')
      .filter({ hasText: 'Готовность' })
      .getByRole('cell')
      .nth(2)
  ).toHaveText('0');
  await expect(
    values
      .getByRole('row')
      .filter({ hasText: 'Датчик' })
      .getByRole('cell')
      .nth(2)
  ).toHaveText('17');
  await expect(
    values.getByRole('row').filter({ hasText: 'Архивная переменная' })
  ).toBeVisible();
  const showSystem = page.getByTestId('TimelineShowSystem');
  await expect(showSystem).toBeChecked();
  await page.getByText('Системные', { exact: true }).click();
  await expect(showSystem).not.toBeChecked();
  await expect(values.getByText('Готовность', { exact: true })).toHaveCount(0);
  await expect(
    values.getByText('Архивная переменная', { exact: true })
  ).toHaveCount(0);
  await expect(values.getByText('Датчик', { exact: true })).toBeVisible();
  await values.getByPlaceholder('Поиск переменной').fill('готовность');
  await expect(values.locator('tbody tr')).toHaveCount(0);
  await page.getByText('Системные', { exact: true }).click();
  await expect(values.locator('tbody tr')).toHaveCount(1);
  await expect(values.locator('tbody tr').getByRole('cell').nth(2)).toHaveText(
    '0'
  );
  await values.getByPlaceholder('Поиск переменной').fill('');
  await tables
    .nth(0)
    .getByRole('button', { name: /^Ручной · Смирнов/ })
    .click();
  await expect.poll(() => zoomed).toBe(true);
  await expect(page.getByTestId('ReportsTimeline-Period')).toContainText(
    ' до '
  );
  await expect(page.getByTestId('ReportsTimeline-Time')).toHaveCount(0);
  await expect(
    values
      .getByRole('row')
      .filter({ hasText: 'Давление' })
      .getByRole('cell')
      .nth(2)
  ).toHaveText('0');
  await page.getByTestId('TimelineDayChart').locator('canvas').dblclick();
  await expect.poll(() => zoomed).toBe(false);
});

test('период общий для таблиц и графика, последний вид восстанавливается при входе', async ({
  page
}): Promise<void> => {
  await page.clock.setFixedTime(new Date('2026-11-24T12:00:00'));
  const requests: URLSearchParams[] = [];
  const start = new Date(2026, 10, 20);
  const stop = new Date(2026, 10, 23);
  await page.route('**/api/reports/timeline/activity?**', route => {
    const params = new URL(route.request().url()).searchParams;
    requests.push(params);
    return route.fulfill({
      json: {
        from: params.get('from') ?? start.toISOString(),
        variables: [],
        events: [],
        sessions: [
          {
            id: 45,
            name: 'Оператор периода',
            mode: 'auto',
            startedAt: new Date(2026, 10, 20, 23).toISOString(),
            endedAt: new Date(2026, 10, 21, 1).toISOString()
          }
        ]
      }
    });
  });
  await page.goto('/storage?view=chart');
  const timeline = page.getByTestId('ReportsTimeline');
  const views = page.getByTestId('StorageJournal-ViewSwitch');
  const calendar = 'StorageJournal-DateRange-DataPickerRange-';
  await expect(page.getByTestId('StorageJournal-ModeSwitch')).toHaveCount(0);
  await expect.poll(() => requests.at(-1)?.has('mode')).toBe(false);
  await page
    .getByTestId(calendar + 'Component-Start-Choose-HeaderBtn-Trigger')
    .click();
  await page
    .getByTestId(calendar + 'Component-Start-Component')
    .getByRole('gridcell', { name: 'November 20th, 2026' })
    .click();
  await page
    .getByTestId(calendar + 'Component-End-Component')
    .getByRole('gridcell', { name: 'November 22nd, 2026' })
    .click();
  await page.getByTestId(calendar + 'Save').click();
  await expect
    .poll(() => requests.at(-1)?.get('from'))
    .toBe(start.toISOString());
  await expect.poll(() => requests.at(-1)?.get('to')).toBe(stop.toISOString());
  await expect(page.getByTestId('ReportsTimeline-Period')).toHaveText(
    'Период с 20.11.2026 по 22.11.2026'
  );
  await expect(timeline.getByRole('slider')).toHaveCount(0);
  const sessions = timeline.getByRole('table').nth(0);
  await expect(sessions.getByRole('columnheader')).toHaveText([
    'Пользователь',
    'Тип сеанса',
    'Время'
  ]);
  const row = sessions.getByRole('row').filter({ hasText: 'Оператор периода' });
  await expect(row.getByRole('cell').nth(1)).toHaveText('Автоматический');
  await expect(row.getByRole('cell').nth(2)).toHaveText('23:00:00 / 01:00:00');
  const tableRequest = page.waitForRequest(
    req =>
      req.url().includes('/journals/manual/sessions?') &&
      new URL(req.url()).searchParams.get('dateFrom') === start.toISOString()
  );
  await views.getByText('Таблицы', { exact: true }).click();
  expect(new URL((await tableRequest).url()).searchParams.get('dateTo')).toBe(
    new Date(+stop - 1).toISOString()
  );
  await views.getByText('График', { exact: true }).click();
  await expect(timeline).toBeVisible();
  await page.goto('/settings');
  await page.goto('/storage');
  await expect(timeline).toBeVisible();
  await views.getByText('Таблицы', { exact: true }).click();
  await expect(timeline).toHaveCount(0);
  await page.goto('/storage');
  await expect(page.getByTestId('Reports-manual-Sessions')).toBeVisible();
  await expect(timeline).toHaveCount(0);
});

test('выделение сохраняется на исходной шкале при перетаскивании в обе стороны', async ({
  page
}): Promise<void> => {
  await page.clock.setFixedTime(new Date(2026, 10, 24, 18));
  const ranges: number[][] = [];
  const day = new Date(2026, 10, 24).getTime();
  let finalPage = Promise.withResolvers<void>();
  const changes = [4, 8, 15].map(hour => ({
    name: 'Давление',
    variableId: 1,
    previous: hour - 1,
    value: hour,
    at: new Date(day + hour * 3_600_000).toISOString()
  }));
  await page.route('**/api/reports/timeline/history?**', async route => {
    const query = new URL(route.request().url()).searchParams;
    const from = Date.parse(query.get('from')!);
    const to = Date.parse(query.get('to')!);
    const inRange = changes.filter(change => Date.parse(change.at) >= from && Date.parse(change.at) < to);
    const paginated = from > day && to - from > 60_000;
    const firstPage = query.get('page') === '1';
    if (paginated && !firstPage) await finalPage.promise;

    return route.fulfill({
      json: {
        changes: inRange,
        messages: (paginated ? (firstPage ? inRange.slice(0, 1) : inRange.slice(1)) : inRange)
          .map(change => ({ source: 'system', id: change.value, createdAt: change.at,
            title: 'Давление · ' + change.previous + ' → ' + change.value, severity: 'info' })),
        actions: [],
        events: [],
        hasMore: paginated && firstPage
      }
    });
  });
  await page.route('**/api/reports/timeline/activity?**', route => {
    const params = new URL(route.request().url()).searchParams;
    const from = params.get('from')!;
    ranges.push([Date.parse(from), Date.parse(params.get('to')!)]);
    return route.fulfill({
      json: { from, sessions: [], variables: [], events: [] }
    });
  });
  await page.goto('/storage?view=chart');
  const chart = page.getByTestId('TimelineDayChart').locator('canvas');
  const selection = page.getByTestId('TimelineSelection');
  const reset = page.getByRole('button', { name: 'Весь период' });
  await expect(chart).toBeVisible();
  await expect.poll(() => ranges.length).toBeGreaterThan(0);
  const full = ranges[0];
  const rows = page
    .getByTestId('ReportsTimeline')
    .getByRole('table')
    .nth(1)
    .locator('tbody tr');
  await expect(rows).toHaveCount(3);
  const bounds = (await chart.boundingBox())!;
  const y = bounds.y + 13;
  const x1 = Math.round(bounds.x + bounds.width * 0.35);
  const x2 = Math.round(bounds.x + bounds.width * 0.72);
  const x3 = Math.round(bounds.x + bounds.width * 0.55);
  const x4 = Math.round(bounds.x + bounds.width * 0.22);

  await page.mouse.click(x1, y);
  await expect(page.locator('.waterfall__cursor_pinned')).toBeVisible();
  const chartImage = (): Promise<string> =>
    chart.evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());
  const fullImage = await chartImage();
  const expectSelection = async (start: number, end: number): Promise<void> => {
    await expect(selection).toBeVisible();
    const area = (await selection.boundingBox())!;
    expect(Math.abs(area.x - Math.min(start, end))).toBeLessThan(1);
    expect(Math.abs(area.width - Math.abs(end - start))).toBeLessThan(1);
  };
  await expect(
    page.getByRole('button', { name: 'Снять фиксацию' })
  ).toHaveCount(0);
  await expect(reset).toHaveCount(0);
  const drag = async (from: number, to: number): Promise<void> => {
    await page.mouse.move(from, y);
    await page.mouse.down();
    await page.mouse.move(to, y, { steps: 5 });
    await expect(selection).toBeVisible();
  };

  await drag(x1, x2);
  await page.keyboard.press('Escape');
  await expect(selection).toHaveCount(0);
  await page.mouse.up();
  await expect(reset).toHaveCount(0);

  await drag(x1, x2);
  await page.mouse.up();
  await expectSelection(x1, x2);
  const excel = page.getByTestId('Reports-ExportExcel');
  const print = page.getByTestId('Reports-Print');
  const download = page.waitForEvent('download');
  await excel.click();
  await expect(excel).toHaveText('Подготовка...');
  await expect(print).toBeDisabled();
  finalPage.resolve();
  const file = await (await download).path();
  if (!file) throw new Error('Файл отчёта не сохранён');

  const workbook = XLSX.read(await readFile(file));
  const [exported] = workbookSections(workbook, ['События']);
  expect(workbook.Sheets.Отчёт.A2.v).toBe(await page.getByTestId('ReportsTimeline-Period').innerText());
  expect(exported.rows.map(row => row[2])).toEqual(['Давление · 7 → 8', 'Давление · 14 → 15']);
  await expect(rows).toHaveCount(2);
  await expect(rows.first()).toContainText('7 → 8');
  await expect(rows.last()).toContainText('14 → 15');
  expect(await chartImage()).toBe(fullImage);

  await drag(x3, x4);
  await page.keyboard.press('Escape');
  await page.mouse.up();
  await expectSelection(x1, x2);

  finalPage = Promise.withResolvers<void>();
  await drag(x3, x4);
  await page.mouse.up();
  await expectSelection(x3, x4);
  const period = await page.getByTestId('ReportsTimeline-Period').innerText();
  await print.click();
  await expect(print).toHaveText('Подготовка...');
  finalPage.resolve();
  await expect.poll(() => page.evaluate(() => (window as TestPrintWindow).reportPrintHtml)).toContain(period);
  const printed = (await printedSections(page)).find(section => section.name === 'События');
  expect(printed?.rows.map(row => row[2])).toEqual(['Давление · 3 → 4', 'Давление · 7 → 8']);
  expect(await chartImage()).toBe(fullImage);
  await page.mouse.dblclick(x2, y);
  await expect(selection).toHaveCount(0);
  expect(await chartImage()).toBe(fullImage);
  await expect(rows).toHaveCount(3);
  expect(ranges.some(([from, to]) => from > full[0] && to < full[1])).toBe(
    true
  );
  await expect(reset).toHaveCount(0);
});

test('клик в 09:10 показывает режимы и события этой минуты и все переменные', async ({
  page
}): Promise<void> => {
  await page.setViewportSize({ width: 2000, height: 900 });
  const day = new Date(2026, 10, 24);
  await page.clock.setFixedTime(new Date(2026, 10, 24, 23, 55));
  const hour = 3_600_000;
  const at = (offset: number): string => new Date(+day + offset).toISOString();
  const session = (
    id: number,
    from: number,
    to: number | null,
    mode = 'manual'
  ) => ({
    id,
    mode,
    name: 'Admin.A.A',
    startedAt: at(from),
    endedAt: to === null ? null : at(to)
  });
  const noon = 12 * hour;
  const minute = 9 * hour + 10 * 60_000;
  const overviewResponse = Promise.withResolvers<void>();
  const rangeResponse = Promise.withResolvers<void>();
  const pointResponse = Promise.withResolvers<void>();
  const pressure = { id: 21, name: 'Давление', unit: 'number' };
  const temperature = { id: 22, name: 'Температура масла', unit: 'number' };
  const sessions = [
    session(1, -hour, 0),
    session(2, hour, 2 * hour),
    session(3, 9 * hour, 10 * hour),
    session(7, 9 * hour, minute),
    session(8, minute + 60_000, 10 * hour),
    session(4, 11 * hour, 14 * hour),
    session(5, 11 * hour, noon),
    session(308, noon, noon + 15_000, 'login'),
    session(6, noon + 60_000, null)
  ];
  await page.route('**/api/reports/timeline/history?**', route =>
    route.fulfill({ json: {
      events: [], messages: [], actions: [], points: [], hasMore: false,
      changes: [-1, 0, 59_999, 60_000].map((offset, index) => ({
        variableId: pressure.id, name: pressure.name,
        previous: index, value: index + 1, at: at(minute + offset)
      }))
    } })
  );
  await page.route('**/api/variables', route =>
    route.fulfill({ json: [pressure, temperature] })
  );
  await page.route('**/api/reports/timeline/activity?**', async route => {
    const from = new URL(route.request().url()).searchParams.get('from');
    const isRange = Date.parse(from!) > +day;

    await (isRange ? rangeResponse : overviewResponse).promise;

    return route.fulfill({
      json: {
        from,
        sessions,
        variables: [
          { ...pressure, firstValue: 0, lastValue: 0, lastAt: +day, lastValueAt: +day, marks: [] },
          {
            ...temperature,
            firstValue: 0,
            lastValue: 0,
            lastAt: +day + noon + 1000,
            lastValueAt: +day + noon + 1000,
            changes: 2,
            marks: [[+day + noon, +day + noon + 1000]]
          }
        ],
        events: []
      }
    });
  });
  await page.route('**/api/reports/timeline/window?**', async route => {
    await pointResponse.promise;
    return route.fulfill({
      json: {
        variables: [pressure, temperature],
        frames: [
          { recordedAt: at(minute), checkpoint: true, changes: [{ ...pressure, value: 12 }] },
          { recordedAt: at(minute + 59_999), checkpoint: false, changes: [{ ...pressure, value: 18 }] }
        ],
        legacySamples: [],
        events: [],
        actions: [],
        extraEvents: 0,
        maxReadingAgeMs: 60_000
      }
    });
  });
  await page.goto('/storage?view=chart');
  const timeline = page.getByTestId('ReportsTimeline');
  const table = timeline.getByRole('table').nth(0);
  const rows = table.locator('tbody tr');
  const heading = timeline.getByRole('heading', {
    name: 'Рабочие режимы',
    exact: true
  });
  const highlightedRows = table.locator('tbody tr.table-row_active');
  const valuesTable = timeline.getByRole('table').nth(2);
  const loader = valuesTable.getByTestId('TimelineReadingsLoader');
  const names = valuesTable.locator('tbody tr td:first-child');
  const pressureRow = valuesTable.getByRole('row').filter({ hasText: pressure.name });

  await expect(loader).toBeVisible();
  await expect(valuesTable.getByRole('columnheader', { name: 'Было' })).toBeVisible();
  await expect(pressureRow).toHaveCount(0);
  overviewResponse.resolve();
  await expect(loader).toHaveCount(0);
  await expect(names).toHaveText([temperature.name, pressure.name]);
  await page.getByTestId('TimelineChangedOnly').click();
  await expect(names).toHaveText([temperature.name]);
  await page.getByTestId('TimelineChangedOnly').click();
  await expect(names).toHaveText([temperature.name, pressure.name]);
  await expect(rows).toHaveCount(7);
  await expect(heading).toBeVisible();
  await expect(highlightedRows).toHaveCount(0);
  const canvas = timeline.locator('canvas');
  const box = (await canvas.boundingBox())!;
  const y = box.y + 12;
  const x = (fraction: number): number => box.x + box.width * fraction;
  await page.mouse.move(x(0.32), y);
  await page.mouse.down();
  await page.mouse.move(x(0.75), y, { steps: 4 });
  await page.mouse.up();
  await expect(rows).toHaveCount(6);
  await expect(loader).toBeVisible();
  await expect(pressureRow).toHaveCount(0);
  await expect(valuesTable).not.toContainText('Нет замера');
  rangeResponse.resolve();
  await expect(loader).toHaveCount(0);
  await expect(names).toHaveText([temperature.name, pressure.name]);
  await expect(pressureRow.getByRole('cell')).toHaveText([pressure.name, '0', '0', '']);
  await expect(heading).toBeVisible();
  await expect(highlightedRows).toHaveCount(0);
  await expect(
    table.getByText('01:00:00 / 02:00:00', { exact: true })
  ).toHaveCount(0);
  const gutter = Math.min(146, Math.max(88, Math.round(box.width * 0.11)));
  const pointX = box.x + gutter + (box.width - gutter - 5) * (minute + 30_000) / (24 * hour);
  const minuteRequest = page.waitForRequest(request => {
    const url = new URL(request.url());

    return url.pathname.endsWith('/timeline/history') &&
      url.searchParams.get('from') === at(minute) &&
      url.searchParams.get('to') === at(minute + 60_000);
  });
  await page.mouse.click(pointX, y);
  await minuteRequest;
  await expect(loader).toBeVisible();
  await expect(pressureRow).toHaveCount(0);
  await expect(valuesTable).not.toContainText('Нет замера');
  pointResponse.resolve();
  await expect(loader).toHaveCount(0);
  await expect(names).toHaveText([pressure.name, temperature.name]);
  await expect(page.getByTestId('ReportsTimeline-Time')).toContainText('09:10:');
  await expect(rows).toHaveCount(1);
  await expect(heading).toBeVisible();
  await expect(highlightedRows).toHaveCount(0);
  await expect(
    table.getByText('09:00:00 / 10:00:00', { exact: true })
  ).toBeVisible();
  const events = timeline.getByRole('table').nth(1).locator('tbody tr');
  await expect(events).toHaveCount(2);
  await expect(events.first().locator('time')).toHaveText(/09:10:00$/);
  await expect(events.last().locator('time')).toHaveText(/09:10:59$/);
  const readings = timeline.getByRole('table').nth(2).locator('tbody tr');
  await expect(readings).toHaveCount(2);
  await expect(readings.filter({ hasText: pressure.name }).getByRole('cell').nth(2)).toHaveText('12');
  await expect(readings.filter({ hasText: temperature.name }).getByRole('cell')).toHaveText([temperature.name, '0', '0', '']);
  await page.mouse.click(pointX, y);
  await expect(rows).toHaveCount(6);
  await expect(events).toHaveCount(0);
  await page.mouse.click(pointX, y);
  await expect(events).toHaveCount(2);
  await page.getByRole('button', { name: /Период с/ }).click();
  await expect(events).toHaveCount(0);
  await expect(page.getByTestId('ReportsTimeline-Time')).toHaveCount(0);
  await page.mouse.dblclick(x(0.52), y);
  await expect(rows).toHaveCount(7);
  await expect(
    table.getByText('12:00:00 / 12:00:15', { exact: true })
  ).toHaveCount(0);
  await expect(timeline.getByRole('table').nth(1)).not.toContainText(
    'Вход в систему'
  );
  await page.mouse.click(x(0.24), y);
  await expect(rows).toHaveCount(0);
  await expect(events).toHaveCount(0);
  await expect(readings).toHaveCount(2);
  await page.mouse.click(pointX, box.y + 35);
  await expect(page.getByTestId('ReportsTimeline-Time')).toContainText('09:10:');
  await expect(rows).toHaveCount(1);
  await expect(events).toHaveCount(2);
  await expect(readings.filter({ hasText: pressure.name }).getByRole('cell').nth(2)).toHaveText('12');
});

test('красная отметка вне сеанса показывает показания точно на момент аварии', async ({
  page
}): Promise<void> => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const day = new Date(2026, 10, 24);
  await page.clock.setFixedTime(new Date(2026, 10, 24, 18));
  const noon = +day + 12 * 3_600_000;
  const at = (offset: number): string => new Date(noon + offset).toISOString();
  const flag = { id: 32, name: 'Сигнал датчика', unit: 'flag' };
  const other = { id: 33, name: 'Температура', unit: 'number' };
  const alarm = {
    id: '42',
    source: 'system',
    createdAt: at(475),
    title: 'Потеря связи',
    description: 'Канал 2',
    sessionId: null
  };
  await page.route('**/api/reports/timeline/history?**', route =>
    route.fulfill({
      json: {
        events: [
          {
            id: 51,
            journal: 'auto',
            userId: 7,
            user: { initial: 'Смирнов Иван Андреевич' },
            action: 'Открыт режим',
            details: { eventType: 'mode_enter' },
            success: true,
            createdAt: at(0)
          }
        ],
        messages: [{ ...alarm, severity: 'emergency' }],
        actions: [],
        changes: [],
        points: [
          {
            variableId: flag.id,
            at: at(200),
            previous: 0,
            value: 1,
            connected: true
          },
          {
            variableId: flag.id,
            at: at(475),
            previous: null,
            value: null,
            connected: false
          },
          {
            variableId: flag.id,
            at: at(675),
            previous: 1,
            value: 0,
            connected: true
          }
        ],
        hasMore: false
      }
    })
  );
  await page.route('**/api/reports/timeline/activity?**', route =>
    route.fulfill({
      json: {
        from: day.toISOString(),
        sessions: [],
        events: [],
        runs: [],
        variables: [
          {
            ...flag,
            marks: [[noon + 200, noon + 675]],
            changes: 2,
            lastAt: noon + 675,
            lastValue: 0,
            lastValueAt: noon + 675
          },
          {
            ...other,
            marks: [[noon - 1000, noon - 1000], [noon + 900, noon + 900]],
            changes: 2,
            lastAt: noon + 900,
            lastValue: 25,
            lastValueAt: noon + 900
          }
        ],
        alarms: [noon + 475]
      }
    })
  );
  await page.route('**/api/reports/timeline/window?**', route =>
    route.fulfill({
      json: {
        variables: [flag, other],
        events: [],
        actions: [],
        legacySamples: [],
        alarms: [alarm],
        extraEvents: 0,
        maxReadingAgeMs: 15000,
        frames: [
          { recordedAt: at(-2000), checkpoint: true, changes: [{ ...other, value: 23 }] },
          { recordedAt: at(-1000), checkpoint: false, changes: [{ ...other, value: 24 }] },
          {
            recordedAt: at(0),
            checkpoint: true,
            changes: [
              { ...flag, value: 0 },
              { ...other, value: 24 }
            ]
          },
          { recordedAt: at(900), checkpoint: false, changes: [{ ...other, value: 25 }] }
        ],
        writes: [
          {
            variableId: 32,
            name: flag.name,
            unit: 'flag',
            at: at(200),
            previous: 0,
            value: 1,
            raw: false
          },
          {
            variableId: 32,
            name: flag.name,
            unit: 'flag',
            at: at(675),
            previous: 1,
            value: 0,
            raw: false
          }
        ]
      }
    })
  );
  await page.goto('/storage?view=chart');
  const timeline = page.getByTestId('ReportsTimeline');
  await expect(
    timeline.getByRole('heading', { name: 'Рабочие режимы' })
  ).toBeVisible();
  const canvas = timeline.locator('canvas');
  const bounds = (await canvas.boundingBox())!;
  const gutter = Math.min(146, Math.max(88, Math.round(bounds.width * 0.11)));
  await canvas.click({
    position: {
      x: gutter + (bounds.width - gutter - 5) / 2 + 2,
      y: 25 + 23 * 4 + 11
    }
  });
  await expect(page.getByTestId('ReportsTimeline-Time')).toHaveAttribute(
    'datetime',
    at(475)
  );
  const toolbar = (await page.getByTestId('ReportsToolbar').boundingBox())!;
  const calendar = (await page
    .getByTestId('ReportsToolbar')
    .locator('.reports-page__calendar')
    .boundingBox())!;
  const view = (await page
    .getByTestId('StorageJournal-ViewSwitch')
    .boundingBox())!;
  const time = (await page.getByTestId('ReportsTimeline-Time').boundingBox())!;
  await expect(page.locator('.timeline__legend')).toHaveCount(0);
  expect(calendar.x).toBeCloseTo(toolbar.x, 0);
  const changedFilter = (await page.getByText('Показать только изменённые', { exact: true }).boundingBox())!;
  expect(view.x + view.width).toBeLessThan(changedFilter.x);
  expect(changedFilter.y + changedFilter.height / 2).toBeCloseTo(view.y + view.height / 2, 0);
  expect(changedFilter.x + changedFilter.width).toBeLessThan(time.x);
  const excel = (await page.getByTestId('Reports-ExportExcel').boundingBox())!;
  const print = (await page.getByTestId('Reports-Print').boundingBox())!;
  expect(time.x + time.width).toBeLessThan(excel.x);
  expect(excel.x + excel.width).toBeLessThan(print.x);
  expect(print.x + print.width).toBeCloseTo(toolbar.x + toolbar.width, 0);
  expect(print.y + print.height / 2).toBeCloseTo(time.y + time.height / 2, 0);
  expect(time.y + time.height / 2).toBeCloseTo(
    calendar.y + calendar.height / 2,
    0
  );
  await expect(
    page.getByRole('status').filter({ hasText: 'Канал 2' })
  ).toHaveCount(0);
  await expect(timeline.getByTestId('TimelineSelectedAlarm')).toHaveCount(0);
  const eventsTable = timeline.getByRole('table').nth(1);
  await expect(
    eventsTable.getByRole('columnheader', { name: 'Инициатор' })
  ).toBeVisible();
  await expect(
    eventsTable
      .getByRole('row')
      .filter({ hasText: 'Открыт режим' })
      .getByRole('cell')
      .last()
  ).toHaveText('Смирнов И.А.');
  await expect(
    eventsTable
      .getByRole('row')
      .filter({ hasText: 'Потеря связи' })
      .getByRole('cell')
      .last()
  ).toHaveText('Система');
  await expect(eventsTable).toContainText(alarm.description);
  await timeline
    .getByRole('button', { name: 'Открыть график · Сигнал датчика' })
    .click();
  const drawer = page.getByTestId('ReadingDetails');
  await expect(drawer.locator('canvas')).toBeVisible();
  const drawerRows = drawer.locator('tbody tr');
  await expect(drawerRows).toHaveCount(2);
  await expect(drawerRows.first().getByRole('cell')).toHaveText([/12:00:00$/, '0', '1']);
  await expect(drawerRows.last().getByRole('cell')).toHaveText([/12:00:00$/, '1', '0']);
  await drawer.getByRole('button', { name: 'Закрыть' }).click();

  const downloadReady = page.waitForEvent('download');
  await page.getByTestId('Reports-ExportExcel').click();
  const file = await (await downloadReady).path();
  if (!file) throw new Error('Файл отчёта не сохранён');
  const [exported] = workbookSections(XLSX.read(await readFile(file)), [
    'События'
  ]);
  expect(exported.columns).toEqual([
    'Дата и время',
    'Тип',
    'Событие',
    'Инициатор'
  ]);
  expect(exported.rows.map(row => row.slice(2))).toEqual([
    ['Открыт режим', 'Смирнов И.А.'],
    [alarm.title + ' · ' + alarm.description, 'Система']
  ]);
  await page.getByTestId('Reports-Print').click();
  await expect
    .poll(async () =>
      (await printedSections(page)).find(section => section.name === 'События')
    )
    .toEqual(exported);

  await page.getByText('Изменённые', { exact: true }).click();
  const rows = timeline.getByRole('table').nth(2).locator('tbody tr');
  await expect(rows).toHaveCount(1);
  await expect(rows.first().getByRole('cell')).toHaveText([
    'Сигнал датчика',
    '0',
    '1',
    ''
  ]);

  const filteredDownload = page.waitForEvent('download');
  await page.getByTestId('Reports-ExportExcel').click();
  const filteredFile = await (await filteredDownload).path();
  if (!filteredFile) throw new Error('Файл отчёта не сохранён');
  const [values] = workbookSections(XLSX.read(await readFile(filteredFile)), ['Значения переменных']);
  expect(values.rows.map(row => row.slice(0, 3))).toEqual([[flag.name, '0', '1']]);
  await page.getByTestId('Reports-Print').click();
  await expect.poll(async () => (await printedSections(page)).find(section => section.name === values.name)?.rows
    .map(row => row.slice(0, 3))).toEqual([[flag.name, '0', '1']]);

  const stamp = eventsTable.getByRole('row').filter({ hasText: alarm.title }).locator('time');
  for (const width of [1920, 1440, 1024, 901, 768, 375]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await stamp.innerText()).toBe('24.11.2026\n12:00:00');
    const textFits = await stamp.evaluate(element => {
      const range = document.createRange();
      range.selectNodeContents(element);
      const cell = element.closest('td')!.getBoundingClientRect();

      return Array.from(range.getClientRects()).every(rect => rect.right <= cell.right + 1);
    });
    expect(textFits, `Время события при ширине ${width}`).toBe(true);
    const bar = (await page.getByTestId('ReportsToolbar').boundingBox())!;
    const last = (await page.getByTestId('Reports-Print').boundingBox())!;
    expect(last.x + last.width).toBeCloseTo(bar.x + bar.width, 0);
  }
});

test('мониторинг отдельно листает сообщения выбранной даты без перезагрузки шкалы', async ({
  page
}): Promise<void> => {
  const calls: string[] = [];
  await page.route('**/api/system-messages/history?**', route => {
    const query = new URL(route.request().url()).searchParams;
    const part = query.get('part');
    const pageNumber = query.get('page');
    calls.push([part, pageNumber, query.get('from')].join('/'));
    const messages = {
      rows: [
        {
          id: pageNumber,
          createdAt: query.get('from'),
          source: 'system',
          severity: 'warning',
          title: pageNumber === '1' ? 'Проверить датчик' : 'Проверить связь',
          description: ''
        }
      ],
      more: pageNumber === '1'
    };

    return route.fulfill({
      json:
        part === 'messages'
          ? messages
          : {
              activity: { events: [], variables: [], sessions: [] },
              outputs: [],
              messages,
              actions: { rows: [], more: false }
            }
    });
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'Аналитика', exact: true }).click();
  await page.getByRole('link', { name: 'Мониторинг', exact: true }).click();
  await page.getByLabel('Дата истории').fill('2026-11-19');
  await expect(page.getByRole('button', { name: 'Сейчас', exact: true })).toBeVisible();
  const panel = page.getByTestId('Monitor-Messages');
  await expect(panel).toContainText('Проверить датчик');
  await panel.getByRole('button', { name: 'Ранее' }).click();
  await expect(panel).toContainText('Проверить связь');
  expect(calls.filter(item => item.startsWith('period'))).toHaveLength(1);
  await panel.getByRole('button', { name: 'Новее' }).click();
  await expect(panel).toContainText('Проверить датчик');
  await page.getByLabel('Дата истории').fill('2026-11-20');
  await expect
    .poll(() => calls.at(-1))
    .toBe('period/1/' + new Date(2026, 10, 20).toISOString());
  await expect(
    page.getByRole('slider', { name: 'Время мониторинга' })
  ).toBeVisible();
  await expect(page.getByTestId('TimelineDayChart')).toHaveCount(0);
});
