<template>
  <div class="tooltiptext" :data-testid="props.dataTestid">
    <table data-testid="DocumentTooltip-Table">
      <thead data-testid="DocumentTooltip-Thead">
        <tr data-testid="DocumentTooltip-Thead-TableRow">
          <th data-testid="DocumentTooltip-Thead-Name">Наименование</th>
          <th data-testid="DocumentTooltip-Thead-Type">Тип</th>
          <th data-testid="DocumentTooltip-Thead-Version">Версия</th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="DocumentTooltip-Tbody">
        <tr class="td-row" data-testid="DocumentTooltip-Tbody-TableRow">
          <td data-testid="DocumentTooltip-Tbody-Name">
            {{ state.entity.name }}
          </td>
          <td data-testid="DocumentTooltip-Tbody-Type">
            {{ state.entity.type }}
          </td>
          <td data-testid="DocumentTooltip-Tbody-Version">
            {{ state.entity.version }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="DocumentTooltip-Loader" />
  </div>
</template>
<script setup lang="ts">
import { useFilesStore } from '@/stores/documents';
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const documentStore = useFilesStore();

const state = reactive({
  loader: false,
  entity: null
});

const getDocumentInfo = async (documentId: number): Promise<void | boolean> => {
  if (!documentId) return false;
  try {
    state.loader = true;
    state.entity = await documentStore.fetchFileById(documentId);

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;

  await getDocumentInfo(props.entityId);
  state.loader = false;
});
</script>
