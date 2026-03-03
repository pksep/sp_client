<template>
  <div
    :class="props.border_show ? '' + props.css : 'right-div-bfp ' + props.css"
    :data-testid="props.dataTestid"
  >
    <h3 data-testid="TableNode-title">
      {{ props.title ? props.title : 'Принадлежность' }}
    </h3>
    <div
      data-testid="TableNode-NodeItem"
      :class="
        props.border_show
          ? 'node_item' + props.css
          : 'block node_item' + props.css
      "
    >
      <h3
        v-if="props.izd.products && !props.no_show_izd"
        class="link_h3"
        data-testid="TableNode-ShowIzd"
        @click="state.showIzd = !state.showIzd"
      >
        Изделие: {{ props.izd.products.length }}
      </h3>
      <div
        v-if="state.showIzd"
        class="scroll-table table-fbp"
        data-testid="TableNode-IzdTableContainer"
      >
        <table data-testid="TableNode-izdTable">
          <thead data-testid="TableNode-izdTableHead">
            <tr data-testid="TableNode-izdTableHeadRow">
              <th data-testid="TableNode-izdTableHeadDesignation">
                Обозначение
              </th>
              <th data-testid="TableNode-izdTableHeadName">Наименование</th>
              <th
                v-if="props.type_izd"
                data-testid="TableNode-izdTableHeadQuantity"
              >
                Кол-во на 1 x Мин. Потребность
              </th>
            </tr>
          </thead>
          <tbody data-testid="TableNode-izdTableBody">
            <tr
              v-for="product in props.izd.products"
              :key="product"
              data-testid="TableNode-izdTableRow"
              :class="product.ban ? 'del_background td-row' : 'td-row'"
              @click="
                e =>
                  setProduct(product, (e.target as HTMLElement).parentElement)
              "
            >
              <td data-testid="TableNode-izdTableDesignation">
                {{ product?.designation || product?.articl }}
              </td>
              <td data-testid="TableNode-izdTableName">{{ product.name }}</td>
              <td
                v-if="props.type_izd"
                class="center"
                data-testid="TableNode-izdTableQuantity"
              >
                {{ kolvoForOne(product) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <h3
        v-if="(!props.no_show_cb && props.izd.cbeds) || props.izd.cbed"
        class="link_h3"
        data-testid="TableNode-showSB"
        @click="state.showSB = !state.showSB"
      >
        Сборочная единица:
        {{ props.izd.cbeds ? props.izd.cbeds.length : props.izd.cbed.length }}
      </h3>
      <div
        v-if="state.showSB"
        class="scroll-table table-fbp"
        data-testid="TableNode-sbTableContainer"
      >
        <table data-testid="TableNode-sbTable">
          <thead data-testid="TableNode-sbTableHead">
            <tr class="td-row" data-testid="TableNode-sbTableHeadRow">
              <th data-testid="TableNode-sbTableHeadDesignation">
                Обозначение
              </th>
              <th data-testid="TableNode-sbTableHeadName">Наименование</th>
              <th
                v-if="props.type_izd"
                class="center"
                data-testid="TableNode-sbTableHeadQuantity"
              >
                Кол-во на 1 x Мин. Потребность
              </th>
            </tr>
          </thead>
          <tbody data-testid="TableNode-sbTableBody">
            <tr
              v-for="cbed in props.izd.cbeds || props.izd.cbed"
              :key="cbed"
              data-testid="TableNode-sbTableRow"
              :class="cbed.ban ? 'del_background td-row' : 'td-row'"
              @click="
                e => setCbed(cbed, (e.target as HTMLElement).parentElement)
              "
            >
              <td data-testid="TableNode-sbTableDesignation">
                {{ cbed.articl || cbed.designation }}
              </td>
              <td data-testid="TableNode-sbTableName">{{ cbed.name }}</td>
              <td v-if="props.type_izd" data-testid="TableNode-sbTableQuantity">
                {{ kolvoForOne(cbed) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <h3
        v-if="izd.detals && !no_show_det"
        class="link_h3"
        data-testid="TableNode-showDetal"
        @click="state.showDetal = !state.showDetal"
      >
        Деталь: {{ props.izd.detals.length }}
      </h3>
      <div
        v-if="state.showDetal"
        class="scroll-table table-fbp"
        data-testid="TableNode-detalTableContainer"
      >
        <table data-testid="TableNode-detalTable">
          <thead data-testid="TableNode-detalTableHead">
            <tr class="td-row" data-testid="TableNode-detalTableHeadRow">
              <th data-testid="TableNode-detalTableHeadDesignation">
                Обозначение
              </th>
              <th data-testid="TableNode-detalTableHeadName">Наименование</th>
            </tr>
          </thead>
          <tbody data-testid="TableNode-detalTableBody">
            <tr
              v-for="detal in props.izd.detals"
              :key="detal"
              data-testid="TableNode-detalTableRow"
              :class="detal.ban ? 'del_background td-row' : 'td-row'"
              @click="
                e => setDetals(detal, (e.target as HTMLElement).parentElement)
              "
            >
              <td data-testid="TableNode-detalTableDesignation">
                {{ detal.designation }}
              </td>
              <td data-testid="TableNode-detalTableName">{{ detal.name }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <div class="btn-control" data-testid="TableNode-btnControl">
      <button class="btn-small" data-testid="TableNode-saveButton">
        Сохранить в виде отчета EXCEL
      </button>
    </div>
    <ModalDetal
      v-if="state.parametrs_detal"
      :id="state.parametrs_detal"
      :key="state.detalModalKey"
      :data-testid="`TableNode-ModalDetal${state.parametrs_detal}`"
    />
    <ModalCbed
      :id="state.parametrs_cbed"
      :data-testid="`TableNode-ModalCbed${state.parametrs_cbed}`"
      :open="state.isShowCbedModal"
    />
    <ModalProduct
      :id="state.parametrs_product"
      :data-testid="`TableNode-ModalProduct${state.parametrs_product}`"
      :open="state.isShowProductModal"
    />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { eSelectSpan } from '@pksep/zod-shared';
import { reactive } from 'vue';
import { defineAsyncComponent } from 'vue';
import { ITableNodeProps } from '@/components/Materials/interfaces/interfaces';

const ModalDetal = defineAsyncComponent(
  () => import('@/components/BaseDetal/ModalDetal')
);
const ModalCbed = defineAsyncComponent(
  () => import('@/components/CbEd/ModalCbed')
);
const ModalProduct = defineAsyncComponent(
  () => import('@/components/BaseProduct/ModalProduct')
);

const props = withDefaults(defineProps<ITableNodeProps>(), {
  no_show_cb: '',
  no_show_det: '',
  no_show_izd: '',
  border_show: false
});

const state = reactive({
  showIzd: false,
  showSB: false,
  showDetal: false,
  tr: null,
  detalModalKey: random(1, 999),
  parametrs_detal: null,
  isShowCbedModal: false,
  parametrs_cbed: null,
  parametrs_product: null,
  isShowProductModal: false
});

const setTr = e => {
  state.tr = eSelectSpan(state.tr, e);
};

const setDetals = (detal, e) => {
  setTr(e);
  state.parametrs_detal = detal.id;
  state.detalModalKey = random(1, 999);
};

const setCbed = (cbed, e) => {
  setTr(e);
  state.isShowCbedModal = false;
  state.parametrs_cbed = cbed.id;
};

const setProduct = (product, e) => {
  setTr(e);
  state.isShowProductModal = true;
  state.parametrs_product = product.id;
};

const kolvoForOne = izd => {
  try {
    let pars;
    let col;
    if (props.type_izd == 'detal') pars = izd.listDetal;

    if (!pars) return '-';

    for (const item of pars) {
      if (item.id == props.izd.id) col = Number(item.quantity);
    }

    return `${col}x${izd.min_remaining}=${col * izd.min_remaining}`;
  } catch (err) {
    console.error('Error pars JSON TableNode.vue');
  }
};
</script>
<style scoped>
.right-div-bfp {
  margin-left: 10px;
}
th {
  width: 350px;
}
.node_item {
  width: 400px;
  height: 700px;
}
.table-fbp {
  width: 100%;
  max-height: 250px;
  height: auto;
}
.full {
  width: 98%;
}
</style>
