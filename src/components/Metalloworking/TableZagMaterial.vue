<template>
  <div class="table-yui-kit__border">
    <table class="table-yui-kit">
      <tbody>
        <tr class="table-yui-kit__tr">
          <td class="table-yui-kit__td colored left blue">м2</td>
          <td class="table-yui-kit__td">
            {{ props.square }}
          </td>
        </tr>
        <tr class="table-yui-kit__tr">
          <th class="table-yui-kit__th colored left">кг</th>
          <td class="table-yui-kit__td">{{ props.mass }}</td>
        </tr>
        <tr class="table-yui-kit__tr">
          <th class="table-yui-kit__th colored left">м</th>
          <td class="table-yui-kit__td">{{ props.len }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { ITableZagMaterialProps } from '@/components/Metalloworking/interfaces/interfaces';

const props = withDefaults(defineProps<ITableZagMaterialProps>(), {
  square: 0,
  mass: 0,
  len: 0
});
</script>

<style scoped>
table.table-yui-kit {
  border: initial;
  margin: 0;
  table-layout: fixed;
  font-size: 14px;
  width: 100%;
}

div.table-yui-kit__border {
  width: 100%;
}

table.table-yui-kit th.table-yui-kit__th,
table.table-yui-kit td.table-yui-kit__td {
  font-size: 14px;
  padding: 6.5px 8px;
}

.colored,
.colored:hover {
  background-color: var(--primary-hover-light-color) !important;
}

table.table-yui-kit tr.table-yui-kit__tr {
  --background: var(--white);
  &:hover {
    --background: var(--white);
    --cursor: normal;
  }
}

table.table-yui-kit th.table-yui-kit__th:first-child {
  border-radius: 0;
}

.left {
  text-align: left;
}
</style>
