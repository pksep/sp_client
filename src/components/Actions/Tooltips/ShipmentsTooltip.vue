<template>
  <div class="tooltiptext" :data-testid="props.dataTestid">
    <table data-testid="ShipmentsTooltip-Table">
      <thead data-testid="ShipmentsTooltip-Thead">
        <tr data-testid="ShipmentsTooltip-Thead-TableRow">
          <th data-testid="ShipmentsTooltip-Thead-Articl">Артикул изделия</th>
          <th data-testid="ShipmentsTooltip-Thead-DateByUrgency">
            Дата по срочности
          </th>
          <th data-testid="ShipmentsTooltip-Thead-DateShipments">
            Дата план. отгрузки
          </th>
          <th data-testid="ShipmentsTooltip-Thead-Status">Статус</th>
          <th data-testid="ShipmentsTooltip-Thead-Buyer">Покупатель</th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="ShipmentsTooltip-Tbody">
        <tr class="td-row" data-testid="ShipmentsTooltip-Tbody-TableRow">
          <td data-testid="ShipmentsTooltip-Tbody-Articl">
            {{ state.entity?.product?.articl }}
          </td>
          <td data-testid="ShipmentsTooltip-Tbody-DateByUrgency">
            {{ getLocalDate(state.entity?.date_by_urgency) }}
          </td>
          <td data-testid="ShipmentsTooltip-Tbody-DateShipments">
            {{ getLocalDate(state.entity?.date_shipments) }}
          </td>
          <td data-testid="ShipmentsTooltip-Tbody-Status">
            {{ state.entity?.status }}
          </td>
          <td data-testid="ShipmentsTooltip-Tbody-Buyer">
            {{ state.entity?.buyer?.name }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="ShipmentsTooltip-Loader" />
  </div>
</template>
<script setup lang="ts">
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { useShipmentStore } from '@/stores/shipments';
import { getLocalDate } from '@/utils/date/date-to-locale';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const shipmentsStore = useShipmentStore();

const state = reactive({
  loader: false,
  entity: null
});

const getShipmentsInfo = async (
  shipmentId: number
): Promise<void | boolean> => {
  if (!shipmentId) return false;
  try {
    state.loader = true;
    state.entity = await shipmentsStore.fetchAllShipmentsById(shipmentId);
    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;
  await getShipmentsInfo(props.entityId);
  state.loader = false;
});
</script>
