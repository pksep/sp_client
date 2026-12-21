import { expect, mock, test } from 'bun:test';
import { createPinia, setActivePinia } from 'pinia';

mock.module('../src/utils/api/server-api.ts', () => ({ default: {} }));

const { useCycleStore } = await import('../src/stores/cycle.ts');

test('shows the active repetition and resets action statuses for its next pass', () => {
  setActivePinia(createPinia());
  const store = useCycleStore();
  store.setCycles([
    {
      id: 1,
      name: 'Тестовый цикл',
      description: '',
      actions: [
        {
          id: 1,
          title: 'Вниз',
          description: '',
          duration: 1,
          operationId: 11,
          cycleActionId: 'down'
        },
        {
          id: 2,
          title: 'Вверх',
          description: '',
          duration: 1,
          operationId: 12,
          cycleActionId: 'up'
        }
      ],
      stopActions: [],
      pauseActions: []
    }
  ]);
  store.selectCycle(1);

  store.applyCycleProgress({
    cycleId: 1,
    status: 'running',
    currentActionId: 12,
    currentCycleActionId: 'up',
    currentIteration: 1,
    totalIterations: 100,
    completedActions: 1,
    totalActions: 200,
    timestamp: new Date()
  });
  expect(store.actionStatuses).toEqual({ 1: 'completed', 2: 'running' });

  store.applyCycleProgress({
    cycleId: 1,
    status: 'running',
    currentActionId: 11,
    currentCycleActionId: 'down',
    currentIteration: 2,
    totalIterations: 100,
    completedActions: 2,
    totalActions: 200,
    timestamp: new Date()
  });

  expect(store.currentIteration).toBe(2);
  expect(store.totalIterations).toBe(100);
  expect(store.actionStatuses).toEqual({ 1: 'running', 2: 'idle' });
  store.resetCycleProgress();
});

test('keeps the previous duration per occurrence of an operation and across restarts', () => {
  setActivePinia(createPinia());
  const store = useCycleStore();
  const actions = ['one', 'two'].map((cycleActionId, index) => ({
    id: index + 1,
    operationId: 7,
    cycleActionId
  }));
  store.setCycles([{ id: 8, actions }]);
  store.selectCycle(8);
  const event = (ms, cycleActionId, status) =>
    store.applyActionProgress({
      cycleId: 8,
      actionId: 7,
      cycleActionId,
      status,
      timestamp: new Date(ms)
    });

  try {
    event(0, 'one', 'running');
    event(800, 'one', 'completed');
    event(800, 'two', 'running');
    event(1000, 'two', 'completed');
    store.applyCycleProgress({
      cycleId: 8,
      timestamp: new Date(1000),
      status: 'completed'
    });
    store.resetCycleProgress();
    event(1600, 'one', 'running');
    store.applyCycleProgress({
      cycleId: 8,
      currentActionId: 7,
      currentCycleActionId: 'one',
      loopIteration: 1,
      loopTotal: null,
      timestamp: new Date(1600),
      status: 'running'
    });
    expect(store.previousActionTimers).toEqual({ 1: 0.8, 2: 0.2 });
    expect(store.loopIteration).toBe(1);
    expect(store.loopTotal).toBeNull();
    store.applyCycleProgress({
      cycleId: 8,
      timestamp: new Date(1900),
      status: 'emergency'
    });
    expect(store.actionTimers[1]).toBe(0.3);
    expect(store.actionStatuses).toEqual({ 1: 'error', 2: 'idle' });
    expect(store._timerInterval).toBeNull();
  } finally {
    store.resetCycleProgress();
  }
});

test('times only the active step, keeps zero readings and the last completed pass', () => {
  setActivePinia(createPinia());
  const store = useCycleStore();
  const variable = {
    name: 'Давление',
    variableId: 7,
    registerAddress: 20,
    compareValueSource: 'compare-number',
    compareRightValue: 30
  };
  const operationSnapshot = {
    id: 11,
    resultVariables: [
      { ...variable, sortOrder: 1 },
      { ...variable, sortOrder: 3 }
    ],
    characteristicVariables: [],
    waitAssignments: [{ waitMs: 2000, sortOrder: 2 }]
  };
  store.setCycles([
    {
      id: 1,
      actions: [
        { id: 1, operationId: 11, cycleActionId: 'down', operationSnapshot },
        { id: 2, operationId: 0, cycleActionId: 'loop' }
      ]
    }
  ]);
  store.selectCycle(1);

  const step = (ms, type, order, status, actualValue, compareRightValue) =>
    store.applyActionProgress({
      cycleId: 1,
      actionId: 11,
      cycleActionId: 'down',
      status: 'running',
      currentStepType: type,
      currentStepOrder: order,
      currentStepStatus: status,
      completedResults: order - 1,
      timestamp: new Date(ms),
      actualValue,
      compareRightValue
    });
  const progress = (ms, status, extras = {}) =>
    store.applyCycleProgress({
      cycleId: 1,
      currentActionId: 11,
      currentCycleActionId: 'down',
      loopIteration: 1,
      loopTotal: 100,
      timestamp: new Date(ms),
      status,
      ...extras
    });

  try {
    progress(1000, 'running');
    step(1000, 'compare', 1, 'running', 0, 30);
    expect(store.resultActualValues['1:20:0']).toBe(0);
    step(1450, 'compare', 1, 'running', 8, 25);
    expect(store.resultTimers).toEqual({
      '1:20:0': 0.45,
      '1:-1:1': 0,
      '1:20:2': 0
    });
    expect(store.resultTargetValues['1:20:0']).toBe(25);
    step(1500, 'compare', 1, 'completed', 25, 25);
    step(1500, 'wait', 2, 'running');
    progress(2200, 'paused');
    expect(store.resultStatuses['1:-1:1']).toBe('paused');
    progress(12200, 'running');
    step(13500, 'wait', 2, 'completed');
    step(13500, 'compare', 3, 'running', 0, 30);
    step(13600, 'compare', 3, 'completed', 30, 30);
    expect(store.resultTimers).toEqual({
      '1:20:0': 0.5,
      '1:-1:1': 2,
      '1:20:2': 0.1
    });
    store.applyActionProgress({
      cycleId: 1,
      actionId: 11,
      status: 'completed',
      timestamp: new Date(13600)
    });
    progress(13700, 'running', { actionCompleted: true });
    expect(store.actionStatuses[1]).toBe('completed');
    expect(store.actionTimers[1]).toBe(2.6);
    progress(13700, 'running', {
      currentActionId: 0,
      currentCycleActionId: 'loop'
    });
    progress(13800, 'running', { loopIteration: 2 });
    progress(13750, 'running', {
      currentActionId: 0,
      currentCycleActionId: 'loop'
    });
    expect(store.loopIteration).toBe(2);
    expect(store.loopTotal).toBe(100);
    expect(store.previousActionTimers[1]).toBe(2.6);
    expect(store.actionTimers[1]).toBe(0);
    expect(store.resultActualValues).toEqual({});
    expect(store.resultTargetValues).toEqual({});
    expect(store.resultStatuses['1:20:2']).toBe('idle');
    expect(store.currentActionIndex).toBe(0);
    expect(store.getSnapshot().loopIteration).toBe(2);
    store.selectCycle(null);
    expect(store.previousActionTimers).toEqual({});
  } finally {
    store.resetCycleProgress();
  }
});

test('при возврате из ветки пропущенные действия остаются без отметки о выполнении', () => {
  setActivePinia(createPinia());
  const store = useCycleStore();
  const step = cycleActionId => ({ operationId: 5, cycleActionId, title: cycleActionId, duration: 1 });
  const start = { ...step('вход'), timeoutBranch: { target: 'выход', actions: [step('отвод')] } };

  store.setCycles([{
    id: 21, name: 'Проверка', actions: [start, step('пропуск'), step('выход')],
    stopActions: [], pauseActions: []
  }]);
  store.selectCycle(21);

  const report = (cycleActionId, status) => store.applyActionProgress({
    cycleId: 21, actionId: 5, cycleActionId, status, timestamp: new Date()
  });

  report('вход', 'running');
  report('вход', 'timeout');
  report('отвод', 'running');
  report('отвод', 'completed');
  report('выход', 'running');
  report('выход', 'completed');
  store.applyCycleProgress({ cycleId: 21, status: 'completed', timestamp: new Date() });

  expect(store.actionStatuses).toEqual({1: 'timeout', 2: 'completed', 3: 'idle', 4: 'completed'});
  store.resetCycleProgress();
});
