export type PlcInputProfile =
  | 'pr225-24.1210.02.x.0'
  | 'pr103-24.1610.03.x.0';

export interface IPlc {
  id: number;
  name: string;
  ip: string;
  port: number;
  inputProfile: PlcInputProfile;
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
