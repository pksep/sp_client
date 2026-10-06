import { expect, test } from '@playwright/test';

const fixture = '/tests/support-chat/fixture.html';

test('окно справа восстанавливает черновик после закрытия и повторного открытия', async ({
  page
}): Promise<void> => {
  let sessions = 0;

  await page.route('**/api/support/session', async route => {
    sessions++;
    await route.fulfill({
      json: {
        siteId: 'smart-press-tula',
        serviceUrl: 'http://127.0.0.1:8086',
        widgetUrl: 'http://127.0.0.1:8086/tests/support-chat/mock-widget.html',
        sessionToken: 'a'.repeat(64)
      }
    });
  });
  await page.route('**/tests/support-chat/mock-widget.html', async route => {
    await route.fulfill({
      contentType: 'text/html',
      body: `<!doctype html><html><body><input aria-label="Черновик"><script>
      const instance = new URLSearchParams(location.hash.slice(1)).get('instance');
      window.addEventListener('message', event => {
        if (event.data.type === 'sep-manager:init') {
          document.body.dataset.ready = 'yes';
          document.querySelector('input').value = event.data.options.supportDraft?.draft || '';
        }
      });
      document.querySelector('input').addEventListener('input', event => parent.postMessage({
        type: 'sep-manager:draft', instance,
        draft: { draft: event.target.value, files: [], operationId: '', operationHtml: '', uploaded: [] }
      }, location.origin));
      parent.postMessage({ type: 'sep-manager:ready', instance }, location.origin);
    </script></body></html>`
    });
  });
  await page.goto(fixture);
  await page.getByRole('button', { name: 'Открыть поддержку' }).click();
  const frame = page.frameLocator('[data-testid="SupportChat-Frame"]');

  await expect(frame.locator('body')).toHaveAttribute('data-ready', 'yes');
  const box = (await page.getByTestId('SupportChat-Frame').boundingBox())!;
  const viewport = page.viewportSize()!;

  expect(Math.abs(box.x + box.width - viewport.width)).toBeLessThan(2);
  await frame
    .getByRole('textbox', { name: 'Черновик' })
    .fill('Неотправленный вопрос');
  await page.getByRole('button', { name: 'Закрыть чат поддержки' }).click();
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await page.getByRole('button', { name: 'Открыть поддержку' }).click();
  await expect.poll(() => sessions).toBe(2);
  await expect(frame.getByRole('textbox', { name: 'Черновик' })).toHaveValue(
    'Неотправленный вопрос'
  );
  await page.getByRole('button', { name: 'Закрыть чат поддержки' }).click();
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await page.getByTestId('SupportFixture-SwitchUser').click();
  await expect(page.getByTestId('SupportChat-Frame')).toHaveCount(0);
  await page.getByRole('button', { name: 'Открыть поддержку' }).click();
  await expect(frame.getByRole('textbox', { name: 'Черновик' })).toHaveValue(
    ''
  );
});

test('ошибка подключения видна пользователю и повторное нажатие повторяет запрос', async ({
  page
}): Promise<void> => {
  let attempts = 0;

  await page.route('**/api/support/session', async route => {
    attempts++;
    await route.fulfill({
      status: 503,
      json: { message: 'Чат поддержки ещё не настроен' }
    });
  });
  await page.goto(fixture);
  await page.getByRole('button', { name: 'Открыть поддержку' }).click();
  await expect(page.getByRole('alert')).toContainText(
    'Чат поддержки ещё не настроен'
  );
  await page.getByRole('button', { name: 'Попробовать ещё раз' }).click();
  await expect.poll(() => attempts).toBe(2);
});
