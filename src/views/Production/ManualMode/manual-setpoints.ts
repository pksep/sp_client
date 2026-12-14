import type {
  ManualModeControl,
  ManualModeToggleControl
} from '@/api/manual-mode-blocks';
import type { IVariableValueResult } from '@/api/variables';

interface Setpoint {
  variableId: number;
  label: string;
  value: number;
}

export interface SetpointDifference extends Setpoint {
  actual: number;
}

interface SetpointApi {
  readVariableValue(id: number): Promise<IVariableValueResult>;
  writeVariableValue(id: number, value: number): Promise<IVariableValueResult>;
}

export function manualSetpoints(
  controls: readonly ManualModeControl[],
  toggle: ManualModeToggleControl,
  displayed: Readonly<Record<number, number>>
): Setpoint[] {
  if (toggle.mode !== 'writeVariable' || toggle.systemBinding) return [];

  const fields = new Map<number, Setpoint>();
  let heading = '';

  for (const control of controls) {
    if (control.type === 'heading') {
      heading = control.label.trim();
      continue;
    }

    const fieldHeading = heading;
    heading = '';

    if (
      control.type !== 'numberInput' ||
      control.systemBinding ||
      control.defaultValue == null ||
      control.variableId === undefined
    )
      continue;

    const variableId = control.variableId;
    const value = displayed[variableId] ?? control.defaultValue;
    const label = fieldHeading || control.label || `Переменная №${variableId}`;

    if (
      !Number.isSafeInteger(variableId) ||
      variableId < 1 ||
      variableId === toggle.variableId ||
      !Number.isFinite(value) ||
      (control.min != null && value < control.min) ||
      (control.max != null && value > control.max)
    ) {
      throw new Error(
        `Проверьте значение поля «${label}». Включение отменено.`
      );
    }

    fields.set(variableId, { variableId, value, label });
  }

  return [...fields.values()];
}

export async function confirmManualSetpoints(
  fields: readonly Setpoint[],
  api: SetpointApi,
  confirm: (differences: SetpointDifference[]) => Promise<boolean>,
  current: () => boolean
): Promise<boolean> {
  const differences: SetpointDifference[] = [];

  for (const field of fields) {
    if (!current()) return false;
    const reading = await api.readVariableValue(field.variableId);

    if (
      reading?.variableId !== field.variableId ||
      !Number.isFinite(reading.value)
    ) {
      throw new Error(
        `Не удалось проверить «${field.label}». Включение отменено.`
      );
    }

    if (reading.value !== field.value) {
      differences.push({ ...field, actual: reading.value });
    }
  }

  if (!current()) return false;
  if (!differences.length) return true;
  if (!(await confirm(differences))) return false;

  // Пока оператор подтверждал значения, состояние контроллера могло поменяться.
  for (const field of fields) {
    if (!current()) return false;
    const prior = differences.find(
      item => item.variableId === field.variableId
    );
    const reading = await api.readVariableValue(field.variableId);

    if (
      reading?.variableId !== field.variableId ||
      reading.value !== (prior?.actual ?? field.value)
    ) {
      throw new Error(
        `Значение «${field.label}» изменилось. Проверьте уставку и повторите включение.`
      );
    }
  }

  for (const field of differences) {
    if (!current()) return false;
    const write = await api.writeVariableValue(field.variableId, field.value);

    if (write?.variableId !== field.variableId || write.value !== field.value) {
      throw new Error(
        `Запись «${field.label}» не подтверждена. Включение отменено.`
      );
    }
  }

  return current();
}
