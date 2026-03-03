<template>
  <div
    v-if="props.shipments"
    id="tablebody2"
    data-testid="PrintComplect-tablebody2"
  >
    <div
      v-if="state.getOneShipments"
      class="block"
      data-testid="PrintComplect-block"
    >
      <p class="p_flex">
        <span data-testid="PrintComplect-DateOrder-Label">Дата заказа:</span>
        <YCalendar
          data-testid="PrintComplect-DateOrder-Picker"
          is-small
          :model-value="getLocalDate(state.getOneShipments?.date_order, '-')"
        />
        <span data-testid="PrintComplect-SelectedProduct-Label"
          >Выбранное изделие:
        </span>
        <span
          v-if="state.select_product && !state.is_not_product"
          class="select_span_href"
          data-testid="PrintComplect-Selected-ProductName"
          npo-copy
          @click="openIzd(state.select_product)"
          >{{ sliceName(state.select_product.name, 32) }}</span
        >
        <label
          data-testid="PrintComplect-Order-WithoutProductLabel"
          for="is_not_product"
          >Заказ без изделия:</label
        >
        <input
          id="is_not_product"
          v-model="state.is_not_product"
          data-testid="PrintComplect-Order-WithoutProductCheckbox"
          type="checkbox"
          disabled
        />
        <span data-testid="PrintComplect-Quantity">{{
          state.getOneShipments?.kol
        }}</span>
      </p>
      <p class="p_flex">
        <span data-testid="PrintComplect-PlannedShipping-DateLabel"
          >Дата план. отгрузки:</span
        >
        <YCalendar
          data-testid="PrintComplect-planned-shipping-DatePicker"
          is-small
          :model-value="
            getLocalDate(state.getOneShipments?.date_shipments, '-')
          "
        />
        <label data-testid="PrintComplect-Reservation-Label" for="bran"
          >Бронь:</label
        >
        <input
          id="bran"
          v-model="state.getOneShipments.bron"
          data-testid="PrintComplect-Reservation-Checkbox"
          type="checkbox"
          disabled
        />
        <label
          class="hover"
          data-testid="PrintComplect-Basis-Label"
          for="file_folder"
          >Основание:</label
        >
        <input
          id="file_folder"
          data-testid="PrintComplect-BasisFileInput"
          type="file"
          disabled
          hidden
        />
        <span
          class="active"
          data-testid="PrintComplect-Basis-Value"
          style="margin-left: 20px; margin-right: 20px"
          >{{ state.getOneShipments?.base }}</span
        >

        <span class="hover" data-testid="PrintComplect-Buyer-Id">
          Покупатель: {{ state.getOneShipments?.company?.name }}
        </span>
        <span
          v-if="state.getOneShipments?.buyer?.name"
          data-testid="PrintComplect-Buyer-Name"
          npo-copy
          >{{ state.getOneShipments?.company?.name }}</span
        >
        <span v-else class="tooltip" data-testid="PrintComplect-Buyer-Select">
          <select
            v-model="state.getOneShipments.buyerId"
            class="select-small buyer_select"
            data-testid="PrintComplect-Buyer-SelectDropdown"
            disabled
          >
            <option
              v-for="buyer in state.allBuyer"
              :key="buyer.id"
              :data-testid="`PrintComplect-Buyer-Option${buyer.id}`"
              :value="buyer.id"
            >
              {{ buyer.name }}
            </option>
          </select>
        </span>
      </p>
    </div>

    <div v-if="state.childrens && state.childrens.length">
      <h4 data-testid="PrintComplect-invoice-positions-heading">
        Все позиции по заказу
      </h4>
      <TableShipments
        v-if="state.childrens.length"
        data-testid="PrintComplect-invoice-positions-table"
        :cheked_show="true"
        :fixed_table="'fixed_table_10'"
        :no_set="true"
        :return_dbclick="true"
        :select_sh="state.getOneShipments?.id"
        :shipmentsArr="state.childrens"
      />
    </div>

    <h4 data-testid="PrintComplect-order-complectation-heading">
      Комплектация для заказа
      {{ shipmentsNullOneHandle(state.getOneShipments?.number_order) }}
    </h4>
    <table data-testid="PrintComplect-order-complectation-table">
      <thead data-testid="PrintComplect-order-complectation-table-header">
        <tr>
          <th
            class="center"
            data-testid="PrintComplect-order-complectation-table-header-number"
          >
            №
          </th>
          <th
            class="center"
            data-testid="PrintComplect-order-complectation-table-header-designation"
          >
            Обозначение
          </th>
          <th
            class="center"
            data-testid="PrintComplect-order-complectation-table-header-name"
          >
            Наименование СБ или Детали
          </th>
          <th
            class="center"
            data-testid="PrintComplect-order-complectation-table-header-quantity"
          >
            Кол-во
          </th>
        </tr>
      </thead>
      <tbody data-testid="PrintComplect-order-complectation-table-body">
        <tr
          v-for="(ko, inx) of state.specificationList"
          :key="inx"
          :data-testid="`PrintComplect-OrderComplectation-TableBodyRow${ko.id}`"
        >
          <td
            class="center"
            :data-testid="`PrintComplect-OrderComplectation-TableBodyRowNumber${ko.id}`"
          >
            {{ inx + 1 }}
          </td>
          <td
            class="center"
            :data-testid="`PrintComplect-OrderComplectation-TableBodyRowDesignation${ko.id}`"
          >
            {{ ko.designation }}
          </td>
          <td
            class="center"
            :data-testid="`PrintComplect-OrderComplectation-TableBodyRowName${ko.id}`"
          >
            {{ ko.name }}
          </td>
          <td
            class="center"
            :data-testid="`PrintComplect-OrderComplectation-TableBodyRowQuantity${ko.id}`"
          >
            {{ ko.quantity }}
          </td>
        </tr>
      </tbody>
    </table>
    <ModalProduct
      :id="state.parametrs_product"
      :data-testid="`PrintComplect-Modal-Product${state?.parametrs_product}`"
      :open="state.isShowProductModal"
      @unmount="unmountCloseModal"
    />
  </div>
</template>

<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /addorder/true/false/:id Добавить заказ
 * [DiscoveryConditions]:
 * Кликнул на кнопку "Печать"
 */
import print from 'print-js';
import TableShipments from '@/components/IssueShipment/TableKomplect';
import { computed, onMounted, reactive } from 'vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import { useModal } from '@/extensions/use-modal';
import { useProductStore } from '@/stores/product';
import { useShipmentStore } from '@/stores/shipments';
import { IPrintComplectProps } from '@/components/IssueShipment/interfaces/interfaces';
import {
  sliceName,
  shipmentsNullOne,
  ActionEntityTypes
} from '@pksep/zod-shared';
import { useCompanyStore } from '@/stores/company';
import { getLocalDate } from '@/utils/date/date-to-locale';

const shipmentsStore = useShipmentStore();
const productStore = useProductStore();
const companyStore = useCompanyStore();

const props = withDefaults(defineProps<IPrintComplectProps>(), {});
const emit = defineEmits(['unmount_print']);

const { destroyModalF } = useModal(emit);

const state = reactive({
  parametrs_product: null,
  isShowProductModal: false,
  is_not_product: false,
  select_product: null,
  specificationList: [],
  childrens: [],
  buyer: null,
  getOneShipments: computed(() => shipmentsStore.getOneShipments),
  allBuyer: computed(() => companyStore.allCompanies)
});

const unmountCloseModal = (): void => {
  state.isShowProductModal = false;
  state.parametrs_product = null;
};

const shipmentsNullOneHandle = str => {
  return shipmentsNullOne(str);
};

const openIzd = izd => {
  if (!izd || !izd.id) return false;
  state.parametrs_product = izd.id;
  state.isShowProductModal = true;
};

const printInit = () => {
  setTimeout(() => {
    print({
      printable: 'tablebody2',
      type: 'html',
      targetStyles: ['*'],
      documentTitle: 'Комплектация заказа',
      ignoreElements: ['complect', 'check', 'description'],
      font_size: '10pt',
      maxWidth: '100%',
      onLoadingEnd() {
        emit('unmount_print');
      }
    });
  });
};
const childrenSord = async id => {
  try {
    state.specificationList = [];

    const result: any = await shipmentsStore.fetchAllShipmentsById(id);

    if (!result) return destroyModalF();
    shipmentsStore.setOneShipment(result);

    state.specificationList = result.product.listCbed
      .map(cbed => {
        return {
          ...cbed,
          quantity: cbed.quantity * result.kol,
          type: ActionEntityTypes.cbed
        };
      })
      .concat(
        result.product.listCbed.map(detal => {
          return {
            ...detal,
            quantity: detal.quantity * result.kol,
            type: ActionEntityTypes.detal
          };
        })
      );

    const ship_id_for_children = result.parent_id || result.id;

    const childrens = await shipmentsStore.fetchIncludesFolderSh({
      id: ship_id_for_children,
      includes: ['childrens']
    });
    if (childrens) {
      const child = childrens.childrens.filter(el => el.id != result.id);
      state.childrens = child;
    }
    const res = [result];
    state.childrens.push(res[0]);
  } catch (err) {
    console.error(err, 'shipments modal beforeCreateF');
  }
};
onMounted(async () => {
  if (props.shipments && props.shipments?.id)
    await childrenSord(props.shipments.id);

  if (state.getOneShipments?.productId) {
    const res = await productStore.getAllProductByIdLight(
      state.getOneShipments.productId
    );
    if (res) state.select_product = res;
  } else state.is_not_product = true;

  printInit();
});
</script>
