<template>
  <div class="table-yui-kit__border">
    <table class="table-yui-kit">
      <thead>
        <tr class="table-yui-kit__tr">
          <th class="table-yui-kit__th colored" width="35%">ИНН</th>
          <th class="table-yui-kit__th colored" height="65%">Наименование</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="provider in props.allProvider"
          :key="provider"
          class="table-yui-kit__tr"
        >
          <td class="table-yui-kit__td">{{ provider.inn }}</td>
          <td class="table-yui-kit__td">
            {{ provider.name }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import type { IGeneralTableProviderProps } from '@/components/BaseProvider/interfaces/interfaces';

const props = withDefaults(defineProps<IGeneralTableProviderProps>(), {});
</script>

<style scoped>
div.table-yui-kit__border {
  margin-bottom: 0px;
  overflow-x: hidden;
}
table.table-yui-kit {
  border: none;
  margin-top: 0;
  font-size: 14px;
  width: 100%;
  table-layout: fixed;
}

table.table-yui-kit th.table-yui-kit__th {
  --font-color: #1d2433;
  padding: 11px 8px;
  font-size: 14px;
  text-align: center;
  color: var(--font-color);
}

table.table-yui-kit td.table-yui-kit__td {
  text-align: start;
}
</style>
