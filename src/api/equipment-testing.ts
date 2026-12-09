import serverApi from '@/utils/api/server-api';
import type {
  IPlcInputCurrentValue,
  IPlcOutput,
  IPlcOutputCurrentValue
} from '@/stores/interfaces/io';

type TestOutput = Pick<
  IPlcOutput,
  | 'id'
  | 'name'
  | 'outputType'
  | 'controlRegister'
  | 'stateRegister'
  | 'valueRegister'
> & { description: string | null };

export async function fetchTestOutputs(plcId: number): Promise<TestOutput[]> {
  return (await serverApi.get(`/testing/plcs/${plcId}/outputs`)).json();
}

export async function readTestOutputs(
  plcId: number
): Promise<Pick<IPlcOutputCurrentValue, 'outputId' | 'active' | 'value'>[]> {
  return (await serverApi.get(`/testing/plcs/${plcId}/outputs/values`)).json();
}

export async function readTestInputs(
  plcId: number
): Promise<Pick<IPlcInputCurrentValue, 'inputId' | 'state' | 'value'>[]> {
  return (await serverApi.get(`/testing/plcs/${plcId}/inputs/values`)).json();
}

export async function setTestOutput(
  plcId: number,
  id: number,
  state: boolean
): Promise<void> {
  await serverApi.put(`/testing/plcs/${plcId}/outputs/${id}/value`, { state });
}
