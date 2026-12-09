import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue';
import {
  fetchTestOutputs,
  readTestInputs,
  readTestOutputs,
  setTestOutput
} from '@/api/equipment-testing';
import usePlcApi from '@/api/plc';
import useVariablesApi from '@/api/variables';
import { VARIABLE_UNIT_LABELS } from '@/stores/interfaces/variable';
import { showRequestError } from '@/utils';

export interface TestChannel {
  key: string;
  id: number;
  plcId: number | null;
  plcName: string;
  kind: 'output' | 'input' | 'variable';
  name: string;
  description: string;
  register: number | null;
  binary: boolean;
  writable: boolean;
  unit: string;
  sourceInputId?: number;
}

type Reading = number | boolean | null;

interface EquipmentTesting {
  channels: Ref<TestChannel[]>;
  readings: Ref<Record<string, Reading>>;
  requested: Ref<Record<string, boolean>>;
  pending: Ref<string | null>;
  loading: Ref<boolean>;
  send: (row: TestChannel, enabled: boolean) => Promise<void>;
}

export function useEquipmentTesting(): EquipmentTesting {
  const plcApi = usePlcApi();
  const variableApi = useVariablesApi();
  const channels = ref<TestChannel[]>([]);
  const readings = ref<Record<string, Reading>>({});
  const requested = ref<Record<string, boolean>>({});
  const pending = ref<string | null>(null);
  const loading = ref(false);
  let active = true;
  let timer: ReturnType<typeof setTimeout>;
  const lastRead = new Map<string, number>();
  let sequence = 0;

  async function load(): Promise<void> {
    if (loading.value) return;

    loading.value = true;
    try {
      const [plcs, variables] = await Promise.all([
        plcApi.fetchPlcs(),
        variableApi.fetchVariables()
      ]);
      if (!active) return;

      const outputs = await Promise.all(
        plcs.map(plc => fetchTestOutputs(plc.id))
      );
      if (!active) return;

      const rows: TestChannel[] = [];
      for (const [index, plc] of plcs.entries()) {
        for (const output of outputs[index]) {
          const binary = output.outputType === 'discrete';
          rows.push({
            key: `output-${output.id}`,
            id: output.id,
            plcId: plc.id,
            plcName: plc.name,
            kind: 'output',
            name: output.name,
            description: output.description ?? '',
            binary,
            writable: binary && output.controlRegister != null,
            register: binary ? output.stateRegister : output.valueRegister,
            unit: ''
          });
        }
      }
      for (const variable of variables) {
        const binary = variable.fieldType === 'Boolean';
        rows.push({
          key: `variable-${variable.id}`,
          id: variable.id,
          plcId: variable.plcId,
          plcName:
            plcs.find(plc => plc.id === variable.plcId)?.name ?? 'По умолчанию',
          kind: variable.sourceInputId != null ? 'input' : 'variable',
          sourceInputId: variable.sourceInputId ?? undefined,
          name: variable.name,
          description:
            variable.readOnly &&
            variable.sourceInputId == null &&
            variable.description.startsWith(
              'Служебная переменная для проверки состояния батареи ПЛК:'
            )
              ? ''
              : variable.description,
          binary,
          writable: false,
          register: variable.registerAddress,
          unit: VARIABLE_UNIT_LABELS[variable.unit]
        });
      }
      channels.value = rows;
      void poll();
    } catch (error) {
      if (active) showRequestError(error, 'Не удалось загрузить оборудование');
    } finally {
      loading.value = false;
    }
  }

  function publish(key: string, value: Reading, version: number): void {
    if (!active || version < (lastRead.get(key) ?? 0)) return;

    lastRead.set(key, version);
    readings.value[key] = value;
    if (requested.value[key] === value) delete requested.value[key];
  }

  async function read(group: TestChannel[]): Promise<void> {
    const version = ++sequence;
    const first = group[0];
    try {
      if (first.kind === 'output' && first.plcId !== null) {
        const values = await readTestOutputs(first.plcId);
        for (const row of group) {
          const value = values.find(item => item.outputId === row.id);
          publish(
            row.key,
            (row.binary ? value?.active : value?.value) ?? null,
            version
          );
        }
      } else if (first.kind === 'input' && first.plcId !== null) {
        const values = await readTestInputs(first.plcId);
        for (const row of group) {
          const value = values.find(item => item.inputId === row.sourceInputId);
          publish(
            row.key,
            (row.binary ? value?.state : value?.value) ?? null,
            version
          );
        }
      } else {
        const result = await variableApi.readVariableValue(first.id);
        const valid =
          result.variableId === first.id && Number.isFinite(result.value);
        const value = first.binary ? Boolean(result.value) : result.value;
        publish(first.key, valid ? value : null, version);
      }
    } catch {
      group.forEach(row => publish(row.key, null, version));
    }
  }

  async function poll(): Promise<void> {
    const groups = new Map<string, TestChannel[]>();
    for (const row of channels.value) {
      const key =
        row.kind === 'variable' || row.plcId === null
          ? row.key
          : `${row.kind}-plc-${row.plcId}`;
      const group = groups.get(key) ?? [];
      group.push(row);
      groups.set(key, group);
    }

    const queue = groups.values();
    async function worker(): Promise<void> {
      for (const group of queue) {
        if (!active) return;
        await read(group);
      }
    }

    await Promise.all(Array.from({ length: Math.min(4, groups.size) }, worker));
    if (active) timer = setTimeout(poll, 2000);
  }

  async function send(row: TestChannel, enabled: boolean): Promise<void> {
    if (
      row.kind !== 'output' ||
      row.plcId === null ||
      !row.writable ||
      pending.value ||
      (enabled && readings.value[row.key] == null)
    )
      return;

    pending.value = row.key;
    try {
      await setTestOutput(row.plcId, row.id, enabled);
      if (active) requested.value[row.key] = enabled;
    } catch (error) {
      if (active)
        showRequestError(error, 'Не удалось передать команду', row.name);
    } finally {
      if (active) await read([row]);
      pending.value = null;
    }
  }

  onMounted(load);
  onBeforeUnmount((): void => {
    active = false;
    clearTimeout(timer);
  });

  return {
    channels,
    readings,
    requested,
    pending,
    loading,
    send
  };
}
