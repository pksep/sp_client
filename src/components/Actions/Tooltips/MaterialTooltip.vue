<template>
  <div class="tooltiptext" :data-testid="props.dataTestid">
    <table data-testid="MaterialTooltip-Table">
      <thead data-testid="MaterialTooltip-Thead">
        <tr data-testid="MaterialTooltip-Thead-TableRow">
          <th data-testid="MaterialTooltip-Thead-Name">Наименование</th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="MaterialTooltip-Tbody">
        <tr class="td-row" data-testid="MaterialTooltip-Tbody-TableRow">
          <td data-testid="MaterialTooltip-Tbody-Name">
            {{ state.entity.name }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="MaterialTooltip-Loader" />
  </div>
</template>
<script setup lang="ts">
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { useMaterialStore } from '@/stores/material';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const materialStore = useMaterialStore();

const state = reactive({
  loader: false,
  entity: null
});

const getMaterialTooltip = async (
  materialId: number
): Promise<void | boolean> => {
  if (!materialId) return false;
  try {
    state.loader = true;
    state.entity = await materialStore.fetchGetOneMaterial({
      id: materialId,
      light: true
    });

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;

  await getMaterialTooltip(props.entityId);
  state.loader = false;
});
</script>
