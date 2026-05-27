<template>
  <div class="tooltiptext" :data-testid="props.dataTestid">
    <table data-testid="UserTooltip-Table">
      <thead data-testid="UserTooltip-Table-Thead">
        <tr data-testid="UserTooltip-Table-TrHead">
          <th data-testid="UserTooltip-Table-TabNumber">Табель</th>
          <th data-testid="UserTooltip-Table-Login">Логин</th>
          <th data-testid="UserTooltip-Table-Role">Роль</th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="UserTooltip-Table-Tbody">
        <tr class="td-row" data-testid="UserTooltip-Table-TrRow">
          <td data-testid="UserTooltip-Table-TabNumberValue">
            {{ state.entity.serviceNumber }}
          </td>
          <td data-testid="UserTooltip-Table-LoginValue">
            {{ state.entity.login }}
          </td>
          <td data-testid="UserTooltip-Table-RoleValue">
            {{ getUserRoleLabel(state.entity?.role) }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="UserTooltip-Loader" />
  </div>
</template>
<script setup lang="ts">
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { useUsersStore } from '@/stores/users';
import { getUserRoleLabel } from '@/components/Users/constants/roles';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const userStore = useUsersStore();

const state = reactive({
  loader: false,
  entity: null
});

const getUserInfo = async (userId: number): Promise<void | boolean> => {
  if (!userId) return false;
  try {
    state.loader = true;
    state.entity = await userStore.getUserById(userId);

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;
  if (props.entityId) await getUserInfo(props.entityId);
  state.loader = false;
});
</script>
