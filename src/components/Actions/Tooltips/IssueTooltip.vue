<template>
  <div class="tooltiptext" :data-testid="props.dataTestid">
    <table data-testid="IssueTooltip-Table">
      <thead data-testid="IssueTooltip-Thead">
        <tr data-testid="IssueTooltip-Thead-TableRow">
          <th data-testid="IssueTooltip-Thead-Name">Наименование</th>
          <th data-testid="IssueTooltip-Thead-NormTime">Норма времени</th>
          <th data-testid="IssueTooltip-Thead-Status">Статус</th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="IssueTooltip-Tbody">
        <tr class="td-row" data-testid="IssueTooltip-Tbody-TableRow">
          <td data-testid="IssueTooltip-Tbody-Name">
            {{ state.entity.name }}
          </td>
          <td data-testid="IssueTooltip-Tbody-NormTime">
            {{ state.entity?.normTime || '-' }}
          </td>
          <td data-testid="IssueTooltip-Tbody-Status">
            {{ state.entity?.status || '-' }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="IssueTooltip-Loader" />
  </div>
</template>
<script setup lang="ts">
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { useIssueStore } from '@/stores/issue';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const issueStore = useIssueStore();

const state = reactive({
  loader: false,
  entity: null
});

const getIssueInfo = async (issueId: number): Promise<void | boolean> => {
  if (!issueId) return false;
  try {
    state.loader = true;
    state.entity = await issueStore.getOneIssue(issueId);

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;

  await getIssueInfo(props.entityId);
  state.loader = false;
});
</script>
