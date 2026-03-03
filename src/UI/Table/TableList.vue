<template>
  <YTable class="table-list">
    <template #head>
      <YHeadTableRow class="table-list__head-row">
        <YTableTh class="table-list__th table-list__th_name">
          Наименование
        </YTableTh>

        <YTableTh class="table-list__th table-list__th_delete" />
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow v-for="item in items" :key="item.id" class="table-list__row">
        <!-- Наименование -->
        <YTableTd class="table-list__td">
          {{ item.name }}
        </YTableTd>

        <!-- Удаление -->
        <YTableTd class="table-list__td">
          <div class="table-list__wrapper">
            <YIcon
              class="table-list__icon table-list__icon_delete"
              height="24"
              name="delete-small"
              width="24"
              @click="$emit('unmount-delete', item.id)"
            />
          </div>
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts" generic="T = number">
import { ITableListEmit, ITableListProps } from '@/UI/Table/interface';

defineOptions({
  name: 'TableList'
});

defineProps<ITableListProps>();
defineEmits<ITableListEmit>();
</script>

<style scoped>
.table-list {
}
.table-list__head-row {
}

th.table-list__th {
  line-height: 100%;
  height: 40px;
}
.table-list__th_name {
}

.table-list__th_delete {
  width: 50px;
}

.table-list__row {
}

td.table-list__td {
  --td-vertical-padding: 7px;
}

.table-list__wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
}

.table-list__icon {
  color: var(--error-color);
}
</style>
