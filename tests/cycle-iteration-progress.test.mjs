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
