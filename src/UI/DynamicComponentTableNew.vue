<template>
  <div :data-testid>
    <div class="table-yui-kit__border" :data-testid="`${dataTestid}-Element`">
      <table class="table-yui-kit" :data-testid="`${dataTestid}-Element-Table`">
        <thead
          class="table-yui-kit__thead"
          :data-testid="`${dataTestid}-Element-Table-Thead`"
        >
          <tr
            class="table-yui-kit__tr"
            :data-testid="`${dataTestid}-Element-Thead-TableRow`"
          >
            <th
              class="table-yui-kit__th colored"
              :data-testid="`${dataTestid}-Element-Thead-Title`"
            >
              {{ props.title }}
            </th>
          </tr>

          <tr
            class="table-yui-kit__tr"
            :data-testid="`${dataTestid}-Element-TableRow-Search`"
          >
            <td
              class="table-yui-kit__td table-yui-kit__td-search"
              :data-testid="`${dataTestid}-Element-TableRow-TdSearch`"
            >
              <YSearch
                show-history
                :data-testid="`${dataTestid}-Element-TableRow-TdSearch-SearchInput`"
                :placeholder="`Поиск по наименованию`"
                @enter="keySearch"
              />
            </td>
          </tr>
        </thead>

        <tbody
          class="table-yui-kit__tbody table-yui-kit__tbody-with-scroll table-file-body"
          :data-testid="`${dataTestid}-Element-Table-Tbody`"
        >
          <tr
            v-for="mat in props.items"
            :key="mat?.id"
            :class="[
              'table-yui-kit__tr',
              { active: props.selectedItemId === mat?.id }
            ]"
            :data-testid="`${dataTestid}-Element-Table-Tbody-TableRow${mat?.id}`"
            @click="emit('clickMat', mat, props.type ? props.type : '')"
          >
            <td
              class="table-yui-kit__td"
              :data-testid="`${dataTestid}-Element-Table-Tbody-TableRow${mat?.id}-Td`"
            >
              {{ mat?.name
              }}<AlertTriangle
                v-if="mat?.attention"
                :data-testid="`${dataTestid}-Element-Table-Tbody-TableRow${mat?.id}-Td-Attention`"
                :text="mat?.description"
              />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
<script setup lang="ts">
import { IDynamicComponentTableProps } from '@/UI/interfaces/interfaces';
import AlertTriangle from './AlertTriangle.vue';

const emit = defineEmits([
  'search',
  'unmount_attention',
  'sortToDate',
  'sortToMyObject',
  'clickMat',
  'dbClickMat'
]);

const props = withDefaults(defineProps<IDynamicComponentTableProps>(), {
  items: () => [],
  hide_filter_responsibil: true,
  attention: false,
  type: '',
  selectedItemId: 0,
  dataTestid: 'DynamicComponentTableNew'
});

const keySearch = (key: string) => {
  emit('search', key);
};
</script>
<style scoped>
@import url('@/assets/style/base-pagination-table-globals.css');

table.table-yui-kit tbody.table-yui-kit__tbody {
  width: calc(100% + 10px);

  & tr.table-yui-kit__tr {
    width: 100%;
  }
}
</style>
