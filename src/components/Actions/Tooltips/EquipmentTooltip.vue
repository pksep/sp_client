<template>
  <div class="tooltiptext" :data-testid="props.dataTestid">
    <table data-testid="EquipmentTooltip-Table">
      <thead data-testid="EquipmentTooltip-Thead">
        <tr data-testid="EquipmentTooltip-Thead-TableRow">
          <th data-testid="EquipmentTooltip-Thead-Name">Наименование</th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="EquipmentTooltip-Tbody">
        <tr class="td-row" data-testid="EquipmentTooltip-Tbody-TableRow">
          <td data-testid="EquipmentTooltip-Tbody-Name">
            {{ state.entity.name }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="EquipmentTooltip-Loader" />
  </div>
</template>
<script setup lang="ts">
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { useEquipmentStore } from '@/stores/equipment';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const equipmentStore = useEquipmentStore();

const state = reactive({
  loader: false,
  entity: null
});

const getEquipmentInfo = async (
  equipmentId: number
): Promise<void | boolean> => {
  if (!equipmentId) return false;
  try {
    state.loader = true;
    state.entity = await equipmentStore.fetchOneEquipment(equipmentId);

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;

  await getEquipmentInfo(props.entityId);
  state.loader = false;
});
</script>
