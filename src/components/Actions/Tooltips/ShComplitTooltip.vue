<template>
  <div class="tooltiptext" :data-testid="props.dataTestid">
    <table data-testid="ShComplitTooltip-Table">
      <thead data-testid="ShComplitTooltip-Thead">
        <tr data-testid="ShComplitTooltip-Thead-TableRow">
          <th data-testid="ShComplitTooltip-Thead-NumberOrder">Номер заказа</th>
          <th data-testid="ShComplitTooltip-Thead-DateOrder">Дата заказа</th>
          <th data-testid="ShComplitTooltip-Thead-DateShipmentsFakt">
            Дата отгрузки
          </th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="ShComplitTooltip-Tbody">
        <tr class="td-row" data-testid="ShComplitTooltip-Tbody-TableRow">
          <td data-testid="ShComplitTooltip-Tbody-NumberOrder">
            {{ state.entity.number_order }}
          </td>
          <td data-testid="ShComplitTooltip-Tbody-DateOrder">
            {{ getLocalDate(state.entity.date_order) || '-' }}
          </td>
          <td data-testid="ShComplitTooltip-Tbody-DateShipmentsFakt">
            {{ getLocalDate(state.entity.date_shipments_fakt) || '-' }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="ShComplitTooltip-Loader" />
  </div>
</template>
<script setup lang="ts">
import { useShipmentStore } from '@/stores/shipments';
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { getLocalDate } from '@/utils/date/date-to-locale';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const shipmentsStore = useShipmentStore();

const state = reactive({
  loader: false,
  entity: null
});

const getShComplitStore = async (
  shComplitId: number
): Promise<void | boolean> => {
  if (!shComplitId) return false;
  try {
    state.loader = true;
    state.entity = await shipmentsStore.fetchShComplitById(shComplitId);

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;

  await getShComplitStore(props.entityId);
  state.loader = false;
});
</script>
