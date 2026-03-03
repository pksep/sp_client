<template>
  <div
    class="editor__specification-characteristic__table"
    :data-testid="props.dataTestid"
  >
    <h3
      class="editor__specification-headings"
      :data-testid="`${props.dataTestid}-Title`"
    >
      {{ props.title }}
    </h3>
    <div
      class="table-yui-kit__border"
      :data-testid="`${props.dataTestid}-Table-Border`"
    >
      <table class="table-yui-kit" :data-testid="`${props.dataTestid}-Table`">
        <thead :data-testid="`${props.dataTestid}-Table-Thead`">
          <tr
            class="table-yui-kit__tr"
            :data-testid="`${props.dataTestid}-Thead-TableRow`"
          >
            <th
              class="table-yui-kit__th colored"
              width="67%"
              :data-testid="`${props.dataTestid}-Thead-Name`"
            >
              Наименование
            </th>

            <th
              class="table-yui-kit__th colored"
              width="15%"
              :data-testid="`${props.dataTestid}-Thead-Ez`"
            >
              ЕИ
            </th>
            <th
              class="table-yui-kit__th colored"
              width="18%"
              :data-testid="`${props.dataTestid}-Thead-Znach`"
            >
              Значение
            </th>
          </tr>
        </thead>
        <tbody :data-testid="`${props.dataTestid}-Tbody`">
          <tr
            v-for="(har, inx) in Object.values(state.characteristic)"
            :key="inx"
            class="table-yui-kit__tr"
            :data-testid="`${props.dataTestid}-Tbody-TableRow${inx}`"
          >
            <td
              class="table-yui-kit__td left"
              width="55%"
              :data-testid="`${props.dataTestid}-Tbody-Name${inx}`"
            >
              {{ har.name }}
            </td>
            <td
              class="table-yui-kit__td"
              width="20%"
              :data-testid="`${props.dataTestid}-Tbody-Ez${inx}`"
            >
              {{ har.ez }}
            </td>
            <td
              class="table-yui-kit__td"
              width="25%"
              :data-testid="`${props.dataTestid}-Tbody-Znach${inx}`"
            >
              {{ har.znach }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, watchEffect } from 'vue';
import { UnitsEnum } from '@pksep/zod-shared';
import type { ICharacteristicTableProps } from './interfaces/interfaces';
import { defaultParametrsDetal } from '@/extensions/items/default-values';

const props = withDefaults(defineProps<ICharacteristicTableProps>(), {
  dataTestid: 'ParametersTable'
});

const state = reactive({
  characteristic: props.modelValue || defaultParametrsDetal,
  units: Object.values(UnitsEnum)
});

watchEffect(() => {
  if (state.characteristic) {
    state.characteristic = props.modelValue;
  } else {
    state.characteristic = defaultParametrsDetal;
  }
});
</script>

<style scoped>
div.table-yui-kit__border {
  margin-top: 15px;
}

table.table-yui-kit {
  margin: 0;
  border: none;
  font-size: 14px;
  table-layout: fixed;
  width: 100%;
}

table.table-yui-kit th.table-yui-kit__th {
  text-overflow: ellipsis;
  white-space: nowrap;
  overflow: hidden;
  font-size: 14px;
  font-weight: 700;
  line-height: 16.94px;
}

table.table-yui-kit td.table-yui-kit__td {
  &.left {
    text-align: left;
  }

  padding: 11.5px 8px;
}

.table-input {
  width: 100%;
  font-size: 14px;
  & :deep(.input-yui-kit__input) {
    font-size: 14px !important;
  }
}

:global(input) {
  border-radius: 0;
  padding: 0;
  border: none;
}

.table-yui-kit__td_buttons {
  border: none;
  text-align: center;
  vertical-align: middle;
}

.editor__specification-characteristic__table {
  & h3 {
    margin: 0 0 15px;
    font-size: 18px;
  }
}

.characteristic__buttons {
  display: grid;
  justify-items: center;

  & > button {
    width: 241px;
    justify-content: center;
  }
}

.characteristic__dropdown {
  --width: 75px;
  & :deep(.select-list-yui-kit__list) {
    display: grid;
  }

  & :deep(.select-list-yui-kit__current) {
    height: 44px;
  }

  &:disabled {
    background-color: red;
  }
}

.characteristic__table-td__button {
  width: 100%;
  justify-content: center;
}
span.characteristic__table-span {
  text-decoration: underline;
}

.characteristic__button-choose-modal {
  & .icon-yui-kit {
    --color: var(--primary-color);
  }
}
</style>
