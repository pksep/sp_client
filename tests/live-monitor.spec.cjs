const { test, expect } = require('@playwright/test');

test.use({
  baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:1430',
  channel: process.env.PLAYWRIGHT_CHANNEL,
  viewport: { width: 1366, height: 768 }
});

/** @returns {Promise<{mode: string, last: number, offline: boolean, cursors: string[], ids: (string|null)[], versions: (string|null)[], now?: number, employee?: string}>} */
async function setup(page, initialTime = undefined, role = 'admin') {
  const user = { id: 8, role, login: 'Tester', token: 'fixture' };
  const state = {
    mode: 'auto',
    last: 1,
    offline: false,
    cursors: [],
    ids: [],
    versions: [],
    now: initialTime
  };
  await page.addInitScript(
    actor => localStorage.setItem('auth', JSON.stringify(actor)),
    user
  );
  await page.routeWebSocket('**/socket.io/**', () => {});
  await page.route(url => url.pathname.startsWith('/api/'), async route => {
    const url = new URL(route.request().url());
    const path = url.pathname;
    if (path === '/api/system-messages/live') {
      const cursor = url.searchParams.get('cursor');
      state.versions.push(url.searchParams.get('eventsVersion'));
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
        employee:
          state.employee ??
          (automatic ? 'Иванов Алексей Петрович' : 'Смирнова Анна Олеговна'),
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
      panel.inputs.push({...panel.outputs[0]});
      const id = Number(url.searchParams.get('variableId'));
      const now = state.now ?? Date.now();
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
          eventsVersion:'v1',
          events: cursor ? [] : [{key:'login-1',name:'Вход в систему',employee:panel.employee,at:'2026-12-14T06:30:00Z'}],
          actions:cursor && automatic ? [] : panel.actions.filter(row => row.status !== 'idle').map(row=>({...row,employee:panel.employee,mode:panel.mode,at:'2026-12-14T06:31:00Z'})),
          messages
        }
      });
    }
    const responses = {
      '/api/auth/check': { ok: true, user },
      '/api/health': { status: 'ok' },
      '/api/system-settings': { workMode: null },
      '/api/system-messages/history': {
        activity: { events: [], sessions: [], variables: [] },
        messages: { rows: [], more: false },
        actions: { rows: [], more: false },
        outputs: []
      },
      '/api/system-messages/feed': { history: [], cursor: '1', messages: [] }
    };
    if (path === '/api/system-messages/feed')
      await new Promise(resolve => setTimeout(resolve, 300));
    return route.fulfill({ json: responses[path] ?? [] });
  });
  if (role === 'observer') {
    await page.goto('/');
    await expect(page.getByTestId('MainPage')).toBeVisible();

    return state;
  }
  await page.goto('/monitoring');
  await expect(page.getByTestId('LiveMonitor')).toContainText('Прессование', {
    timeout: 20000
  });

  return state;
}

/** @returns {Promise<void>} */
async function deliver(page, messages) {
  let sent = false;
  await page.route('**/api/system-messages/feed?after=*', async route => {
    const batch = sent ? [] : messages;
    sent = true;
    if (!batch.length) await new Promise(resolve => setTimeout(resolve, 300));

    return route.fulfill({
      json: { cursor: messages.at(-1).id, messages: batch }
    });
  });
}

test.describe('Карточки системных сообщений', () => {
  test.use({ timezoneId: 'Europe/Moscow' });

  const fault = {
    id: '9007199254740995',
    createdAt: '2026-12-15T06:27:14.300Z',
    title: 'Аварийная кнопка',
    description: 'Остановка цикла',
    severity: 'emergency',
    isRead: false
  };

  test('аварии и предупреждения показывают карточки с действиями без дублирования', async ({
    page
  }) => {
    await setup(page);

    const alarm = fault;
    const warning = {
      ...alarm,
      id: '9007199254740996',
      severity: 'warning',
      title: 'Ошибка обмена с ПЛК',
      description: 'Физический пульт, Timeout. Нет ответа на запрос 16468.'
    };
    const reads = [];
    await deliver(page, [alarm, warning]);
    await page.route('**/api/system-messages/feed/*/read', route => {
      reads.push(route.request().url().split('/').at(-2));

      return route.fulfill({ status: 204 });
    });
    await page.route('**/api/system-messages/history?**', route =>
      route.fulfill({
        json: {
          activity: { events: [], sessions: [], variables: [] },
          outputs: [],
          actions: { rows: [], more: false },
          messages: { rows: [{ ...warning, source: 'system' }], more: false }
        }
      })
    );

    const first = page.getByTestId('NotificationPushMessage-' + alarm.id);
    const second = page.getByTestId('NotificationPushMessage-' + warning.id);
    await expect(first).toContainText(alarm.title);
    await expect(second).toContainText(warning.description);
    await expect(
      page.getByTestId('Notification').filter({ hasText: warning.title })
    ).toHaveCount(0);
    await first.getByText(alarm.title).click();
    await expect(first).toBeVisible();
    expect(reads).toEqual([]);
    await first.getByRole('button', { name: 'Прочитать' }).click();
    await expect(first).toBeHidden();
    await expect(page.getByTestId('LiveMonitor')).toBeVisible();
    await second.getByRole('button', { name: 'Перейти' }).click();
    await expect(second).toBeHidden();
    await expect(page.locator('.monitor__calendar')).toHaveAttribute('data-date','2026-12-15');
    await expect(page.getByTestId('MonitoringHistory')).toHaveAttribute(
      'aria-valuenow',
      '34034'
    );
    await expect(
      page.getByTestId('Monitor-Messages').locator('tr[aria-current="true"]')
    ).toContainText(warning.title);
    expect(reads).toEqual([alarm.id, warning.id]);
  });

  test('карточки работают поверх создания действия и вложенного выбора переменной', async ({
    page
  }) => {
    await setup(page);
    await page.goto('/settings/operations');
    await page.getByTestId('OperationsPage-CreateBtn').click();
    const name = page.getByPlaceholder('Введите название', { exact: true });
    await name.fill('Черновик оператора');

    const reads = [];
    const warning = {
      ...fault,
      id: '9007199254740996',
      severity: 'warning',
      title: 'Ошибка обмена с ПЛК',
      description: 'Общий опрос показаний, Timeout, адрес 16409'
    };
    const another = { ...fault, id: '9007199254740997' };
    await page.route('**/api/system-messages/feed/*/read', route => {
      reads.push(route.request().url().split('/').at(-2));

      return route.fulfill({ status: 204 });
    });
    await page.route('**/api/system-messages/history?**', route =>
      route.fulfill({
        json: {
          activity: { events: [], sessions: [], variables: [] },
          outputs: [],
          actions: { rows: [], more: false },
          messages: { rows: [{ ...fault, source: 'system' }], more: false }
        }
      })
    );
    await deliver(page, [fault, warning, another]);

    const close = page.getByTestId('NotificationPushMessage-' + another.id);
    const read = page.getByTestId('NotificationPushMessage-' + warning.id);
    const open = page.getByTestId('NotificationPushMessage-' + fault.id);
    await expect(close).toBeVisible();
    await close.getByLabel('Закрыть уведомление').click({ timeout: 4500 });
    await expect(close).toBeHidden();
    expect(reads).toEqual([]);
    await expect(name).toHaveValue('Черновик оператора');

    await page.getByTestId('OperationsModal-AddVarResult').click();
    const cancel = page.getByTestId('OperationsModal-AddVariableCancel');
    await expect(cancel).toBeVisible();
    await read
      .getByRole('button', { name: 'Прочитать' })
      .click({ timeout: 4500 });
    await expect(read).toBeHidden();
    expect(reads).toEqual([warning.id]);
    await cancel.click();
    await expect(name).toHaveValue('Черновик оператора');

    await open
      .getByRole('button', { name: 'Перейти' })
      .click({ timeout: 4500 });
    await expect(page).toHaveURL(/\/monitoring$/);
    await expect(
      page.getByTestId('Monitor-Messages').locator('tr[aria-current="true"]')
    ).toContainText(fault.title);
    await expect(open).toBeHidden();
    expect(reads).toEqual([warning.id, fault.id]);
  });

  test('уже показанная карточка остаётся над новым окном и всплывающим списком', async ({
    page
  }) => {
    await setup(page);
    await page.goto('/settings/operations');
    await deliver(page, [fault]);
    const card = page.getByTestId('NotificationPushMessage-' + fault.id);
    await expect(card).toBeVisible();
    await page.getByTestId('OperationsPage-CreateBtn').click();
    const editor = page.locator('dialog.operations-modal[open]');
    await expect(editor).toBeVisible();
    await expect(card).toBeVisible();

    await editor.evaluate(dialog => {
      const popup = document.createElement('div');
      popup.popover = 'manual';
      popup.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh';
      dialog.append(popup);
      popup.showPopover();
    });
    await card.getByLabel('Закрыть уведомление').click({ timeout: 4500 });
    await expect(card).toBeHidden();
    await expect(editor).toBeVisible();
    await expect(editor.locator(':popover-open')).toHaveCount(1);
  });

  test('замена цели и отсутствие строки сохраняют аварию непрочитанной', async ({
    page
  }) => {
    await setup(page);
    const second = { ...fault, id: '9007199254740996', title: 'Вторая авария' };
    const reads = [];
    let requests = 0;
    await page.route('**/api/system-messages/feed/*/read', route => {
      reads.push(route.request().url().split('/').at(-2));

      return route.fulfill({ status: 204 });
    });
    await page.route('**/api/system-messages/history?**', route => {
      requests++;
      // Первый запрос отменится при выборе второй карточки той же секунды.
      if (requests === 1) return;
      const row = requests === 2 ? second : fault;
      const rows = requests === 3 ? [] : [{ ...row, source: 'system' }];

      return route.fulfill({
        json: {
          activity: { events: [], sessions: [], variables: [] },
          outputs: [],
          actions: { rows: [], more: false },
          messages: { rows, more: false }
        }
      });
    });
    await deliver(page, [fault, second]);
    const first = page.getByTestId('NotificationPushMessage-' + fault.id);
    const next = page.getByTestId('NotificationPushMessage-' + second.id);
    const open = first.getByRole('button', { name: 'Перейти' });
    const selected = page
      .getByTestId('Monitor-Messages')
      .locator('tr[aria-current="true"]');
    await open.click();
    await expect.poll(() => requests).toBe(1);
    await next.getByRole('button', { name: 'Перейти' }).click();
    await expect(selected).toContainText(second.title);
    await expect(next).toBeHidden();
    expect(reads).toEqual([second.id]);
    await expect(first).toBeVisible();

    await open.click();
    await expect(
      page.getByText('Сообщение не найдено в истории мониторинга', { exact: true })
    ).toBeVisible();
    await expect(first).toBeVisible();
    expect(reads).toEqual([second.id]);

    await open.click();
    await expect(selected).toContainText(fault.title);
    await expect(first).toBeHidden();
    expect(reads).toEqual([second.id, fault.id]);
  });

  test('пока связь восстанавливается, карточка видна, а действия заблокированы', async ({
    page
  }) => {
    await setup(page);
    await deliver(page, [fault]);
    const card = page.getByTestId('NotificationPushMessage-' + fault.id);
    const read = card.getByRole('button', { name: 'Прочитать' });
    const open = card.getByRole('button', { name: 'Перейти' });
    await expect(read).toBeEnabled();
    await expect(open).toBeEnabled();
    await page.clock.install();
    await page.clock.pauseAt(new Date(Date.now() + 2000));
    await page.evaluate(() => window.dispatchEvent(new Event('offline')));
    await expect(card).toBeVisible();
    await expect(read).toBeDisabled();
    await expect(open).toBeDisabled();

    await page.evaluate(() => window.dispatchEvent(new Event('online')));
    await expect(
      page.getByText('Связь с сервером восстановлена. Обновляем страницу.')
    ).toBeVisible();
    await expect(card).toBeVisible();
    await expect(read).toBeDisabled();
    await expect(open).toBeDisabled();
    await expect(card.getByLabel('Закрыть уведомление')).toBeEnabled();
  });

  test('отменённый переход сохраняет аварию, повторный открывает мониторинг с главной', async ({
    page
  }) => {
    await setup(page);
    await page.goto('/');
    await expect(page.getByTestId('MainPage')).toBeVisible();
    let reads = 0;
    await page.route('**/api/system-messages/feed/*/read', route => {
      reads++;

      return route.fulfill({ status: 204 });
    });
    await page.route('**/api/system-messages/history?**', route =>
      route.fulfill({
        json: {
          activity: { events: [], sessions: [], variables: [] },
          outputs: [],
          actions: { rows: [], more: false },
          messages: { rows: [{ ...fault, source: 'system' }], more: false }
        }
      })
    );
    await page.evaluate(async () => {
      const { default: router } = await import('/src/router/index.ts');
      const remove = router.beforeEach(() => {
        remove();
        document.body.dataset.blocked = 'yes';

        return false;
      });
    });
    await deliver(page, [fault]);
    const popup = page.getByTestId('NotificationPushMessage-' + fault.id);
    const open = popup.getByRole('button', { name: 'Перейти' });
    await open.click();
    await expect(page.locator('body')).toHaveAttribute('data-blocked', 'yes');
    await expect(popup).toBeVisible();
    await expect(page.getByTestId('MainPage')).toBeVisible();
    expect(reads).toBe(0);
    await open.click();
    await expect(page).toHaveURL(/\/monitoring$/);
    await expect(popup).toBeHidden();
    await expect(
      page.getByTestId('Monitor-Messages').locator('tr[aria-current="true"]')
    ).toContainText(fault.title);
    expect(reads).toBe(1);
  });

  test('кнопки длинных карточек доступны, крестик не отмечает аварию прочитанной', async ({
    page
  }) => {
    await setup(page);
    let reads = 0;
    await page.route('**/api/system-messages/feed/*/read', route => {
      reads++;

      return route.fulfill({ status: 204 });
    });
    const warnings = Array.from({ length: 4 }, (_, i) => ({
      ...fault,
      id: String(BigInt(fault.id) - BigInt(4 - i)),
      title: 'Ошибка обмена с ПЛК «Основной пресс»',
      severity: 'warning',
      description: 'Ошибка ожидания ответа контроллера. '.repeat(10)
    }));
    await deliver(page, [...warnings, fault]);
    const cards = page.locator('.notification-push-message');
    await expect(cards).toHaveCount(4);
    await expect(cards.first()).toContainText(fault.title);
    await expect(cards.first().locator('time')).toContainText('09:27:14');
    const bell = page.getByTestId('Header-UserMenu-Notification');
    await expect(bell.locator('.notification__badge')).toHaveText('5');

    for (const [width, height, count] of [
      [1366, 768, 4],
      [375, 640, 4],
      [800, 480, 2]
    ]) {
      await page.setViewportSize({ width, height });
      await expect(cards).toHaveCount(count);
      await expect
        .poll(() =>
          cards.evaluateAll(elements =>
            elements.every((card, index) => {
              const box = card.getBoundingClientRect();
              const before = index
                ? elements[index - 1].getBoundingClientRect().bottom
                : 0;

              return (
                box.top >= before &&
                box.bottom <= innerHeight &&
                box.left >= 0 &&
                box.right <= innerWidth &&
                [...card.querySelectorAll('button')].every(button => {
                  const b = button.getBoundingClientRect();

                  return (
                    b.top >= box.top &&
                    b.bottom <= box.bottom &&
                    b.left >= box.left &&
                    b.right <= box.right
                  );
                })
              );
            })
          )
        )
        .toBe(true);
    }
    await cards
      .first()
      .getByRole('button', { name: 'Закрыть уведомление' })
      .click();
    await expect(
      page.getByTestId('NotificationPushMessage-' + fault.id)
    ).toBeHidden();
    await expect(bell.locator('.notification__badge')).toHaveText('5');
    expect(reads).toBe(0);
  });

  test('ошибка прочтения позволяет повторить действие и обновить другое окно', async ({
    page,
    context
  }) => {
    const other = await context.newPage();
    await setup(page);
    await setup(other);
    let attempts = 0;
    await page.route('**/api/system-messages/feed/*/read', route => {
      attempts++;

      return attempts === 1
        ? route.fulfill({ status: 500, json: { message: 'Ошибка чтения' } })
        : route.fulfill({ status: 204 });
    });
    await deliver(page, [fault]);
    await deliver(other, [fault]);
    const popup = page.getByTestId('NotificationPushMessage-' + fault.id);
    const duplicate = other.getByTestId('NotificationPushMessage-' + fault.id);
    const read = popup.getByRole('button', { name: 'Прочитать' });
    await expect(duplicate).toBeVisible();
    await read.click();
    await expect(
      page.getByTestId('Notification').filter({
        hasText: 'Не удалось отметить системное сообщение прочитанным'
      })
    ).toBeVisible();
    await expect(read).toBeEnabled();
    await expect(duplicate).toBeVisible();
    await read.click();
    await expect(popup).toBeHidden();
    await expect(duplicate).toBeHidden();
    expect(attempts).toBe(2);
    await other.close();
  });

  test('наблюдатель читает аварию без перехода в недоступный мониторинг', async ({
    page
  }) => {
    await setup(page, undefined, 'observer');
    await deliver(page, [fault]);
    const popup = page.getByTestId('NotificationPushMessage-' + fault.id);
    await expect(popup).toBeVisible();
    await expect(popup.getByRole('button', { name: 'Перейти' })).toHaveCount(0);
    await popup.getByRole('button', { name: 'Прочитать' }).click();
    await expect(popup).toBeHidden();
    await expect(page.getByTestId('MainPage')).toBeVisible();
  });

  test('прочтение из колокольчика закрывает всплывающую карточку и сохраняет историю', async ({
    page
  }) => {
    await setup(page);
    await deliver(page, [fault]);
    const popup = page.getByTestId('NotificationPushMessage-' + fault.id);
    await expect(popup).toBeVisible();
    const bell = page.getByTestId('Header-UserMenu-Notification');
    await bell.click();
    const modal = page.getByRole('dialog', { name: 'Системные сообщения' });
    const message = modal.getByTestId('NotificationMessage-' + fault.id, {
      exact: true
    });
    await message.getByRole('button', { name: 'Отметить прочитанным' }).click();
    await expect(popup).toBeHidden();
    await expect(bell.locator('.notification__badge')).toBeHidden();
    await expect(message).toBeVisible();
    await expect(message.getByRole('button', { name: 'Перейти' })).toBeVisible();
  });
});

test('переход из колокольчика выбирает секунду и точную системную запись на другой странице', async ({ page }) => {
  await setup(page);

  const at = new Date(2026, 11, 15, 0, 0, 1, 875);
  const from = new Date(+at - 875);
  const target = {
    id: '9007199254740993',
    createdAt: at.toISOString(),
    title: 'Ошибка обмена',
    description: 'Нет ответа',
    severity: 'warning',
    isRead: false
  };
  const other = { ...target, id: '9007199254740992', isRead: true };
  const requests = [];
  const reads = [];

  await page.route('**/api/system-messages/feed', route => route.fulfill({
    json: { cursor: target.id, messages: [], history: [target, other] }
  }));
  await page.route('**/api/system-messages/feed/*/read', route => {
    reads.push(route.request().url().split('/').at(-2));

    return route.fulfill({ status: 204 });
  });
  await page.route('**/api/system-messages/history?**', route => {
    const params = new URL(route.request().url()).searchParams;
    const part = params.get('part');
    requests.push(Object.fromEntries(params));

    if (part === 'messages') {
      const rows = Array.from({ length: 18 }, (_, i) => ({
        ...target, id: String(i + 1), source: 'system'
      }));
      rows.push({ ...target, source: 'system' });

      return route.fulfill({ json: { rows, more: false } });
    }

    return route.fulfill({ json: {
      activity: { events: [], sessions: [], variables: [] },
      outputs: [],
      actions: { rows: [], more: false },
      messages: {
        rows: [{ ...target, source: 'auto' }, { ...other, source: 'system' }],
        more: true
      }
    } });
  });

  await page.goto('/');
  const bell = page.getByTestId('Header-UserMenu-Notification');
  const modal = page.getByRole('dialog', { name: 'Системные сообщения' });
  await bell.click();
  await modal.getByTestId('NotificationMessage-' + target.id + '-Open').click();
  await expect(modal).toBeHidden();
  await expect(page).toHaveURL(/\/monitoring$/);
  await expect(page.locator('.monitor__calendar')).toHaveAttribute('data-date','2026-12-15');
  await expect(page.getByTestId('MonitoringHistory')).toHaveAttribute('aria-valuenow', '1');

  const panel = page.getByTestId('Monitor-Messages');
  const selected = panel.locator('tr[aria-current="true"]');
  await expect(selected).toHaveCount(1);
  await expect(selected).toBeInViewport();
  await expect(panel.locator('tbody tr').last()).toHaveAttribute('aria-current', 'true');
  await expect(selected).toHaveCSS('outline-style', 'solid');
  expect(requests.map(query => query.part)).toEqual(['journals', 'messages']);
  expect(requests[1].page).toBe('2');
  for (const query of requests) {
    expect(query.from).toBe(from.toISOString());
    expect(query.to).toBe(new Date(+from + 1000).toISOString());
  }
  await expect.poll(() => reads).toEqual([target.id]);

  await bell.click();
  await modal.getByTestId('NotificationMessage-' + other.id + '-Open').click();
  await expect(panel.locator('tbody tr')).toHaveCount(2);
  await expect(panel.locator('tbody tr').last()).toHaveAttribute('aria-current', 'true');
  await expect(selected).toHaveCount(1);
  expect(reads).toEqual([target.id]);

  await page.getByTestId('Monitor-Now').click();
  await expect(page.getByTestId('LiveMonitor')).toBeVisible();
  await expect(selected).toHaveCount(0);
});

test('график из единой таблицы переменных обновляется только для открытой переменной', async ({
  page
}) => {
  const state = await setup(page);
  const modal = page.getByTestId('ReadingDetails');
  const input = page.getByTestId('Monitor-Variables');
  const output = page.getByTestId('Monitor-Variables');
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
  await output.locator('tbody tr').filter({hasText:'Задание частоты'}).locator('td').last().click();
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
  await expect(modal.locator('dl dd')).toHaveText(['0','0','0','0']);
  await modal.getByRole('button', { name: 'Закрыть', exact: true }).click();
  await expect.poll(() => state.ids.at(-1)).toBeNull();
});

test('заголовки и значения мониторинга используют шрифт таблицы отчёта', async ({
  page
}) => {
  await setup(page);
  const tables = page.getByTestId('Monitor-Tables');
  const links = tables.locator('button.link[aria-haspopup="dialog"]');
  await expect(links).toHaveCount(3);
  await expect(page.locator('.monitor__date.date-picker-yui-kit__header')).toBeVisible();
  await expect(links.first()).toHaveCSS('text-decoration-line', 'underline');
  const standardColor = await page.evaluate(() => {
    const link = document.createElement('a');
    link.className = 'link';
    document.body.append(link);
    const color = getComputedStyle(link).color;
    link.remove();

    return color;
  });
  await expect(links.first()).toHaveCSS('color', standardColor);
  await tables.getByRole('button', { name: 'Показания «Давление»' }).click();
  const reference = page.getByTestId('ReadingDetails-Table');
  await expect(reference.locator('tbody tr')).toHaveCount(1);
  await page.evaluate(() => document.fonts.ready.then(() => true));

  for (const width of [760, 1280, 1366, 1440, 1920]) {
    await page.setViewportSize({ width, height: 720 });
    const differences = await tables.evaluate(grid => {
      /** @param {Element} cell @returns {string} */
      const font = cell => {
        const style = getComputedStyle(cell);

        return [
          style.fontFamily,
          style.fontSize,
          style.fontWeight,
          style.letterSpacing
        ].join('/');
      };

      const details = document.querySelector(
        '[data-testid="ReadingDetails-Table"]'
      );
      const heading = font(details.querySelector('th'));
      const value = font(details.querySelector('tbody td:last-child'));

      return [...grid.querySelectorAll('th, td, td button, td strong')]
        .filter(cell => font(cell) !== (cell.matches('th') ? heading : value))
        .map(cell => [cell.textContent, font(cell)]);
    });

    expect(differences, `Ширина окна ${width} пикселей`).toEqual([]);
  }
});

test('текущая секунда движется без заливки и новых запросов при задержке ответа', async ({
  page
}) => {
  const start = new Date(2026, 11, 15, 12, 0, 0);
  await page.clock.install({ time: new Date(+start - 60000) });
  await page.clock.pauseAt(start);
  const state = await setup(page, +start);
  const strip = page.getByRole('slider', { name: 'Время мониторинга' });
  const point = page.getByTestId('Monitor-Instant');
  await expect(page.getByTestId('Monitor-TimeStrip')).toHaveCSS(
    'background-image',
    'none'
  );
  await expect(point).toHaveCSS('border-radius', '50%');
  await expect(point).toHaveAttribute('aria-current', 'time');
  await expect(page.getByTestId('Monitor-Range')).toHaveCount(0);

  const pending = [];
  await page.route('**/api/system-messages/live**', route => {
    pending.push(route);
  });
  const left = await point.evaluate(node => node.style.left);
  state.now = +start + 1000;
  state.mode = 'manual';
  for (const second of [1, 2, 3]) {
    await page.clock.runFor(1000);
    const time = '12:00:0' + second;
    await expect(strip).toHaveAttribute('aria-valuetext', time);
    await expect(page.getByTestId('Monitor-Time')).toContainText(time);
    await expect(page.getByTestId('Monitor-SelectionTime')).toHaveText(time);
  }
  expect(await point.evaluate(node => node.style.left)).not.toBe(left);
  await expect.poll(() => pending.length).toBe(1);
  expect(state.cursors).toHaveLength(1);
  await pending[0].fallback();
  await expect(page.locator('.monitor__summary')).toContainText('Ручной');
  await expect(strip).toHaveAttribute('aria-valuetext', '12:00:03');
});

test('текущая точка следует за сервером до выбора времени, «Сейчас» возвращает её после полуночи', async ({
  page
}) => {
  const state = await setup(page);
  const strip = page.getByRole('slider', { name: 'Время мониторинга' });
  const date = page.locator('.monitor__calendar');
  const summary = page.locator('.monitor__summary');
  const nowButton = page.getByRole('button', { name: 'Сейчас', exact: true });
  const periods = [];
  await page.route('**/api/system-messages/history?**', route => {
    const query = new URL(route.request().url()).searchParams;
    periods.push([Date.parse(query.get('from')), Date.parse(query.get('to'))]);

    return route.fulfill({
      json: {
        activity: { events: [], variables: [], sessions: [] },
        messages: { rows: [], more: false },
        actions: { rows: [], more: false },
        outputs: []
      }
    });
  });
  const start = +new Date(2026, 11, 14, 23, 59, 57);
  state.now = start;
  state.employee = 'Администратор Администратор Администратор';
  await expect(strip).toHaveAttribute('aria-valuetext', '23:59:57');
  await expect(date).toHaveAttribute('data-date','2026-12-14');
  await expect(summary).not.toContainText('Администратор А.А.');
  await expect(summary).not.toContainText('Администратор Администратор');
  await expect(nowButton).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: /^(История|К мониторингу)$/ })
  ).toHaveCount(0);
  state.now += 1000;
  await expect(strip).toHaveAttribute('aria-valuetext', '23:59:58');
  await expect(summary).toContainText('23:59:58');
  expect(periods).toEqual([]);
  await strip.press('ArrowLeft');
  await expect(nowButton).toBeVisible();
  await expect(page.getByTestId('Monitor-Instant')).not.toHaveAttribute(
    'aria-current',
    'time'
  );
  await expect.poll(() => periods).toEqual([[start, start + 1000]]);
  state.now += 3000;
  const before = state.cursors.length;
  await expect.poll(() => state.cursors.length).toBeGreaterThan(before + 1);
  await expect(strip).toHaveAttribute('aria-valuetext', '23:59:57');
  await expect(date).toHaveAttribute('data-date','2026-12-14');
  await nowButton.click();
  await expect(date).toHaveAttribute('data-date','2026-12-15');
  await expect(strip).toHaveAttribute('aria-valuetext', '00:00:01');
  await expect(nowButton).toHaveCount(0);
  expect(periods).toHaveLength(1);
  await page.locator('.monitor__date button').first().click();
  await page.getByText('12',{exact:true}).first().click();
  await page.getByText('12',{exact:true}).last().click();
  await page.getByRole('button',{name:'Сохранить', exact:true}).click();
  await expect(nowButton).toBeVisible();
  await expect
    .poll(() => periods.at(-1))
    .toEqual([+new Date(2026, 11, 12), +new Date(2026, 11, 13)]);
  await nowButton.click();
  await expect(date).toHaveAttribute('data-date','2026-12-15');
  state.now = +new Date(2026, 11, 16, 0, 0, 2);
  await expect(date).toHaveAttribute('data-date','2026-12-16');
  await expect(strip).toHaveAttribute('aria-valuetext', '00:00:02');
  expect(periods).toHaveLength(2);
});

test('мониторинг выбирает время и обновляет четыре таблицы без старой страницы', async ({
  page
}) => {
  const state = await setup(page);
  const periods = [];
  const graphs = [];
  const day = new Date();
  day.setHours(0, 0, 0, 0);
  const hour = 3600000;
  let fail = false;
  await page.route('**/api/system-messages/history?**', route => {
    const query = new URL(route.request().url()).searchParams;
    const from = Date.parse(query.get('from'));
    const to = Date.parse(query.get('to'));
    const at = new Date(+day + 9 * hour).toISOString();
    if (query.get('part') === 'points') {
      graphs.push([from, to, query.get('variableId')]);
      if (from < +day + 9 * hour) {
        return route.fulfill({
          json: { rows: [], more: true, nextFrom: +day + 9 * hour }
        });
      }
      return route.fulfill({
        json: {
          rows: [
            { variableId: 8, at, previous: 0, value: 17, connected: true }
          ],
          more: false
        }
      });
    }
    periods.push([from, to]);
    if (fail) return route.fulfill({ status: 503, body: '' });
    const selected = to - from < 3 * hour;
    const label = selected ? 'Утро' : 'Сутки';
    const action = {
      key: 'a',
      at,
      mode: 'manual',
      employee: 'Петров Николай Петрович',
      name: label + ' движение',
      note: '',
      status: 'completed'
    };
    const track = {
      id: 8,
      name: label + ' частота',
      unit: 'number',
      marks: [[Date.parse(at), Date.parse(at)]],
      lastAt: Date.parse(at) + 15000,
      firstValue: 0,
      lastValue: 17
    };

    return route.fulfill({
      json: {
        activity: {
          from: new Date(from).toISOString(),
          events: [],
          sessions: [{ name: 'Петров Николай Петрович', mode: 'manual' }],
          runs: [],
          alarms: [],
          variables: [
            track,
            {
              ...track,
              id: 9,
              name: label + ' давление',
              marks: [],
              previousChangeAt: +day - 5000,
              lastAt: Date.parse(at) + 60000,
              firstValue: -20.537369,
              lastValue: 314.769928
            }
          ]
        },
        messages: {
          rows: [
            {
              id: 'm',
              createdAt: at,
              severity: 'info',
              source: 'system',
              title: label + ' сообщение',
              description: ''
            }
          ],
          total: 81, more: true
        },
        actions: { rows: [action], total: 1, more: false },
        events: { rows: [{...action,key:'session-1',name:'Начало сеанса '+label}],total:1,more:false },
        outputs: [8]
      }
    });
  });
  state.mode = 'manual';
  await expect(page.getByTestId('LiveMonitor')).toContainText('Ручной');
  const tables = page.getByTestId('Monitor-Tables');
  const headers = await tables.locator('thead th').allTextContents();
  const instance = await tables.elementHandle();
  const summary = page.locator('.monitor__summary');
  const fields = await summary.locator(':scope > div > span').allTextContents();
  await expect(summary).not.toContainText('Смирнова А.О.');
  await expect(page.getByTestId('Monitor-Instant')).toBeVisible();
  const nowButton = page.getByRole('button', { name: 'Сейчас', exact: true });
  await expect(nowButton).toHaveCount(0);
  const slider = page.getByRole('slider', { name: 'Время мониторинга' });
  await slider.press('Escape');
  await expect(nowButton).toBeVisible();
  const messages = page.getByTestId('Monitor-Messages');
  await expect(messages).toContainText('Сутки сообщение');
  await expect(
    page.getByRole('switch', { name: 'Аварии режимов' })
  ).toHaveCount(0);
  const strip = page.getByRole('slider', { name: 'Время мониторинга' });
  await expect(strip).toBeVisible();
  expect(await instance.evaluate(node => node.isConnected)).toBe(true);
  const historyHeaders = await tables.locator('thead th').allTextContents();
  expect(historyHeaders).toEqual([...headers.slice(0,-3),'Дата и время',...headers.slice(-3)]);
  await expect(messages.locator('.monitor__count')).toHaveText('81');
  for (const name of ['Events', 'Actions']) {
    const journal = page.getByTestId('Monitor-' + name);
    await expect(journal.locator('th')).toHaveCount(2);
    await expect(journal).not.toContainText('Инициалы');
    await expect(journal.locator('tbody td').last()).not.toContainText('Петров');
  }
  const variables = page.getByTestId('Monitor-Variables');
  await expect(variables.locator('tbody tr').first().locator('time')).toHaveAttribute('datetime',new Date(+day + 9 * hour).toISOString());
  await expect(variables.locator('tbody tr').last().locator('time')).toHaveAttribute('datetime',new Date(+day - 5000).toISOString());
  await expect(variables).not.toContainText('Без изменений');
  await expect(variables.locator('tbody td').first()).toHaveCSS('text-align', 'center');
  for (const cell of await tables.locator('tbody tr:first-child td:has(time)').all()) {
    await expect(cell).toHaveCSS('text-align', 'center');
  }
  expect(await summary.locator(':scope > div > span').allTextContents()).toEqual(fields);
  await expect(summary).not.toContainText('Петров Н.П.');
  await expect(page.getByTestId('TimelineDayChart')).toHaveCount(0);
  await expect(
    page.getByTestId('Monitor-Archive').locator('canvas, input[type=time]')
  ).toHaveCount(0);
  await expect(strip.locator('button, input')).toHaveCount(0);
  const box = await strip.boundingBox();
  expect(box.height).toBeLessThanOrEqual(62);
  const inputs = page.getByTestId('Monitor-Variables');
  await expect(inputs).toContainText('-20,537');
  await expect(inputs).toContainText('314,77');
  const geometry = await inputs.locator('table').evaluate(table => {
      const header = table.querySelector('thead th:nth-child(2)');
      const label = document.createRange();
      label.selectNodeContents(header);

      return { width:table.scrollWidth, viewport:table.parentElement.clientWidth, lines:label.getClientRects().length };
    });
  expect(geometry.width).toBeLessThanOrEqual(geometry.viewport + 1);
  expect(geometry.lines).toBe(1);
  await page.setViewportSize({width:1280, height:720});
  expect(await inputs.locator('table').evaluate(table => table.scrollWidth - table.parentElement.clientWidth)).toBeLessThanOrEqual(1);
  await page.setViewportSize({width:1366, height:768});

  /** @param {number} t @returns {number} */
  const x = t => box.x + (box.width * t) / 24;
  const y = box.y + 10;
  /** @param {number} start @param {number} end @returns {Promise<void>} */
  const drag = async (start, end) => {
    await page.mouse.move(x(start), y);
    await page.mouse.down();
    await page.mouse.move(x(end), y, { steps: 10 });
    await page.mouse.up();
  };
  await page.mouse.move(x(10), y);
  await page.mouse.down();
  await page.mouse.move(x(8), y, { steps: 10 });
  await expect(page.getByTestId('Monitor-Range')).toBeVisible();
  expect(periods).toHaveLength(1);
  await page.mouse.up();
  await expect(summary).toContainText('08:00:00 – 10:00:00');
  await expect(page.getByTestId('Monitor-Events')).toContainText('Начало сеанса Утро');
  await expect(messages).toContainText('Утро сообщение');
  await expect(page.getByTestId('Monitor-Actions')).toContainText(
    'Утро движение'
  );
  await expect(page.getByTestId('Monitor-Variables')).toContainText(
    'Утро частота'
  );
  await expect(page.getByTestId('Monitor-Variables')).toContainText(
    'Утро давление'
  );
  expect(graphs).toEqual([]);
  expect(periods).toHaveLength(2);
  await expect
    .poll(() => periods.at(-1))
    .toEqual([+day + 8 * hour, +day + 10 * hour]);
  await page.getByTestId('Monitor-Variables').locator('tbody tr').first().click();
  const details = page.getByTestId('ReadingDetails');
  await expect(details).toContainText('Утро частота');
  await expect(details).toContainText('17');
  await expect(details.locator('tbody tr')).toHaveCount(1);
  expect(graphs).toEqual([
    [+day + 8 * hour, +day + 10 * hour, '8'],
    [+day + 9 * hour, +day + 10 * hour, '8']
  ]);
  await details.getByRole('button', { name: 'Закрыть', exact: true }).click();

  await drag(10, 11);
  await expect
    .poll(() => periods.at(-1))
    .toEqual([+day + 8 * hour, +day + 11 * hour]);
  await drag(9, 10);
  await expect
    .poll(() => periods.at(-1))
    .toEqual([+day + 9 * hour, +day + 12 * hour]);
  await page.mouse.click(x(10), y);
  await expect(page.getByTestId('Monitor-Instant')).toBeVisible();
  const at = +day + 10 * hour;
  await expect.poll(() => periods.at(-1)).toEqual([at, at + 1000]);
  await strip.press('ArrowRight');
  await expect.poll(() => periods.at(-1)).toEqual([at + 1000, at + 2000]);
  await strip.press('Escape');
  await expect(messages).toContainText('Сутки сообщение');
  await drag(8, 10);
  await expect(messages).toContainText('Утро сообщение');
  await page.mouse.dblclick(x(11), y);
  await expect(messages).toContainText('Сутки сообщение');
  await expect(page.getByTestId('Monitor-Range')).toHaveCount(0);
  fail = true;
  await drag(7, 12);
  await expect(
    page.getByRole('button', { name: 'Повторить', exact: true })
  ).toBeVisible();
  await expect(messages.locator('tbody tr')).toHaveCount(0);
  fail = false;
  await page.getByRole('button', { name: 'Повторить', exact: true }).click();
  await expect(messages).toContainText('Сутки сообщение');
  const failure = page.getByTestId('Notification').filter({
    hasText: 'Не удалось загрузить историю мониторинга'
  });
  await expect(failure).toBeVisible();
  await failure.getByRole('button', { name: 'Закрыть уведомление' }).click();
  await expect(failure).toBeHidden();
  await nowButton.click();
  await expect(page.getByTestId('LiveMonitor')).toContainText('Ручной');
  await expect(page.getByTestId('Monitor-Instant')).toHaveAttribute(
    'aria-current',
    'time'
  );
  await expect(page.getByTestId('Monitor-Range')).toHaveCount(0);
  await expect(strip).toBeVisible();
  await expect(nowButton).toHaveCount(0);
  await expect(page.getByTestId('Monitor-Instant')).toBeVisible();
  expect(await instance.evaluate(node => node.isConnected)).toBe(true);
  expect(state.ids.filter(Boolean)).toHaveLength(0);
});

test('параметр demo не подменяет реальные данные на странице', async ({
  page
}) => {
  await setup(page);
  await page.goto('/monitoring?demo=1');
  await expect(page.getByTestId('LiveMonitor')).toContainText('Прессование');
  await expect(page.getByTestId('Monitor-Demo')).toHaveCount(0);
  await expect(
    page.getByTestId('Monitor-Variables').locator('tbody tr')
  ).toHaveCount(3);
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
      'Monitor-Events',
      'Monitor-Actions',
      'Monitor-Variables'
    ]);
    expect(new Set(layout.items.map(item => item.top)).size).toBe(1);
    expect(new Set(layout.items.map(item => item.height)).size, JSON.stringify({width,items:layout.items})).toBe(1);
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
  await expect(page.getByTestId('Monitor-Actions').locator('.monitor__count')).toHaveText('2');
  await expect(page.getByTestId('LiveMonitor')).not.toContainText('Ожидание');
  await expect(page.getByTestId('Monitor-Actions')).not.toContainText('из 12');
  await expect(page.getByTestId('Monitor-Actions')).not.toContainText('Выдержка');
  await expect(page.getByTestId('Monitor-Events')).toContainText('Вход в систему');
  await expect(
    page.getByTestId('Monitor-Variables').locator('tbody tr').filter({hasText:'Задание частоты'}).locator('td')
  ).toHaveText(['3', 'Задание частоты', '0', '25', 'Двигатель']);
  await expect(
    page.getByTestId('Monitor-Variables').locator('tbody tr').filter({hasText:'Датчик положения'}).locator('td')
  ).toHaveText(['2', 'Датчик положения', '0', '0', 'Положение штока']);
  state.last = 3;
  await expect(rows).toHaveCount(2);
  if (process.env.SP_MONITOR_SCREEN)
    await page.screenshot({ path: process.env.SP_MONITOR_SCREEN });
  await page.getByRole('slider', { name: 'Время мониторинга' }).click();
  await expect(page.getByTestId('Monitor-Now')).toBeVisible();
  await expect(page.getByTestId('MonitoringHistory')).toBeVisible();
  state.last = 4;
  await expect.poll(() => state.cursors.includes('4.0')).toBeTruthy();
  await page.getByTestId('Monitor-Now').click();
  await expect(rows).toHaveCount(3);
  const readings = page.getByTestId('Monitor-Variables').locator('tbody tr');
  await expect(readings).toHaveCount(3);
  await expect(readings.first()).toContainText('95');
  await page.reload();
  await expect(page.getByTestId('LiveMonitor')).toContainText('Прессование', {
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
  await expect(page.getByTestId('LiveMonitor')).toContainText('Ручной');
  await expect(rows).toHaveCount(3);
  await expect(rows.filter({ hasText: 'Не удалось обновить мониторинг' })).toHaveCount(1);
  expect(state.versions[0]).toBe('initial');
  expect(state.versions.at(-1)).toBe('v1');
  await expect(page.getByTestId('Monitor-Actions')).toContainText('Насос');
  await expect(page.getByTestId('Monitor-Actions')).toContainText('Подвод штока');
  await expect(page.getByTestId('Monitor-Events').locator('tbody tr')).toHaveCount(1);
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

test('перемотка на секунду и минуту перемещает выбор через полночь',async ({page})=>{
  const start=+new Date(2026,11,15,0,0,0);
  await setup(page,start);
  const strip=page.getByTestId('MonitoringHistory');
  const date=page.locator('.monitor__calendar');
  await page.getByRole('button',{name:'На 1 секунду назад'}).click();
  await expect(date).toHaveAttribute('data-date','2026-12-14');
  await expect(strip).toHaveAttribute('aria-valuetext','23:59:59');
  await page.getByTitle('На 1 минуту назад').click();
  await expect(strip).toHaveAttribute('aria-valuetext','23:58:59');
  await page.getByTitle('На 1 секунду вперёд').click();
  await expect(strip).toHaveAttribute('aria-valuetext','23:59:00');
  await page.getByTitle('На 1 минуту вперёд').click();
  await expect(strip).toHaveAttribute('aria-valuetext','00:00:00');
  await expect(date).toHaveAttribute('data-date','2026-12-15');
  await page.getByTestId('Monitor-Now').click();
  await expect(page.getByTestId('Monitor-Instant')).toHaveAttribute('aria-current','time');
});

async function expectMonitorLoader(page, label) {
  const loader = page.getByTestId('Monitor-Loading');
  await expect(loader).toHaveCount(1);
  await expect(loader).toHaveAttribute('aria-label', label);
  await expect(loader).toHaveCSS('pointer-events', 'none');
  await expect(loader.locator('.loader__area')).toBeVisible();
  const rect = await loader.locator('.loader-component').boundingBox();
  const viewport = page.viewportSize();
  expect(Math.abs(rect.x + rect.width / 2 - viewport.width / 2)).toBeLessThan(1);
  expect(Math.abs(rect.y + rect.height / 2 - viewport.height / 2)).toBeLessThan(1);
  await expect(page.getByTestId('Monitor-Tables')).toHaveAttribute('aria-busy','true');
}

test('общий индикатор по центру не блокирует белое поле поиска и не мигает при обновлении',async({page})=>{
  await setup(page);
  const live = Promise.withResolvers();
  let calls = 0;
  await page.route('**/api/system-messages/live**',async route=>{
    if (++calls === 1) await live.promise;
    await route.fallback();
  });
  await page.reload();
  await expectMonitorLoader(page,'Загрузка мониторинга');
  live.resolve();
  const loader=page.getByTestId('Monitor-Loading');
  await expect(loader).toHaveCount(0);
  await expect.poll(()=>calls).toBeGreaterThan(1);
  await expect(loader).toHaveCount(0);

  const search=page.getByPlaceholder('Поиск',{exact:true});
  await expect(search).toHaveCSS('background-color','rgb(255, 255, 255)');
  const request=Promise.withResolvers();
  await page.route('**/api/system-messages/history?**',async route=>{
    await request.promise;
    const empty={rows:[],more:false,total:0};
    await route.fulfill({json:{messages:empty,actions:empty,events:empty}});
  });
  await search.fill('Давл');
  await expectMonitorLoader(page,'Поиск в журналах');
  await expect(search).toBeFocused();
  await search.evaluate(async field => {
    await Promise.all(field.getAnimations().map(animation => animation.finished));
  });
  await expect(search).toHaveCSS('background-color','rgb(255, 255, 255)');
  await search.press('End');
  await search.pressSequentially('ение');
  await expect(search).toHaveValue('Давление');
  request.resolve();
  await expect(loader).toHaveCount(0);
  await expect(page.getByTestId('Monitor-Tables')).toHaveAttribute('aria-busy','false');
});

test('длинный период сразу показывает журналы и сохраняет их при позднем ответе о переменных', async ({page}) => {
  await setup(page,+new Date(2026,11,18,13,0,0));
  let release;
  const pending = new Promise(resolve => {release = resolve;});
  const at = new Date(2026,11,13,16,10,40).toISOString();
  const record = { at, key: '1', employee: 'Петров Николай Петрович', name: 'Движение' };
  await page.route('**/api/system-messages/history?**', async route => {
    const part = new URL(route.request().url()).searchParams.get('part');
    if (part === 'variables') {
      await pending;

      return route.fulfill({json:{runs:[],variables:[{id:1,name:'Давление',unit:'number',marks:[[Date.parse(at)-1000,Date.parse(at)]],firstValue:0,lastValue:0}]}});
    }
    if (part === 'actions') return route.fulfill({json:{total:51,rows:[{...record,key:'2',name:'Пуск'}],more:false}});
    return route.fulfill({json:{variablesPending: part === 'journals',activity:{sessions:[{name: record.employee,mode:'login'}],variables:[]},
      actions:{rows:Array.from({length:50},(_,i)=>({...record,key:'item-'+i})),total:51,more:true},events:{rows:[],more:false},messages:{rows:[],more:false}}});
  });

  await page.locator('.monitor__date button').first().click();
  await page.locator('body > :not(#app)').getByText('11',{exact:true}).first().click();
  await page.locator('body > :not(#app)').getByText('16',{exact:true}).last().click();
  await page.getByRole('button',{name:'Сохранить',exact:true}).click();
  const actions = page.getByTestId('Monitor-Actions');
  await expect(actions).toContainText('Движение');
  await expect(page.locator('.monitor__summary')).not.toContainText('Петров Н.П.');
  await expect(page.locator('.monitor__summary')).toContainText('Без управления');
  await expectMonitorLoader(page,'Загрузка значений переменных');
  await expect(actions.getByRole('button',{name:/Ранее|Новее/})).toHaveCount(0);
  await actions.locator('table').evaluate(table=>{const el=table.parentElement;el.scrollTop=el.scrollHeight;});
  await expect(actions).toContainText('Пуск');
  await expect(actions.locator('tbody tr')).toHaveCount(51);
  release();
  const row = page.getByTestId('Monitor-Variables').locator('tbody tr').first();
  await expect(row.locator('time')).toHaveAttribute('datetime',at);
  await expect(page.getByTestId('Monitor-Loading')).toHaveCount(0);
  await expect(row.locator('.monitor__number')).toHaveText(['0','0']);
  await expect(actions).toContainText('Пуск');
});

test('календарь выбирает несколько дней, перемотка сохраняет длину интервала', async ({page})=>{
  const date=new Date(2026,11,18,13,0,0);
  const calls=[];
  await setup(page,+date);
  await page.route('**/api/system-messages/history?**',route=>{
    const params=new URL(route.request().url()).searchParams;
    calls.push(['from','to'].map(key=>Date.parse(params.get(key))));
    return route.fulfill({json:{activity:{variables:[],sessions:[]},
      actions:{rows:[],more:false},events:{rows:[],more:false},messages:{rows:[],more:false}}});
  });
  await page.locator('.monitor__date button').first().click();
  await page.getByText('11',{exact:true}).first().click();
  await page.getByText('16',{exact:true}).last().click();
  await page.getByRole('button',{name:'Сохранить',exact:true}).click();
  const from=+new Date(2026,11,11);
  const to=+new Date(2026,11,17);
  await expect.poll(()=>calls.at(-1)).toEqual([from,to]);
  await page.getByTitle('На 1 минуту вперёд').click();
  await expect.poll(()=>calls.at(-1)).toEqual([from+60000,to+60000]);
  await page.getByTitle('На 1 минуту назад').click();
  await expect.poll(()=>calls.at(-1)).toEqual([from,to]);
});


test('один поиск находит записи за первой страницей, числа и дату без повторной загрузки переменных',async({page})=>{
  await setup(page);
  const requests=[];
  const empty={rows:[],total:0,more:false};
  const at='2026-12-14T06:30:00Z';
  await page.route('**/api/system-messages/history?**',async route=>{
    const params=new URL(route.request().url()).searchParams;
    const part=params.get('part');
    const q=params.get('search');
    requests.push({part,q,page:params.get('page'),from:params.get('from')});
    if(part==='journals')return route.fulfill({json:{
      activity:{sessions:[],variables:[{id:9,name:'Напор',unit:'number',firstValue:2,lastValue:1.125,marks:[[Date.parse(at),Date.parse(at)]]}]},
      events:empty,actions:empty,messages:empty
    }});
    if(part==='events')return route.fulfill({json:{rows:[{key:'e51',name:'Давление 51',at}],more:false,total:51}});
    if(q!=='давление')return route.fulfill({json:{actions:empty,events:empty,messages:empty}});
    const events=Array.from({length:50},(_,i)=>({key:'e'+i,name:'Давление '+i,at}));

    return route.fulfill({json:{
      messages:{rows:[{source:'system',severity:'warning',id:'88',createdAt:at,title:'Давление в норме',description:''}],total:1,more:false},
      events:{rows:events,total:51,more:true},
      actions:{rows:[{name:'Изменить давление',at,key:'a',mode:'manual'}],more:false,total:1}
    }});
  });
  const search=page.getByPlaceholder('Поиск',{exact:true});
  const tables=page.getByTestId('Monitor-Tables');
  const events=page.getByTestId('Monitor-Events');
  const variables=page.getByTestId('Monitor-Variables');
  await expect(page.getByTestId('LiveMonitor')).not.toContainText('Инициалы');
  await expect(tables).not.toContainText('Иванов');
  await search.fill('ДАвление');
  await expect(page.getByTestId('Monitor-Messages')).toContainText('Давление в норме');
  await expect(page.getByTestId('Monitor-Actions')).toContainText('Изменить давление');
  await expect(variables.locator('tbody tr')).toHaveCount(1);
  await expect(events.locator('.monitor__count')).toHaveText('51');
  await events.locator('tbody tr').last().scrollIntoViewIfNeeded();
  await expect(events).toContainText('Давление 51');
  expect(requests.map(r=>[r.part,r.q])).toEqual([['search','давление'],['events','давление']]);
  await search.fill('такой строки нет');
  await expect(tables.locator('tbody tr')).toHaveCount(0);
  await expect(tables.locator('thead')).toHaveCount(4);
  await search.fill('');
  await expect(variables.locator('tbody tr')).toHaveCount(3);
  await page.getByTestId('MonitoringHistory').press('ArrowLeft');
  await expect(variables).toContainText('Напор');
  await search.fill('1.125');
  await expect(variables.locator('tbody tr')).toHaveCount(1);
  await expect.poll(()=>requests.at(-1)?.q).toBe('1.125');
  expect(requests.at(-1).from).toEqual(requests.find(row=>row.part==='journals').from);
  await search.fill('09:30');
  await expect(variables.locator('tbody tr')).toHaveCount(1);
  await search.fill('09:33');
  await expect(variables.locator('tbody tr')).toHaveCount(0);
  expect(requests.filter(row=>row.part==='journals')).toHaveLength(1);
});
