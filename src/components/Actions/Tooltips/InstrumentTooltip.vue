<template>
  <div class="tooltiptext" data-testid="InstrumentTooltip-TooltiptextContainer">
    <table data-testid="InstrumentTooltip-Table">
      <thead data-testid="InstrumentTooltip-Thead">
        <tr data-testid="InstrumentTooltip-Thead-TableRow">
          <th data-testid="InstrumentTooltip-Thead-Name">Наименование</th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="InstrumentTooltip-Tbody">
        <tr class="td-row" data-testid="InstrumentTooltip-Tbody-TableRow">
          <td data-testid="InstrumentTooltip-Tbody-Name">
            {{ state.entity.name }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="InstrumentTooltip-Loader" />
  </div>
</template>
<script setup lang="ts">
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { useInstrumentStore } from '@/stores/instrument';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const instrumentStore = useInstrumentStore();

const state = reactive({
  loader: false,
  entity: null
});

const getInstrumentTooltip = async (
  instrumentId: number
): Promise<void | boolean> => {
  if (!instrumentId) return false;
  try {
    state.loader = true;
    state.entity = await instrumentStore.fetchOneNameInstrument(instrumentId);

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;

  await getInstrumentTooltip(props.entityId);
  state.loader = false;
});
</script>
