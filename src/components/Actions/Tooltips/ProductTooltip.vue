<template>
  <div class="tooltiptext" :data-testid="props.dataTestid">
    <table data-testid="ProductTooltip-Table">
      <thead data-testid="ProductTooltip-Thead">
        <tr data-testid="ProductTooltip-Thead-TableRow">
          <th data-testid="ProductTooltip-Thead-Name">Наименование</th>
          <th data-testid="ProductTooltip-Thead-Designation">Обозначение</th>
          <th data-testid="ProductTooltip-Thead-Articl">Артикул</th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="ProductTooltip-Tbody">
        <tr class="td-row" data-testid="ProductTooltip-Tbody-TableRow">
          <td data-testid="ProductTooltip-Tbody-Name">
            {{ state.entity.name }}
          </td>
          <td data-testid="ProductTooltip-Tbody-Designation">
            {{ state.entity.designation || '-' }}
          </td>
          <td data-testid="ProductTooltip-Tbody-Articl">
            {{ state.entity.articl }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="ProductTooltip-Loader" />
  </div>
</template>
<script setup lang="ts">
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { useProductStore } from '@/stores/product';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const productStore = useProductStore();

const state = reactive({
  loader: false,
  entity: null
});

const getProductInfo = async (productId: number): Promise<void | boolean> => {
  if (!productId) return false;
  try {
    state.loader = true;
    state.entity = await productStore.getAllProductById({ id: productId });

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;
  await getProductInfo(props.entityId);
  state.loader = false;
});
</script>
