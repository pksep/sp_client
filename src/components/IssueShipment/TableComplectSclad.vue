<template>
  <div :data-testid="props.dataTestid">
    <table id="tableshipments" data-testid="TableComplectSclad-Table">
      <thead data-testid="TableComplectSclad-Thead">
        <tr class="fixed_table_85" data-testid="TableComplectSclad-TableRow">
          <th
            id="check"
            data-testid="TableComplectSclad-Header-Check"
            style="cursor: pointer"
          >
            <unicon
              data-testid="TableComplectSclad-HeaderCheck-Icon"
              fill="royalblue"
              name="check"
            />
          </th>
          <th data-testid="TableComplectSclad-Header-Order">Заказ</th>
          <th data-testid="TableComplectSclad-Header-Article">
            Артикул изделия
          </th>
          <th data-testid="TableComplectSclad-Header-Name">
            Наименование изделия
          </th>
          <th
            id="complect"
            data-testid="TableComplectSclad-Header-Complect"
            style="width: 100px; word-break: break-all"
          >
            Комплектация/особенности заказа
          </th>
          <th data-testid="TableComplectSclad-Header-Quantity">Кол-во, шт.</th>
          <th data-testid="TableComplectSclad-Header-Days">Кол-во, дней</th>
          <th data-testid="TableComplectSclad-Header-DaysLeft">
            Осталось дней
          </th>
          <th data-testid="TableComplectSclad-Header-Base" style="width: 50px">
            Основание
          </th>
          <th data-testid="TableComplectSclad-Header-Buyer">Покупатель</th>
          <th data-testid="TableComplectSclad-Header-CompletionLevel">
            Ур. комплектации
          </th>
          <th data-testid="TableComplectSclad-Header-CompletionByStock">
            Комплектация по остаткам
          </th>
          <th data-testid="TableComplectSclad-Header-ReadinessPercentage">
            Готовность к отгрузке в %
          </th>
          <th data-testid="TableComplectSclad-Header-Status">Статус</th>
          <th data-testid="TableComplectSclad-Header-PlannedShipmentDate">
            Дата план. отгрузки
          </th>
          <th data-testid="TableComplectSclad-header-ActualShipmentDate">
            Дата Факт. отгрузки
          </th>
          <th data-testid="TableComplectSclad-Header-Note">Примечание</th>
        </tr>
        <tr data-testid="TableComplectSclad-Header-SearchRow">
          <th colspan="4" data-testid="TableComplectSclad-Header-TableHeader">
            <Search
              data-testid="TableComplectSclad-Header-Search"
              :placeholder="'Поиск по номеру заказа, артиклу или наименованию'"
              @unmount="keySearch"
            />
          </th>
          <th colspan="13" data-testid="TableComplectSclad-Header-Empty"></th>
        </tr>
      </thead>
      <tbody data-testid="TableComplectSclad-TableBody">
        <tr
          v-for="shipments of props.shipmentsArr"
          :key="shipments.id"
          class="td-row"
          :data-testid="`TableComplectSclad-TableRow${shipments.id}`"
          @click="
            e => toSelect(shipments, (e.target as HTMLElement).parentElement)
          "
          @dblclick="shipmentsModal"
        >
          <td
            id="check"
            :data-testid="`TableComplectSclad-CellCheck${shipments.id}`"
          >
            <div
              class="center_block checkbox_parent"
              style="border: none; border-bottom: 1px solid #e4e4e4ce"
              :data-testid="`TableComplectSclad-Checkbox-Parent${shipments.id}`"
            >
              <p
                class="checkbox_block"
                :data-testid="`TableComplectSclad-Checkbox-ParentParagraph${shipments.id}`"
                @click="e => toSetShipments(shipments, e.target)"
              ></p>
            </div>
          </td>
          <td :data-testid="`TableComplectSclad-CellOrder${shipments.id}`">
            {{ shipmentsNullOneHandle(shipments.number_order) }}
          </td>
          <td :data-testid="`TableComplectSclad-CellArticle${shipments.id}`">
            {{ shipments.product ? shipments.product.articl : 'Нет Изделия' }}
          </td>
          <td :data-testid="`TableComplectSclad-CellName${shipments.id}`">
            {{ shipments.product ? shipments.product.name : 'Нет Изделия' }}
            <AlertTriangle
              v-if="shipments.product?.product?.attention"
              :text="shipments.product?.product?.description"
            />
            <DiscontinuedIcon v-if="shipments.product.discontinued" />
          </td>
          <td
            id="complect"
            class="center"
            :data-testid="`TableComplectSclad-CellComplect${shipments.id}`"
            @click="openComplectation(shipments)"
          >
            <img
              v-if="
                organiseListToFormat({
                  quantity: shipments.kol,
                  listCbed: shipments?.product?.listCbed,
                  listDetal: shipments?.product?.listDetal
                }).length
              "
              atl="Показать"
              class="link_img"
              src="@/assets/img/link.jpg"
              :data-testid="`TableComplectSclad-CellComplect-Image${shipments.id}`"
            />
            <p
              v-else
              :data-testid="`TableComplectSclad-Cell-NotComplect${shipments.id}`"
            >
              Нет комплектации
            </p>
          </td>
          <td
            class="center"
            :data-testid="`TableComplectSclad-Cell-Quantity${shipments.id}`"
          >
            {{ shipments.kol }}
          </td>
          <td
            class="center"
            :data-testid="`TableComplectSclad-Cell-Days${shipments.id}`"
          >
            {{
              dateDifferenceHandle(
                shipments.date_order,
                shipments.date_shipments
              )
            }}
          </td>
          <td
            class="center"
            :data-testid="`TableComplectSclad-Cell-Difference${shipments.id}`"
          >
            {{ shipments.difference }}
          </td>
          <td
            class="center active"
            style="width: 50px; word-break: break-all"
            :data-testid="`TableComplectSclad-Cell-Base${shipments.id}`"
            @click="openDocuments(shipments)"
          >
            {{ shipments.base }}
          </td>
          <td
            class="center"
            :data-testid="`TableComplectSclad-Cell-Buyer${shipments.id}`"
          >
            {{ shipments.buyer ? shipments.buyer?.name : 'нет' }}
          </td>
          <!-- Покупатель -->
          <th
            :class="`center ${Number(shipments?.lvl_complectation) < 100 ? 'work_operation' : 'success_operation'}`"
            :data-testid="`TableComplectSclad-Cell-CompletionLevel${shipments.id}`"
          >
            {{ shipments?.lvl_complectation + '%' }}
          </th>
          <td
            class="center"
            :data-testid="`TableComplectSclad-Cell-CompletionByStock${shipments.id}`"
          >
            <img
              atl="Показать"
              class="link_img"
              src="@/assets/img/link.jpg"
              :data-testid="`TableComplectSclad-Cell-CompletionByStockImage${shipments.id}`"
              @click="openWaybillModal(shipments)"
            />
          </td>
          <td
            class="center"
            :data-testid="`TableComplectSclad-Cell-CellStock${shipments.id}`"
          >
            0
          </td>
          <td
            v-if="shipments.status == state.enumShipments[0]"
            class="work_operation center"
            :data-testid="`TableComplectSclad-Cell-StatusOrdered${shipments.id}`"
          >
            {{ shipments.status }}
          </td>
          <td
            v-if="shipments.status == state.enumShipments[1]"
            class="delete_operation center"
            :data-testid="`TableComplectSclad-Cell-StatusDeleted${shipments.id}`"
          >
            {{ shipments.status }}
          </td>
          <td
            v-if="shipments.status == state.enumShipments[2]"
            class="success_operation center"
            :data-testid="`TableComplectSclad-Cell-StatusShipped${shipments.id}`"
          >
            {{ shipments.status }}
          </td>
          <td
            v-if="shipments.status == state.enumShipments[3]"
            class="delete_operation center"
            :data-testid="`TableComplectSclad-Cell-StatusOverdue${shipments.id}`"
          >
            {{ shipments.status }}
          </td>
          <td
            :data-testid="`TableComplectSclad-Cell-PlannedShipmentDate${shipments.id}`"
          >
            {{ getLocalDate(shipments.date_shipments, '-') }}
          </td>
          <td
            :data-testid="`TableComplectSclad-Cell-ActualShipmentDate${shipments.id}`"
          >
            {{ shipments?.sh_complit?.date_shipments_fakt }}
          </td>
          <td
            v-if="!state.descriptionShow"
            class="center fix_size"
            :data-testid="`TableComplectSclad-Cell-Note${shipments.id}`"
          >
            <img
              atl="Показать"
              class="link_img"
              src="@/assets/img/link.jpg"
              :data-testid="`TableComplectSclad-Cell-NoteImage${shipments.id}`"
              @click="openDescription(shipments.description)"
            />
          </td>
          <td
            v-else
            :data-testid="`TableComplectSclad-Cell-Description${shipments.id}`"
          >
            {{ shipments.description }}
          </td>
        </tr>
      </tbody>
    </table>
    <ModalDescription
      :data-testid="`TableComplectSclad-Modal-Description`"
      :open="state.showDescriptionModal"
      :parametrs="state.description"
      @unmount-close="state.showDescriptionModal = false"
    />
    <ModalOpenFile
      :data-testid="`TableComplectSclad-Modal-OpenFile`"
      :open="state.isShowFileModal"
      :parametrs="state.itemFiles"
      @unmount-close="unmountCloseModal"
    />
    <ModalComplect
      :data-testid="`TableComplectSclad-Modal-Komplect${state.selectShipments?.id}`"
      :open="state.showComplectModal"
      :shipment-id="state.selectShipments?.id"
      @close="state.showComplectModal = false"
    />
    <ModalShipments
      v-if="state.selectShipments?.id"
      :data-testid="`TableComplectSclad-Modal-Shipments${state.selectShipments.id}`"
      :id-shipments="state.selectShipments.id"
      :open="state.showModalShipments"
      :shipment-sclad="props.shipmentSclad"
      @unmount-close="unmountCloseModal"
    />
    <ModalAddWaybill
      :assembly-id="state.selectedAss?.id"
      :data-testid="`${props.dataTestid}-ModalAddWaybill`"
      :open="state.showWaybill"
      :type-open="'see'"
      @close="state.showWaybill = false"
    />
  </div>
</template>
<script setup lang="ts">
import print from 'print-js';
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import {
  eSelectSpan,
  shipmentsNullOne,
  IzdType,
  organiseListToFormat
} from '@pksep/zod-shared';
import ModalShipments from '@/components/IssueShipment/ModalShipments.vue';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile.vue';
import ModalDescription from '@/UI/ModalDescription';
import { reactive, computed, watch } from 'vue';
import { useAssembleStore } from '@/stores/assemble';
import { useShipmentStore } from '@/stores/shipments';
import { ITableComplectScladProps } from '@/components/IssueShipment/interfaces/interfaces';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import ModalAddWaybill from '@/components/Sclad/Complect/ModalAddWaybill.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import ModalComplect from '@/components/IssueShipment/ModalComplect.vue';
import { getLocalDate } from '@/utils/date/date-to-locale';

const shipmentsStore = useShipmentStore();
const assembleStore = useAssembleStore();

const emit = defineEmits(['unmount', 'unmount_sh_complit', 'unmount_search']);
const props = withDefaults(defineProps<ITableComplectScladProps>(), {
  shipmentsArr: () => [],
  is_print: false
});

const state = reactive({
  selectShipments: null,
  tr: null,
  selectTr: null,
  descriptionShow: false,
  showComplectModal: false,

  arrShipmentsState: [],

  showDescriptionModal: false,
  description: '',

  itemFiles: [],
  isShowFileModal: false,

  loader: false,

  keyModalShipments: random(1, 999),
  showModalShipments: false,

  enumShipments: ['Заказано', 'Удалено', 'Отгружено', 'Просрочено'],
  showWaybill: false,
  selectedAss: null,
  getShipments: computed(() => shipmentsStore.getShipments)
});

watch(
  () => props.is_print,
  val => {
    if (!val) return false;
    state.descriptionShow = true;

    setTimeout(() => {
      print({
        printable: 'tableshipments',
        type: 'html',
        targetStyles: ['*'],
        documentTitle: 'Задачи на отгрузку',
        ignoreElements: ['complect', 'check'],
        font_size: '10pt'
      });
      state.descriptionShow = false;
    });
  }
);

const keySearch = str => {
  emit('unmount_search', String(str));
};

const openWaybillModal = async shipments => {
  state.loader = true;
  const { productId } = shipments;
  const assembly = await assembleStore.fetchAsseblyByIzdId({
    id: productId,
    typeIzd: IzdType.product
  });
  state.selectedAss = assembly;
  state.loader = false;
};

const shipmentsModal = () => {
  if (state.selectShipments) {
    state.arrShipmentsState = state.getShipments;
    state.keyModalShipments = random(1, 999);
    state.showModalShipments = true;
  }
};

const unmountCloseModal = (): void => {
  state.showModalShipments = false;
  state.isShowFileModal = false;
};

const shipmentsNullOneHandle = sh => {
  return shipmentsNullOne(sh);
};

const _select = shipments => {
  if (state.selectShipments && state.selectShipments.id == shipments.id)
    state.selectShipments = null;

  state.selectShipments = shipments;
  emit('unmount', state.selectShipments);
};

const toSelect = (shipments, e) => {
  state.tr = eSelectSpan(state.tr, e);
  _select(shipments);
};

const toSetShipments = (shipments, e) => {
  state.selectTr = eSelectSpan(state.selectTr, e, 'checkbox_block_select');
  _select(shipments);
  setTimeout(() => state.tr?.classList.remove('td-row-all'), 0);
};

const openDescription = (description: string) => {
  state.showDescriptionModal = true;
  state.description = description;
};

const dateDifferenceHandle = (date1, date2) => {
  const diffInMillis = new Date(date2).getTime() - new Date(date1).getTime();
  const diffInDays = diffInMillis / (1000 * 60 * 60 * 24);

  return Math.ceil(diffInDays);
};

const openComplectation = sh => {
  state.showComplectModal = true;
  state.selectShipments = sh;
};

const openDocuments = async shipments => {
  if (!shipments.id) return showMessage('', 'Документов нет', 'w');
  const ships = await shipmentsStore.fetchDocumentsShipments(shipments.id);

  if (ships.documents && ships.documents.length) {
    for (const doc of ships.documents) {
      if (doc.name == shipments.base) {
        state.itemFiles = [doc];
        state.isShowFileModal = true;
      }
    }
  } else showMessage('', 'Документов нет', 'w');
};
</script>

<style scoped>
.osob {
  display: flex;
  flex-direction: column;
  flex-wrap: wrap;
}
.osob * {
  margin: 0px;
}

.fixed_table_85 {
  position: sticky;
  top: 0px;
  background: #b6b6b6;
}
</style>
