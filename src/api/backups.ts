import { io, type Socket } from 'socket.io-client';
import serverApi from '@/utils/api/server-api';
import PATH_TO_SERVER from '@/utils/path';

export interface BackupSettings {
  enabled: boolean;
  scheduleTime: string;
  destinationKey: string;
  rotationEnabled: boolean;
  retentionMaxFiles: number | null;
  retentionDays: number | null;
}

export interface BackupLocation {
  key: string;
  path: string;
  label: string;
  available: boolean;
  message: string;
}

export interface BackupFile {
  destinationKey: string;
  destinationLabel: string;
  fileName: string;
  sizeBytes: number;
  createdAt: string;
  updatedAt: string;
  managed: boolean;
}

export interface BackupFilesPage {
  items: BackupFile[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export type BackupOperationType = 'backup' | 'restore' | 'delete' | 'rotation';
export type BackupOperationStatus = 'idle' | 'running' | 'completed' | 'error';

export interface BackupStatusEvent {
  operationId: string | null;
  type: BackupOperationType | null;
  status: BackupOperationStatus;
  progress: number;
  message: string;
  fileName?: string;
  startedAt?: string;
  completedAt?: string;
}

export interface BackupOperationResponse {
  operationId: string;
  message: string;
}

const parsed = { parsed: true } as const;

const backupsApi = {
  getSettings: () =>
    serverApi.get('/backups/settings', parsed) as Promise<BackupSettings>,
  updateSettings: (settings: Partial<BackupSettings>) =>
    serverApi.put(
      '/backups/settings',
      settings,
      parsed
    ) as Promise<BackupSettings>,
  getLocations: () =>
    serverApi.get('/backups/locations', parsed) as Promise<BackupLocation[]>,
  getFiles: (page = 1, pageSize = 20) =>
    serverApi.get(
      `/backups?page=${page}&pageSize=${pageSize}`,
      parsed
    ) as Promise<BackupFilesPage>,
  getStatus: () =>
    serverApi.get('/backups/status', parsed) as Promise<BackupStatusEvent>,
  create: (destinationKey: string) =>
    serverApi.post(
      '/backups',
      { destinationKey },
      parsed
    ) as Promise<BackupOperationResponse>,
  restore: (destinationKey: string, fileName: string) =>
    serverApi.post(
      '/backups/restore',
      { destinationKey, fileName },
      parsed
    ) as Promise<BackupOperationResponse>,
  delete: (destinationKey: string, fileName: string) =>
    serverApi.delete(
      `/backups/${encodeURIComponent(destinationKey)}/${encodeURIComponent(fileName)}`,
      parsed
    ) as Promise<BackupOperationResponse>,
  rotate: (destinationKey: string) =>
    serverApi.post(
      '/backups/rotation',
      { destinationKey },
      parsed
    ) as Promise<BackupOperationResponse>
};

const BACKUPS_SOCKET_URL = `${PATH_TO_SERVER.replace(/\/+$/, '')}/backups`;

export const createBackupsSocket = (): Socket =>
  io(BACKUPS_SOCKET_URL, { autoConnect: false, withCredentials: true });

export default backupsApi;
