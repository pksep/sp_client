import type { RouteLocationNormalized, Router } from 'vue-router';

// Намерение открыть режим живёт только до завершения перехода из карточки или меню.
// Его нельзя восстановить из ссылки, истории браузера или сохранённого сеанса.
let source: RouteLocationNormalized | undefined;

export async function openManualMode(router: Router): Promise<void> {
  const from = router.currentRoute.value;

  if (from.meta.workMode === 'manual' || source === from) return;

  source = from;
  try {
    await router.push({ name: 'manual-mode' });
  } finally {
    if (source === from) source = undefined;
  }
}

export function isManualEntryRequested(from: RouteLocationNormalized): boolean {
  return source === from;
}
