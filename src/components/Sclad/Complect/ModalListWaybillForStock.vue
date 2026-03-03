<template>
  <ModalRight
    v-bind="props"
    width="758px"
    :loader="state.loader"
    @unmount-close="closeModal"
  >
    <template #title> Список отгрузок </template>
    <template #default>
      <div data-testid="ModalListWaybillForStock-DestroyModalRight">
        <div data-testid="ModalListWaybillForStock-Hiddens">
          <YTable
            class="list-waybill-table"
            data-testid="ModalListWaybillForStock-Table"
          >
            <template #colspan>
              <col style="width: 60px" />
              <col style="width: 255px" />
              <col style="width: 110px" />
              <col />
            </template>
            <template #head>
              <YHeadTableRow
                data-testid="ModalListWaybillForStock-TableHeadRow"
              >
                <YTableTh
                  data-testid="ModalListWaybillForStock-TableHeadNumber"
                >
                  №
                </YTableTh>
                <YTableTh data-testid="ModalListWaybillForStock-TableHeadDate">
                  Дата и время
                </YTableTh>
                <YTableTh
                  data-testid="ModalListWaybillForStock-TableHeadQuantity"
                >
                  Кол-во
                </YTableTh>
                <YTableTh data-testid="ModalListWaybillForStock-TableHeadFIO"
                  >ФИО</YTableTh
                >
              </YHeadTableRow>
            </template>
            <template #body>
              <YTableRow
                v-for="(wb, inx) of state.waybils"
                :key="inx"
                :data-testid="`ModalListWaybillForStock-TableBodyRow${wb.id}`"
              >
                <YTableTd
                  class="center"
                  data-testid="ModalListWaybillForStock-TableBodyRowNumber"
                >
                  {{ inx + 1 }}
                </YTableTd>
                <YTableTd
                  class="center"
                  data-testid="ModalListWaybillForStock-TableBodyRowDate"
                >
                  {{ new Date(wb.createdAt).toLocaleString('ru-RU') }}
                </YTableTd>
                <YTableTd
                  class="center"
                  data-testid="ModalListWaybillForStock-TableBodyRowQuantity"
                >
                  {{ wb.count }}
                </YTableTd>
                <YTableTd
                  class="center"
                  data-testid="ModalListWaybillForStock-TableBodyRowFIO"
                >
                  -
                </YTableTd>
              </YTableRow>
            </template>
          </YTable>
        </div>
      </div>
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /complect_kit/0/null/null Скомплектованные наборы
 * [DiscoveryConditions]:
 * Кликнул на иконку плюсик в графе  "Инфо об отгрузке"
 */

import { reactive, watch } from 'vue';
import { IModalListWaybillForStockProps } from '@/components/Sclad/Complect/interfaces/interfaces';
import { useWaybillsStore } from '@/stores/waybills';
import ModalRight from '@/UI/ModalRight.vue';
import { IYModalEmit } from '@/UI/interfaces/interfaces';

const providerStore = useWaybillsStore();

const emits = defineEmits<IYModalEmit>();
const props = withDefaults(defineProps<IModalListWaybillForStockProps>(), {});

const state = reactive({
  waybils: [],
  loader: false
});

const closeModal = (): void => {
  emits('unmount-close');
};

watch(
  () => props.open,
  async () => {
    if (!props.open || !props.stockId) {
      return;
    }

    state.loader = true;
    const wbls = await providerStore.getWaybillByStockOrder({
      stockOrderId: props.stockId
    });
    state.loader = false;
    try {
      for (const wb of wbls) {
        const products = wb.product ? wb.product : [];
        wb.count = 0;

        for (const pr of products) {
          if (pr.worker_id == props.stockId) {
            wb.count = pr?.kol || 0;
          }
        }

        state.waybils.push(wb);
      }
    } catch (err) {
      console.error(err);
    }
  }
);
</script>

<style scoped>
.list-waybill-table {
  max-height: calc(100vh - 100px);

  & th {
    height: 66px;
  }

  & td {
    height: 40px;
  }
}
</style>
