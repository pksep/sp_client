<template>
  <div class="tooltiptext" :data-testid="props.dataTestid">
    <table data-testid="WaylbillTooltip-Table">
      <thead data-testid="WaylbillTooltip-Table-Thead">
        <tr>
          <th data-testid="WaylbillTooltip-Table-Name">Наименование прихода</th>
          <th data-testid="WaylbillTooltip-Table-Type">Тип прихода</th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="WaylbillTooltip-Table-Tbody">
        <tr class="td-row">
          <td data-testid="WaylbillTooltip-Table-NameValue">
            {{ state.entity?.name }}
          </td>
          <td data-testid="WaylbillTooltip-Table-TypeValue">
            {{ state.entity?.type_сoming }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="WaylbillTooltip-Loader" />
  </div>
</template>
<script setup lang="ts">
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { useCompanyStore } from '@/stores/company';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const companyStore = useCompanyStore();

const state = reactive({
  loader: false,
  entity: null
});

const getWaylbillTooltip = async (
  waylbillId: number
): Promise<void | boolean> => {
  if (!waylbillId) return false;
  try {
    state.entity = await companyStore.fetchOneCompany(waylbillId);
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;
  await getWaylbillTooltip(props.entityId);
  state.loader = false;
});
</script>
