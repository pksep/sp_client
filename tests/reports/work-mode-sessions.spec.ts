import { expect, test, type Page } from '@playwright/test';

interface SessionStatus {
  id: number;
  endedAt: string | null;
}

const openMode = async (
  page: Page,
  mode: 'manual' | 'auto'
): Promise<number> => {
  const entered = page.waitForResponse(
    response => response.url().endsWith(`/api/journals/${mode}/entry`),
    { timeout: 10_000 }
  );
  await page.goto(`/production/${mode}`);
  const response = await entered;

  expect(response.status()).toBe(201);
  const session: { id: number } = await response.json();
  expect(session.id).toBeGreaterThan(0);

  return session.id;
};

test('duplicate tabs share one work session, and closing the final tab ends it', async ({
  context,
  page,
  baseURL
}): Promise<void> => {
  test.skip(
    !process.env.SP_REPORT_TEST_USER || !process.env.SP_REPORT_TEST_PASSWORD,
    'Нужна локальная тестовая учётная запись'
  );
  expect(['smart-press.localhost', 'localhost', '127.0.0.1']).toContain(
    new URL(baseURL!).hostname
  );
  const login = await context.request.post('/api/auth/login', {
    data: {
      serviceNumber: process.env.SP_REPORT_TEST_USER,
      password: process.env.SP_REPORT_TEST_PASSWORD
    }
  });
  expect(login.status()).toBe(201);
  const auth: { id: number; token: string } = await login.json();

  await context.addInitScript(
    user => localStorage.setItem('auth', JSON.stringify(user)),
    auth
  );
  await context.route('**/api/system-settings', async route => {
    if (route.request().method() !== 'GET') {
      await route.fallback();
      return;
    }

    const response = await route.fetch();
    const settings = await response.json();
    await route.fulfill({ response, json: { ...settings, workMode: null } });
  });

  const status = async (id: number): Promise<SessionStatus> => {
    const response = await context.request.get(
      `/api/journals/session-status?ids=${id}`
    );
    expect(response.status()).toBe(200);
    const rows: SessionStatus[] = await response.json();

    return rows[0];
  };

  try {
    const firstId = await openMode(page, 'manual');
    const duplicate = await context.newPage();
    await duplicate.clock.install();
    const secondId = await openMode(duplicate, 'manual');
    expect(secondId).toBe(firstId);

    await page.close({ runBeforeUnload: true });
    expect((await status(firstId)).endedAt).toBeNull();

    const heartbeat = duplicate.waitForResponse(
      response => response.url().endsWith('/api/journals/manual/entry'),
      { timeout: 10_000 }
    );
    await duplicate.clock.fastForward(6 * 60_000);
    expect((await (await heartbeat).json()).id).toBe(firstId);
    expect((await status(firstId)).endedAt).toBeNull();

    await duplicate.close({ runBeforeUnload: true });
    await expect
      .poll(async () => (await status(firstId)).endedAt, { timeout: 12_000 })
      .not.toBeNull();

    const reopened = await context.newPage();
    const newId = await openMode(reopened, 'manual');
    expect(newId).not.toBe(firstId);
    await expect(
      reopened.getByRole('heading', { name: 'Ручной режим' })
    ).toBeVisible();
    const exited = reopened.waitForResponse(
      response =>
        response.url().endsWith(`/api/journals/manual/sessions/${newId}/exit`),
      { timeout: 10_000 }
    );
    await reopened.getByTestId('BreadCrumbs-Checked0').click();
    expect((await exited).status()).toBe(201);
    expect((await status(newId)).endedAt).not.toBeNull();
    await expect(reopened.getByTestId('MainPage')).toBeVisible();

    const autoId = await openMode(reopened, 'auto');
    expect(autoId).not.toBe(newId);
    expect((await status(autoId)).endedAt).toBeNull();
    await expect(
      reopened.getByRole('heading', { name: 'Автоматический режим' })
    ).toBeVisible();

    const autoExited = reopened.waitForResponse(
      response =>
        response.url().endsWith(`/api/journals/auto/sessions/${autoId}/exit`),
      { timeout: 10_000 }
    );
    await reopened.getByTestId('BreadCrumbs-Checked0').click();
    expect((await autoExited).status()).toBe(201);
    expect((await status(autoId)).endedAt).not.toBeNull();
  } finally {
    await context.request.post('/api/auth/logout', { timeout: 5_000 });
  }
});
