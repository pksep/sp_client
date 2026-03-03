<template>
  <div class="tooltiptext" :data-testid="props.dataTestid">
    <table data-testid="MovementObjectTooltip-Table">
      <thead data-testid="MovementObjectTooltip-Thead">
        <tr data-testid="MovementObjectTooltip-Thead-TableRow">
          <th data-testid="MovementObjectTooltip-Thead-Type">Тип</th>
          <th data-testid="MovementObjectTooltip-Thead-Base">Наименование</th>
          <th data-testid="MovementObjectTooltip-Thead-Remainder">Пришло</th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="MovementObjectTooltip-Tbody">
        <tr class="td-row" data-testid="MovementObjectTooltip-Tbody-TableRow">
          <td data-testid="MovementObjectTooltip-Tbody-Base">
            {{ state.entity.base }}
          </td>
          <td data-testid="MovementObjectTooltip-Tbody-Type">
            {{ state.entity?.type || '-' }}
          </td>
          <td data-testid="MovementObjectTooltip-Tbody-Remainder">
            {{ state.entity?.remainder || '-' }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="MovementObjectTooltip-Loader" />
  </div>
</template>
<script setup lang="ts">
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { useMovementObjectStore } from '@/stores/movement-object';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const movemetStore = useMovementObjectStore();

const state = reactive({
  loader: false,
  entity: null
});

const getMovementInfo = async (movementId: number): Promise<void | boolean> => {
  if (!movementId) return false;
  try {
    state.loader = true;
    state.entity = await movemetStore.getOneMovementObject(movementId);

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;

  await getMovementInfo(props.entityId);
  state.loader = false;
});
</script>
