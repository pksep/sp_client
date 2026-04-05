export type CycleStatus = 'idle' | 'running' | 'paused' | 'error' | 'completed';

export interface ICycleAction {
  id: number;
  title: string;
  description: string;
  /** Длительность действия в секундах (пока хардкод, потом с сервера) */
  duration: number;
}

export interface ICycle {
  id: number;
  name: string;
  description: string;
  actions: ICycleAction[];
}
