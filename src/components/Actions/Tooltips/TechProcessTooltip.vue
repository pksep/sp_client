<template>
  <div class="tooltiptext" :data-testid="props.dataTestid">
    <table data-testid="TechProcessTooltip-Table">
      <thead data-testid="TechProcessTooltip-thead">
        <tr data-testid="TechProcessTooltip-thead-row">
          <th data-testid="TechProcessTooltip-thead-row-type">Тип сущности</th>
          <th data-testid="TechProcessTooltip-thead-row-designation">
            Обозначение сущности
          </th>
          <th data-testid="TechProcessTooltip-thead-row-operations-count">
            Количество операций
          </th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="TechProcessTooltip-tbody">
        <tr class="td-row" data-testid="TechProcessTooltip-tbody-row">
          <td data-testid="TechProcessTooltip-tbody-row-type">
            {{
              $tt(
                `entityNames.${
                  state.entity?.detal
                    ? ActionEntityTypes.metaloworking
                    : ActionEntityTypes.ass
                }`
              )
            }}
          </td>
          <td data-testid="TechProcessTooltip-tbody-row-designation">
            {{ state.entity?.designation }}
          </td>
          <td data-testid="TechProcessTooltip-tbody-row-operations-count">
            {{ state.entity.operations.length || 'Нет операций' }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="TechProcessTooltip-Loader" />
  </div>
</template>
<script setup lang="ts">
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { useTechProcess } from '@/stores/techprocess';
import { ActionEntityTypes } from '@pksep/zod-shared';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const techProcessStore = useTechProcess();

const state = reactive({
  loader: false,
  entity: null
});

const getTechProcessInfo = async (
  techProcessID: number
): Promise<void | boolean> => {
  if (!techProcessID) return false;
  try {
    state.loader = true;
    state.entity = await techProcessStore.fetchTechProcess(techProcessID);

    state.entity.designation = state.entity?.detal
      ? state.entity.detal.designation
      : state.entity.cbed.designation;
    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;
  await getTechProcessInfo(props.entityId);
  state.loader = false;
});
</script>
