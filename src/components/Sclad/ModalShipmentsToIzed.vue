<template>
  <ModalRight
    class="modal-shipments-to-ized"
    data-testid="ModalShipmentsToIzed-RightMenu-Modal"
    width="758px"
    :loader="state.loader"
    :open="state.openModal"
    @close="destroyModalF"
  >
    <template #title> {{ $t('orderList.title') }} </template>

    <template #default>
      <section
        class="modal-shipments-to-ized__section"
        :data-testid="props.dataTestid"
      >
        <div class="modal-shipments-to-ized__block">
          <div
            v-if="state.izdels"
            class="modal-shipments-to-ized__info"
            data-testid="ModalShipmentsToIzed-Type-Name"
          >
            <span class="modal-shipments-to-ized__info-designation">
              {{ $t(`orderList.info.${props.type}`) }}:
            </span>

            <span
              class="modal-shipments-to-ized__info-value"
              data-testid="ModalShipmentsToIzed-Name"
            >
              {{ state.izdels?.name }}
            </span>

            <CopyIcon :content="state.izdels.name || ''" />
          </div>

          <p
            v-if="type !== EntityTypes.material"
            class="modal-shipments-to-ized__info"
          >
            <span class="modal-shipments-to-ized__info-designation">
              {{ $t('orderList.info.designation') }}:
            </span>

            <span
              class="modal-shipments-to-ized__info-value"
              data-testid="ModalShipmentsToIzed-Designation"
            >
              {{ state.izdels?.designation }}
            </span>

            <CopyIcon :content="state.izdels?.designation || ''" />
          </p>

          <div
            v-if="props.type !== EntityTypes.product"
            class="modal-shipments-to-ized__info"
          >
            <span class="modal-shipments-to-ized__info-designation">
              {{ $t('orderList.info.demandByStorageOrder') }}:
            </span>

            <span
              class="modal-shipments-to-ized__info-value modal-shipments-to-ized__info-value_link"
              @click="openNeedsShipmentsToSclad"
            >
              {{ state.izdels?.deficit_by_sclad }}
            </span>
          </div>

          <div
            class="modal-shipments-to-ized__info"
            data-testid="ModalShipmentsToIzed-CountOfSclad"
          >
            <span class="modal-shipments-to-ized__info-designation">
              {{ $t('orderList.info.quantityInStock') }}:
            </span>

            <span
              class="modal-shipments-to-ized__info-value"
              data-testid="ModalShipmentsToIzed-CountOfSclad-Quantity"
            >
              {{ state.izdels?.quantity }}
            </span>
          </div>
          <div
            class="modal-shipments-to-ized__info"
            data-testid="ModalShipmentsToIzed-CountOfSclad"
          >
            <span class="modal-shipments-to-ized__info-designation">
              {{ $t('orderList.info.quantityInKit') }}:
            </span>

            <span
              class="modal-shipments-to-ized__info-value"
              data-testid="ModalShipmentsToIzed-CountOfSclad-Quantity"
            >
              {{ state.izdels?.in_kit }}
            </span>
          </div>
          <div
            class="modal-shipments-to-ized__info"
            data-testid="ModalShipmentsToIzed-CountOfSclad"
          >
            <span class="modal-shipments-to-ized__info-designation">
              {{ $t('orderList.info.freeQuantity') }}:
            </span>

            <span
              class="modal-shipments-to-ized__info-value"
              data-testid="ModalShipmentsToIzed-CountOfSclad-Quantity"
            >
              {{ moreMinusNum(state.izdels?.quantity - state.izdels?.in_kit) }}
            </span>
          </div>
        </div>

        <div class="modal-shipments-to-ized__block">
          <span
            class="modal-shipments-to-ized__block-title"
            data-testid="ModalShipmentsToIzed-Title-Block"
          >
            {{ $t('orderList.blockTitle.customerOrder') }}
          </span>

          <template v-if="state.shipmentsList.length">
            <YTable data-testid="ModalShipmentsToIzed-Table-Buyers">
              <template #head>
                <YHeadTableRow
                  data-testid="ModalShipmentsToIzed-Thead-RowBuyers"
                >
                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_customer"
                    data-testid="ModalShipmentsToIzed-Thead-Order"
                  >
                    {{ $t('orderList.table.headers.number') }}
                  </YTableTh>

                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_customer"
                    data-testid="ModalShipmentsToIzed-Thead-DateOrder"
                  >
                    {{ $t('orderList.table.headers.dateOrder') }}
                  </YTableTh>

                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_customer"
                    data-testid="ModalShipmentsToIzed-Thead-DateByShipments"
                  >
                    {{ $t('orderList.table.headers.dateUrgency') }}
                  </YTableTh>

                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_customer"
                    data-testid="ModalShipmentsToIzed-Thead-DatePlanShipping"
                  >
                    {{ $t('orderList.table.headers.datePlane') }}
                  </YTableTh>

                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_customer"
                    data-testid="ModalShipmentsToIzed-Thead-ColvoOrder"
                  >
                    {{ $t('orderList.table.headers.countProduct') }}
                  </YTableTh>

                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_customer"
                    data-testid="ModalShipmentsToIzed-Thead-DeficitOrder"
                  >
                    {{ $t('orderList.table.headers.deficit') }}
                  </YTableTh>
                </YHeadTableRow>
              </template>

              <template #body>
                <YTableRow
                  v-for="shipment of state.shipmentsList"
                  :key="shipment?.id"
                  class="modal-shipments-to-ized__row"
                  :class="{
                    'modal-shipments-to-ized__row_not-deficit':
                      shipment?.deficitByShipments === 0
                  }"
                  :data-testid="`ModalShipmentsToIzed-Tbody-List${shipment.id}`"
                  @click="openShipments(shipment.id)"
                >
                  <YTableTd
                    class="modal-shipments-to-ized__td"
                    data-testid="ModalShipmentsToIzed-Tbody-NumberOrder"
                  >
                    {{ shipment.number_order }}
                  </YTableTd>

                  <YTableTd
                    class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                    data-testid="ModalShipmentsToIzed-Tbody-DateOrder"
                  >
                    {{ getLocalDate(shipment.date_order) }}
                  </YTableTd>

                  <YTableTd
                    class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                    data-testid="ModalShipmentsToIzed-Tbody-DateByUrgency"
                  >
                    {{ getLocalDate(shipment?.date_by_urgency) }}
                  </YTableTd>

                  <YTableTd
                    class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                    data-testid="ModalShipmentsToIzed-Tbody-DateShipments"
                  >
                    {{ getLocalDate(shipment?.date_shipments) }}
                  </YTableTd>

                  <YTableTd
                    class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                    data-testid="ModalShipmentsToIzed-Tbody-CountPerShipment"
                  >
                    {{ shipment?.countPerShipment }}
                  </YTableTd>

                  <YTableTd
                    class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                    data-testid="ModalShipmentsToIzed-Tbody-DeficitByShipments"
                    :class="{
                      'modal-shipments-to-ized__td_deficit':
                        shipment?.deficitByShipments < 0
                    }"
                  >
                    {{ shipment?.deficitByShipments }}
                  </YTableTd>
                </YTableRow>
              </template>
            </YTable>

            <p
              class="modal-shipments-to-ized__count"
              data-testid="ModalShipmentsToIzed-TotalLabel"
            >
              {{ $t('orderList.totals.total') }}: {{ state.allKolvo }}
            </p>
          </template>

          <span
            v-else
            class="modal-shipments-to-ized__empty"
            data-testid="ModalShipmentsToIzed-noOrders"
          >
            {{ $t('orderList.empty.order') }}
          </span>
        </div>

        <div
          v-if="!props.onlyByerOrder && type !== EntityTypes.material"
          class="modal-shipments-to-ized__block"
          data-testid="ModalShipmentsToIzed-ScladOrders"
        >
          <p
            class="modal-shipments-to-ized__block-title"
            data-testid="ModalShipmentsToIzed-TitleSclad-Orders"
          >
            {{ $t('orderList.blockTitle.storageOrder') }}
          </p>

          <template v-if="state.stockOrders.length">
            <YTable data-testid="ModalShipmentsToIzed-Table-Sclad">
              <template #head>
                <YHeadTableRow
                  data-testid="ModalShipmentsToIzed-Thead-RowSclad"
                >
                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_storage"
                    data-testid="ModalShipmentsToIzed-TheadSclad-Number"
                  >
                    {{ $t('orderList.table.headers.number') }}
                  </YTableTh>

                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_storage"
                    data-testid="ModalShipmentsToIzed-TheadSclad-Date"
                  >
                    {{ $t('orderList.table.headers.dateOrder') }}
                  </YTableTh>

                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_storage"
                    data-testid="ModalShipmentsToIzed-TheadSclad-Colvo"
                  >
                    {{ $t('orderList.table.headers.countProduct') }}
                  </YTableTh>

                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_storage"
                    data-testid="ModalShipmentsToIzed-TheadSclad-Capitalized"
                  >
                    {{ $t('orderList.table.headers.arrivedOnOrder') }}
                  </YTableTh>
                </YHeadTableRow>
              </template>

              <template #body>
                <YTableRow
                  v-for="work of state.stockOrders"
                  :key="work.id"
                  class="modal-shipments-to-ized__row"
                  :data-testid="`ModalShipmentsToIzed-TbodySclad-StockOrder${work.id}`"
                  @click="openScladShipments(work)"
                >
                  <YTableTd
                    class="modal-shipments-to-ized__td"
                    data-testid="ModalShipmentsToIzed-TbodySclad-Number"
                  >
                    {{ work?.stock_order?.number_order }}
                  </YTableTd>

                  <YTableTd
                    class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                    data-testid="ModalShipmentsToIzed-TbodySclad-DateOrder"
                  >
                    {{
                      work?.stock_order?.date_order
                        ? getLocalDate(work?.stock_order?.date_order)
                        : '-'
                    }}
                  </YTableTd>

                  <YTableTd
                    class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                    data-testid="ModalShipmentsToIzed-TbodySclad-CountShipments"
                  >
                    {{ work.count_shipments }}
                  </YTableTd>

                  <YTableTd
                    class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                    data-testid="ModalShipmentsToIzed-TbodySclad-CountCreate"
                  >
                    {{ work.count_create }}
                  </YTableTd>
                </YTableRow>
              </template>
            </YTable>

            <div
              class="modal-shipments-to-ized__counts"
              data-testid="ModalShipmentsToIzed-ScladTotal"
            >
              <p
                class="modal-shipments-to-ized__count"
                data-testid="ModalShipmentsToIzed-ScladTotalLabel1"
              >
                {{ $t('orderList.totals.totalByOrders') }}:
                {{ state.allKolvoSclad }}
              </p>

              <p
                class="modal-shipments-to-ized__count"
                data-testid="ModalShipmentsToIzed-ScladTotal-Label2"
              >
                {{ $t('orderList.totals.remaining') }}:
                {{ state.allKolvoLeftToDo }}
              </p>
            </div>
          </template>

          <span
            v-else
            class="modal-shipments-to-ized__empty"
            data-testid="ModalShipmentsToIzed-noOrdersSclad"
          >
            {{ $t('orderList.empty.order') }}
          </span>
        </div>

        <div
          v-if="!props.onlyByerOrder && type !== EntityTypes.material"
          class="modal-shipments-to-ized__block"
          data-testid="ModalShipmentsToIzed-ProductionTask"
        >
          <p
            class="modal-shipments-to-ized__block-title"
            data-testid="ModalShipmentsToIzed-ProductionTask-Title"
          >
            {{ $t('orderList.blockTitle.productionTasks') }}
          </p>

          <YTable
            v-if="state.productionTasks.length"
            data-testid="ModalShipmentsToIzed-ProductionTask-Table"
          >
            <template #head>
              <YHeadTableRow
                data-testid="ModalShipmentsToIzed-ProductionTask-Row"
              >
                <YTableTh
                  class="modal-shipments-to-ized__th modal-shipments-to-ized__th_task"
                  data-testid="ModalShipmentsToIzed-ProductionTask-Row-Number"
                >
                  {{ $t('orderList.table.headers.number') }}
                </YTableTh>

                <YTableTh
                  class="modal-shipments-to-ized__th modal-shipments-to-ized__th_task"
                  data-testid="ModalShipmentsToIzed-ProductionTask-Row-Date"
                >
                  {{ $t('orderList.table.headers.dateCreate') }}
                </YTableTh>

                <YTableTh
                  class="modal-shipments-to-ized__th modal-shipments-to-ized__th_task"
                  data-testid="ModalShipmentsToIzed-ProductionTask-Row-Colvo"
                >
                  {{ $t('orderList.table.headers.countTask') }}
                </YTableTh>

                <YTableTh
                  class="modal-shipments-to-ized__th modal-shipments-to-ized__th_task"
                  data-testid="ModalShipmentsToIzed-ProductionTask-Row-Capitalized"
                >
                  {{ $t('orderList.table.headers.pz') }}
                </YTableTh>
              </YHeadTableRow>
            </template>
            <template #body>
              <YTableRow
                v-for="task of state.productionTasks"
                :key="task.id"
                class="modal-shipments-to-ized__row"
                :data-testid="`ModalShipmentsToIzed-TbodyProductionTask-ProductionTask${task.id}`"
                @click="openProductionTask(task.id)"
              >
                <YTableTd
                  class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                  data-testid="ModalShipmentsToIzed-TbodyProductionTask-Number"
                >
                  {{ task.id }}
                </YTableTd>
                <YTableTd
                  class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                  data-testid="ModalShipmentsToIzed-TbodyProductionTask-DateOrder"
                >
                  {{ getLocalDate(task.due_data) }}
                </YTableTd>

                <YTableTd
                  class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                  data-testid="ModalShipmentsToIzed-TbodyProductionTask-CountShipments"
                >
                  {{ task.quantity }}
                </YTableTd>

                <YTableTd
                  class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                  data-testid="ModalShipmentsToIzed-TbodyProductionTask-CountCreate"
                >
                  {{ 0 }}
                </YTableTd>
              </YTableRow>
            </template>
          </YTable>

          <span
            v-else
            class="modal-shipments-to-ized__empty"
            data-testid="ModalShipmentsToIzed-ProductionTask-NoOrders"
          >
            {{ $t('orderList.empty.tasks') }}
          </span>
        </div>

        <div
          v-if="!props.onlyByerOrder && type === EntityTypes.material"
          class="modal-shipments-to-ized__block"
          data-testid="ModalShipmentsToIzed-DeliveryList"
        >
          <p
            class="modal-shipments-to-ized__block-title"
            data-testid="ModalShipmentsToIzed-DeliveryList-Title"
          >
            {{ $t('orderList.blockTitle.deliveries') }}
          </p>

          <template v-if="state.deliveriesList.length">
            <YTable data-testid="ModalShipmentsToIzed-DeliveryList-Table">
              <template #head>
                <YHeadTableRow
                  data-testid="ModalShipmentsToIzed-DeliveryList-Row"
                >
                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_delivery-number"
                    data-testid="ModalShipmentsToIzed-DeliveryList-Row-Number"
                  >
                    {{ $t('orderList.table.headers.number') }}
                  </YTableTh>

                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_delivery-date"
                    data-testid="ModalShipmentsToIzed-DeliveryList-Row-Date"
                  >
                    {{ $t('orderList.table.headers.dateCreate') }}
                  </YTableTh>

                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_delivery-quantity"
                    data-testid="ModalShipmentsToIzed-DeliveryList-Row-Colvo"
                  >
                    {{ $t('orderList.table.headers.countDelivery') }}
                  </YTableTh>

                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_delivery-shipped"
                    data-testid="ModalShipmentsToIzed-DeliveryList-Row-Shipped"
                  >
                    {{ $t('orderList.table.headers.shippedDelivery') }}
                  </YTableTh>

                  <YTableTh
                    class="modal-shipments-to-ized__th modal-shipments-to-ized__th_delivery-provider"
                    data-testid="ModalShipmentsToIzed-DeliveryList-Row-Company"
                  >
                    {{ $t('orderList.table.headers.provider') }}
                  </YTableTh>
                </YHeadTableRow>
              </template>

              <template #body>
                <YTableRow
                  v-for="delivery of state.deliveriesList"
                  :key="delivery.id"
                  class="modal-shipments-to-ized__row"
                  :data-testid="`ModalShipmentsToIzed-TbodyDeliveryList-Delivery`"
                >
                  <YTableTd
                    class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                    data-testid="ModalShipmentsToIzed-TbodyDeliveryList-Number"
                  >
                    {{ delivery.id }}
                  </YTableTd>

                  <YTableTd
                    class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                    data-testid="ModalShipmentsToIzed-TbodyDeliveryList-DateOrder"
                  >
                    {{ getLocalDate(delivery.dateCreated, '-') }}
                  </YTableTd>

                  <YTableTd
                    class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                    data-testid="ModalShipmentsToIzed-TbodyDeliveryList-CountShipments"
                  >
                    {{ delivery.countEntityInDelivery }}
                  </YTableTd>

                  <YTableTd
                    class="modal-shipments-to-ized__td modal-shipments-to-ized__td_center"
                    data-testid="ModalShipmentsToIzed-TbodyDeliveryList-CountShipped"
                  >
                    {{ delivery.shippedEntityInDelivery }}
                  </YTableTd>

                  <YTableTd
                    class="modal-shipments-to-ized__td link"
                    data-testid="ModalShipmentsToIzed-TbodyDeliveryList-Provider"
                    @click="handleClickOnCompany(delivery.company.id)"
                  >
                    {{ delivery.company.name }}
                  </YTableTd>
                </YTableRow>
              </template>
            </YTable>

            <div class="modal-shipments-to-ized__results">
              <p
                class="modal-shipments-to-ized__count"
                data-testid="ModalShipmentsToIzed-TotalLabel"
              >
                {{ $t('orderList.totals.total') }}: {{ deliveriesCount }}
              </p>

              <p
                class="modal-shipments-to-ized__count"
                data-testid="ModalShipmentsToIzed-TotalLabel"
              >
                {{ $t('orderList.totals.onTheWay') }}:
                {{ deliveriesCount - deliveriesShippedCount }}
              </p>
            </div>
          </template>

          <span
            v-else
            class="modal-shipments-to-ized__empty"
            data-testid="ModalShipmentsToIzed-DeliveryList-NoOrders"
          >
            {{ $t('orderList.empty.delivery') }}
          </span>
        </div>
      </section>

      <ModalShipments
        :data-testid="`ModalShipmentsToIzed-ModalShipments${state.shipmentsId}`"
        :id-shipments="state.shipmentsId"
        :open="state.isShowModalShipemnts"
        @unmount-close="unmountCloseShipmentsModal"
      />

      <ModalWorker
        data-testid="ModalShipmentsToIzed-ModalWorker"
        :acess="props.acess"
        :open="state.isShowModalScladOrder"
        :stock-order-id="state.selectScladOrderId"
        @unmount-change-stock-order-item="unnmountChangeStockOrderItem"
        @unmount-close="unmountCloseScladShipments"
        @unmount-delete-stock-order="unmountDeleteStockOrder"
        @unmount-delete-stock-order-item="unmountDeleteStockOrderItem"
      />

      <ModalNeedShipmentsToSclad
        :id="props?.id"
        :acess="hasAcess"
        :data-testid="`ModalShipmentsToIzed-ModalNeedShipmentsToSclad${state.shipmentsId}`"
        :open="state.isShowBelongin"
        :type="IzdType[props.type]"
        @unmount-close="unmountCloseModal"
      />

      <ModalOneProductionTaskNew
        :id="state.selectProductionTaskId"
        :data-testid="`ModalShipmentsToIzed-ModalOneProductionTask${state.selectProductionTaskId}`"
        :open="state.isShowProductionModal"
        @unmount-close="unmountCloseModal"
      />

      <ModalCompany
        :id="state.selectCompanyId"
        :open="state.isShowCompanyModal"
        @close="unmountCloseModal"
      />
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Дефицит сборочных Единиц => колонка заказы => список заказов
 * [DiscoveryConditions]:
 * Кликнул на "добавить заказ" => "список заказов"
 */

import ModalWorker from '@/components/Sclad/ModalWorker.vue';
import ModalShipments from '@/components/IssueShipment/ModalShipments.vue';
import { reactive, onMounted, computed, watch } from 'vue';
import { useDetalStore } from '@/stores/detal';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import ModalNeedShipmentsToSclad from '@/components/Sclad/ModalNeedShipmentsToSclad.vue';
import useShipmentsForIzd from '@/extensions/use-shipments-for-Izd';
import {
  IDeliverieToIzed,
  IModalShipmentsToIzedEmit,
  IModalShipmentsToIzedProps
} from '@/components/Sclad/interfaces/interfaces';
import {
  EntityTypes,
  EnumEntityDeliveryItem,
  IzdType,
  ModelDeliveries,
  ModelStockOrder,
  ModelStockOrderItem,
  moreMinusNum
} from '@pksep/zod-shared';
import { useProductionTaskStore } from '@/stores/production-task';
import ModalRight from '@/UI/ModalRight.vue';
import { useAuthStore } from '@/stores/auth';
import ModalOneProductionTaskNew from '@/components/Production/ModalOneProductionTaskNew.vue';
import useMaterials from '@/api/materials';
import { isClientError } from '@pksep/reqi';
import { showMessage } from '@/utils';
import CopyIcon from '@/UI/CopyIcon/CopyIcon.vue';
import { getLocalDate } from '@/utils/date/date-to-locale';
import ModalCompany from '@/components/Company/ModalCompany.vue';

const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();
const authStore = useAuthStore();
const { fetchShipmentAndOrders } = useMaterials();

const props = withDefaults(defineProps<IModalShipmentsToIzedProps>(), {
  open: undefined
});
const emit = defineEmits<IModalShipmentsToIzedEmit>();

const productionTaskStore = useProductionTaskStore();

const state = reactive({
  shipmentsId: null,
  stockOrders: [],
  shipmentsList: [],
  allKolvo: 0,
  allKolvoSclad: 0,
  openModal: false,
  allKolvoLeftToDo: 0,

  selectScladOrderId: null,
  selectCompanyId: null,
  isShowModalScladOrder: false,
  isShowModalShipemnts: false,
  isShowProductionModal: false,
  isShowCompanyModal: false,
  loader: true,

  izdels: null,
  isShowBelongin: false,
  productionTasks: [],
  selectProductionTaskId: null,
  deliveriesList: [] as IDeliverieToIzed[]
});

const { sortedShipmentsAndWorkings, counAllKolvoIzd, recalculateScladOrders } =
  useShipmentsForIzd(state);

const hasAcess = computed(() =>
  authStore.hasRoleAccess('sclad', 'changeEverything', 'deficitCbed', true)
);

const deliveriesCount = computed(() => {
  return state.deliveriesList.reduce((acc, item) => {
    return acc + item.countEntityInDelivery;
  }, 0);
});

const deliveriesShippedCount = computed(() => {
  return state.deliveriesList.reduce((acc, item) => {
    return acc + item.shippedEntityInDelivery;
  }, 0);
});

const destroyModalF = (): void => {
  state.openModal = false;
  emit('unmount-close');
};

const unmountDeleteStockOrder = (stockOrder: ModelStockOrder): void => {
  state.stockOrders = state.stockOrders.filter(
    item => item.stock_order_id !== stockOrder.id
  );

  recalculateScladOrders(state.stockOrders);
  unmountCloseScladShipments();

  emit('unmount-delete-stock-order', stockOrder);
};

const unmountDeleteStockOrderItem = (
  stockOrderItem: ModelStockOrderItem
): void => {
  emit('unmount-delete-stock-order-item', stockOrderItem);
};

const unnmountChangeStockOrderItem = (
  newItem: ModelStockOrderItem,
  oldItem: ModelStockOrderItem
): void => {
  emit('unmount-change-stock-order-item', newItem, oldItem);
};

const unmountCloseShipmentsModal = (): void => {
  state.isShowModalShipemnts = false;
};

const unmountCloseScladShipments = (): void => {
  state.isShowModalScladOrder = false;
};

const unmountCloseModal = (): void => {
  state.selectCompanyId = null;
  state.isShowBelongin = false;
  state.isShowProductionModal = false;
  state.isShowCompanyModal = false;
};

/**
 * Обрабатывает клик на компанию
 *
 * Открывает модальное окно компании
 * @param id
 */
const handleClickOnCompany = (id: number): void => {
  state.selectCompanyId = id;
  state.isShowCompanyModal = true;
};

const openNeedsShipmentsToSclad = (): void => {
  state.isShowBelongin = true;
};

const openShipments = (id: number): void => {
  state.isShowModalShipemnts = true;
  state.shipmentsId = id;
};

const openScladShipments = (work: any): void => {
  if (!work?.stock_order?.id) return;
  state.selectScladOrderId = work.stock_order.id;
  state.isShowModalScladOrder = true;
};

const getDeliveriesList = (
  deliveries: ModelDeliveries[],
  idEntity: number,
  type: EnumEntityDeliveryItem = EnumEntityDeliveryItem.material
): IDeliverieToIzed[] => {
  const result: IDeliverieToIzed[] = [];

  deliveries.forEach(delivery => {
    const item = delivery.delivery_position_list.find(
      item => item.entityId === idEntity && item.type === type
    );

    if (!item) return;

    result.push({
      id: delivery.id,
      company: delivery.company,
      countEntityInDelivery: item.quantity,
      dateCreated: delivery.createdAt,
      numberOrder: delivery.number_order,
      shippedEntityInDelivery: item.shipped
    });
  });

  return result;
};

const computedShipments = async (): Promise<void> => {
  state.loader = true;

  try {
    let WI = [];
    switch (props.type) {
      case EntityTypes.detal:
        {
          state.izdels = await detalStore.getOneDetal({ id: props.id });
          const { shipments, stock_orders_items } =
            await detalStore.fetchGetShipmentsAndOrders(props.id);
          WI = stock_orders_items || [];
          state.shipmentsList = shipments || [];
        }
        break;
      case EntityTypes.cbed:
        {
          state.izdels = await cbedStore.getOneCbEdById({ id: props.id });
          const { shipments, stock_orders_items } =
            await cbedStore.fetchGetShipmentsAndOrders(props.id);
          WI = stock_orders_items || [];
          state.shipmentsList = shipments || [];
        }
        break;
      case EntityTypes.product:
        {
          state.izdels = await productStore.getAllProductById({
            id: props.id
          });
          const { shipments, stock_orders_items } =
            await productStore.fetchIncludesProduct({
              id: state.izdels?.id,
              includes: ['shipments', 'stock_orders_items']
            });
          WI = stock_orders_items || [];
          state.shipmentsList = shipments || [];
        }
        break;

      case EntityTypes.material:
        {
          const material = await fetchShipmentAndOrders(props.id);
          state.izdels = material;

          state.shipmentsList = material.shipments || [];
          state.deliveriesList = getDeliveriesList(
            material.deliveries || [],
            material.id,
            EnumEntityDeliveryItem.material
          );
        }
        break;
    }

    counAllKolvoIzd({ izd: state.izdels, type: props.type });
    sortedShipmentsAndWorkings({ izd: state.izdels, type: props.type }, WI);

    if (props.type !== EntityTypes.material) {
      const resultProductionTask = await productionTaskStore.fetchByEntity({
        entityId: props.id,
        entityType: props.type
      });

      if (resultProductionTask) state.productionTasks = resultProductionTask;
    }
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    console.error(error);
  } finally {
    state.loader = false;
  }
};

const openProductionTask = (taskId: number): void => {
  state.selectProductionTaskId = taskId;
  state.isShowProductionModal = true;
};

const reset = (): void => {
  state.shipmentsList = [];
  state.productionTasks = [];
  state.stockOrders = [];
  state.izdels = null;
};

watch(
  () => props.open,
  async () => {
    state.openModal = props.open;
    if (props.open && props.id) {
      state.loader = true;
      await computedShipments();
      state.loader = false;
    } else {
      reset();
    }
  }
);

onMounted(async () => {
  if (props.open === undefined) {
    state.openModal = true;
    state.loader = true;
    await computedShipments();
    state.loader = false;
  }
});
</script>

<style scoped>
p {
  margin: 0;
}

.modal-shipments-to-ized__title {
  margin: 0;
}

.modal-shipments-to-ized__section,
.modal-shipments-to-ized__block,
.modal-shipments-to-ized__counts,
.modal-shipments-to-ized__results {
  display: flex;
  flex-direction: column;
}

.modal-shipments-to-ized__section {
  gap: 20px;
}

.modal-shipments-to-ized__block {
  gap: 15px;
}

.modal-shipments-to-ized__results {
  gap: 10px;
}

.modal-shipments-to-ized__info {
  display: flex;
  gap: 10px;

  font-size: 18px;
  color: var(--primary-color);
}

.modal-shipments-to-ized__info-designation,
.modal-shipments-to-ized__copy {
  flex-shrink: 0;
}

.modal-shipments-to-ized__copy {
  cursor: pointer;
  margin-left: 3px;
}

.modal-shipments-to-ized__info-value {
  color: var(--text-color);
}

.modal-shipments-to-ized__info-value_link {
  color: var(--link-color);

  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
}

.modal-shipments-to-ized__block-title {
  font-size: 18px;
}

.modal-shipments-to-ized__counts {
  gap: 11px;
}
.modal-shipments-to-ized__count {
  font-weight: 700;
  color: var(--primary-color);
}

.modal-shipments-to-ized__row {
  transition: all 0.2s ease;
  cursor: pointer;
}

.modal-shipments-to-ized__row:hover {
  background-color: var(--primary-pressed-light-color);
}

.modal-shipments-to-ized__empty {
  color: var(--primary-color);
  font-weight: 700;
}

th.modal-shipments-to-ized__th {
  line-height: 100%;
  height: 66px;

  --th-horizontal-padding: 8px;
}
.modal-shipments-to-ized__td {
  --td-vertical-padding: 11px;
}

.modal-shipments-to-ized__th_customer {
  width: 110px;
}
.modal-shipments-to-ized__th_customer:nth-child(1) {
  width: 148px;
}

.modal-shipments-to-ized__th_customer:last-child {
  width: 108px;
}

.modal-shipments-to-ized__th_storage:nth-child(1) {
  width: 170px;
}

.modal-shipments-to-ized__th_storage:nth-child(1) {
  width: 110px;
}

.modal-shipments-to-ized__th_storage:nth-child(1) {
  width: 213px;
}

.modal-shipments-to-ized__th_storage:nth-child(1) {
  width: 205px;
}

.modal-shipments-to-ized__th_task:nth-child(1) {
  width: 178px;
}

.modal-shipments-to-ized__th_task:nth-child(2) {
  width: 130px;
}

.modal-shipments-to-ized__th_task:nth-child(3) {
  width: 190px;
}

.modal-shipments-to-ized__th_task:nth-child(4) {
  width: 198px;
}

.modal-shipments-to-ized__th_delivery-number {
  width: 130px;
}

.modal-shipments-to-ized__th_delivery-date {
  width: 100px;
}

.modal-shipments-to-ized__th_delivery-quantity {
  width: 120px;
}

.modal-shipments-to-ized__th_delivery-shipped {
  width: 130px;
}

.modal-shipments-to-ized__th_delivery-provider {
  width: 210px;
  hyphens: auto;
  overflow-wrap: anywhere;
}

.modal-shipments-to-ized__td_center {
  text-align: center;
}

.modal-shipments-to-ized__row_not-deficit {
  background-color: var(--button-neutral-color);
}

.modal-shipments-to-ized__td_deficit {
  color: var(--error-dark-color);
}
</style>
