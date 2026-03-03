<template>
  <div class="tooltiptext" :data-testid="props.dataTestid">
    <table data-testid="DeliveryTooltip-Table">
      <thead data-testid="DeliveryTooltip-Thead">
        <tr data-testid="DeliveryTooltip-Thead-TableRow">
          <th data-testid="DeliveryTooltip-Thead-CheckNumber">Номер чека</th>
          <th data-testid="DeliveryTooltip-Thead-Status">Статус</th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="DeliveryTooltip-Tbody">
        <tr class="td-row" data-testid="DeliveryTooltip-Tbody-TableRow">
          <td data-testid="DeliveryTooltip-Tbody-CheckNumber">
            {{ state.entity?.number_check }}
          </td>

          <td data-testid="DeliveryTooltip-Tbody-Status">
            {{ state.entity?.status || '-' }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="DeliveryTooltip-Loader" />
  </div>
</template>
<script setup lang="ts">
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { useCompanyStore } from '@/stores/company';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const companyStore = useCompanyStore();

const state = reactive({
  loader: false,
  entity: null
});

const getDeliveryInfo = async (deliveryId: number): Promise<void | boolean> => {
  if (!deliveryId) return false;
  try {
    state.loader = true;
    state.entity = await companyStore.fetchOneCompany(deliveryId);

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;

  await getDeliveryInfo(props.entityId);
  state.loader = false;
});
</script>
