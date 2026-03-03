<template>
  <YTableTd class="table-td-operation" :class="tdClass" :data-testid>
    <div
      class="table-td-operation__wrapper"
      :data-testid="`${dataTestid}-Wrapper`"
    >
      <div class="table-td-operation__info">
        <div v-if="id" class="table-td-operation__time-wrapper">
          <YIcon
            class="table-td-operation__icon"
            height="12"
            name="time"
            width="12"
          />

          <YTooltip
            class="table-td-operation__tootlip table-td-operation__tootlip"
            hint-class="table-td-operation__hint_planed"
            position="bottom-left"
            :hint="tooltipPlannedTime"
          >
            <div class="table-td-operation__time">
              {{ getTimeFromMinute(executionTime || 0) }}
            </div>
          </YTooltip>
        </div>

        <YTooltip
          v-if="id"
          class="table-td-operation__tootlip"
          position="bottom-left"
          :hint="tootlipCount"
        >
          <div
            class="table-td-operation__count"
            :data-testid="`${dataTestid}-Wrapper-Count`"
          >
            {{ finishedCount }}/{{ count }}
          </div>
        </YTooltip>
      </div>

      <template v-if="!isEmpty">
        <div
          class="table-td-operation__name link"
          @click="handleClickOnOperation"
        >
          <slot></slot>
        </div>
      </template>

      <template v-else> - </template>

      <div class="table-td-operation__bottom">
        <div
          v-if="dateExecute"
          class="table-td-operation__date"
          :class="{
            'table-td-operation__date_red':
              new Date(dateExecute) > new Date(startTime)
          }"
        >
          {{ getLocalDateAndTime(dateExecute, true) }}
        </div>

        <div class="table-td-operation__icons">
          <template v-if="id">
            <div class="table-td-operation__icon-wrapper">
              <YTooltip
                v-if="isTimeAttention"
                class="table-td-operation__tooltip"
                hint-class="table-td-operation__hint_late"
                position="bottom-left"
                :hint="tooltipLateIcon"
              >
                <YIcon
                  class="table-td-operation__icon"
                  height="16"
                  name="time-attention"
                  width="16"
                />
              </YTooltip>
            </div>

            <YTooltip
              v-if="isShowMaterialInfo"
              class="table-td-operation__tootlip"
              position="bottom-left"
              :hint="tooltipStorage"
            >
              <div class="table-td-operation__icon-wrapper">
                <YIcon
                  class="table-td-operation__icon"
                  height="18"
                  name="materials"
                  width="18"
                />

                <YIcon
                  v-if="isHasMaterial"
                  class="table-td-operation__icon table-td-operation__icon_plus"
                  height="18"
                  name="plus"
                  width="18"
                />

                <YIcon
                  v-else
                  class="table-td-operation__icon table-td-operation__icon_cross"
                  height="18"
                  name="cross-large"
                  width="18"
                />
              </div>
            </YTooltip>

            <div class="table-td-operation__icon-wrapper">
              <YTooltip
                class="table-td-operation__tooltip"
                position="bottom-left"
                :hint="tooltipNotExistTime"
              >
                <YIcon
                  v-if="isNotExistTime"
                  class="table-td-operation__icon"
                  height="18"
                  name="time-error"
                  width="18"
                />
              </YTooltip>
            </div>
          </template>
        </div>
      </div>
    </div>
  </YTableTd>
</template>

<script setup lang="ts">
import {
  ITableTdOperationEmit,
  ITableTdOperationExtensionProps
} from '@/UI/Table/interface';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import { getTimeFromMinute } from '@/utils/time';
import { computed } from 'vue';

defineOptions({
  name: 'TableTdOperation'
});

const props = withDefaults(defineProps<ITableTdOperationExtensionProps>(), {
  dataTestid: 'TableTdOperation',
  isShowMaterialInfo: false,
  dateExecute: undefined,
  isHasMaterial: false
});

const emit = defineEmits<ITableTdOperationEmit>();

const isStartedOperation = computed(
  () =>
    props.count > 0 &&
    props.finishedCount > 0 &&
    props.finishedCount < props.count
);

const isFinishedOperation = computed(() => props.finishedCount >= props.count);

const isQueueOperation = computed(
  () => props.finishedCount === 0 && props.count > 0
);

const isEmpty = computed(
  () => props.count === undefined || props.count === null
);

const isTimeAttention = computed(() => {
  if (props.dateExecute) {
    return !props.isCorrectDate;
  }

  return false;
});

const isNotExistTime = computed(() => !props.mainTime || props.mainTime <= 0);

const tootlipCount = computed(
  () => `Сделано ${props.finishedCount || 0} из ${props.count || 0}`
);

const tooltipPlannedTime = computed(
  () => `Дата планируемой готовности на операцию`
);

const tooltipLateIcon = computed(
  () =>
    'Дата планируемой готовности на операцию позднее даты начала на след. операции'
);

const tooltipNotExistTime = computed(
  () => `В операции отсутствует основное время`
);

const tooltipStorage = computed(() => {
  if (props.isHasMaterial) return 'Материал есть на складе';
  return 'Материал недостаточно для производства';
});

const tdClass = computed(() => [
  {
    'table-td-operation_started': isStartedOperation.value,
    'table-td-operation_finished': isFinishedOperation.value,
    'table-td-operation_queue': isQueueOperation.value,
    'table-td-operation_empty': isEmpty.value
  }
]);

const handleClickOnOperation = (): void => {
  emit('unmount-click', props.id);
};
</script>

<style scoped>
.table-td-operation {
  text-align: center;
  position: relative;
}

.table-td-operation__wrapper {
  padding: 8px;
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  min-width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  flex: 1;
}

.table-td-operation__count {
  font-weight: 700;
}

.table-td-operation_finished {
  background-color: var(--green1);
}

.table-td-operation_started {
  background-color: var(--blue10);
}

.table-td-operation_queue {
  background-color: var(--orange11);
}

.table-td-operation_empty {
  background-color: var(--grey1);
}

.table-td-operation__info {
  display: flex;
  justify-content: space-between;

  gap: 5px;

  font-size: 12px;
  font-weight: 700;
}

.table-td-operation__time-wrapper {
  display: flex;
  align-items: center;
  gap: 5px;
}

.table-td-operation__icon {
}

.table-td-operation__time {
}

.table-td-operation__count {
}

.table-td-operation__wrapper {
}

.table-td-operation__date {
  font-size: 12px;
}

.table-td-operation__icons {
  display: flex;
  justify-content: space-between;
  align-items: center;
  min-height: 18px;
}

.table-td-operation__icons .table-td-operation__icon-wrapper {
  flex: 1 1 0;
}

.table-td-operation__icons .table-td-operation__icon-wrapper:first-child {
  display: flex;
  justify-content: flex-start;
}

.table-td-operation__icons .table-td-operation__icon-wrapper:last-child {
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

.table-td-operation__name {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  padding-bottom: 1px;

  font-size: 14px;
}

:global(.table-td-operation__hint_planed) {
  width: 246px !important;
  text-align: center;
}

:global(.table-td-operation__hint_late) {
  width: 339px !important;
  text-align: center;
}

.table-td-operation__icon_plus {
  color: var(--success-color);
}

.table-td-operation__icon_cross,
.table-td-operation__date_red {
  color: var(--error-dark-color);
}

.table-td-operation__bottom {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.table-td-operation__tooltip {
  display: flex;
}
</style>
