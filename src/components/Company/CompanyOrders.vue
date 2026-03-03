<template>
  <div class="company_orders" :data-testid="props.dataTestid">
    <h4 :data-testid="`${props.dataTestid}-Title`">Поставки/покупки</h4>
    <FilterOrders
      :data-testid="`${props.dataTestid}-FilterOrders`"
      :type="props.type"
    />
    <FilterType
      is="statusType"
      label=""
      title="Статус:"
      :data-testid="`${props.dataTestid}-FilterType`"
      :max-show-count="1"
    />
    <div :data-testid="`${props.dataTestid}-Wrapper`">
      <div
        class="table-yui-kit__border table-yui-kit-with-scroll"
        :data-testid="`${props.dataTestid}-Table-Border`"
      >
        <table class="table-yui-kit" :data-testid="`${props.dataTestid}-Table`">
          <thead
            class="table-yui-kit__thead table-file-head"
            :data-testid="`${props.dataTestid}-Table-Thead`"
          >
            <tr
              class="table-yui-kit__tr"
              :data-testid="`${props.dataTestid}-Thead-TableRow`"
            >
              <th
                class="table-yui-kit__th colored center"
                width="70"
                :data-testid="`${props.dataTestid}-Thead-Number`"
              >
                №
              </th>
              <th
                class="table-yui-kit__th colored"
                width="140"
                :data-testid="`${props.dataTestid}-Thead-Number`"
              >
                номер счета
              </th>
              <th
                class="table-yui-kit__th colored"
                width="140"
                :data-testid="`${props.dataTestid}-Thead-DateComing`"
              >
                План дата прихода
              </th>
              <th
                class="table-yui-kit__th colored"
                width="135"
                :data-testid="`${props.dataTestid}-Thead-DateOrder`"
              >
                Дата заказов
              </th>
              <th
                class="table-yui-kit__th colored"
                width="140"
                :data-testid="`${props.dataTestid}-Thead-Sum`"
              >
                Сумма (рубли)
              </th>
              <th
                class="table-yui-kit__th colored"
                width="100"
                :data-testid="`${props.dataTestid}-Thead-Check`"
              >
                Счет
              </th>
              <th
                class="table-yui-kit__th colored"
                width="100"
                :data-testid="`${props.dataTestid}-Thead-Count`"
              >
                Кол-во позиций
              </th>
              <th
                class="table-yui-kit__th colored"
                width="100"
                :data-testid="`${props.dataTestid}-Thead-Description`"
              >
                Примечание
              </th>
              <th
                class="table-yui-kit__th colored"
                width="105"
                :data-testid="`${props.dataTestid}-Thead-Status`"
              >
                Статус
              </th>
            </tr>
            <tr
              class="table-yui-kit__tr"
              :data-testid="`${props.dataTestid}-Search-TableRow`"
            >
              <td
                class="table-yui-kit__td table-yui-kit__td-search"
                colspan="9"
                :data-testid="`${props.dataTestid}-TableCell-Search`"
              >
                <YSearch
                  placeholder="Поиск по наименованию"
                  show-history
                  :data-testid="`${props.dataTestid}-TableCell-SearchInput`"
                />
              </td>
            </tr>
          </thead>

          <tbody
            ref="tbodyRef"
            class="table-yui-kit__tbody table-yui-kit__tbody-with-scroll table-file-body"
            :data-testid="`${props.dataTestid}-Tbody`"
          ></tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { IFilterOrders } from '@/UI/interfaces/interfaces';
import { EnumCompanyType } from '@pksep/zod-shared';
import FilterOrders from '@/components/Company/FilterOrders.vue';
import FilterType from '@/UI/FilterType.vue';

const props = withDefaults(defineProps<IFilterOrders>(), {
  type: () => [EnumCompanyType.provider, EnumCompanyType.buyer],
  dataTestid: 'CompanyOrders'
});
</script>

<style scoped>
@import url('@/assets/style/base-pagination-table-globals.css');

.company_orders {
  display: grid;
  gap: 15px;
}
h4 {
  margin: 0 0;
  font-weight: 400;
  font-size: 18px;
  line-height: 21.78px;
}

table.table-yui-kit {
  & thead.table-yui-kit__thead {
    & th.table-yui-kit__th {
      font-weight: 700;
      font-size: 14px;
      line-height: 16.94px;
      text-align: center;
      padding: 0;
    }
  }
  & tbody.table-yui-kit__tbody {
    &.table-file-body {
      height: 100px;
    }
  }
}
</style>
