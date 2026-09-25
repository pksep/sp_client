import type { BackupFile } from '@/api/backups';

export interface IBaseTableProps {
  attrs: BackupFile[];
  busy?: boolean;
  disabled?: boolean;
  startIndex?: number;
}

export interface IBaseTableEmit {
  (e: 'restore', file: BackupFile): void;
  (e: 'delete', file: BackupFile): void;
}
