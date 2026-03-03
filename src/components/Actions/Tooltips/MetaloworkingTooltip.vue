<template>
  <div class="tooltiptext" :data-testid="props.dataTestid">
    <table data-testid="MetaloworkingTooltip-Table">
      <thead data-testid="MetaloworkingTooltip-Thead">
        <tr data-testid="MetaloworkingTooltip-Thead-TableRow">
          <th data-testid="MetaloworkingTooltip-Thead-NumberOrder">
            Номер заказа
          </th>
          <th data-testid="MetaloworkingTooltip-Thead-Name">Наименование</th>
          <th data-testid="MetaloworkingTooltip-Thead-Status">Статус</th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="MetaloworkingTooltip-Tbody">
        <tr class="td-row" data-testid="MetaloworkingTooltip-Tbody-TableRow">
          <td data-testid="MetaloworkingTooltip-Tbody-NumberOrder">
            {{ state.entity.number_order }}
          </td>
          <td data-testid="MetaloworkingTooltip-Tbody-Name">
            {{ state.entity.detal?.name }}
          </td>
          <td data-testid="MetaloworkingTooltip-Tbody-Status">
            {{ state.entity.status || '-' }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="MetaloworkingTooltip-Loader" />
  </div>
</template>
<script setup lang="ts">
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { useMetalworkingStore } from '@/stores/metaloworking';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const metaloworkingStore = useMetalworkingStore();

const state = reactive({
  loader: false,
  entity: null
});

const getMetaloworkingInfo = async (
  metalworkingId: number
): Promise<void | boolean> => {
  if (!metalworkingId) return false;
  try {
    state.loader = true;
    state.entity =
      await metaloworkingStore.fetchMetaloworkingByIdLight(metalworkingId);

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;

  await getMetaloworkingInfo(props.entityId);
  state.loader = false;
});
</script>
