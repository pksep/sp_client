import serverApi from '@/utils/api/server-api';
import { mapServerVariable, type IServerVariable } from '@/api/variables';
import type {
  ISchedule,
  IScheduleData,
  ISchedulePayload,
  ScheduleType
} from '@/stores/interfaces/schedule';

interface IServerSchedule {
  id: number;
  name: string;
  description?: string | null;
  type: ScheduleType;
  variableId?: number | null;
  data?: IScheduleData | string | null;
  variable?: IServerVariable | null;
}

interface IServerSchedulesResponse {
  rows: IServerSchedule[];
  count: number;
}

interface IScheduleServerPayload {
  name: string;
  description: string;
  type: ScheduleType;
  variableId?: number | null;
  data: IScheduleData;
}

const normalizeScheduleType = (type: string): ScheduleType =>
  type === 'step' ? 'step' : 'linear';

const parseScheduleData = (data: IServerSchedule['data']): IScheduleData => {
  if (!data) return {};
  if (typeof data !== 'string') return data;

  try {
    const parsed = JSON.parse(data);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
};

export const mapServerSchedule = (schedule: IServerSchedule): ISchedule => ({
  id: schedule.id,
  name: schedule.name,
  description: schedule.description ?? '',
  type: normalizeScheduleType(schedule.type),
  variableId: schedule.variableId,
  data: parseScheduleData(schedule.data),
  variable: schedule.variable ? mapServerVariable(schedule.variable) : null
});

export const mapSchedulePayload = (
  schedule: ISchedulePayload
): IScheduleServerPayload => ({
  name: schedule.name,
  description: schedule.description,
  type: schedule.type,
  ...(schedule.variableId ? { variableId: schedule.variableId } : {}),
  data: schedule.data ?? {}
});

const useSchedulesApi = () => {
  const fetchSchedules = async (): Promise<ISchedule[]> => {
    const res = (await serverApi.get('/schedules?page=1&limit=1000', {
      parsed: true
    })) as IServerSchedulesResponse;

    return (res?.rows ?? []).map(mapServerSchedule);
  };

  const createSchedule = async (
    schedule: ISchedulePayload
  ): Promise<ISchedule> => {
    const res = await serverApi.post(
      '/schedules',
      mapSchedulePayload(schedule),
      {
        parsed: true
      }
    );
    return mapServerSchedule(res as IServerSchedule);
  };

  const updateSchedule = async (
    id: number,
    schedule: ISchedulePayload
  ): Promise<ISchedule> => {
    const res = await serverApi.patch(
      `/schedules/${id}`,
      mapSchedulePayload(schedule),
      {
        parsed: true
      }
    );
    return mapServerSchedule(res as IServerSchedule);
  };

  const deleteSchedule = async (id: number): Promise<void> => {
    await serverApi.delete(`/schedules/${id}`, { parsed: true });
  };

  return {
    fetchSchedules,
    createSchedule,
    updateSchedule,
    deleteSchedule
  };
};

export default useSchedulesApi;
