const { expect, test } = require('@playwright/test');

test.use({
  baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:8080',
  channel: process.env.PLAYWRIGHT_CHANNEL,
  viewport: { width: 375, height: 640 }
});

test.beforeEach(async ({ page }) => {
  await page.goto('/tests/support-chat/fixture.html');
  await expect(page.getByTestId('SupportFixture-SwitchUser')).toBeVisible();
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now() + 60_000));
});

async function show(page, items) {
  await page.evaluate(async messages => {
    const { useNotificationsStore } = await import(
      '/src/stores/notifications.ts'
    );
    const store = useNotificationsStore();
    for (const message of messages) store.addUserActionNotified(message, true);
  }, items);
}

test('shows all four notification types and closes one card at a time', async ({
  page
}) => {
  const types = { i: 'info', w: 'warning', e: 'error', s: 'success' };
  const messages = Object.entries(types).map(([type, title]) => ({
    id: title,
    type,
    title,
    message: type === 'w' ? 'Длинное описание '.repeat(26) : 'Описание'
  }));
  await show(page, messages);

  const cards = page.getByTestId('Notification');
  await expect(cards).toHaveCount(4);
  for (const [index, item] of messages.entries()) {
    const card = cards.nth(index);
    await expect(card).toBeVisible();
    await expect(card).toHaveClass(
      new RegExp('push-notification-yui-kit_' + item.title)
    );
    await expect(card.getByRole('heading')).toHaveText(item.title);
    await expect(
      card.getByTestId('Notification-Notification-Description')
    ).toHaveText(item.message.trim());
  }

  async function fitOnScreen() {
    const minimumTop = await page
      .getByTestId('Header', { exact: true })
      .evaluate(header => header.getBoundingClientRect().bottom + 8);

    return cards.evaluateAll(
      (elements, firstTop) =>
        elements.every((card, index) => {
          const bounds = card.getBoundingClientRect();
          const previousBottom = index
            ? elements[index - 1].getBoundingClientRect().bottom
            : firstTop;
          return (
            card.matches(':popover-open') &&
            bounds.top >= previousBottom &&
            bounds.bottom <= innerHeight &&
            bounds.left >= 0 &&
            bounds.right <= innerWidth
          );
        }),
      minimumTop
    );
  }
  await expect.poll(fitOnScreen).toBe(true);
  const originalTop = (await cards.first().boundingBox()).y;
  await cards
    .first()
    .getByRole('button', { name: 'Закрыть уведомление' })
    .click();
  await expect(cards).toHaveCount(3);
  await expect(cards.first().getByRole('heading')).toHaveText('warning');
  await expect
    .poll(async () => (await cards.first().boundingBox()).y)
    .toBe(originalTop);
  await expect.poll(fitOnScreen).toBe(true);
});

test('keeps system messages until dismissed, including replacement and queue overflow', async ({
  page
}) => {
  const message = {
    id: 7,
    type: 'i',
    title: 'Первое сообщение',
    message: 'Описание'
  };
  await show(page, [message]);
  const card = page.getByTestId('Notification');
  await expect(card).toBeVisible();
  await page.clock.fastForward(2000);
  await show(page, [{ ...message, title: 'Новое сообщение', type: 's' }]);
  await expect(card.getByRole('heading')).toHaveText('Новое сообщение');
  await page.clock.fastForward(1000);
  await expect(card).toBeVisible();
  await page.clock.fastForward(60000);
  await expect(card).toBeVisible();
  await show(page, [8, 9, 10, 11].map(id => ({ ...message, id, title: 'Событие ' + id })));
  await page.evaluate(async () => {
    const { RouterSseEvents } = await import('/src/router/modules/sse.ts');
    new RouterSseEvents().removeListeners();
  });
  await expect(card).toHaveCount(4);
  await expect(card.first().getByRole('heading')).toHaveText('Новое сообщение');
  await card.first().getByRole('button', { name: 'Закрыть уведомление' }).click();
  await expect(card.last().getByRole('heading')).toHaveText('Событие 11');
  await page.clock.fastForward(60000);
  await expect(card).toHaveCount(4);
});

test('shows a server event with its initiator in the standard notification', async ({ page }) => {
  const message = 'Список обновлён';
  await page.route('**/api/sclad/sse-deficit', route =>
    route.fulfill({
      contentType: 'text/event-stream',
      body: 'data: ' + JSON.stringify({ user_id: 7, message }) + '\n\n'
    })
  );
  await page.evaluate(async () => {
    const { RouterSseEvents } = await import('/src/router/modules/sse.ts');
    const { useUsersStore } = await import('/src/stores/users.ts');
    useUsersStore().updateUsers([{ id: 7, login: 'Operator' }]);
    new RouterSseEvents().updateListener('/deficitizd');
  });

  const card = page.getByTestId('Notification').filter({ hasText: message });
  await expect(card.getByRole('heading')).toHaveText('Operator');
  await expect(card.getByRole('button')).toHaveCount(1);
  await expect(card.getByRole('button', { name: 'Закрыть уведомление' })).toBeVisible();
});
