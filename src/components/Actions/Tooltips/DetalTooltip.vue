<template>
  <div class="tooltiptext" :data-testid="props.dataTestid">
    <table data-testid="DetalTooltip-Table">
      <thead data-testid="DetalTooltip-Thead">
        <tr data-testid="DetalTooltip-Thead-TableRow">
          <th data-testid="DetalTooltip-Thead-Name">Наименование</th>
          <th data-testid="DetalTooltip-Thead-Designation">Обозначение</th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="DetalTooltip-Tbody">
        <tr class="td-row" data-testid="DetalTooltip-Tbody-TableRow">
          <td data-testid="DetalTooltip-Tbody-Name">
            {{ state.entity.name }}
          </td>
          <td data-testid="DetalTooltip-Tbody-Designation">
            {{ state.entity.designation || '-' }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="DetalTooltip-Loader" />
  </div>
</template>
<script setup lang="ts">
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { useDetalStore } from '@/stores/detal';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const detalStore = useDetalStore();

const state = reactive({
  loader: false,
  entity: null
});

const getDetalInfo = async (detalId: number): Promise<void | boolean> => {
  if (!detalId) return false;
  try {
    state.loader = true;
    state.entity = await detalStore.getOneDetal({ id: detalId });

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;

  await getDetalInfo(props.entityId);
  state.loader = false;
});
</script>
