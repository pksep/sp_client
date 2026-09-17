import serverApi from '@/utils/api/server-api';
import type {
  IPlc,
  IPlcConnectionPayload,
  IPlcConnectionResult,
  IPlcPayload
} from '@/stores/interfaces/plc';

interface IServerPlc {
  id: number;
  name: string;
  ip: string;
  port?: number | null;
  inputProfile?: IPlc['inputProfile'] | null;
}

export const mapServerPlc = (plc: IServerPlc): IPlc => ({
  id: plc.id,
  name: plc.name,
  ip: plc.ip,
  port: plc.port ?? 502,
  inputProfile: plc.inputProfile ?? 'pr225-24.1210.02.x.0'
});

const mapPlcPayload = (plc: IPlcPayload): IPlcPayload => ({
  name: plc.name.trim(),
  ip: plc.ip.trim(),
  port: plc.port,
  inputProfile: plc.inputProfile
});

const usePlcApi = () => {
  const fetchPlcs = async (): Promise<IPlc[]> => {
    const res = await serverApi.get('/plc', { parsed: true });
    return (res as IServerPlc[]).map(mapServerPlc);
  };

  const createPlc = async (plc: IPlcPayload): Promise<IPlc> => {
    const res = await serverApi.post('/plc', mapPlcPayload(plc), {
      parsed: true
    });
    return mapServerPlc(res as IServerPlc);
  };

  const updatePlc = async (id: number, plc: IPlcPayload): Promise<IPlc> => {
    const res = await serverApi.put(`/plc/${id}`, mapPlcPayload(plc), {
      parsed: true
    });
    return mapServerPlc(res as IServerPlc);
  };

  const deletePlc = async (id: number): Promise<void> => {
    await serverApi.delete(`/plc/${id}`, { parsed: true });
  };

  const testConnection = async (
    plc: IPlcConnectionPayload
  ): Promise<IPlcConnectionResult> => {
    return serverApi.post(
      '/plc/test-connection',
      {
        ip: plc.ip.trim(),
        port: plc.port
      },
      { parsed: true }
    );
  };

  return {
    fetchPlcs,
    createPlc,
    updatePlc,
    deletePlc,
    testConnection
  };
};

export default usePlcApi;
