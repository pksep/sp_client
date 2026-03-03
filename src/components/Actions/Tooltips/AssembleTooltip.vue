<template>
  <div class="tooltiptext" :data-testid="props.dataTestid">
    <table data-testid="AssembleTooltip-Table">
      <thead data-testid="AssembleTooltip-Thead">
        <tr data-testid="AssembleTooltip-Thead-TableRow">
          <th data-testid="AssembleTooltip-Thead-OrderNumber">Номер заказа</th>
          <th data-testid="AssembleTooltip-Thead-Name">Наименование</th>
          <th data-testid="AssembleTooltip-Thead-ProductType">Тип изделия</th>
          <th data-testid="AssembleTooltip-Thead-Status">Статус</th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="AssembleTooltip-Tbody">
        <tr class="td-row" data-testid="AssembleTooltip-TbodyTableRow">
          <td data-testid="AssembleTooltip-Tbody-orderNumber">
            {{ state.entity.number_order }}
          </td>
          <td data-testid="AssembleTooltip-Tbody-Name">
            {{
              state.entity.product?.name
                ? state.entity.product?.name
                : state.entity.cbed?.name || '-'
            }}
          </td>
          <td data-testid="AssembleTooltip-tbody-tr-td-product-type">
            {{ $tt(`entityNames.${state.entity.type_izd}`) }}
          </td>
          <td data-testid="AssembleTooltip-Tbody-Status">
            {{ state.entity.status || '-' }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="AssembleTooltip-Loader" />
  </div>
</template>
<script setup lang="ts">
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { useAssembleStore } from '@/stores/assemble';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const assemblyStore = useAssembleStore();

const state = reactive({
  loader: false,
  entity: null
});

const getAsembleInfo = async (assembleId: number): Promise<void | boolean> => {
  if (!assembleId) return false;
  try {
    state.loader = true;
    state.entity = await assemblyStore.fetchAssembleByIdLight(assembleId);

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;

  await getAsembleInfo(props.entityId);
  state.loader = false;
});
</script>
