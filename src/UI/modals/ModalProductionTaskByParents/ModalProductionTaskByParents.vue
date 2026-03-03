<template>
  <ModalRight
    class="modal-production-task-by-parents"
    width="953px"
    :data-testid
    :loader="state.loader"
    :open
    @unmount-close="unmountClose"
    @unmount-end-animation="$emit('unmount-end-animation')"
    @unmount-unmounted="$emit('unmount-unmounted')"
  >
    <template #title>ПЗ по родителям</template>

    <template #default>
      <div
        class="modal-production-task-by-parents__content"
        :data-testid="`${dataTestid}-Content`"
      >
        <div
          class="modal-production-task-by-parents__block"
          :data-testid="`${dataTestid}-Content-BlockInfo`"
        >
          <div
            class="modal-production-task-by-parents__label-block"
            :data-testid="`${dataTestid}-Content-BlockInfo-LabelName`"
          >
            <div
              class="modal-production-task-by-parents__label-title"
              :data-testid="`${dataTestid}-Content-BlockInfo-LabelName-LabelTitle`"
            >
              Для {{ typeLabel }}:
            </div>

            <div
              class="modal-production-task-by-parents__label-value"
              :data-testid="`${dataTestid}-Content-BlockInfo-LabelName-Value`"
            >
              {{ state.name }}
            </div>

            <CopyIcon
              class="modal-production-task-by-parents__copy"
              :content="state.name"
              :data-testid="`${dataTestid}-Content-BlockInfo-LabelName-Copy`"
            />
          </div>

          <div
            class="modal-production-task-by-parents__label-block"
            :data-testid="`${dataTestid}-Content-BlockInfo-LabelDesignation`"
          >
            <div
              class="modal-production-task-by-parents__label-title"
              :data-testid="`${dataTestid}-Content-BlockInfo-LabelDesignation-LabelTitle`"
            >
              Обозначение:
            </div>

            <div
              class="modal-production-task-by-parents__label-value"
              :data-testid="`${dataTestid}-Content-BlockInfo-LabelDesignation-Value`"
            >
              {{ state.designation }}
            </div>

            <CopyIcon
              class="modal-production-task-by-parents__copy"
              :content="state.designation"
              :data-testid="`${dataTestid}-Content-BlockInfo-LabelDesignation-Copy`"
            />
          </div>

          <div
            class="modal-production-task-by-parents__label-block"
            :data-testid="`${dataTestid}-Content-BlockInfo-LabelDemandByPTParents`"
          >
            <div
              class="modal-production-task-by-parents__label-title"
              :data-testid="`${dataTestid}-Content-BlockInfo-LabelDemandByPTParents-LabelTitle`"
            >
              Потребность по ПЗ родителей:
            </div>

            <div
              class="modal-production-task-by-parents__label-value"
              :data-testid="`${dataTestid}-Content-BlockInfo-LabelDemandByPTParents-Value`"
            >
              {{ state.demandByPTParents }}
            </div>
          </div>

          <div
            class="modal-production-task-by-parents__label-block"
            :data-testid="`${dataTestid}-Content-BlockInfo-LabelDeficitByPTParents`"
          >
            <div
              class="modal-production-task-by-parents__label-title"
              :data-testid="`${dataTestid}-Content-BlockInfo-LabelDeficitByPTParents-LabelTitle`"
            >
              Дефицит по ПЗ родителей:
            </div>

            <div
              class="modal-production-task-by-parents__label-value"
              :class="{
                'modal-production-task-by-parents__label-value_deficit':
                  state.deficitByPTParents < 0
              }"
              :data-testid="`${dataTestid}-Content-BlockInfo-LabelDeficitByPTParents-Value`"
            >
              {{ state.deficitByPTParents }}
            </div>
          </div>

          <div
            class="modal-production-task-by-parents__label-block"
            :data-testid="`${dataTestid}-Content-BlockInfo-LabelQuantityOnStock`"
          >
            <div
              class="modal-production-task-by-parents__label-title"
              :data-testid="`${dataTestid}-Content-BlockInfo-LabelQuantityOnStock-LabelTitle`"
            >
              Кол-во на складе:
            </div>

            <div
              class="modal-production-task-by-parents__label-value"
              :data-testid="`${dataTestid}-Content-BlockInfo-LabelQuantityOnStock-Value`"
            >
              {{ state.quantityOnStock }}
            </div>
          </div>
        </div>

        <div
          class="modal-production-task-by-parents__block"
          :data-testid="`${dataTestid}-Content-BlockTable`"
        >
          <div
            class="modal-production-task-by-parents__table-title"
            :data-testid="`${dataTestid}-Content-BlockTable-Title`"
          >
            Список ПЗ
          </div>

          <TablePTByEntity
            class="modal-production-task-by-parents__table"
            :data-testid="`${dataTestid}-Content-BlockTable-Table`"
            :tasks="state.tasks"
          />
        </div>
      </div>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import useCbed from '@/api/cbed';
import useDetal from '@/api/detal';
import useMaterials from '@/api/materials';
import usePTByEntity from '@/components/ProductionTask/extensions/use-pt-by-entity';
import { ITablePTByEntityTask } from '@/components/ProductionTask/interface';
import TablePTByEntity from '@/components/ProductionTask/TablePTByEntity.vue';
import CopyIcon from '@/UI/CopyIcon/CopyIcon.vue';
import ModalRight from '@/UI/ModalRight.vue';
import {
  IModalProductionTaskByParentsEmit,
  IModalProductionTaskByParentsProps
} from '@/UI/modals/ModalProductionTaskByParents/interface/interface';
import { showMessage } from '@/utils';
import { isClientError } from '@pksep/reqi';
import { IzdType } from '@pksep/zod-shared';
import { computed, reactive, watch } from 'vue';

/**
 * Модально окно ПЗ по родителям
 *
 * Выводит список ПЗ по родителям
 */
defineOptions({
  name: 'ModalProductionTaskByParents'
});

const {
  fetchGetRelativesProductionTask: fetchGetRelativesProductionTaskByDetal
} = useDetal();

const {
  fetchGetRelativesProductionTask: fetchGetRelativesProductionTaskByCbed
} = useCbed();

const {
  fetchGetRelativesProductionTask: fetchGetRelativesProductionTaskByMaterial
} = useMaterials();

const { getProductionTasks } = usePTByEntity();

const props = withDefaults(defineProps<IModalProductionTaskByParentsProps>(), {
  dataTestid: 'ModalProductionTaskByParents'
});
const emit = defineEmits<IModalProductionTaskByParentsEmit>();

const unmountClose = (): void => {
  emit('unmount-close');
};

const state = reactive<{
  name: string;
  designation: string;
  demandByPTParents: number;
  deficitByPTParents: number;
  quantityOnStock: number;
  loader: boolean;
  tasks: ITablePTByEntityTask[];
}>({
  name: '',
  designation: '',
  demandByPTParents: 0,
  deficitByPTParents: 0,
  quantityOnStock: 0,
  loader: false,
  tasks: []
});

const typeLabel = computed(() => {
  if (props.type === IzdType.material) return 'материала';
  if (props.type === IzdType.cbed) return 'сборки';
  if (props.type === IzdType.detal) return 'детали';
  return '';
});

/**
 * Инициализация модального окна
 *
 * Подгружает данные в зависимости от типа сущности и устанавливает значения в поля и в таблицу
 */
const init = async (): Promise<void> => {
  if (!props.type || !props.id) return unmountClose();

  try {
    state.loader = true;
    let res;

    // Грузим данные
    switch (props.type) {
      case IzdType.detal:
        res = await fetchGetRelativesProductionTaskByDetal(props.id);
        break;

      case IzdType.cbed:
        res = await fetchGetRelativesProductionTaskByCbed(props.id);
        break;

      case IzdType.material:
        res = await fetchGetRelativesProductionTaskByMaterial(props.id);
        break;

      default:
        showMessage('', 'Невозможно получить данные', 'e');
        unmountClose();
        break;
    }
    if (res) {
      // Ставим значения сущности
      const item = res.relativeEntity;

      state.name = item.name;
      state.designation = item.designation;
      state.demandByPTParents = item.totalNeedsByRelatives;
      state.deficitByPTParents = item.totalDeficitByRelatives;
      state.quantityOnStock = item.quantity;

      // Заполняем данные для таблицы
      state.tasks = getProductionTasks(res.productionOperationPoses) || [];
    }
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    console.error(error);
  } finally {
    state.loader = false;
  }
};

/**
 * Сбрасывает все поля
 */
const reset = (): void => {
  state.name = '';
  state.designation = '';
  state.demandByPTParents = 0;
  state.deficitByPTParents = 0;
  state.quantityOnStock = 0;
  state.tasks = [];
};

watch(
  () => props.open,
  () => {
    if (props.open) {
      init();
    }
    {
      reset();
    }
  }
);
</script>

<style scoped>
.modal-production-task-by-parents {
  color: var(--text-color);
}
.modal-production-task-by-parents__content,
.modal-production-task-by-parents__block {
  display: flex;
  flex-direction: column;
}

.modal-production-task-by-parents__content {
  gap: 20px;
}

.modal-production-task-by-parents__block {
  gap: 15px;
}

.modal-production-task-by-parents__label-block {
  display: flex;
  gap: 10px;
  font-size: 18px;
}

.modal-production-task-by-parents__label-title {
  color: var(--primary-color);
  flex-shrink: 0;
}

.modal-production-task-by-parents__label-value {
  hyphens: auto;
  overflow-wrap: anywhere;
}

.modal-production-task-by-parents__label-value_deficit {
  color: var(--error-dark-color);
}

.modal-production-task-by-parents__table-title {
  font-size: 18px;
  color: var(--text-color);
}

.modal-production-task-by-parents__table {
}
</style>
