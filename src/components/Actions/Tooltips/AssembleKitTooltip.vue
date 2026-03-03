<template>
  <div class="tooltiptext" :data-testid="props.dataTestid">
    <table data-testid="AssembleKitTooltip-Table">
      <thead data-testid="AssembleKitTooltip-Thead">
        <tr data-testid="AssembleKitTooltip-Thead-Tr">
          <th data-testid="AssembleKitTooltip-TheadTr-ThOrderNumber">
            Номер заказа
          </th>
          <th data-testid="AssembleKitTooltip-TheadTr-ThStatus">Статус</th>
          <th data-testid="AssembleKitTooltip-TheadTr-ThProductType">
            Тип изделия
          </th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="AssembleKitTooltip-Tbody">
        <tr class="td-row" data-testid="AssembleKitTooltip-TbodyTr">
          <td data-testid="AssembleKitTooltip-Tbody-TdOrderNumber">
            {{ state.entity.number_order }}
          </td>
          <td data-testid="AssembleKitTooltip-Tr-TdStatus">
            {{ state.entity?.status || '-' }}
          </td>
          <td data-testid="AssembleKitTooltip-Tr-TdProductType">
            {{ $tt(`entityNames.${state.entity.type_izd}`) }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader
      v-if="state.loader"
      data-testid="AssembleKitTooltip-Loader-Component"
    />
  </div>
</template>
<script setup lang="ts">
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { useAssembleStore } from '@/stores/assemble';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const assembleKitStore = useAssembleStore();

const state = reactive({
  loader: false,
  entity: null
});

const getAsembleKitInfo = async (
  assembleKitId: number
): Promise<void | boolean> => {
  if (!assembleKitId) return false;
  try {
    state.loader = true;
    state.entity = await assembleKitStore.getAssembleKitById(assembleKitId);

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;

  await getAsembleKitInfo(props.entityId);
  state.loader = false;
});
</script>
