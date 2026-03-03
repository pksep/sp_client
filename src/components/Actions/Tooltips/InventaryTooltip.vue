<template>
  <div class="tooltiptext" :data-testid="props.dataTestid">
    <table data-testid="InventaryTooltip-Table">
      <thead data-testid="InventaryTooltip-Thead">
        <tr data-testid="InventaryTooltip-Thead-TableRow">
          <th data-testid="InventaryTooltip-Thead-Name">Наименование</th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="InventaryTooltip-Tbody">
        <tr class="td-row" data-testid="InventaryTooltip-Tbody-TableRow">
          <td data-testid="InventaryTooltip-Tbody-Name">
            {{ state.entity.name }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="InventaryTooltip-Loader" />
  </div>
</template>
<script setup lang="ts">
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { useInventaryStore } from '@/stores/inventary';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const inventaryStore = useInventaryStore();

const state = reactive({
  loader: false,
  entity: null
});

const getInventaryInfo = async (
  inventaryId: number
): Promise<void | boolean> => {
  if (!inventaryId) return false;
  try {
    state.loader = true;
    state.entity = await inventaryStore.fetchOneInventary(inventaryId);

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;

  await getInventaryInfo(props.entityId);
  state.loader = false;
});
</script>
