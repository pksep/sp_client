import type {
  BackupFile,
  BackupSettings,
  BackupStatusEvent
} from '../../src/api/backups';

export const requests: Array<{ method: string; path: string; body?: unknown }> =
  [];
const params = new URLSearchParams(location.search);
const folder = params.has('windows')
  ? String.raw`C:\Users\David\projects\pksep\sp\.worktrees\main-local\sp_server\backups`
  : '/home/smart/backups';
const destinationLabel = `Папка резервных копий: ${folder}`;
export const settings: BackupSettings = {
  enabled: true,
  scheduleTime: '00:00',
  destinationKey: 'default',
  rotationEnabled: false,
  retentionMaxFiles: 30,
  retentionDays: null
};
const count = params.has('empty') ? 0 : params.has('many') ? 43 : 3;
let files: BackupFile[] = Array.from({ length: count }, (_, index) => {
  const date = new Date(Date.UTC(2026, 11, 8 - index, 0, 0, 0));
  const day = date.toISOString().slice(0, 10).replaceAll('-', '');
  return {
    destinationKey: 'default',
    destinationLabel,
    fileName: `smart-press-backup-${day}-000000-${['798fcada', '00c511a4', '3af8c21b'][index % 3]}.dump`,
    sizeBytes: 656077,
    createdAt: date.toISOString(),
    updatedAt: date.toISOString(),
    managed: true
  };
});
let status: BackupStatusEvent = {
  operationId: null,
  type: null,
  status: 'idle',
  progress: 0,
  message: ''
};
const listeners = new Set<(status: BackupStatusEvent) => void>();
export const emitStatus = (next: BackupStatusEvent) => {
  status = next;
  for (const listener of listeners) listener(structuredClone(next));
};
export const createBackupsSocket = () => ({
  on: (_: string, handler: (status: BackupStatusEvent) => void) =>
    listeners.add(handler),
  off: (_: string, handler: (status: BackupStatusEvent) => void) =>
    listeners.delete(handler),
  connect() {},
  disconnect() {
    listeners.clear();
  }
});
const operation = (
  type: 'backup' | 'restore' | 'delete' | 'rotation',
  body: unknown
) => {
  requests.push({
    method: type === 'delete' ? 'DELETE' : 'POST',
    path: `/backups/${type}`,
    body
  });
  status = {
    operationId: `fixture-${requests.length}`,
    type,
    status: 'running',
    progress: 35,
    message: 'Подготовка данных'
  };
  return Promise.resolve({
    operationId: status.operationId,
    message: status.message
  });
};
export default {
  async getSettings() {
    return structuredClone(settings);
  },
  async getLocations() {
    return [
      {
        key: 'default',
        path: folder,
        label: destinationLabel,
        available: true,
        message: ''
      },
      {
        key: 'usb',
        path: '/media/backup',
        label: 'USB-накопитель',
        available: false,
        message: 'Не подключён'
      }
    ];
  },
  async getFiles(page = 1, pageSize = 20) {
    requests.push({
      method: 'GET',
      path: `/backups?page=${page}&pageSize=${pageSize}`
    });
    if (params.has('slow'))
      await new Promise(resolve => setTimeout(resolve, 200));
    return {
      items: structuredClone(
        files.slice((page - 1) * pageSize, page * pageSize)
      ),
      total: files.length,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(files.length / pageSize))
    };
  },
  async getStatus() {
    return structuredClone(status);
  },
  async updateSettings(body: Partial<BackupSettings>) {
    requests.push({ method: 'PUT', path: '/backups/settings', body });
    Object.assign(settings, body);
    return structuredClone(settings);
  },
  create: (destinationKey: string) => operation('backup', { destinationKey }),
  restore: (destinationKey: string, fileName: string) =>
    operation('restore', { destinationKey, fileName }),
  delete: (destinationKey: string, fileName: string) => {
    files = files.filter(
      file =>
        file.destinationKey !== destinationKey || file.fileName !== fileName
    );
    return operation('delete', { destinationKey, fileName });
  },
  rotate: (destinationKey: string) => operation('rotation', { destinationKey })
};
