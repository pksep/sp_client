<!-- @TODO компонент не работает. нужно объявить функции getRowspanCount getUnit getBalanceDate и тд из миксина -->
<template>
  <div class="table_body" :data-testid="props.dataTestid">
    <table data-testid="TableItems-Table" style="margin-left: 20px">
      <tbody class="fixed_table_10" data-testid="TableItems-Tbody">
        <tr>
          <th data-testid="TableItems-THeader-Name">Наименование</th>
          <th data-testid="TableItems-THeader-Unit">ЕИ</th>
          <th data-testid="TableItems-THeader-BalanceDate">Остаток на дату</th>
          <th data-testid="TableItems-THeader-PlanConsumption">
            План расход на план
          </th>
          <th data-testid="TableItems-THeader-PlanResidue">План остаток</th>
          <th data-testid="TableItems-THeader-AverageConsumption">
            Среднестат. расход
          </th>
          <th data-testid="TableItems-THeader-MinRemaining">Мин. остаток]</th>
          <th data-testid="TableItems-THeader-RecommendedResidual">
            Рек остаток
          </th>
          <th data-testid="TableItems-THeader-Deficit">Дефицит</th>
          <th data-testid="TableItems-THeader-DeficitInPrice">
            Дефицит в рублях
          </th>
          <th data-testid="TableItems-THeader-RecommendedOrder">Рек. заказ</th>
          <th data-testid="TableItems-THeader-PlanIncome">
            План приход (данные по счету)
          </th>
          <th data-testid="TableItems-THeader-DateComing">Дата прихода</th>
          <th data-testid="TableItems-THeader-PlanResidueAfterIncome">
            План остаток после план прихода
          </th>
          <th data-testid="TableItems-THeader-PlanDeficitSurplus">
            План дефицит/Профицит
          </th>
          <th data-testid="TableItems-THeader-Status">Статус</th>
        </tr>
      </tbody>
      <tbody v-for="item of props.items" :key="item.id">
        <tr>
          <td
            class="td-row"
            style="width: 100px"
            :data-testid="`TableItems-TableCell-Name${item.id}`"
            :rowspan="getRowspanCount(item)"
            @click="e => setObject(item, e.target)"
          >
            {{ item.name }}
          </td>
        </tr>
        <tr v-for="it of getRowspanCount(item) - 1" :key="it">
          <td class="center" data-testid="TableItems-TableCell-Unit">
            {{ getUnit(item, it) }}
          </td>
          <!-- Единица измерения -->
          <td class="center" data-testid="TableItems-TableCell-BalanceDate">
            {{ getBalanceDate(item, it) }}
          </td>
          <!-- Остаток на дату -->
          <td class="center" data-testid="TableItems-TableCell-PlanResidue">
            {{ getPlanResidue(item, it) }}
          </td>
          <!-- План расход на план -->
          <td class="center" data-testid="TableItems-TableCell-PlanConsumption">
            {{ getQuantity(item, it) }}
          </td>
          <!-- План остаток -->
          <td
            class="center"
            data-testid="TableItems-TableCell-AverageConsumption"
          >
            {{ getAverageConsumption(item, it) }}
          </td>
          <!-- Среднестат. расход -->
          <td class="center" data-testid="TableItems-TableCell-MinRemaining">
            {{ getMinRemaining(item, it) }}
          </td>
          <!-- Мин. остаток -->
          <td
            class="center"
            data-testid="TableItems-TableCell-RecommendedResidual"
          >
            {{ getRecommendedResidual(item, it) }}
          </td>
          <!-- Рек остаток -->
          <td class="center" data-testid="TableItems-TableCell-Deficit">
            {{ getDeficit(item, it) }}
          </td>
          <!-- Дефицит -->
          <td class="center" data-testid="TableItems-TableCell-DeficitInPrice">
            {{ getDeficitInPrice(item, it) }}
          </td>
          <!-- Дефицит в рублях -->
          <td
            class="center"
            data-testid="TableItems-TableCell-RecommendedOrder"
          >
            {{ getRecommendedOrder(item, it) }}
          </td>
          <!-- Рек. заказ -->
          <td class="center" data-testid="TableItems-TableCell-PlanIncome">
            {{ 0 }}
          </td>
          <!-- План приход (данные по счету) -->
          <td class="center" data-testid="TableItems-TableCell-DateComing">
            {{ getDateComing(item, it) }}
          </td>
          <!-- Дата прихода -->
          <td
            class="center"
            data-testid="TableItems-TableCell-PlanResidueAfterIncome"
          >
            {{ getPlanBalabceAfterIncomePlan(item, it) }}
          </td>
          <!-- План остаток после план прихода -->
          <td
            class="center"
            data-testid="TableItems-TableCell-PlanDeficitSurplus"
          >
            {{ getPlanDeficitSurplus(item, it) }}
          </td>
          <!-- План дефицит/Профицит -->
          <td class="center" data-testid="TableItems-TableCell-Status">
            {{ getStatus(item, it) }}
          </td>
          <!-- Статус -->
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { eSelectSpan } from '@pksep/zod-shared';
import { reactive } from 'vue';
import { ISelectTypeObjectProps } from '@/components/Sclad/OstatkiMat/interfaces/interfaces';

const props = withDefaults(defineProps<ISelectTypeObjectProps>(), {
  items: () => []
});

const state = reactive({
  tr: null
});

const setObject = (entity, e) => {
  state.tr = eSelectSpan(state.tr, e);
};
</script>

<style scoped>
.table_body {
  height: 750px;
  overflow: auto;
}
</style>
