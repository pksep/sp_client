export interface IPlc {
  id: number;
  name: string;
  ip: string;
  port: number;
}

export type IPlcPayload = Omit<IPlc, 'id'>;

export interface IPlcConnectionPayload {
  ip: string;
  port: number;
}

export interface IPlcConnectionResult extends IPlcConnectionPayload {
  status: 'online' | 'offline';
  connected: boolean;
  responseTimeMs: number | null;
  checkedAt: string;
  error?: string;
}
