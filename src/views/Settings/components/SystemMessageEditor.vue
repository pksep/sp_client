<template>
  <OperationEditModal
    show
    single-result
    condition-only
    cycle-action-mode
    data-testid-prefix="SystemMessage"
    :title="rule ? 'Редактировать сообщение' : 'Создать сообщение'"
    :hide-variables="source === 'event'"
    :save-disabled="busy || !title.trim() || (source === 'event' && !event)"
    :form="form"
    @close="emit('close')"
    @save="save"
  >
    <template #configuration>
      <div class="message-fields">
        <label
          >Заголовок
          <YInput
            v-model="title"
            class="minor"
            input-message=""
            data-testid="SystemMessage-Title"
          />
        </label>
        <label
          >Описание
          <YTextarea
            v-model="description"
            :type="TextareaTypeEnum.minor"
            data-testid="SystemMessage-Description"
          />
        </label>
        <label
          >Тип
          <YDropdown
            data-testid="SystemMessage-Severity"
            :default-option="severityLabels[severity]"
            :options="Object.values(severityLabels)"
            @change="chooseSeverity"
          />
        </label>
        <label
          >Когда показывать
          <YDropdown
            data-testid="SystemMessage-Source"
            :default-option="source === 'event' ? 'Действие' : 'Условие'"
            :options="['Действие', 'Условие']"
            @change="
              label => (source = label === 'Действие' ? 'event' : 'condition')
            "
          />
        </label>
        <label v-if="source === 'event'"
          >Действие
          <YDropdown
            data-testid="SystemMessage-Event"
            :default-option="events[event] || 'Выберите действие'"
            :options="Object.values(events)"
            @change="chooseEvent"
          />
        </label>
      </div>
    </template>
  </OperationEditModal>
</template>

<script setup lang="ts">
import { showRequestError } from '@/utils';
import { ref } from 'vue';
import {
  Input as YInput,
  Textarea as YTextarea,
  TextareaTypeEnum,
  Dropdown as YDropdown
} from '@pksep/yui';
import OperationEditModal from './OperationEditModal.vue';
import {
  saveMessage,
  severityLabels,
  type MessageRule,
  type MessageTrigger,
  type Severity
} from '@/api/system-messages';
import type { IOperationVariable } from '@/stores/interfaces/operation';
import { useOperationVariableStore } from '@/stores/operation-variable';

const props = defineProps<{
  rule?: MessageRule;
  events: Record<string, string>;
}>();
const emit = defineEmits<{ close: []; saved: [rule: MessageRule] }>();
const store = useOperationVariableStore();
const title = ref(props.rule?.title || '');
const description = ref(props.rule?.description || '');
const severity = ref<Severity>(props.rule?.severity ?? 'info');
const trigger = props.rule?.trigger;
const source = ref<MessageTrigger['kind']>(trigger?.kind ?? 'event');
const event = ref(trigger?.kind === 'event' ? trigger.event : '');
const busy = ref(false);

function initialVariables(): IOperationVariable[] {
  if (trigger?.kind !== 'condition') return [];
  const definition = store.getVariableById(trigger.leftId);
  const { right, operator } = trigger;
  const number = right.kind === 'number' ? right.value : 0;

  return [
    {
      variableId: trigger.leftId,
      name: definition?.name ?? 'Переменная #' + trigger.leftId,
      description: definition?.description ?? '',
      registerAddress: definition?.registerAddress ?? 0,
      fieldType: definition?.fieldType,
      editable: false,
      value: number,
      compareValueSource:
        operator === 'flag_eq'
          ? 'wait-flag'
          : right.kind === 'variable'
            ? 'compare-variable'
            : 'compare-number',
      compareOperator: operator,
      compareRightValue: right.kind === 'number' ? number : null,
      compareRightVariableId: right.kind === 'variable' ? right.id : null
    }
  ];
}

const form = {
  name: 'Системное сообщение',
  description: '',
  resultVariables: initialVariables(),
  characteristicVariables: []
};

function chooseSeverity(label: string): void {
  const key = (Object.keys(severityLabels) as Severity[]).find(
    item => severityLabels[item] === label
  );
  if (key) severity.value = key;
}

function chooseEvent(label: string): void {
  event.value =
    Object.keys(props.events).find(key => props.events[key] === label) ?? '';
}

function selectedTrigger(rows: IOperationVariable[]): MessageTrigger {
  if (source.value === 'event') return { kind: 'event', event: event.value };
  const row = rows[0];
  if (!row?.variableId) throw new Error('Выберите переменную');
  const base = {
    leftId: row.variableId,
    operator: row.compareOperator ?? 'eq'
  } as const;
  if (row.compareValueSource === 'compare-variable') {
    if (!row.compareRightVariableId)
      throw new Error('Выберите переменную для сравнения');
    return {
      kind: 'condition',
      ...base,
      right: { kind: 'variable', id: row.compareRightVariableId }
    };
  }

  return {
    kind: 'condition',
    ...base,
    right: { kind: 'number', value: row.compareRightValue ?? row.value }
  };
}

async function save({
  resultVariables
}: {
  resultVariables: IOperationVariable[];
}): Promise<void> {
  if (busy.value) return;
  busy.value = true;
  try {
    const result = await saveMessage(
      {
        title: title.value.trim(),
        description: description.value.trim(),
        severity: severity.value,
        trigger: selectedTrigger(resultVariables)
      },
      props.rule?.id
    );
    emit('saved', result);
  } catch (cause) {
    showRequestError(cause, 'Не удалось сохранить сообщение');
  } finally {
    busy.value = false;
  }
}
</script>

<style scoped>
.message-fields,
.message-fields label {
  display: grid;
  gap: 8px;
  min-width: 0;
}
.message-fields {
  gap: 16px;
  margin-bottom: 16px;
}
</style>
