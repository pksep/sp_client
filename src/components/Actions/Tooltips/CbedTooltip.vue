<template>
  <div class="tooltiptext" :data-testid="props.dataTestid">
    <table data-testid="CbedTooltip-Table">
      <thead data-testid="CbedTooltip-Thead">
        <tr data-testid="CbedTooltip-Thead-TableRow">
          <th data-testid="CbedTooltip-Thead-Name">Наименование</th>
          <th data-testid="CbedTooltip-thead-Designation">Обозначение</th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="CbedTooltip-Tbody">
        <tr class="td-row" data-testid="CbedTooltip-Tbody-TableRow">
          <td data-testid="CbedTooltip-Tbody-Name">
            {{ state.entity.name }}
          </td>
          <td data-testid="CbedTooltip-Tbody-Designation">
            {{ state.entity.designation || '-' }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="CbedTooltip-loader" />
  </div>
</template>
<script setup lang="ts">
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { useCbedStore } from '@/stores/cbed';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const cbedStore = useCbedStore();

const state = reactive({
  loader: false,
  entity: null
});

const getCbedInfo = async (cbedId: number): Promise<void | boolean> => {
  if (!cbedId) return false;
  try {
    state.loader = true;
    state.entity = await cbedStore.getOneCbEdById({ id: cbedId });

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;

  await getCbedInfo(props.entityId);
  state.loader = false;
});
</script>
