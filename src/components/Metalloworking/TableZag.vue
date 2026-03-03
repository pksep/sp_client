<template>
  <div v-if="isSomeExistValue" class="table-yui-kit__border">
    <table class="table-yui-kit">
      <tbody>
        <tr v-if="props.characteristics?.length" class="table-yui-kit__tr">
          <th class="table-yui-kit__th colored left" width="30%">Д</th>
          <td class="table-yui-kit__td left" width="30%">мм</td>
          <td class="table-yui-kit__td" width="60%">
            {{ props.characteristics.length }}
          </td>
        </tr>
        <tr v-if="props.characteristics?.width" class="table-yui-kit__tr">
          <th class="table-yui-kit__th colored left">Ш</th>
          <td class="table-yui-kit__td left">мм</td>
          <td class="table-yui-kit__td">{{ props.characteristics.width }}</td>
        </tr>
        <tr v-if="props.characteristics?.height" class="table-yui-kit__tr">
          <th class="table-yui-kit__th colored left">В</th>
          <td class="table-yui-kit__td left">мм</td>
          <td class="table-yui-kit__td">{{ props.characteristics.height }}</td>
        </tr>
        <tr
          v-if="props.characteristics?.wallThickness"
          class="table-yui-kit__tr"
        >
          <th class="table-yui-kit__th colored left">ТС</th>
          <td class="table-yui-kit__td left">мм</td>
          <td class="table-yui-kit__td">
            {{ props.characteristics.wallThickness }}
          </td>
        </tr>
        <tr
          v-if="props.characteristics?.outsideDiameter"
          class="table-yui-kit__tr"
        >
          <th class="table-yui-kit__th colored left">НД</th>
          <td class="table-yui-kit__td left">мм</td>
          <td class="table-yui-kit__td">
            {{ props.characteristics.outsideDiameter }}
          </td>
        </tr>
        <tr v-if="props.characteristics?.thickness" class="table-yui-kit__tr">
          <th class="table-yui-kit__th colored left">Т</th>
          <td class="table-yui-kit__td left">мм</td>
          <td class="table-yui-kit__td">
            {{ props.characteristics.thickness }}
          </td>
        </tr>
        <tr
          v-if="props.characteristics?.areaCrossSectional"
          class="table-yui-kit__tr"
        >
          <th class="table-yui-kit__th colored left">ПС</th>
          <td class="table-yui-kit__td left">м.кв</td>
          <td class="table-yui-kit__td">
            {{ props.characteristics.areaCrossSectional }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { ITableZagProps } from '@/components/Metalloworking/interfaces/interfaces';
import { computed } from 'vue';

const props = withDefaults(defineProps<ITableZagProps>(), {});
const isSomeExistValue = computed(
  () =>
    props.characteristics?.length ||
    props.characteristics?.width ||
    props.characteristics?.height ||
    props.characteristics?.wallThickness ||
    props.characteristics?.outsideDiameter ||
    props.characteristics?.thickness ||
    props.characteristics?.areaCrossSectional
);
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
