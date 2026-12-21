import PATH_TO_SERVER from '@/utils/path';
import { defineStore } from 'pinia';

export type BackendConnectionStatus =
  | 'checking'
  | 'online'
  | 'offline'
  | 'recovering';

const HEALTH_CHECK_TIMEOUT_MS = 3_000;
const ONLINE_CHECK_INTERVAL_MS = 5_000;
const OFFLINE_CHECK_INTERVAL_MS = 1_000;
const FAILURES_BEFORE_OFFLINE = 2;
const RECOVERY_RELOAD_DELAY_MS = 700;
const RECENT_RELOAD_WINDOW_MS = 15_000;
const RECOVERY_RELOAD_KEY = 'backend-recovery-reload-at';

let checkTimer: ReturnType<typeof setTimeout> | null = null;
let reloadTimer: ReturnType<typeof setTimeout> | null = null;
let activeRequest: Promise<void> | null = null;
let isStarted = false;

const healthUrl = (): string => {
  const baseUrl = new URL(PATH_TO_SERVER, window.location.origin);
  const url = new URL('api/health', baseUrl);
  url.searchParams.set('_', Date.now().toString());
  return url.toString();
};

export const useBackendConnectionStore = defineStore('backendConnection', {
  state: () => ({
    status: 'checking' as BackendConnectionStatus,
    consecutiveFailures: 0,
    hasBeenOnline: false
  }),
  getters: {
    isBlocking: state => state.status !== 'online',
    isUnavailable: state =>
      state.status === 'offline' || state.status === 'recovering'
  },
  actions: {
    start(): void {
      if (isStarted) return;
      isStarted = true;

      window.addEventListener('online', this.handleBrowserOnline);
      window.addEventListener('offline', this.handleBrowserOffline);
      void this.checkNow();
    },

    stop(): void {
      isStarted = false;
      if (checkTimer !== null) clearTimeout(checkTimer);
      if (reloadTimer !== null) clearTimeout(reloadTimer);
      checkTimer = null;
      reloadTimer = null;
      window.removeEventListener('online', this.handleBrowserOnline);
      window.removeEventListener('offline', this.handleBrowserOffline);
    },

    handleBrowserOnline(): void {
      if (this.status !== 'offline') this.status = 'checking';
      this.consecutiveFailures = 0;
      void this.checkNow();
    },

    handleBrowserOffline(): void {
      this.consecutiveFailures = FAILURES_BEFORE_OFFLINE;
      this.status = 'offline';
      this.scheduleNextCheck();
    },

    async checkNow(): Promise<void> {
      if (!isStarted) return;
      if (activeRequest) return activeRequest;

      activeRequest = this.performHealthCheck().finally(() => {
        activeRequest = null;
        this.scheduleNextCheck();
      });

      return activeRequest;
    },

    async performHealthCheck(): Promise<void> {
      const controller = new AbortController();
      const timeout = setTimeout(
        () =>
          controller.abort(
            new DOMException(
              'Истекло время проверки связи с сервером',
              'TimeoutError'
            )
          ),
        HEALTH_CHECK_TIMEOUT_MS
      );

      try {
        const response = await fetch(healthUrl(), {
          method: 'GET',
          credentials: 'include',
          cache: 'no-store',
          headers: { Accept: 'application/json' },
          signal: controller.signal
        });

        await response.body?.cancel();

        if (!response.ok) throw new Error(`Health check: ${response.status}`);

        this.handleSuccess();
      } catch {
        this.handleFailure();
      } finally {
        clearTimeout(timeout);
      }
    },

    handleSuccess(): void {
      const recovered = this.status === 'offline';
      this.consecutiveFailures = 0;
      this.hasBeenOnline = true;

      if (!recovered) {
        this.status = 'online';
        return;
      }

      const lastReload = Number(
        sessionStorage.getItem(RECOVERY_RELOAD_KEY) || 0
      );

      if (Date.now() - lastReload < RECENT_RELOAD_WINDOW_MS) {
        this.status = 'online';
        return;
      }

      this.status = 'recovering';
      sessionStorage.setItem(RECOVERY_RELOAD_KEY, Date.now().toString());
      reloadTimer = setTimeout(() => {
        window.location.reload();
      }, RECOVERY_RELOAD_DELAY_MS);
    },

    handleFailure(): void {
      this.consecutiveFailures += 1;
      if (this.consecutiveFailures >= FAILURES_BEFORE_OFFLINE) {
        this.status = 'offline';
      } else {
        this.status = 'checking';
      }
    },

    scheduleNextCheck(): void {
      if (!isStarted || this.status === 'recovering') return;
      if (checkTimer !== null) clearTimeout(checkTimer);

      const delay =
        this.status === 'online'
          ? ONLINE_CHECK_INTERVAL_MS
          : OFFLINE_CHECK_INTERVAL_MS;

      checkTimer = setTimeout(() => void this.checkNow(), delay);
    }
  }
});
