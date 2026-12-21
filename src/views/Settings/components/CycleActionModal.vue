<template>
  <OperationEditModal
    cycle-action-mode
    show
    :confirm-label="adding && isDelay ? 'Добавить' : undefined"
    :data-testid-prefix="isLoop ? 'CycleLoop' : dataTestidPrefix"
    :form="snapshot"
    :hide-variables="fixed || isDelay || (isLoop && trigger === 'repeat')"
    :read-only="readOnly"
    :single-result="isLoop || isDelay"
    :title="isLoop ? 'Зацикливание' : isDelay ? 'Задержка' : 'Действие цикла'"
    :wide="!isLoop && !isDelay"
    @close="emit('close')"
    @save="save"
  >
    <template #configuration>
      <div v-if="isLoop" class="loop-fields">
        <label
          >Триггер
          <YDropdown
            data-testid="CycleLoop-Trigger"
            :default-option="labels[trigger]"
            :disabled="readOnly"
            :options="Object.values(labels)"
            @change="
              label =>
                (trigger = label === labels.repeat ? 'repeat' : 'variable')
            "
          />
        </label>
        <label v-if="trigger === 'repeat'"
          >Количество проходов
          <YInputNumber
            class="minor"
            data-testid="CycleLoop-Count"
            input-message=""
            is-integer
            :disabled="readOnly"
            :min="0"
            :model-value="count"
            @update:model-value="value => (count = Number(value))"
          />
          <small>0 означает бесконечное повторение.</small>
        </label>
      </div>
      <div v-else-if="waitSeconds.length" class="loop-fields">
        <label v-for="(_, index) in waitSeconds" :key="index">
          Время задержки, сек
          <YInputNumber
            v-model="waitSeconds[index]"
            class="minor"
            input-message=""
            size="small"
            :data-testid="`CycleAction-DelaySeconds-${index}`"
            :disabled="readOnly || !isDelay"
            :min="0.1"
          />
        </label>
      </div>
    </template>
  </OperationEditModal>
</template>

<script setup lang="ts">
import { showMessage } from '@/utils';
import { computed, ref } from 'vue';
import { Dropdown as YDropdown, InputNumber as YInputNumber } from '@pksep/yui';
import type {
  CycleLoopTrigger,
  IOperation
} from '@/stores/interfaces/operation';
import OperationEditModal from './OperationEditModal.vue';
import { isDelayOperation } from '@/utils/operation';

const props = defineProps<{
  snapshot: IOperation;
  readOnly?: boolean;
  fixed?: boolean;
  adding?: boolean;
  dataTestidPrefix?: string;
}>();
const emit = defineEmits<{ close: []; save: [snapshot: IOperation] }>();

const isLoop = computed((): boolean => Boolean(props.snapshot.loop));
const isDelay = computed((): boolean => isDelayOperation(props.snapshot));
const waitSeconds = ref(
  (props.snapshot.waitAssignments ?? []).map(wait => wait.waitMs / 1000)
);

const labels = { repeat: 'Повторение', variable: 'Изменение переменной' };
const trigger = ref<CycleLoopTrigger['type']>(
  props.snapshot.loop?.type ?? 'repeat'
);
const count = ref(
  props.snapshot.loop?.type === 'repeat' ? props.snapshot.loop.count : 1
);

const save = (
  values: Pick<
    IOperation,
    'name' | 'description' | 'resultVariables' | 'characteristicVariables'
  >
): void => {
  if (props.readOnly) return;

  if (isDelay.value) {
    const milliseconds = waitSeconds.value.map(seconds =>
      Math.round(seconds * 1000)
    );
    if (milliseconds.some(ms => !Number.isFinite(ms) || ms < 100)) {
      showMessage('', 'Минимальная задержка 0,1 сек', 'w');
      return;
    }

    emit('save', {
      ...props.snapshot,
      waitAssignments: props.snapshot.waitAssignments?.map((wait, index) => ({
        ...wait,
        waitMs: milliseconds[index]
      }))
    });
    return;
  }

  if (!isLoop.value) {
    emit('save', { ...props.snapshot, ...values, name: values.name.trim() });
    return;
  }

  const passes = count.value;

  if (
    trigger.value === 'repeat' &&
    (!Number.isSafeInteger(passes) || passes < 0)
  ) {
    showMessage('', 'Введите целое число от 0.', 'e');
    return;
  }

  emit('save', {
    ...props.snapshot,
    name: 'Зацикливание',
    description:
      trigger.value === 'variable'
        ? 'По переменной'
        : passes === 0
          ? 'Без ограничения числа проходов'
          : `Количество проходов: ${passes}`,
    resultVariables: values.resultVariables.map(variable => ({
      ...variable,
      editable: false
    })),
    characteristicVariables: [],
    loop:
      trigger.value === 'repeat'
        ? { type: 'repeat', count: passes }
        : { type: 'variable' }
  });
};
</script>

<style scoped>
.loop-fields,
.loop-fields label {
  display: grid;
  gap: 8px;
}
.loop-fields {
  gap: 16px;
  margin-bottom: 16px;
}
.loop-fields label {
  max-width: 420px;
}
</style>
