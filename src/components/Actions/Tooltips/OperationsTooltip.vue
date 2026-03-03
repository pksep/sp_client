<template>
  <div class="tooltiptext" :data-testid="props.dataTestid">
    <table data-testid="OperationsTooltip-Table">
      <thead data-testid="OperationsTooltip-Thead">
        <tr data-testid="OperationsTooltip-Thead-TableRow">
          <th data-testid="OperationsTooltip-Thead-FullName">Тип операции</th>
          <th data-testid="OperationsTooltip-Thead-DoneByOperation">
            Выполнено по операции
          </th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="OperationsTooltip-Tbody">
        <tr class="td-row" data-testid="OperationsTooltip-Tbody-TableRow">
          <td data-testid="OperationsTooltip-Tbody-FullName">
            {{ state.entity?.full_name }}
          </td>
          <td data-testid="OperationsTooltip-Tbody-DoneByOperation">
            {{ state.entity?.doneByOperation }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="OperationsTooltip-Loader" />
  </div>
</template>
<script setup lang="ts">
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { useOperationStore } from '@/stores/operation';
import { moreMinusNum } from '@pksep/zod-shared';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const operationStore = useOperationStore();

const state = reactive({
  loader: false,
  entity: null
});

const getOperationInfo = async (
  operationsId: number
): Promise<void | boolean> => {
  if (!operationsId) return false;
  try {
    state.entity = await operationStore.fetchOneOperationById(operationsId);

    state.entity.doneByOperation = state.entity.marks.reduce((sum, mark) => {
      if (!mark.brak) {
        sum += moreMinusNum(mark.kol - mark.quantity_shipped);
        return sum;
      }
    }, 0);
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;
  await getOperationInfo(props.entityId);
  state.loader = false;
});
</script>
