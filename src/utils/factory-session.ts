const storageKey = 'factory-settings-session';

export function clearFactorySession(): void {
  sessionStorage.removeItem(storageKey);
}

export function rememberFactoryGrant(
  sessionToken: string,
  grant: string
): void {
  sessionStorage.setItem(storageKey, JSON.stringify({ sessionToken, grant }));
}

export function readFactoryGrant(sessionToken: string): string {
  const stored = sessionStorage.getItem(storageKey);
  if (!stored || !sessionToken) return '';

  try {
    const record = JSON.parse(stored);
    if (
      record?.sessionToken === sessionToken &&
      typeof record.grant === 'string'
    ) {
      return record.grant;
    }
  } catch {
    // При повреждённой записи пользователь может подтвердить доступ заново.
  }

  clearFactorySession();
  return '';
}
