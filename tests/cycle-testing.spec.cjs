const { test, expect: baseExpect } = require('@playwright/test');

const expect = baseExpect.configure({ timeout: 15000 });

test.use({
  baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:8080',
  channel: process.env.PLAYWRIGHT_CHANNEL,
  viewport: { width: 1366, height: 768 }
});

async function fixture(page, role) {
  const user = { id: 1, role, login: 'Tester', serviceNumber: '001', token: 'fixture' };
  const cycles = [
    { id: 9, name: 'Проверка давления', description: 'Проверить показания', isTest: true, passed: true },
    { id: 7, name: 'Проверка датчика', description: 'Второй тест', isTest: true, passed: false },
    { id: 6, name: 'Рабочий цикл', isTest: false },
    { id: 5, name: 'Другой рабочий цикл', isTest: false }
  ];

  await page.addInitScript(actor => localStorage.setItem('auth', JSON.stringify(actor)), user);
  await page.routeWebSocket('**/socket.io/**', () => {});
  await page.route(url => url.pathname.startsWith('/api/'), async route => {
    const url = new URL(route.request().url());
    const responses = {
      '/api/auth/check': { ok: true, user },
      '/api/health': { status: 'ok' },
      '/api/journals/auto/entry': { id: 11 },
      '/api/journals/manual/entry': { id: 12 },
      '/api/system-settings': { workMode: null },
      '/api/users/1': { ...user, initial: 'Иванов И.И.', requisites: [], note: '' },
      '/api/users/pagination/all': { rows: [], count: 0 },
      '/api/stop-button/settings/readiness': { ready: true },
      '/api/automatic-mode': cycles.filter(c => c.isTest === (url.searchParams.get('isTest') === 'true')),
      '/api/automatic-mode/tests': cycles.filter(c => c.isTest),
      '/api/automatic-mode/7': cycles.find(c => c.id === 7),
      '/api/automatic-mode/order': { success: true }
    };
    return route.fulfill({ json: responses[url.pathname] ?? [] });
  });

  return cycles;
}

test('повторный вход ждёт соединения, а ошибки попадают в мониторинг до перезагрузки', async ({page}) => {
  await fixture(page, 'admin');
  const handshakes = [];
  const commands = [];
  const sockets = [];
  const layout = [{ i: 'schedule:21', x: 0, y: 0, w: 6, h: 5 }];

  await page.route('**/api/system-settings', route => route.fulfill({
    json: { workMode: null, automaticModeDashboardLayout: layout }
  }));
  await page.route('**/api/system-messages/live**', route => route.fulfill({
    json: { messages: [], panels: [], now: Date.now(), more: false, cursor: '1.1' }
  }));
  await page.route('**/api/schedules?**', route => route.fulfill({
    json: { count: 1, rows: [{ id: 21, name: 'Частота', type: 'linear', variableId: 88 }] }
  }));
  await page.route('**/socket.io/**', async route => {
    const req = route.request();
    if (!new URL(req.url()).searchParams.has('sid'))
      return route.fulfill({ body: '0{"sid":"poll","upgrades":[],"pingInterval":60000,"pingTimeout":60000,"maxPayload":1000000}' });
    if (req.method() === 'POST') return route.fulfill({ body: 'ok' });
    await new Promise(resolve => setTimeout(resolve, 300));
    return route.fulfill({ body: '6' });
  });
  await page.routeWebSocket('**/socket.io/**', socket => {
    socket.onMessage(message => {
      if (typeof message !== 'string') return;
      if (message.startsWith('40/automatic-mode,')) {
        sockets.push(socket);
        handshakes.push(() => socket.send('40/automatic-mode,{"sid":"test"}'));
      }
      const ack = message.match(/^42\/automatic-mode,(\d+)\[/);
      if (!ack) return;
      const [name] = JSON.parse(message.slice(message.indexOf('[')));
      commands.push(name);
      socket.send('43/automatic-mode,' + ack[1] + '[{"success":true}]');
    });
    socket.send('0{"sid":"mock","upgrades":[],"pingInterval":60000,"pingTimeout":60000,"maxPayload":1000000}');
  });
  const errors = [];
  page.on('console', line => {
    if (line.text().includes('Команда не отправлена')) errors.push(line.text());
  });
  await page.goto('/');
  const enter = page.locator('.main-page__card').filter({ hasText: 'Автоматический режим' });
  await enter.click();
  await expect(page.getByTestId('AutoMode-CycleFilter')).toContainText('Рабочий цикл');
  await expect.poll(() => handshakes.length).toBe(1);
  handshakes[0]();
  await expect.poll(() => commands.includes('physical-control:bind')).toBeTruthy();
  const progress = (socket, status) => socket.send('42/automatic-mode,' + JSON.stringify([
    'cycle:progress', { cycleId: 6, status, completedActions: 0, totalActions: 1 }
  ]));

  progress(sockets[0], 'running');
  await expect(page.locator('.auto-mode__status-label')).toContainText('В РАБОТЕ');
  progress(sockets[0], 'emergency');
  await expect(page.locator('.auto-mode__status-label')).toContainText('АВАРИЯ');
  await page.goBack();
  await enter.click();
  await expect.poll(() => handshakes.length).toBe(2);
  await expect(page.locator('[data-widget="schedule:21"]')).toBeVisible();
  handshakes[1]();
  await expect.poll(() => commands.filter(v => v === 'physical-control:bind').length).toBeGreaterThan(1);
  progress(sockets[1], 'running');
  await expect(page.locator('.auto-mode__status-label')).toContainText('В РАБОТЕ');
  await page.goBack();
  await enter.click();
  await expect.poll(() => handshakes.length).toBe(3);
  await expect(page.locator('[data-widget="schedule:21"]')).toBeVisible();
  expect(errors).toEqual([]);
  await expect(page.getByText('Нет соединения с сервером циклов')).toHaveCount(0);
  handshakes[2]();
  await expect.poll(() => commands.filter(v => v === 'chart-history:selection').length).toBe(1);
  expect(commands).not.toContain('cycle:start');
  sockets[2].send('42/automatic-mode,' + JSON.stringify([
    'equipment:emergency-stop-result', {success:false, message:'Тестовый отказ контроллера'}
  ]));
  await expect(page.getByText('Тестовый отказ контроллера').first()).toBeVisible();
  sockets[2].send('41/automatic-mode,');
  await expect(page.getByText('Потеряно соединение с сервером циклов').first()).toBeVisible();
  await page.goBack();
  await page.locator('.main-page__card').filter({ hasText: 'Мониторинг' }).click();
  const rows = page.getByTestId('Monitor-Messages').locator('tbody tr');
  await expect(rows.first()).toContainText('Потеряно соединение с сервером циклов');
  await expect(rows.filter({hasText:'Потеряно соединение с сервером циклов'})).toHaveCount(1);
  await expect(rows.filter({hasText:'Тестовый отказ контроллера'})).toHaveCount(1);
  await page.reload();
  await expect(page.getByTestId('LiveMonitor')).toBeVisible();
  await expect(rows).toHaveCount(0);
});

test('оператор выбирает тест из правого окна без автоматического запуска', async ({ page }) => {
  const cycles = await fixture(page, 'operator');
  await page.goto('/');
  const button = page.getByTestId('MainPage-Testing');
  await expect(button).toContainText('Пройдено 1 из 2');
  await button.click();
  const panel = page.getByTestId('CycleTesting');
  await expect(panel).toBeVisible();
  await expect(panel.locator('h3')).toHaveText(['Проверка давления', 'Проверка датчика']);
  await expect(panel).toContainText('Второй тест');
  await panel.getByTestId('CycleTesting-7').getByRole('button', { name: 'Запустить' }).click();
  await expect(page).toHaveURL(/production\/auto\?testCycle=7/);
  await expect(page.getByTestId('AutoMode-CycleFilter')).toContainText('Проверка датчика');
  await expect(page.locator('.auto-mode__status-row')).toHaveCount(0);
  cycles[1].passed = true;
  await page.goto('/');
  await expect(button).toContainText('Тесты пройдены 2 из 2');
  await button.click();
  await expect(panel.getByText('Пройден', { exact: true })).toHaveCount(2);
});

test('повторы, показания и таймеры при быстрой смене направления', async ({
  page
}) => {
  const tests = await fixture(page, 'admin');
  const snapshot = (id, name, extra = {}) => ({
    operationId: id,
    cycleActionId: 'act-' + id,
    operationSnapshot: {
      id,
      name,
      description: '',
      resultVariables: [],
      characteristicVariables: [],
      ...extra
    }
  });
  tests[1].actionIds = [11, 12, 0];
  tests[1].actionData = [
    snapshot(11, 'Вниз', {
      resultVariables: [
        {
          variableId: 7,
          name: 'Давление',
          description: '',
          registerAddress: 20,
          compareValueSource: 'compare-variable',
          compareOperator: 'gte',
          compareRightVariableId: 8,
          compareRightVariableName: 'Уставка давления',
          sortOrder: 0
        }
      ],
      waitAssignments: [{ waitMs: 2000, sortOrder: 1 }]
    }),
    snapshot(12, 'Вверх'),
    snapshot(0, 'Зацикливание', { loop: { type: 'repeat', count: 100 } })
  ];

  let socket;
  await page.routeWebSocket('**/socket.io/**', connection => {
    connection.onMessage(message => {
      if (typeof message !== 'string') return;

      const name = message.match(/^40(\/[^,]+),/)?.[1];
      if (!name) return;

      if (name === '/automatic-mode') socket = connection;
      connection.send('40' + name + ',{"sid":"client"}');
    });
    connection.send(
      '0{"sid":"mock","upgrades":[],"pingInterval":60000,"pingTimeout":60000,"maxPayload":1000000}'
    );
  });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/production/auto?testCycle=7');
  const filter = page.getByTestId('AutoMode-CycleFilter');
  await expect(filter).toContainText('Проверка датчика');
  await expect.poll(() => !!socket).toBeTruthy();

  const assertControls = async () => {
    const field = await filter.locator('.filter__header').boundingBox();
    const button = await page
      .getByTestId('AutoMode-EmergencyStop')
      .boundingBox();
    expect(Math.abs(button.y - field.y)).toBeLessThan(1);
    expect(Math.abs(button.height - field.height)).toBeLessThan(1);
  };

  await assertControls();
  const send = (kind, ms, data) =>
    socket.send(
      '42/automatic-mode,' +
        JSON.stringify([
          kind + ':progress',
          { cycleId: 7, timestamp: new Date(ms), status: 'running', ...data }
        ])
    );
  const cycle = (ms, id, loopIteration) =>
    send('cycle', ms, {
      currentActionId: id,
      currentCycleActionId: 'act-' + id,
      loopIteration,
      loopTotal: 100
    });
  const step = (ms, type, status, extra) =>
    send('action', ms, {
      actionId: 11,
      cycleActionId: 'act-11',
      currentStepType: type,
      currentStepStatus: status,
      currentStepOrder: type === 'wait' ? 1 : 0,
      completedResults: type === 'wait' ? 1 : 0,
      ...extra
    });
  const down = page.getByTestId('AutoModeActionList-Item-1');
  const up = page.getByTestId('AutoModeActionList-Item-2');
  const rows = down.locator('.auto-action-item__variable');
  cycle(1000, 11, 1);
  step(1000, 'compare', 'running', { actualValue: 0, compareRightValue: 50 });
  await expect(page.getByTestId('AutoMode-Loop')).toHaveText('Повтор 1 из 100');
  await assertControls();
  await expect(rows.first()).toContainText('Уставка давления');
  await expect(rows.first()).toContainText('Текущее 0');
  await expect(rows.first()).toContainText('Задано 50');
  await expect(rows.last()).toContainText('Прошло 00:00,0');
  step(1300, 'compare', 'running', {
    actualValue: 4.39898765,
    compareRightValue: Math.fround(4.4)
  });
  const result = rows.first().locator('.auto-action-item__variable-row').last();
  await expect(result.locator('span').first()).toHaveText('Текущее 4.398');
  await expect(result.locator('span').last()).toHaveText('Задано 4.4');
  step(1400, 'compare', 'running', { actualValue: 12, compareRightValue: 25 });
  await expect(rows.first()).toContainText('Текущее 12');
  await expect(rows.first()).toContainText('Задано 25');
  step(1500, 'compare', 'completed', {
    actualValue: 25,
    compareRightValue: 25
  });
  step(1500, 'wait', 'running');
  await expect(rows.first()).toContainText('Прошло 00:00,5');
  await expect(rows.last()).toContainText(/Осталось 00:01,/);
  if (process.env.SP_WIDGET_SCREEN)
    await page.screenshot({
      path: process.env.SP_WIDGET_SCREEN.replace('.png', '-action.png')
    });
  step(3500, 'wait', 'completed');
  send('action', 3500, {
    actionId: 11,
    cycleActionId: 'act-11',
    status: 'completed'
  });
  send('cycle', 3500, {
    currentActionId: 11,
    currentCycleActionId: 'act-11',
    actionCompleted: true,
    loopIteration: 1,
    loopTotal: 100
  });
  const started = Date.now();
  cycle(3500, 12, 1);
  await expect(up).toHaveClass(/auto-action-item--active/, { timeout: 950 });
  console.log('Direction update (ms)', Date.now() - started);
  await expect(down).not.toHaveClass(/auto-action-item--active/);
  cycle(4200, 0, 1);
  cycle(4201, 11, 2);
  await expect(page.getByTestId('AutoMode-Loop')).toHaveText('Повтор 2 из 100');
  await expect(down).toContainText('Ранее 00:02,5');
  await expect(down).not.toContainText('Текущее 25');
  await page.setViewportSize({ width: 1024, height: 768 });
  await assertControls();
  expect(errors).toEqual([]);
});

test('повторная попытка с аварией, таблица переменной и независимый график', async ({
  page
}) => {
  const tests = await fixture(page, 'admin');
  const variable = {
    id: 8,
    name: 'Частота двигателя',
    registerAddress: 20,
    measurementUnit: 'number'
  };
  const schedule = {
    id: 8,
    name: 'График частоты',
    type: 'linear',
    variableId: 8,
    variable
  };
  const gauges = ['Шток', 'Поршень'].map((name, index) => ({
    id: 16 + index,
    name,
    type: 'step',
    variableId: 16 + index,
    variable: { ...variable, id: 16 + index, name },
    data: { points: [[0, 0]] }
  }));

  await page.route('**/api/variables', route =>
    route.fulfill({ json: [variable, ...gauges.map(gauge => gauge.variable)] })
  );
  await page.route('**/api/schedules?**', route =>
    route.fulfill({ json: { rows: [schedule, ...gauges], count: 3 } })
  );
  const sockets = new Map();
  const handshake =
    '0' +
    JSON.stringify({
      sid: 'mock',
      upgrades: [],
      pingInterval: 60000,
      pingTimeout: 60000,
      maxPayload: 1e6
    });
  const subscribed = [];
  const packets = [];

  await page.routeWebSocket('**/socket.io/**', socket => {
    socket.onMessage(message => {
      if (typeof message !== 'string') return;

      const name = message.match(/^40(\/[^,]+),/)?.[1];
      if (name) {
        sockets.set(name, socket);
        socket.send('40' + name + ',{"sid":"mock"}');
      }
      const ack = message.match(/^42(\/[^,]+),(\d+)\[/);
      if (ack) socket.send('43' + ack[1] + ',' + ack[2] + '[{"success":true}]');
    });
    socket.send(handshake);
  });
  await page.route('**/socket.io/**', async route => {
    const request = route.request();
    if (!new URL(request.url()).searchParams.has('sid'))
      return route.fulfill({ body: handshake });

    if (request.method() === 'POST') {
      for (const packet of (request.postData() ?? '').split('\x1e')) {
        const name = packet.match(/^40(\/[^,]+),/)?.[1];
        if (name) packets.push('40' + name + ',{"sid":"mock"}');
        if (packet.startsWith('42/variables,')) {
          const [event, data] = JSON.parse(packet.slice(packet.indexOf('[')));
          if (event === 'variables:subscribe') subscribed.push(data);
        }
      }

      return route.fulfill({ body: 'ok' });
    }
    await new Promise(resolve => setTimeout(resolve, 70));
    return route.fulfill({ body: packets.shift() ?? '6' });
  });

  await page.goto('/');
  const button = page.getByTestId('MainPage-Testing');
  await expect(button).toContainText('Пройдено 1 из 2');
  await button.click();
  const panel = page.getByTestId('CycleTesting');
  const close = panel.getByRole('button', { name: 'Закрыть', exact: true });
  await expect(close).toBeVisible();
  await expect
    .poll(async () => {
      const mod = await panel.boundingBox();
      const box = await close.boundingBox();

      return Math.abs(box.x + box.width / 2 - mod.x - mod.width / 2);
    })
    .toBeLessThan(3);
  if (process.env.SP_WIDGET_SCREEN)
    await page.screenshot({
      path: process.env.SP_WIDGET_SCREEN.replace('.png', '-modal.png')
    });
  await panel
    .getByTestId('CycleTesting-9')
    .getByRole('button', { name: 'Запустить' })
    .click();
  const filter = page.getByTestId('AutoMode-CycleFilter');
  await expect(filter).toContainText('Проверка давления');
  await expect.poll(() => sockets.has('/automatic-mode')).toBeTruthy();
  /** @returns {Promise<number>} */
  const heightDiff = async () => {
    const cycle = await filter.locator('.filter__header').boundingBox();
    const stop = await page.getByTestId('AutoMode-EmergencyStop').boundingBox();

    return Math.abs(cycle.height - stop.height);
  };
  if (process.env.SP_WIDGET_SCREEN)
    await page.screenshot({
      path: process.env.SP_WIDGET_SCREEN.replace('.png', '-idle.png')
    });
  await expect.poll(heightDiff).toBeLessThan(1);
  sockets.get('/automatic-mode').send('42/automatic-mode,' + JSON.stringify([
    'equipment:emergency-stop-result', { success: true, message: 'Контроллер подтвердил значения обеих переменных' }
  ]));
  const dashboard = page.getByTestId('SensorDashboard');
  await dashboard
    .getByText('Добавить переменную', { exact: true })
    .first()
    .click();
  await page.getByText(variable.name, { exact: true }).first().click();
  const widget = page.locator('[data-widget="variable:8"]');
  await expect(widget).toBeVisible();
  await expect(page.getByText('Контроллер подтвердил значения обеих переменных')).toHaveCount(0);
  await expect(widget.getByRole('columnheader')).toHaveText([
    'Время',
    'Значение'
  ]);
  await expect(widget.locator('canvas')).toHaveCount(0);
  await expect(widget.locator('select')).toHaveCount(0);
  await expect(widget.getByRole('cell')).toHaveCount(0);
  const initial = await widget.boundingBox();
  const handle = await widget.locator('.sensor-dashboard__title').boundingBox();
  await page.mouse.move(handle.x + 40, handle.y + 6);
  await page.mouse.down();
  await page.mouse.move(handle.x + 115, handle.y + 6, { steps: 12 });
  await page.mouse.up();
  await expect
    .poll(async () => (await widget.boundingBox()).x)
    .toBeGreaterThan(initial.x + 30);
  const position = await widget.boundingBox();
  await page.mouse.move(
    position.x + position.width - 6,
    position.y + position.height - 6
  );
  await page.mouse.down();
  await page.mouse.move(
    position.x + position.width - 6,
    position.y + position.height + 72,
    { steps: 10 }
  );
  await page.mouse.up();
  await expect
    .poll(async () => (await widget.boundingBox()).height)
    .toBeGreaterThan(initial.height + 50);
  await dashboard.getByText('Добавить график', { exact: true }).first().click();
  await page.getByText(schedule.name, { exact: true }).first().click();
  const graph = page.locator('[data-widget="schedule:8"]');
  await expect(graph.locator('select')).toHaveCount(0);
  await expect(widget.locator('select')).toHaveCount(0);

  /** @returns {void} */
  const progress = status =>
    sockets
      .get('/automatic-mode')
      .send(
        '42/automatic-mode,' +
          JSON.stringify([
            'cycle:progress',
            { cycleId: 9, status, completedActions: 0, totalActions: 1 }
          ])
      );
  progress('running');
  await expect
    .poll(() => subscribed.at(-1))
    .toEqual({ variableIds: [8], intervalMs: 500 });
  /** @returns {number} */
  const pushValue = value =>
    packets.push(
      '42/variables,' +
        JSON.stringify(['variables:values', [{ variableId: 8, value }]])
    );
  pushValue(0);
  await expect(widget.getByRole('cell').last()).toHaveText('0');
  pushValue(25);
  await expect(widget.getByRole('cell').last()).toHaveText('25');
  await expect(graph.getByRole('cell').last()).toHaveText('25');
  pushValue(5.992);
  pushValue(5.992);
  pushValue(25);
  await expect(widget.getByRole('cell')).toHaveCount(8);
  await expect(graph.getByRole('cell')).toHaveCount(8);
  await expect(widget.getByText('5.992', { exact: true })).toHaveCount(1);

  for (const gauge of gauges) {
    await dashboard.getByText('Добавить график', { exact: true }).first().click();
    await page.getByText(gauge.name, { exact: true }).first().click();
  }
  const rod = page.locator('[data-widget="schedule:16"]');
  const piston = page.locator('[data-widget="schedule:17"]');
  const rodReading = rod.locator('output');
  const pistonReading = piston.locator('output');
  /** @returns {number} */
  const pushPacket = values => packets.push(
    '42/variables,' + JSON.stringify(['variables:values', values])
  );

  await expect(rodReading).toHaveText('-');
  await expect(pistonReading).toHaveText('-');
  pushPacket([{ variableId: 16, value: 4.136 }, { variableId: 17, value: 4.242 }]);
  await expect(rodReading).toHaveText('4.136');
  await expect(pistonReading).toHaveText('4.242');
  const freshColor = await pistonReading.evaluate(element => getComputedStyle(element).color);
  pushPacket([]);
  await expect(rodReading).toHaveText('4.136');
  await expect(pistonReading).toHaveText('4.242');
  await expect(rod.getByRole('cell')).toHaveCount(2);
  await expect(pistonReading).toHaveCSS('color', freshColor);
  await expect(dashboard.getByText('Последний замер')).toHaveCount(0);
  if (process.env.SP_WIDGET_SCREEN)
    await piston.screenshot({ path: process.env.SP_WIDGET_SCREEN.replace('.png', '-stale.png') });

  pushPacket([{ variableId: 16, value: -0.0005 }]);
  await expect(rodReading).toHaveText('-0.0005');
  await expect(rod.getByRole('cell').last()).toHaveText('-0.0005');
  await expect(pistonReading).toHaveText('4.242');
  pushPacket([{ variableId: 16, value: 0.009 }, { variableId: 17, value: 0 }]);
  await expect(rodReading).toHaveText('0.009');
  await expect(pistonReading).toHaveText('0');
  await expect(piston.getByRole('cell').last()).toHaveText('0');
  await expect(piston.getByRole('cell')).toHaveCount(4);
  if (process.env.SP_WIDGET_SCREEN)
    await page.screenshot({ path: process.env.SP_WIDGET_SCREEN });

  progress('emergency');
  await expect(page.locator('.auto-mode__status-label')).toContainText(
    'ТЕСТ НЕ ПРОЙДЕН'
  );
  await expect.poll(heightDiff).toBeLessThan(1);
  if (process.env.SP_WIDGET_SCREEN)
    await page.screenshot({
      path: process.env.SP_WIDGET_SCREEN.replace('.png', '-failed.png')
    });
  progress('running');
  await expect(widget.getByRole('cell')).toHaveCount(0);
  progress('emergency');
  await expect(page.locator('.auto-mode__status-label')).toContainText(
    'ТЕСТ НЕ ПРОЙДЕН'
  );
  await expect(widget.getByRole('cell')).toHaveCount(0);
  await page.evaluate(() => localStorage.setItem('sensor-dashboard-chart-intervals-v1',
    JSON.stringify({ 8: 10000, 'variable:8': 1000 })));
  const before = await widget.boundingBox();
  // Список переменных приходит позже настроек графиков.
  await page.route('**/api/variables', async route => {
    await new Promise(resolve => setTimeout(resolve, 450));
    await route.fallback();
  });
  await page.reload();
  await expect(widget.locator('select')).toHaveCount(0);
  await expect(graph.locator('select')).toHaveCount(0);
  await expect
    .poll(async () => (await widget.boundingBox()).x)
    .toBeCloseTo(before.x, 0);
  await expect
    .poll(async () => (await widget.boundingBox()).height)
    .toBeCloseTo(before.height, 0);
  await widget.getByRole('button', { name: /Удалить/ }).click();
  await expect(widget).toHaveCount(0);
  await expect(graph).toBeVisible();
  tests[0].passed = false;
  await page.goto('/');
  await expect(button).toContainText('Тесты не пройдены');
  await button.click();
  await expect(panel.getByTestId('CycleTesting-9')).toContainText('Не пройден');
  await close.click();
  await expect(panel).not.toBeVisible();
});

test('наблюдатель видит отчёты и наблюдение, но не может перейти к управлению', async ({ page }) => {
  await fixture(page, 'observer');
  await page.goto('/');
  const cards = page.locator('.main-page__card-text');
  await expect(cards).toHaveText(['Отчёты', 'Режим наблюдателя']);
  await page.getByTestId('MainPage-Testing').click();
  await expect(page.getByTestId('CycleTesting')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Запустить' })).toHaveCount(0);
  await page.goto('/production/auto');
  await expect(page.getByTestId('MainPage')).toBeVisible();
  await page.goto('/storage');
  await expect(page.getByTestId('ReportsToolbar')).toBeVisible();
});

const modeBusy = 'Страницу «Автоматический режим» сейчас использует другой сотрудник (Иванов И.И.). Дождитесь его выхода из режима.';

test('при отказе во входе в занятый режим сохраняется прежняя страница и сеанс', async ({ page }) => {
  await fixture(page, 'admin');
  let occupied = true;
  const exits = [];
  page.on('request', request => {
    if (request.url().includes('/sessions/12/exit')) exits.push(request.url());
  });
  await page.route('**/api/journals/auto/entry', route =>
    route.fulfill(occupied ? { status: 409, json: { message: modeBusy } } : { json: { id: 11 } })
  );

  await page.goto('/production/manual');
  await expect(page.getByTestId('ManualMode')).toBeVisible();
  const nav = page.getByRole('navigation', { name: 'Быстрый доступ' });
  const switchMode = async () => {
    const link = nav.getByRole('link', { name: 'Автоматический режим' });
    if (!(await link.isVisible())) await nav.getByRole('button', { name: 'Режимы' }).click();
    await link.click();
  };
  await switchMode();
  await expect(page.getByRole('status').filter({ hasText: modeBusy })).toBeVisible();
  await expect(page).toHaveURL(/production\/manual$/);
  await expect(page.getByTestId('AutoMode')).toHaveCount(0);
  expect(exits).toHaveLength(0);

  occupied = false;
  await switchMode();
  await expect(page.getByTestId('AutoMode')).toBeVisible();
});

test('прямая ссылка на занятый режим ведёт на главную с инициалами сотрудника', async ({ page }) => {
  await fixture(page, 'operator');
  await page.route('**/api/journals/auto/entry', route =>
    route.fulfill({ status: 409, json: { message: modeBusy } })
  );
  await page.goto('/production/auto?testCycle=7');
  await expect(page.getByTestId('MainPage')).toBeVisible();
  await expect(page.getByRole('status').filter({ hasText: modeBusy })).toBeVisible();
  await expect(page.getByTestId('AutoMode')).toHaveCount(0);
});

test('без подтверждения сервера страница управления не открывается', async ({ page }) => {
  await fixture(page, 'admin');
  await page.route('**/api/journals/manual/entry', route =>
    route.fulfill({ status: 201, body: 'null', contentType: 'application/json' })
  );
  await page.goto('/');
  await page.locator('.main-page__card-text').filter({ hasText: 'Ручной режим' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Не удалось проверить доступ к режиму' })).toBeVisible();
  await expect(page.getByTestId('MainPage')).toBeVisible();
  await expect(page.getByTestId('ManualMode')).toHaveCount(0);
});

test('после потери сеанса занятая страница закрывается при подтверждении активности', async ({ page }) => {
  await fixture(page, 'admin');
  await page.goto('/production/auto');
  await expect(page.getByTestId('AutoMode')).toBeVisible();
  await page.route('**/api/journals/auto/entry', route =>
    route.fulfill({ status: 409, json: { message: modeBusy } })
  );
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await expect(page.getByTestId('MainPage')).toBeVisible();
  await expect(page.getByRole('status').filter({ hasText: modeBusy })).toBeVisible();
});

test('сортировка тестов сохраняет порядок только тестового каталога', async ({ page }) => {
  await fixture(page, 'admin');
  await page.goto('/settings/test-cycles');
  const first = page.getByTestId('CyclesPage-DragHandle-9');
  const second = page.getByTestId('CyclesPage-DragHandle-7');
  await expect(first).toBeVisible();
  await expect(page.getByTestId('CyclesPage-Row-6')).toHaveCount(0);
  const request = page.waitForRequest('**/api/automatic-mode/order', { timeout: 8000 });
  await first.dragTo(second, { targetPosition: { x: 10, y: 29 } });
  expect((await request).postDataJSON()).toEqual({ isTest: true, ids: [7, 9] });
  await page.getByTestId('CyclesPage-CreateBtn').click();
  await expect(page).toHaveURL(/test-cycles\/editor/);
  await expect(page.getByTestId('CycleEditor-Name')).toBeVisible();
});

test('копия теста остаётся в своём редакторе, порядок рабочих циклов независим', async ({ page }) => {
  await fixture(page, 'admin');
  await page.goto('/settings/test-cycles');
  await page.getByTestId('CyclesPage-Row-7').click();
  await page.getByTestId('CyclesPage-CopyBtn').click();
  await expect(page).toHaveURL(/test-cycles\/editor\?copyFrom=7/);
  const title = page.getByTestId('CycleEditor-Name');
  await expect(title.locator('input')).toHaveValue('Проверка датчика (копия)');
  await page.getByTestId('CycleEditor-DescriptionToggle').click();
  await expect(page.getByTestId('CycleEditor-Description').locator('textarea')).toHaveValue('Второй тест');
  await page.goto('/settings/cycles');
  const first = page.getByTestId('CyclesPage-DragHandle-6');
  const second = page.getByTestId('CyclesPage-DragHandle-5');
  await expect(first).toBeVisible();
  await expect(page.getByTestId('CyclesPage-Row-7')).toHaveCount(0);
  const request = page.waitForRequest('**/api/automatic-mode/order', { timeout: 8000 });
  await first.dragTo(second, { targetPosition: { x: 10, y: 29 } });
  expect((await request).postDataJSON()).toEqual({ isTest: false, ids: [5, 6] });
});

test('поля профиля сохраняют фон названия и описания цикла при вводе', async ({ page }) => {
  await fixture(page, 'admin');
  await page.goto('/settings/cycles/editor/0');
  await page.getByTestId('CycleEditor-DescriptionToggle').click();

  const blue = 'rgb(248, 249, 253)';

  await expect(page.getByTestId('CycleEditor-Name')).toHaveCSS('background-color', blue);
  await expect(page.getByTestId('CycleEditor-Description').locator('textarea')).toHaveCSS('background-color', blue);
  await page.goto('/profile/1');

  const profile = page.locator('.users-block');
  const name = profile.getByPlaceholder('Введите ФИО');
  const note = profile.getByPlaceholder('Введите примечание');

  await expect(name).toHaveValue('Иванов И.И.');
  await expect(note).toBeVisible();
  await name.focus();

  for (const field of await profile.locator('fieldset.input-yui-kit:has(:read-write)').all()) {
    await expect(field).toHaveCSS('background-color', blue);
  }

  await note.fill('Текст примечания');
  await expect(note).toHaveCSS('background-color', blue);
  await expect(profile.locator('.select-list-yui-kit__current').first()).toHaveCSS('background-color', blue);
});

test('список должностей укладывается в поле на узком экране', async ({ page }) => {
  await fixture(page, 'admin');
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto('/settings/employee');
  await page.getByTestId('UsersPage-Content-Buttons-Button-1').click();
  const field = page.locator('.stable-contact-info__row-dropdown-wrapper');
  await expect(field).toContainText('Наблюдатель');
  await field.click();
  const list = field.locator('.select-list-yui-kit__list');
  await expect(list).toBeVisible();
  const rect = await list.boundingBox();
  const box = await field.boundingBox();
  expect(rect.width).toBeLessThanOrEqual(box.width + 1);
  expect(rect.x + rect.width).toBeLessThanOrEqual(1024);
});

test('ветка по времени заменяет аварию, пропускает задержку и сохраняет адрес перехода в копии', async ({ page }) => {
  await fixture(page, 'admin');
  await page.setViewportSize({ width: 1366, height: 768 });
  const step = (id, name, cycleActionId) => ({
    operationId: id,
    cycleActionId,
    operationSnapshot: {
      id, name, description: '', resultVariables: [], characteristicVariables: [],
      waitAssignments: id ? [] : [{ stepType: 'wait', waitMs: 3000, sortOrder: 0 }]
    }
  });
  let data = {
    id: 21, name: 'Цикл с задержкой', actionIds: [56,0,57],
    actionData: [
      step(56, 'Быстрый подвод ВКЛ', 'first'),
      step(0, 'Задержка', 'delay'),
      step(57, 'Быстрый подвод выкл', 'last')
    ],
    stopActionIds: [42], stopActionData: [step(42, 'Остановить', 'stop')]
  };
  let copy;
  const assignments = [1, 2, 3, 4].map(id => ({
    id, variableId: id, value: 0, sortOrder: id, allowUserOverride: true,
    variable: {id, name: 'Клапан ' + id, registerAddress: 110 + id, description: 'Команда'}
  }));
  await page.route('**/api/operations', route => route.fulfill({
    json: [{id: 18, name: 'Отвод', description: 'Вернуть шток', variableAssignments: assignments}]
  }));
  await page.route('**/api/automatic-mode/21*', route => {
    if (route.request().method() !== 'GET') data = { id: 21, ...route.request().postDataJSON() };
    return route.fulfill({ json: data });
  });
  await page.route('**/api/automatic-mode', route => {
    copy = {id:22, ...route.request().postDataJSON()};
    return route.fulfill({json: copy});
  });

  await page.goto('/settings/cycles/editor/21');
  const main = page.locator('.cycle-action-node').filter({ hasText: 'Быстрый подвод ВКЛ' });
  const input = main.locator('input[type=number]');
  await expect(input).toBeDisabled();
  await main.getByText('Условие', { exact: true }).click();
  await expect(input).toBeEnabled();
  await input.fill('2.5');
  const alarm = page.locator('.cycle-action-node--alarm');
  await expect(alarm).toHaveCount(1);
  await expect(alarm.getByRole('button', {name: 'Добавить блок'})).toHaveCount(0);
  await expect(alarm.locator('.vue-flow__handle.source')).toHaveCount(0);
  await expect(alarm.getByText('Заменить действие')).toHaveCount(0);
  await main.getByText('Условие', { exact: true }).click();
  const prompt = page.getByText('Вы уверены, что хотите удалить цепочку?', {exact: true});
  await expect(prompt).toBeVisible();
  await page.getByRole('button', {name:'Отмена',exact:true}).click();
  await expect(prompt).toHaveCount(0);
  await expect(input).toHaveValue('2.5');
  await alarm.locator('.cycle-action-node__header .cycle-action-node__menu').click();
  await expect(alarm.locator('.cycle-action-node__dropdown-item')).toHaveText(['Заменить действие']);
  await alarm.getByText('Заменить действие').click();
  await page.getByTestId('CycleEditor-AddRow-18').click();
  await page.getByTestId('CycleEditor-AddConfirm').click();
  const side = page.locator('.cycle-action-node--alternative');
  const join = side.getByTestId('CycleEditor-Join-SelectedText');
  await expect(join).toHaveText('Выключение');
  await expect.poll(async () => {
    const field = await join.boundingBox();
    const panel = await page.getByTestId('CycleEditor-ButtonSaveAndCancel').boundingBox();
    return field && panel && field.y + field.height < panel.y;
  }).toBe(true);
  await join.click();
  const choices = side.getByTestId('CycleEditor-Join-OptionsList');
  await expect(choices.locator('li')).toHaveCount(3);
  await expect(choices).toBeInViewport({ratio: 0.95});
  await choices.getByText('3. Быстрый подвод выкл', {exact:true}).click();
  await expect(join).toContainText('Быстрый подвод выкл');
  await side.getByText('Условие', {exact: true}).click();
  await expect(alarm).toHaveCount(1);
  await expect.poll(async () => {
    const popup = await alarm.boundingBox();
    const panel = await page.getByTestId('CycleEditor-ButtonSaveAndCancel').boundingBox();
    return popup && panel && popup.y + popup.height < panel.y;
  }).toBe(true);
  await page.getByTestId('CycleEditor-Save').click();
  await expect.poll(() => data.actionData[0].timeoutBranch?.target).toBe('last');
  expect(data.actionData[0].operationSnapshot.emergencyAfterSeconds).toBe(2.5);
  expect(data.actionData[0].timeoutBranch.actions[0].operationSnapshot.emergencyAfterSeconds).toBe(1);
  expect(data.actionIds).toEqual([56,0,57]);
  await page.setViewportSize({ width: 1700, height: 1320 });
  await page.reload();
  await expect(join).toContainText('Быстрый подвод выкл');
  await expect(alarm).toBeVisible();
  await expect(page.locator('.vue-flow__edge[id*="condition-"], .vue-flow__edge[data-id*="condition-"]')).toHaveCount(3);
  if (process.env.SP_BRANCH_SCREEN) await page.screenshot({path: process.env.SP_BRANCH_SCREEN});

  const condition = main.getByText('Условие', { exact: true });
  await condition.click();
  await page.getByRole('button', {name: 'Отмена', exact: true}).click();
  await expect(prompt).toHaveCount(0);
  await expect(main.locator('.action-timeout__option input')).toBeChecked();
  await expect(side).toHaveCount(1);
  await condition.click();
  await page.getByRole('button', {name: 'Удалить', exact: true}).click();
  await expect(side).toHaveCount(0);
  await expect(alarm).toHaveCount(0);
  await expect(input).toBeDisabled();
  await page.goto('/settings/cycles/editor?copyFrom=21');
  await expect(join).toContainText('Быстрый подвод выкл');
  await page.getByTestId('CycleEditor-Save').click();
  await expect.poll(() => copy?.actionData?.length).toBe(3);
  expect(copy.actionData[0].timeoutBranch.target).toEqual(copy.actionData[2].cycleActionId);
  expect(copy.actionData[0].timeoutBranch.target).not.toBe('last');
});

test('добавление переменной и сравнение открываются со скрытыми системными переменными', async ({page}) => {
  await fixture(page, 'admin');
  const variables = [
    { id: 12, name: 'Давление', registerAddress: 11, registerCount: 1 },
    { id: 13, name: 'Системный вход', registerAddress: 12, registerCount: 1, isSystem: true }
  ];

  await page.route('**/api/variables', route => route.fulfill({json: variables}));
  await page.route('**/api/automatic-mode/21*', route => route.fulfill({json: {
    id: 21, name: 'Выбор показаний', actionIds: [56],
    actionData: [{
      operationId: 56, cycleActionId: 'first',
      operationSnapshot: {
        id: 56, name: 'Проверка', description: '', resultVariables: [], characteristicVariables: []
      }
    }]
  }}));

  await page.goto('/settings/cycles/editor/21');
  const main = page.locator('[data-cycle-action-id="first"]');
  await main.locator('.cycle-action-node__menu').click();
  await main.getByText('Редактировать').click();

  const modal = key => page.getByTestId('CycleEditorEditModal-' + key);
  const flag = modal('ShowSystem');
  const system = modal('AddVariableRow-13');
  const ordinary = modal('AddVariableRow-12');
  const checkDefault = async () => {
    await expect(ordinary).toBeVisible();
    await expect(flag).not.toBeChecked();
    await expect(system).toHaveCount(0);
  };

  await modal('AddVarResult').click();
  await checkDefault();
  await page.getByText('Показать системные', {exact:true}).click();
  await expect(system).toBeVisible();
  await modal('AddVariableCancel').click();
  await modal('AddVarResult').click();
  await checkDefault();
  await ordinary.click();
  await modal('AddVariableConfirm').click();
  await modal('VarResultCompareSource-0-Current').click();
  await page.getByText('Сравнение с Переменной', {exact:true}).click();
  await modal('VarResultCompareVariable-0').click();
  await checkDefault();
  await page.getByText('Показать системные', {exact:true}).click();
  await expect(system).toBeVisible();
  await modal('AddVariableCancel').click();
  await modal('VarResultCompareVariable-0').click();
  await checkDefault();
});
