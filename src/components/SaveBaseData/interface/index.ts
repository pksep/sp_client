import type { BackupFile } from '@/api/backups';

export interface IBaseTableProps {
  attrs: BackupFile[];
  busy?: boolean;
  loading?: boolean;
  selectedFile?: BackupFile | null;
}

export interface IBaseTableEmit {
  (e: 'choose', file: BackupFile | null): void;
  (e: 'scroll', event: Event): void;
}
