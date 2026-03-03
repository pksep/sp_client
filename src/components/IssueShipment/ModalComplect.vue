<template>
  <ModalRight v-bind="props" width="758px" @close="closeModal">
    <template #title
      >Комплектация заказа {{ props.shipments?.number_order }}</template
    >
    <div id="komplect">
      <div :data-testid="props.dataTestid">
        <div v-if="state.komplect.length">
          <YTable data-testid="ModalKomplect-Komplect-Table">
            <template #colspan>
              <col style="width: 50px" />
              <col style="width: 115px" />
              <col style="width: 300px" />
              <col />
            </template>
            <template #head>
              <YHeadTableRowNew data-testid="ModalKomplect-TableHead-Row">
                <YTableTh data-testid="ModalKomplect-TableHead-Number"
                  >№</YTableTh
                >
                <YTableTh
                  v-if="props.change_complect || props.is_change_komplit"
                  data-testid="ModalKomplect-TableHead-Action"
                >
                  <unicon
                    data-testid="ModalKomplect-TableHead-ActionIcon"
                    fill="#ee0942d0"
                    name="glass-tea"
                    width="20"
                  />
                </YTableTh>
                <YTableTh data-testid="ModalKomplect-TableHead-Designation">
                  Обозначение
                </YTableTh>
                <YTableTh data-testid="ModalKomplect-TableHead-Name"
                  >Наименование</YTableTh
                >
                <YTableTh data-testid="ModalKomplect-TableHead-Quantity"
                  >Кол-во</YTableTh
                >
              </YHeadTableRowNew>
            </template>
            <template #body>
              <YTableRowNew
                v-for="(izd, inx) of state.komplect"
                :key="izd.id"
                class="td-row"
                :data-testid="`ModalKomplect-TableBody-row-${izd.id}`"
              >
                <YTableTd
                  class="center"
                  :data-testid="`ModalKomplect-TableBody-row-number-${izd.id}`"
                >
                  {{ inx + 1 }}
                </YTableTd>
                <YTableTd
                  v-if="props.change_complect || props.is_change_komplit"
                  :data-testid="`ModalKomplect-TableBody-row-action-${izd.id}`"
                >
                  <div
                    class="center_block checkbox_parent"
                    data-testid="ModalKomplect-TableBody-RowActionCheckbox"
                    style="border: none; border-bottom: 1px solid #e4e4e4ce"
                  >
                    <p
                      class="checkbox_block_del"
                      :data-testid="`ModalKomplect-TableBody-RowActionCheckboxDelete${izd.id}`"
                      @click="delitComplect(izd)"
                    ></p>
                  </div>
                </YTableTd>
                <YTableTd
                  style="width: 10%"
                  :data-testid="`ModalKomplect-TableBody-row-Designation${izd.id}`"
                  @click="openModal(izd.id, izd.type)"
                >
                  {{ izd.designation }}
                </YTableTd>
                <YTableTd
                  style="width: 99%"
                  :data-testid="`ModalKomplect-TableBody-RowName${izd.id}`"
                  @click="openModal(izd.id, izd.type)"
                >
                  {{ izd.name }}
                  <AlertTriangle
                    v-if="izd?.attention"
                    :text="izd?.description"
                  />
                  <DiscontinuedIcon v-if="izd.discontinued" />
                </YTableTd>
                <YTableTd
                  class="center"
                  :data-testid="`ModalKomplect-TableBody-RowQuantity${izd.id}`"
                >
                  <input
                    v-if="props.change_complect || props.is_change_komplit"
                    v-model="izd.quantity"
                    min="1"
                    style="width: 35px"
                    type="number"
                    :data-testid="`ModalKomplect-TableBody-RowQuantityInput${izd.id}`"
                    @change="e => changeKolIzd(inx, e.target)"
                  />
                  <span
                    v-else
                    :data-testid="`ModalKomplect-TableBody-RowQuantitySpan${izd.id}`"
                    >{{ izd.quantity }}</span
                  >
                </YTableTd>
              </YTableRowNew>
            </template>
          </YTable>

          <div class="btn-control" data-testid="ModalKomplect-Button-Control">
            <YButton
              class="no-print"
              data-testid="ModalKomplect-Button-Print"
              size="small"
              @click="printComplit"
            >
              <template v-slot:left-icon>
                <YIcon height="16" name="printer" width="16" />
              </template>
              Печать
            </YButton>
          </div>
        </div>
        <strong v-else data-testid="ModalKomplect-NoCompletation"
          >Комплектация отсутствует</strong
        >
      </div>
    </div>
    <ModalDetal
      v-if="state.parametrsDetal"
      :id="state.parametrsDetal"
      :key="state.detalModalKey"
      :data-testid="`ModalKomplect-Modal-Detal${state.parametrsDetal}`"
    />
    <ModalCbed
      :id="state.parametrsCbed"
      :data-testid="`ModalKomplect-Modal-Cbed${state.parametrsCbed}`"
      :open="state.isShowCbedModal"
    />
  </ModalRight>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /assembly Сборка далее модальное окно ShipmentsModal
 * [DiscoveryConditions]:
 * Кликнул на ячейку "иконка крестик" в колонке Комплектация/особенности заказа
 */

import { random } from 'lodash';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import { computed, reactive, watchEffect } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { IModalKomplectProps } from '@/components/IssueShipment/interfaces/interfaces';
import { useShipmentStore } from '@/stores/shipments';
import { IzdType, organiseListToFormat } from '@pksep/zod-shared';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import ModalRight from '@/UI/ModalRight.vue';
import print from 'print-js';
import AlertTriangle from '@/UI/AlertTriangle.vue';

const authStore = useAuthStore();
const shipmentStore = useShipmentStore();

const emit = defineEmits(['close']);
const props = withDefaults(defineProps<IModalKomplectProps>(), {});

const state = reactive({
  komplect: [],
  parametrsCbed: null,
  isShowCbedModal: false,
  parametrsDetal: null,
  detalModalKey: random(1, 999),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('issueShipments', 'changeEverything')
  )
});

const printComplit = () => {
  print({
    printable: 'komplect',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Комплектация заказа',
    font_size: '10pt',
    maxWidth: '100%'
  });
};

const openModal = (id, type) => {
  if (type === IzdType.cbed) {
    if (id) {
      state.parametrsCbed = id;
      state.isShowCbedModal = true;
    }
  }
  if (type === IzdType.detal) {
    if (id) {
      state.parametrsDetal = id;
      state.detalModalKey = random(1, 999);
    }
  }
};

const delitComplect = entity => {
  state.komplect =
    state.komplect ||
    [].filter(el => el.entity.id != entity.entity.id && el.type == entity.type);
};

const changeKolIzd = (inx, el) => {
  state.komplect[inx].kol = Number(el.value);
};

const closeModal = () => {
  emit('close');
};

watchEffect(async () => {
  if (!props.shipmentId) {
    closeModal();
    return;
  }
  const result: any = await shipmentStore.fetchAllShipmentsById(
    props.shipmentId
  );

  if (props.change_complect) return (state.komplect = props.change_complect);

  try {
    state.komplect = organiseListToFormat({
      quantity: result.kol,
      listCbed: result.product?.listCbed || [],
      listDetal: result.product?.listDetal || []
    });
  } catch (e) {
    console.error(e);
    return closeModal();
  }
});
</script>

<style scoped>
textarea {
  height: 130px;
  width: 99%;
}

.btn-control > .no-print {
  margin-right: 0;
}
</style>
