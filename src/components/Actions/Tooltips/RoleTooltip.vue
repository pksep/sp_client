<template>
  <div class="tooltiptext" :data-testid="props.dataTestid">
    <table data-testid="RoleTooltip-Table">
      <thead data-testid="RoleTooltip-Thead">
        <tr data-testid="RoleTooltip-Thead-TableRow">
          <th data-testid="RoleTooltip-Thead-Name">Наименование</th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="RoleTooltip-Tbody">
        <tr class="td-row" data-testid="RoleTooltip-Tbody-TableRow">
          <td data-testid="RoleTooltip-Tbody-TableRow-Name">
            {{ state.entity.name }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="RoleTooltip-Loader" />
  </div>
</template>
<script setup lang="ts">
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const state = reactive({
  loader: false,
  entity: null
});

const getRoleInfo = async (roleId: number): Promise<void | boolean> => {
  if (!roleId) return false;
  try {
    state.loader = true;
    state.entity = null;

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;

  await getRoleInfo(props.entityId);
  state.loader = false;
});
</script>
