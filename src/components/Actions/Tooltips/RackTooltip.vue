<template>
  <div class="tooltiptext" :data-testid="props.dataTestid">
    <table data-testid="RackTooltip-Table">
      <thead data-testid="RackTooltip-Thead">
        <tr data-testid="RackTooltip-Thead-row">
          <th data-testid="RackTooltip-Thead-Name">Наименование</th>
          <th data-testid="RackTooltip-Thead-Depth">Глубина</th>
          <th data-testid="RackTooltip-Thead-WidthHeight">Ширина/Высота</th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="RackTooltip-Tbody">
        <tr class="td-row" data-testid="RackTooltip-Tbody-TableRow">
          <td data-testid="RackTooltip-Tbody-Name">
            Стеллаж-{{ state.entity.id }}
          </td>
          <td data-testid="RackTooltip-Tbody-Depth">
            {{ state.entity.deept || '-' }}
          </td>
          <td data-testid="RackTooltip-Tbody-WidthHeight">
            {{ state.entity.shelf[0]?.cells?.length || 0 }} /{{
              state.entity.shelf.length
            }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="RackTooltip-Loader" />
  </div>
</template>
<script setup lang="ts">
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { useRackStore } from '@/stores/rack';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const rackStore = useRackStore();

const state = reactive({
  loader: false,
  entity: null
});

const getRackInfo = async (rackId: number): Promise<void | boolean> => {
  if (!rackId) return false;
  try {
    state.loader = true;
    state.entity = await rackStore.getOneRack(rackId);

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;

  await getRackInfo(props.entityId);
  state.loader = false;
});
</script>
