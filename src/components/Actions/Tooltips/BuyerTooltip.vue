<template>
  <div class="tooltiptext" :data-testid="props.dataTestid">
    <table data-testid="BuyerTooltip-Table">
      <thead data-testid="BuyerTooltip-Thead">
        <tr data-testid="BuyerTooltip-Thead-TableRow">
          <th data-testid="BuyerTooltip-Thead-Name">Наименование</th>
          <th data-testid="BuyerTooltip-Thead-Inn">ИНН</th>
          <th data-testid="BuyerTooltip-Thead-Kpp">КПП</th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="BuyerTooltip-Tbody">
        <tr class="td-row" data-testid="BuyerTooltip-Tbody-TableRow">
          <td data-testid="BuyerTooltip-Tbody-Name">
            {{ state.entity.name }}
          </td>
          <td data-testid="BuyerTooltip-Tbody-Inn">
            {{ state.entity?.inn || '-' }}
          </td>
          <td data-testid="BuyerTooltip-Tbody-Kpp">
            {{ state.entity?.cpp || '-' }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="BuyerTooltip-Loader" />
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

const getBuyerInfo = async (buyerId: number): Promise<void | boolean> => {
  if (!buyerId) return false;
  try {
    state.loader = true;
    state.entity = await companyStore.fetchOneCompany(buyerId);

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;

  await getBuyerInfo(props.entityId);
  state.loader = false;
});
</script>
