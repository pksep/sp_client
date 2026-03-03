<template>
  <section class="accessory" :data-testid="props.dataTestid">
    <h3 class="accessory__headings" :data-testid="`${props.dataTestid}-Title`">
      Принадлежность
    </h3>
    <template
      v-for="(accessory, inx) of state.infoAccessories"
      :key="accessory.name"
    >
      <YAccordion
        v-if="accessory.entries?.length"
        :data-testid="`${props.dataTestid}-Accordion${inx}`"
      >
        <template v-slot:summary>
          {{ accessory.name }} ({{ accessory.entries?.length }})
        </template>
        <div
          class="accessory__tables"
          :data-testid="`${props.dataTestid}-Accordion${inx}-TableWrapper`"
        >
          <div
            class="table-yui-kit__border"
            :data-testid="`${props.dataTestid}-Accordion${inx}-TableBorder`"
          >
            <table
              class="table-yui-kit"
              :data-testid="`${props.dataTestid}-Accordion${inx}-Table`"
            >
              <thead :data-testid="`${props.dataTestid}-Table-Thead`">
                <tr
                  class="table-yui-kit__tr"
                  :data-testid="`${props.dataTestid}-Thead-TableRow`"
                >
                  <th
                    class="table-yui-kit__th table-yui-kit__th-number"
                    :data-testid="`${props.dataTestid}-Thead-Number`"
                  >
                    №
                  </th>
                  <template
                    v-for="(column, inx) of accessory.tableColumns"
                    :key="column.title"
                  >
                    <th
                      v-if="column.title !== '№'"
                      class="table-yui-kit__th"
                      :data-testid="`${props.dataTestid}-Thead-Cell${inx}`"
                    >
                      {{ column.title }}
                    </th>
                  </template>
                </tr>
              </thead>
              <tbody :data-testid="`${props.dataTestid}-Tbody`">
                <tr
                  v-for="(product, index) in accessory.entries"
                  :key="product.id"
                  class="table-yui-kit__tr"
                  :data-testid="`${props.dataTestid}-Tbody-TableRow`"
                  @click="
                    e =>
                      accessory.hasOwnProperty('clickFn')
                        ? accessory.clickFn(e, product)
                        : null
                  "
                >
                  <td
                    class="table-yui-kit__td"
                    :data-testid="`${props.dataTestid}-Tbody-Number`"
                  >
                    {{ index + 1 }}
                  </td>
                  <template
                    v-for="(column, i) in accessory.tableColumns"
                    :key="column.title"
                  >
                    <td
                      v-if="column.data != 'date_shipments'"
                      class="table-yui-kit__td"
                      :data-testid="`${props.dataTestid}-Tbody-Cell${index}`"
                    >
                      {{ product[column.data] }}
                      <AlertTriangle
                        v-if="
                          i === accessory.tableColumns.length - 1 &&
                          product?.attention
                        "
                        :text="product?.description"
                      />

                      <DiscontinuedIcon
                        v-if="
                          i === accessory.tableColumns.length - 1 &&
                          product.discontinued
                        "
                      />
                    </td>
                    <td
                      v-else
                      class="table-yui-kit__td"
                      :data-testid="`${props.dataTestid}-Tbody-Cell${index}`"
                    >
                      {{ getLocalDate(product[column.data], '-') }}
                    </td>
                  </template>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </YAccordion>
    </template>
  </section>
  <ModalDetal
    :id="state.parametrs.detal"
    :data-testid="`${props.dataTestid}-ModalDetal`"
    :open="state.show.detal"
    @unmount="closeModal(ActionEntityTypes.detal)"
  />
  <ModalEquipment
    :id="state.parametrs.equipment"
    :data-testid="`${props.dataTestid}-ModalEquipment`"
    :open="state.show.equipment"
    @unmount-close="closeModal(ActionEntityTypes.equipment)"
  />
  <ModalCompany
    :id="state.parametrs.company"
    :data-testid="`${props.dataTestid}-ModalProvider`"
    :open="state.show.company"
    @close="closeModal(ActionEntityTypes.company)"
  />
  <ModalCbed
    :id="state.parametrs.cbed"
    :data-testid="`${props.dataTestid}-ModalCbed`"
    :open="state.show.cbed"
    @unmount="closeModal(ActionEntityTypes.cbed)"
  />
  <ModalProduct
    :id="state.parametrs.product"
    :data-testid="`${props.dataTestid}-ModalProduct`"
    :open="state.show.product"
    @unmount="closeModal(ActionEntityTypes.product)"
  />
  <ModalMaterialInformation
    :id="state.parametrs.material"
    :data-testid="`${props.dataTestid}-ModalMaterial`"
    :open="state.show.material"
    @unmount-close="closeModal(ActionEntityTypes.material)"
  />
  <ModalInstrumentInformation
    :id="state.parametrs.instrument"
    :data-testid="`${props.dataTestid}-ModalEquipment`"
    :open="state.show.instrument"
    @unmount-close="closeModal(ActionEntityTypes.instrument)"
  />
  <ModalInventaryInformation
    :id="state.parametrs.inventary"
    :data-testid="`${props.dataTestid}-ModalEquipment`"
    :open="state.show.inventary"
    @unmount-close="closeModal(ActionEntityTypes.inventary)"
  />
</template>

<script setup lang="ts">
import { onMounted, reactive, watch } from 'vue';
import {
  ActionEntityTypes,
  eSelectSpan,
  ModelCbed,
  ModelDetal,
  ModelEquipment,
  ModelInstrument,
  ModelInventary,
  ModelMaterial,
  ModelProduct,
  type ModelCompany
} from '@pksep/zod-shared';
import { useSpecificationStore } from '@/stores/specification';
import { useAccessories } from '@/extensions/items/use-info-accessories';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalEquipment from '@/components/Equipment/ModalInformation.vue';
import ModalCompany from '@/components/Company/ModalCompany.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import ModalInstrumentInformation from '@/components/Instrument/ModalInstrumentInformation.vue';
import ModalInventaryInformation from '@/components/Inventary/ModalInformation.vue';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import type { IAccessoryProps } from './interface/interface';
import { getLocalDate } from '@/utils/date/date-to-locale';

const specificationStore = useSpecificationStore();

const props = withDefaults(defineProps<IAccessoryProps>(), {
  dataTestid: 'Accessory'
});

const state = reactive({
  tr: null,
  parametrs: {
    detal: null,
    product: null,
    cbed: null,
    equipment: null,
    instrument: null,
    company: null,
    material: null,
    inventary: null
  },
  show: {
    inventary: false,
    instrument: false,
    equipment: false,
    detal: false,
    material: false,
    cbed: false,
    product: false,
    company: false,
    provider: false
  },
  isShowCbedModal: false,
  isShowProductModal: false,
  infoAccessories: useAccessories({
    entries: props.items,
    functions: {
      products: (e, product) => setProducts(product, e),
      cbeds: (e, cbed) => setCbeds(cbed, e),
      equipments: (e, equipment) => setEq(equipment, e),
      providers: (e, provider) => setProvider(e, provider),
      materials: (e, material) => setMaterial(material, e),
      detals: (e, detal) => setDetals(detal, e),
      instrument: (e, instrument) => setInstrument(instrument, e),
      inventary: (e, inventary) => setInventary(inventary, e),
      tr: e => setTr(e)
    }
  })
});

const setTr = (e: HTMLElement): void => {
  state.tr = eSelectSpan(state.tr, e, 'active');
};

const setDetals = (detal: ModelDetal, e: HTMLElement): void => {
  setTr(e);
  state.show.detal = true;
  state.parametrs.detal = detal.id;
};

const setEq = (eq: ModelEquipment, e: HTMLElement): void => {
  setTr(e);
  state.show.equipment = true;
  state.parametrs.equipment = eq.id;
};

const setProvider = (e: HTMLElement, company: ModelCompany): void => {
  setTr(e);
  state.show.company = true;
  state.parametrs.company = company.id;
};

const setProducts = (product: ModelProduct, e: HTMLElement): void => {
  setTr(e);
  state.show.product = true;
  state.parametrs.product = product.id;
};

const setCbeds = (cbed: ModelCbed, e: HTMLElement): void => {
  setTr(e);
  state.show.cbed = true;
  state.parametrs.cbed = cbed.id;
};

const setMaterial = (mat: ModelMaterial, e: HTMLElement): void => {
  setTr(e);
  state.show.material = true;
  state.parametrs.material = mat.id;
};

const setInstrument = (instr: ModelInstrument, e: HTMLElement): void => {
  setTr(e);
  state.show.instrument = true;
  state.parametrs.instrument = instr.id;
};

const setInventary = (inv: ModelInventary, e: HTMLElement): void => {
  setTr(e);
  state.show.inventary = true;
  state.parametrs.inventary = inv.id;
};

watch(
  () => props.items,
  value => {
    state.infoAccessories = useAccessories({
      entries: value,
      functions: {
        products: (e, product) => setProducts(product, e),
        cbeds: (e, cbed) => setCbeds(cbed, e),
        equipments: (e, equipment) => setEq(equipment, e),
        providers: (e, provider) => setProvider(provider, e),
        detals: (e, detal) => setDetals(detal, e),
        materials: (e, material) => setMaterial(material, e),
        instrument: (e, instrument) => setInstrument(instrument, e),
        inventary: (e, inventary) => setInventary(inventary, e),
        tr: e => setTr(e)
      }
    });
  },
  { deep: true }
);

const closeModal = (entityType: ActionEntityTypes): void => {
  state.show[entityType] = false;
  state.parametrs[entityType] = null;
};

onMounted(async () => {
  const cbedIds = state.infoAccessories[1]?.entries?.map(item => item.id) || [];
  const detalIds =
    state.infoAccessories[2]?.entries?.map(item => item.id) || [];
  if (cbedIds.length || detalIds.length) {
    const attributes = await specificationStore.getAttributesFromIds({
      cbedIds,
      detalIds,
      materialIds: [],
      attributes: [
        'id',
        'discontinued',
        'name',
        'attention',
        'description',
        'designation'
      ]
    });

    if (cbedIds.length) {
      state.infoAccessories[1].entries = attributes.cbeds.slice(0);
    }

    if (detalIds.length) {
      state.infoAccessories[2].entries = attributes.detals.slice(0);
    }
  }
});
</script>

<style scoped>
.accessory {
  display: grid;
  gap: 10px;
}

.accessory__tables {
  overflow: hidden;
  height: auto;
  margin-top: 5px;
  margin-left: 0;
  margin-bottom: 0;
  & th {
    width: 200em;
  }
  & .table-yui-kit__th-number {
    width: 15%;
  }
}

.accessory__headings {
  font-size: 20px;
  margin-top: 0px;
  margin-bottom: 5px;
}

table.table-yui-kit {
  --background: white;
  margin: 0;
  border: none;
  table-layout: fixed;
  font-size: 14px;
}

div.table-yui-kit__border {
  margin-bottom: 0;
  margin-left: 15px;
  margin-right: 15px;
}

td.table-yui-kit__td:not(:first-child) {
  text-align: left;
}

table.table-yui-kit tr.table-yui-kit__tr {
  &:hover,
  &.active {
    cursor: pointer;
    color: black;
    background-color: var(--primary-hover-light-color) !important;
    --background: var(--primary-hover-light-color) !important;
  }
}

table.table-yui-kit thead tr.table-yui-kit__tr {
  &:hover,
  &.active {
    background-color: white !important;
  }
}

table.table-yui-kit td.table-yui-kit__td {
  color: black;
}

table.table-yui-kit th.table-yui-kit__th {
  color: black;
  font-size: 14px;
  padding: 11px 8px;
}

.table-yui-kit__td-left {
  text-align: left;
}

button.button-yui-kit {
  font-size: 14px;
  padding: 11.5px 13px;
  gap: 10px;
}
</style>
