interface DesktopWindow extends Window {
  __SMART_PRESS_LOCAL__?: boolean;
  __TAURI__?: { core: { invoke: <T = void>(command: string) => Promise<T> } };
}

export const EXIT_FULLSCREEN_EVENT = 'smart-press-exit-fullscreen';

export interface TerminalResources {
  cpu: number | null;
  usedMiB: number;
  totalMiB: number;
}

export async function readTerminalResources(): Promise<TerminalResources | null> {
  return (await (window as DesktopWindow).__TAURI__?.core.invoke<TerminalResources | null>('terminal_resources')) ?? null;
}

export function isDesktopApp(): boolean {
  return (
    typeof (window as DesktopWindow).__TAURI__?.core?.invoke === 'function'
  );
}

export function isLocalDesktopApp(): boolean {
  return isDesktopApp() && (window as DesktopWindow).__SMART_PRESS_LOCAL__ === true;
}

export async function canShutdownComputer(): Promise<boolean> {
  const core = (window as DesktopWindow).__TAURI__?.core;
  if (typeof core?.invoke !== 'function') return false;

  try {
    return (await core.invoke<boolean>('can_shutdown_computer')) === true;
  } catch {
    return false;
  }
}

export async function restartAfterUpdate(): Promise<void> {
  const app = (window as DesktopWindow).__TAURI__;
  if (!app) throw new Error('Перезапуск доступен в приложении Smart Press.');

  await app.core.invoke('restart_after_update');
}

export async function openLogFolder(): Promise<void> {
  const app = (window as DesktopWindow).__TAURI__;
  if (!app) throw new Error('Журналы доступны в настольном приложении.');

  await app.core.invoke('open_log_folder');
}

export async function requestComputerShutdown(): Promise<void> {
  const app = (window as DesktopWindow).__TAURI__;
  if (!app)
    throw new Error('Для выключения ПК откройте приложение Smart Press.');

  try {
    await app.core.invoke('shutdown_computer');
  } catch (error) {
    throw new Error(
      typeof error === 'string' ? error : 'Не удалось выключить ПК'
    );
  }
}
