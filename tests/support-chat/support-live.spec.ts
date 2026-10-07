/// <reference types="node" />
import { readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';

/** Отдельный локальный контур: реальные серверы и виджет, без оборудования. */
test('текст, файл и ответ поддержки проходят по постоянной переписке', async ({
  page,
  request
}): Promise<void> => {
  test.skip(
    process.env.SUPPORT_CHAT_LIVE !== 'true',
    'Требуется изолированный локальный контур поддержки'
  );
  test.setTimeout(90000);

  const directory = process.env.SUPPORT_CHAT_QA_DIRECTORY;

  if (!directory)
    throw new Error('Не указан каталог приватной тестовой авторизации');

  const auth: Record<string, unknown> = JSON.parse(
    await readFile(directory + '/sp-auth.json', 'utf8')
  );
  const staff: { token: string } = JSON.parse(
    await readFile(directory + '/staff-auth.json', 'utf8')
  );
  const errors: string[] = [];
  const text = 'Локальная проверка поддержки ' + randomUUID();
  const filename = 'support-note-' + randomUUID() + '.txt';
  const reply = 'Ответ поддержки ' + randomUUID();
  const headers = { Authorization: 'Bearer ' + staff.token };
  const staffApi = 'http://127.0.0.1:44501/api';

  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(
    value => localStorage.setItem('auth', JSON.stringify(value)),
    auth
  );
  await page.goto('/');
  await page.getByRole('button', { name: 'Открыть поддержку' }).click();
  const frame = page.frameLocator('[data-testid="SupportChat-Frame"]');
  const editor = frame.locator('.composer .tiptap');

  await expect(editor).toBeVisible({ timeout: 20000 });
  await expect(page.locator('.modal-right__title')).toHaveText('Поддержка');
  await expect(page.locator('.support-chat-modal__header')).toHaveCount(0);
  await expect(frame.locator('.chat-header')).toHaveCount(0);
  await editor.fill(text);
  await editor.press('Enter');
  await expect(frame.getByText(text, { exact: true })).toBeVisible();
  await expect(frame.getByText('Как с вами связаться?')).toHaveCount(0);

  const clientsResponse = await request.get(staffApi + '/manager/inquiries', {
    headers
  });
  expect(clientsResponse.ok()).toBe(true);
  const clients = (await clientsResponse.json()) as Array<{
    id: string;
    name: string;
    topic_id: string;
  }>;
  const client = clients.find(item => item.name === 'Умный пресс - Тула');

  expect(client).toBeTruthy();
  const folderResponse = await request.get(staffApi + '/chat-folders', {
    headers
  });
  expect(folderResponse.ok()).toBe(true);
  const folders = (await folderResponse.json()) as Array<{
    id: string;
    name: string;
    isSystem?: boolean;
    topicIds: string[];
  }>;
  const support = folders.find(
    item => item.name === 'Поддержка' && item.isSystem
  );

  expect(support?.topicIds).toContain(client!.topic_id);
  expect(
    (
      await request.delete(staffApi + '/chat-folders/' + support!.id, {
        headers
      })
    ).status()
  ).toBe(403);
  expect(
    (
      await request.patch(staffApi + '/chat-folders/' + support!.id, {
        headers,
        data: { name: 'Другое название' }
      })
    ).status()
  ).toBe(403);

  // Видимость сообщения может опередить HTTP-подтверждение; ждём доступности редактора.
  await expect(frame.locator('.composer')).toHaveAttribute(
    'aria-busy',
    'false'
  );
  await frame.locator('.composer .attach-file-button:visible').first().click();
  const [chooseFile] = await Promise.all([
    page.waitForEvent('filechooser'),
    frame
      .locator('.popover-yui-kit__options__item:visible')
      .filter({ hasText: 'Файл' })
      .click()
  ]);

  await chooseFile.setFiles({
    name: filename,
    mimeType: 'text/plain',
    buffer: Buffer.from(
      'Проверка вложения в отдельном локальном контуре',
      'utf8'
    )
  });
  await expect(frame.getByText(filename, { exact: true })).toBeVisible({
    timeout: 25000
  });
  const operationId = randomUUID();
  const answer = await request.post(
    staffApi + `/manager/inquiries/${client!.id}/messages`,
    {
      headers,
      data: { operationId, html: `<p>${reply}</p>`, attachmentIds: [] }
    }
  );

  expect(answer.ok()).toBe(true);
  await expect(frame.getByText(reply, { exact: true })).toBeVisible({
    timeout: 25000
  });
  await editor.fill('Вопрос после проверки');
  await page.screenshot({ path: directory + '/support-desktop.png' });
  await page.locator('dialog[open]').press('Escape');
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await page.getByRole('button', { name: 'Открыть поддержку' }).click();
  await expect(editor).toBeVisible({ timeout: 20000 });
  await expect(editor).toHaveText('Вопрос после проверки');
  await expect(frame.getByText(reply, { exact: true })).toBeVisible();
  await page.setViewportSize({ width: 375, height: 812 });
  await expect
    .poll(async (): Promise<number> => {
      const bounds = await page.getByTestId('SupportChat-Frame').boundingBox();

      return bounds ? bounds.x + bounds.width : 1000;
    })
    .toBeLessThanOrEqual(376);
  await page.screenshot({ path: directory + '/support-mobile.png' });
  const bounds = await page.getByTestId('SupportChat-Frame').boundingBox();

  expect(bounds?.width).toBeLessThanOrEqual(375);
  expect(errors).toEqual([]);

  await page.locator('dialog[open]').press('Escape');
  await page.route('**/api/support/session', route =>
    route.fulfill({
      status: 503,
      json: { message: 'Чат поддержки ещё не настроен' }
    })
  );
  await page.getByRole('button', { name: 'Открыть поддержку' }).click();
  await expect(page.getByTestId('Notification')).toContainText(
    'Чат поддержки ещё не настроен'
  );
  await expect(page.locator('dialog[open]')).toHaveCount(0);
});
