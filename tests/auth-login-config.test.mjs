import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { isAuthLoginFieldVisible } from '../src/config/auth';

describe('Smart Press authorization login field config', () => {
  test('shows the login field by default', () => {
    expect(isAuthLoginFieldVisible(undefined)).toBe(true);
    expect(isAuthLoginFieldVisible('')).toBe(true);
    expect(isAuthLoginFieldVisible('true')).toBe(true);
  });

  test.each(['false', 'FALSE', '0', 'no', 'off'])(
    'hides the login field for %s',
    value => {
      expect(isAuthLoginFieldVisible(value)).toBe(false);
    }
  );

  test('hides the field in Smart Press container builds by default', () => {
    const dockerfile = readFileSync(
      new URL('../Dockerfile', import.meta.url),
      'utf8'
    );

    expect(dockerfile).toContain('ARG SHOW_LOGIN_FIELD=false');
    expect(dockerfile).toContain(
      'RUN VITE_AUTH_SHOW_LOGIN_FIELD=${SHOW_LOGIN_FIELD} bun run build'
    );
  });
});
