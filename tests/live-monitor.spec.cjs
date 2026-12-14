const { test, expect } = require('@playwright/test');

test.use({
  baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:1430',
  channel: process.env.PLAYWRIGHT_CHANNEL,
  viewport: { width: 1366, height: 768 }
});

/** @returns {Promise<{mode: string, last: number, offline: boolean, cursors: string[], ids: (string|null)[]}>} */
async function setup(page) {
  const user = { id: 8, role: 'admin', login: 'Tester', token: 'fixture' };
  const state = { mode: 'auto', last: 1, offline: false, cursors: [], ids: [] };
  await page.addInitScript(
    actor => localStorage.setItem('auth', JSON.stringify(actor)),
    user
  );
  await page.routeWebSocket('**/socket.io/**', () => {});
  await page.route('**/api/**', async route => {
    const url = new URL(route.request().url());
    const path = url.pathname;
    if (path === '/api/system-messages/live') {
      const cursor = url.searchParams.get('cursor');
      state.cursors.push(cursor);
      state.ids.push(url.searchParams.get('variableId'));
      if (state.offline) return route.fulfill({ status: 503, body: '' });
      const index = Number(cursor?.split('.')[0] ?? state.last);
      const messages = Array.from({ length: state.last - index }, (_, i) => ({
        id: String(state.last - i),
        createdAt: new Date().toISOString(),
        source: i === 1 ? 'manual' : 'system',
        severity: i === 1 ? 'emergency' : 'warning',
        title:
          i === 1
            ? 'Аварийный останов'
            : 'Ошибка обмена с ПЛК «Основной пресс»',
        description:
          i === 1
            ? 'Остановка с пульта'
            : 'Timeout. Сервер не получил ответ за отведённое время, адрес 16468, количество 2'
      }));
      const automatic = state.mode === 'auto';
      const panel = {
        id: automatic ? 13 : 14,
        employee: automatic
          ? 'Иванов Алексей Петрович'
          : 'Смирнова Анна Олеговна',
        mode: state.mode,
        cycle: automatic
          ? {
              id: 2,
              name: 'Прессование',
              status: 'running',
              iteration: 2,
              iterations: 3,
              total: 12,
              done: 4
            }
          : null,
        actions: automatic
          ? [
              {
                key: 'one',
                name: 'Подвод штока',
                status: 'completed',
                conditions: [],
                note: 'До контакта'
              },
              {
                key: 'two',
                name: 'Набор давления',
                status: 'running',
                conditions: ['Давление ≥ 120'],
                note: 'Гидролиния',
                done: 1,
                total: 3
              },
              {
                key: 'three',
                name: 'Выдержка',
                status: 'idle',
                conditions: [],
                note: '5 с'
              }
            ]
          : [
              {
                key: 'manual',
                name: 'Тумблер «Насос» включён',
                status: 'completed',
                conditions: [],
                note: 'Двигатель'
              }
            ],
        outputs: [
          {
            id: 8,
            name: 'Задание частоты',
            unit: 'number',
            previous: 0,
            current: 25,
            note: 'Двигатель'
          }
        ],
        inputs: [
          {
            id: 9,
            name: 'Давление',
            unit: 'number',
            previous: 75.2,
            current: state.last > 3 ? 95 : 90,
            note: 'Манометр'
          },
          {
            id: 10,
            name: 'Датчик положения',
            unit: 'number',
            previous: null,
            current: 0,
            note: 'Положение штока'
          }
        ]
      };
      const id = Number(url.searchParams.get('variableId'));
      const now = Date.now();
      const values =
        id === 8
          ? [0, 0, 25]
          : id === 9
            ? [75.2, 90, 90, ...(state.last > 3 ? [95] : [])]
            : [0, 0];
      const points = values.map((value, i) => ({
        at: now - (values.length - i) * 1000,
        previous: values[i - 1] ?? value,
        value,
        connected: i > 0
      }));

      return route.fulfill({
        json: {
          now,
          series: id ? { id, points } : undefined,
          cursor: state.last + '.0',
          more: false,
          panels: [panel],
          messages
        }
      });
    }
    const responses = {
      '/api/auth/check': { ok: true, user },
      '/api/health': { status: 'ok' },
      '/api/system-settings': { workMode: null },
      '/api/system-messages/monitoring': { rows: [], next: null },
      '/api/system-messages/feed': { history: [], cursor: '1', messages: [] }
    };
    if (path === '/api/system-messages/feed')
      await new Promise(resolve => setTimeout(resolve, 300));
    return route.fulfill({ json: responses[path] ?? [] });
  });
  await page.goto('/monitoring');
  await expect(page.getByTestId('LiveMonitor')).toContainText('Иванов', {
    timeout: 20000
  });

  return state;
}

test('график из входов и выходов обновляется только для открытой переменной', async ({
  page
}) => {
  const state = await setup(page);
  const modal = page.getByTestId('ReadingDetails');
  const input = page.getByTestId('Monitor-inputs');
  const output = page.getByTestId('Monitor-outputs');
  await input
    .getByRole('button', { name: 'Показания «Давление»' })
    .press('Enter');
  await expect(modal).toBeVisible();
  await expect(
    modal.getByRole('img', { name: 'График показаний · Давление' })
  ).toBeVisible();
  await expect(modal).toContainText('Минимум');
  const rows = page.getByTestId('ReadingDetails-Table').locator('tbody tr');
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText('75,2');
  await expect(rows.first()).toContainText('90');
  state.last = 4;
  await expect(rows).toHaveCount(2);
  await expect(rows.last()).toContainText('95');
  await modal.getByRole('button', { name: 'Закрыть', exact: true }).click();
  await expect(modal).not.toBeVisible();
  await output.locator('tbody td').last().click();
  await expect(
    modal.getByRole('img', { name: 'График показаний · Задание частоты' })
  ).toBeVisible();
  await expect(rows).toHaveCount(1);
  await expect(rows.first().locator('td').nth(1)).toHaveText('0');
  await expect(rows.first().locator('td').last()).toHaveText('25');
  await modal.getByRole('button', { name: 'Закрыть', exact: true }).click();
  await input.getByText('Датчик положения').click();
  await expect(
    modal.getByRole('img', { name: 'График показаний · Датчик положения' })
  ).toBeVisible();
  await expect(rows).toHaveCount(0);
  await expect(modal).toContainText('Стало');
  await modal.getByRole('button', { name: 'Закрыть', exact: true }).click();
  await expect.poll(() => state.ids.at(-1)).toBeNull();
});

test('параметр demo не подменяет реальные данные на странице', async ({
  page
}) => {
  await setup(page);
  await page.goto('/monitoring?demo=1');
  await expect(page.getByTestId('LiveMonitor')).toContainText('Иванов');
  await expect(page.getByTestId('Monitor-Demo')).toHaveCount(0);
  await expect(
    page.getByTestId('Monitor-inputs').locator('tbody tr')
  ).toHaveCount(2);
});

test('четыре таблицы стоят рядом и помещаются в ширину экрана терминала', async ({
  page
}) => {
  const state = await setup(page);
  const tables = page.getByTestId('Monitor-Tables');
  state.last = 3;
  await expect(
    page.getByTestId('Monitor-Messages').locator('tbody tr')
  ).toHaveCount(2);
  await page.evaluate(() => document.fonts.ready.then(() => true));

  for (const width of [
    1280, 1366, 1440, 1511, 1536, 1681, 1800, 1821, 1920, 760
  ]) {
    await page.setViewportSize({ width, height: 720 });

    const layout = await tables.evaluate(grid => ({
      overflow: grid.scrollWidth - grid.clientWidth,
      wrapped: [...grid.querySelectorAll('th, td span[data-status]')]
        .filter(cell => {
          const range = document.createRange();
          range.selectNodeContents(cell);

          return range.getClientRects().length > 1;
        })
        .map(cell => cell.textContent),
      items: [...grid.querySelectorAll('section')].map(section => {
        const container = section.querySelector('table').parentElement;
        const box = container.getBoundingClientRect();

        return {
          id: section.dataset.testid,
          top: box.top,
          x: box.x,
          height: box.height,
          overflow: container.scrollWidth - container.clientWidth
        };
      })
    }));

    if (width === 1280 && process.env.SP_MONITOR_SCREEN) {
      await page.screenshot({
        path: process.env.SP_MONITOR_SCREEN.replace('.png', '-1280.png')
      });
    }

    expect(layout.wrapped, `Ширина окна ${width} пикселей`).toEqual([]);
    expect(layout.items.map(item => item.id)).toEqual([
      'Monitor-Messages',
      'Monitor-Actions',
      'Monitor-outputs',
      'Monitor-inputs'
    ]);
    expect(new Set(layout.items.map(item => item.top)).size).toBe(1);
    expect(new Set(layout.items.map(item => item.height)).size).toBe(1);
    expect(
      layout.items.every((item, i, all) => !i || item.x > all[i - 1].x)
    ).toBeTruthy();
    expect(layout.items.map(item => item.overflow)).toEqual([0, 0, 0, 0]);

    if (width >= 1280) {
      expect(layout.overflow).toBeLessThanOrEqual(1);
    } else {
      expect(layout.overflow).toBeGreaterThan(0);
    }
  }

  await page.setViewportSize({ width: 1280, height: 720 });
  state.last = 13;
  await expect(
    page.getByTestId('Monitor-Messages').locator('tbody tr')
  ).toHaveCount(12);

  const scroll = await tables.evaluate(grid => {
    const containers = [...grid.querySelectorAll('table')].map(
      table => table.parentElement
    );
    const header = containers[0].querySelector('thead');
    const before = header.getBoundingClientRect().top;
    containers[0].scrollTop = 100;

    return {
      moved: containers.map(element => element.scrollTop),
      headerShift: header.getBoundingClientRect().top - before
    };
  });

  expect(scroll.moved).toEqual([100, 0, 0, 0]);
  expect(scroll.headerShift).toBeCloseTo(0);
});

test('мониторинг получает новые сообщения, сохраняет их до перезагрузки и обновляет одну строку переменной', async ({
  page
}) => {
  const state = await setup(page);
  const rows = page.getByTestId('Monitor-Messages').locator('tbody tr');
  await expect(rows).toHaveCount(0);
  await expect(page.getByTestId('Monitor-Actions')).toContainText(
    'Давление ≥ 120'
  );
  await expect(page.getByTestId('Monitor-Actions')).toContainText('4 из 12');
  await expect(
    page.getByTestId('Monitor-outputs').locator('tbody td')
  ).toHaveText(['1', 'Задание частоты', '0', '25', 'Двигатель']);
  state.last = 3;
  await expect(rows).toHaveCount(2);
  if (process.env.SP_MONITOR_SCREEN)
    await page.screenshot({ path: process.env.SP_MONITOR_SCREEN });
  await page.getByRole('button', { name: 'История', exact: true }).click();
  await expect(page.getByTestId('MonitoringHistory')).toBeVisible();
  state.last = 4;
  await expect.poll(() => state.cursors.includes('4.0')).toBeTruthy();
  await page.getByRole('button', { name: 'К мониторингу' }).click();
  await expect(rows).toHaveCount(3);
  const readings = page.getByTestId('Monitor-inputs').locator('tbody tr');
  await expect(readings).toHaveCount(2);
  await expect(readings.first()).toContainText('95');
  await page.reload();
  await expect(page.getByTestId('LiveMonitor')).toContainText('Иванов', {
    timeout: 15000
  });
  await expect(rows).toHaveCount(0);
});

test('смена режима и восстановление связи не теряют события и не оставляют старый цикл', async ({
  page
}) => {
  const state = await setup(page);
  state.last = 2;
  const rows = page.getByTestId('Monitor-Messages').locator('tbody tr');
  await expect(rows).toHaveCount(1);
  state.offline = true;
  const retry = page.getByRole('button', { name: 'Повторить', exact: true });
  await expect(retry).toBeVisible();
  await expect(page.getByTestId('LiveMonitor')).not.toContainText(
    'Прессование'
  );
  state.mode = 'manual';
  state.last = 3;
  state.offline = false;
  await retry.click();
  await expect(page.getByTestId('LiveMonitor')).toContainText('Смирнова');
  await expect(rows).toHaveCount(2);
  await expect(page.getByTestId('Monitor-Actions')).toContainText('Насос');
  await expect(page.getByTestId('LiveMonitor')).not.toContainText(
    'Прессование'
  );
  await page.setViewportSize({ width: 760, height: 680 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth
    )
  ).toBeTruthy();
});
