<template>
  <ModalRight
    v-bind="props"
    class="modal-need-shipments-to-sclad"
    width="1255px"
    :loader="state.loader"
    @unmount-close="unmountClose"
  >
    <template #title>Принадлежность</template>

    <template #default>
      <div class="modal-need-shipments-to-sclad__content">
        <div class="modal-need-shipments-to-sclad__label">
          <div class="modal-need-shipments-to-sclad__label-title">
            {{ type }}:
          </div>

          <div class="modal-need-shipments-to-sclad__label-value">
            {{ state.izd?.name || '-' }}
          </div>

          <YTooltip
            class="modal-need-shipments-to-sclad__tooltip"
            hint="Копировать"
            position="top-right"
          >
            <YIcon
              class="modal-need-shipments-to-sclad__copy"
              height="24"
              name="copy"
              width="24"
              @click="copyToClipboard(state.izd?.name)"
            />
          </YTooltip>
        </div>

        <div
          v-if="props.type !== IzdType.product"
          class="modal-need-shipments-to-sclad__label"
        >
          <div class="modal-need-shipments-to-sclad__label-title">
            Обозначение:
          </div>

          <div class="modal-need-shipments-to-sclad__label-value">
            {{ state.izd?.designation || '-' }}
          </div>

          <YTooltip
            class="modal-need-shipments-to-sclad__tooltip"
            hint="Копировать"
            position="top-right"
          >
            <YIcon
              class="modal-need-shipments-to-sclad__copy"
              height="24"
              name="copy"
              width="24"
              @click="copyToClipboard(state.izd?.designation)"
            />
          </YTooltip>
        </div>

        <div class="modal-need-shipments-to-sclad__block">
          <YTable class="modal-need-shipments-to-sclad__table">
            <template #head>
              <YHeadTableRow class="modal-need-shipments-to-sclad__head-row">
                <YTableTh
                  class="modal-need-shipments-to-sclad__th modal-need-shipments-to-sclad__th_number"
                  rowspan="2"
                >
                  №
                </YTableTh>

                <YTableTh
                  class="modal-need-shipments-to-sclad__th modal-need-shipments-to-sclad__th_popover"
                  rowspan="2"
                />

                <YTableTh
                  class="modal-need-shipments-to-sclad__th modal-need-shipments-to-sclad__th_type"
                  rowspan="2"
                >
                  Тип
                </YTableTh>

                <YTableTh
                  class="modal-need-shipments-to-sclad__th modal-need-shipments-to-sclad__th_designation"
                  rowspan="2"
                >
                  Обозначение
                </YTableTh>

                <YTableTh
                  class="modal-need-shipments-to-sclad__th modal-need-shipments-to-sclad__th_name"
                  rowspan="2"
                >
                  Наименование
                </YTableTh>

                <YTableTh
                  class="modal-need-shipments-to-sclad__th modal-need-shipments-to-sclad__th_count"
                  colspan="2"
                >
                  Кол-во
                </YTableTh>

                <YTableTh
                  class="modal-need-shipments-to-sclad__th modal-need-shipments-to-sclad__th_demand"
                  rowspan="2"
                >
                  Потребность на 1 шт
                </YTableTh>

                <YTableTh
                  class="modal-need-shipments-to-sclad__th modal-need-shipments-to-sclad__th_result"
                  rowspan="2"
                >
                  Итого по заказам склада
                </YTableTh>
              </YHeadTableRow>

              <YHeadTableRow class="modal-need-shipments-to-sclad__head-row">
                <YTableTh
                  class="modal-need-shipments-to-sclad__th modal-need-shipments-to-sclad__th_zp"
                >
                  ЗП
                </YTableTh>

                <YTableTh
                  class="modal-need-shipments-to-sclad__th modal-need-shipments-to-sclad__th_zs"
                >
                  ЗС
                </YTableTh>
              </YHeadTableRow>
            </template>

            <template #body>
              <YTableRow
                v-for="(item, inx) of state.parents"
                :key="inx"
                class="modal-need-shipments-to-sclad__row"
              >
                <!-- Номер -->
                <YTableTd class="modal-need-shipments-to-sclad__td center">
                  {{ inx + 1 }}
                </YTableTd>

                <!-- Действия -->
                <YTableTd
                  class="modal-need-shipments-to-sclad__td"
                  @click.stop="togglePopover(item.id, $event)"
                >
                  <div class="modal-need-shipments-to-sclad__wrapper">
                    <YPopover
                      class="modal-need-shipments-to-sclad__popover"
                      hint-teleport-to=".modal-need-shipment-to-sclad__hint-storage"
                      tooltip="Заказы"
                      :is-show="statePopover.popoverOpen[item.id]"
                      :options="item.popovers"
                      @click.stop="togglePopover(item.id, $event)"
                      @close="closePopover(item.id)"
                    />
                  </div>
                </YTableTd>

                <!-- Тип -->
                <YTableTd class="modal-need-shipments-to-sclad__td">
                  <YBadges
                    class="modal-need-shipments-to-sclad__badges"
                    type="contrast-blue"
                    disabled
                    :text="item.typeLabel"
                  />
                </YTableTd>

                <!-- Обозначение -->
                <YTableTd class="modal-need-shipments-to-sclad__td">
                  {{ item?.designation }}
                </YTableTd>

                <!-- Наименование -->
                <YTableTd class="modal-need-shipments-to-sclad__td">
                  {{ item.name }}
                </YTableTd>

                <!-- Заказ производства -->
                <YTableTd class="modal-need-shipments-to-sclad__td center">
                  {{ item.shipmentsCount }}
                </YTableTd>

                <!-- Заказ склада -->
                <YTableTd class="modal-need-shipments-to-sclad__td center">
                  {{ item.productionOrdered }}
                </YTableTd>

                <!-- Потредность на 1 шт -->
                <YTableTd class="modal-need-shipments-to-sclad__td center">
                  {{ item.needsForIzd }}
                </YTableTd>

                <!-- Итого по заказам склада -->
                <YTableTd class="modal-need-shipments-to-sclad__td center">
                  {{ item.needsForIzdSclad }}
                </YTableTd>
              </YTableRow>
            </template>
          </YTable>

          <div class="modal-need-shipments-to-sclad__info">
            Всего: {{ state.allNeedsCount }}
          </div>

          <div class="modal-need-shipment-to-sclad__hint-storage"></div>
        </div>

        <ModalShipmentsToIzed
          :id="state.selectedEntityId"
          :acess="props.acess"
          :data-testid="`ModalNeedShipmentsToSclad-ModalShipmentsToIzed${state.keyModal}`"
          :open="state.isShowOrders"
          :type="state.selectedEntityType"
          @unmount-close="unmountCloseModal"
        />
      </div>
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Дефицит сборочных единиц
 * [DiscoveryConditions]:
 * Кликнул на ячейку в колонке "Потребность по заказам склада"
 */

import { showMessage } from '@/utils/';
// import ModalCbed from '@/components/CbEd/ModalCbed.vue';
// import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';
// import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import { computed, reactive, watch } from 'vue';
import { useScladStore } from '@/stores/sclad';
import {
  IBelonginItem,
  IModalNeedShipmentsToScladProps
} from '@/components/Sclad/interfaces/interfaces';
import {
  IzdType,
  ModelCbed,
  ModelProduct,
  EntityTypes,
  ModelDetal
} from '@pksep/zod-shared';
// import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import ModalRight from '@/UI/ModalRight.vue';
import { copyToClipboard } from '@/utils/copy-to-clipboard';
import { IYModalEmit } from '@/UI/interfaces/interfaces';
import usePopover from '@/extensions/popover/use-popover';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';
import { useProductStore } from '@/stores/product';

const scladStore = useScladStore();
const productStore = useProductStore();
const { closePopover, togglePopover, state: statePopover } = usePopover();

const props = withDefaults(defineProps<IModalNeedShipmentsToScladProps>(), {});
const emit = defineEmits<IYModalEmit>();

const type = computed(() => {
  switch (props.type) {
    case IzdType.detal:
      return 'Деталь';

    case IzdType.product:
      return 'Изделие';

    case IzdType.material:
      return 'Материал';

    default:
      return 'Сборка';
  }
});

const state = reactive<{
  loader: boolean;
  parents: IBelonginItem[];
  izd: ModelCbed | ModelProduct | null;
  allNeedsCount: number;
  isShowOrders: boolean;
  keyModal: number;
  selectedEntityId: number | null;
  selectedEntityType: EntityTypes;
}>({
  loader: false,
  parents: [],
  izd: null,
  allNeedsCount: 0,
  isShowOrders: false,
  keyModal: 0,
  selectedEntityId: null,
  selectedEntityType: EntityTypes.detal
});

const unmountClose = (): void => {
  emit('unmount-close');
};

const unmountCloseModal = (): void => {
  state.isShowOrders = false;
  state.selectedEntityId = null;
  state.selectedEntityType = EntityTypes.detal;
};

const getCountForIzd = izd => {
  if (!izd.childrens?.length) {
    return 0;
  }

  for (const item of izd.childrens) {
    if (item.id === props.id) {
      return Number(item.quantity || 1);
    }
  }

  return 0;
};

const init = async (): Promise<void> => {
  if (!props.id || !props.type) return unmountClose();
  state.loader = true;

  const data = await scladStore.fetchNeedsByParents({
    type: props.type,
    id: props.id
  });
  if (!data) {
    showMessage('', 'Произошла ошибка', 'e');
    return;
  }

  if (IzdType.product === props.type) {
    state.izd = await productStore.getAllProductByIdLight(props.id);
  } else {
    state.izd = data.izd;
  }

  for (const item of data.products) {
    if (item.shipments_kolvo <= 0 && item.production_ordered <= 0) continue;

    const belonginItem = getItem(item, IzdType.product);
    state.parents.push(belonginItem);

    state.allNeedsCount += belonginItem.needsForIzdSclad;
  }

  for (const item of data.cbeds) {
    if (item.shipments_kolvo <= 0 && item.production_ordered <= 0) continue;

    const belonginItem = getItem(item, IzdType.cbed);
    state.parents.push(belonginItem);

    state.allNeedsCount += belonginItem.needsForIzdSclad;
  }

  for (const item of data.detals) {
    if (item.shipments_kolvo <= 0 && item.production_ordered <= 0) continue;

    const belonginItem = getItem(item, IzdType.detal);
    state.parents.push(belonginItem);

    state.allNeedsCount += belonginItem.needsForIzdSclad;
  }

  state.loader = false;
};

const getItem = (
  item: ModelProduct | ModelCbed | ModelDetal,
  type: IzdType
): IBelonginItem => {
  const needsForIzd = getCountForIzd(item);
  let typeLabel = 'Д';

  switch (type) {
    case IzdType.cbed:
      typeLabel = 'СБ';
      break;

    case IzdType.product:
      typeLabel = 'ИЗД';
      break;

    default:
      typeLabel = 'Д';
      break;
  }

  const popovers = [
    {
      value: 'Заказы',
      function: () => {
        state.selectedEntityId = item.id;
        state.selectedEntityType = EntityTypes[type];

        state.isShowOrders = true;
      }
    }
  ];
  return {
    needsForIzd: needsForIzd,
    needsForIzdSclad: needsForIzd * item.production_ordered,
    type,
    designation: item.designation,
    id: item.id,
    name: item.name,
    productionOrdered: item.production_ordered,
    shipmentsCount: item.shipments_kolvo,
    typeLabel,
    popovers
  };
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      await init();
    } else {
      state.parents = [];
      state.allNeedsCount = 0;
    }
  }
);
</script>

<style scoped>
.modal-need-shipments-to-sclad {
  color: var(--text-color);
}
.modal-need-shipments-to-sclad__content,
.modal-need-shipments-to-sclad__block {
  display: flex;
  flex-direction: column;
}

.modal-need-shipments-to-sclad__content {
  gap: 15px;
}

.modal-need-shipments-to-sclad__label {
  display: flex;
  gap: 10px;
}

.modal-need-shipments-to-sclad__label-title {
  color: var(--primary-color);
}

.modal-need-shipments-to-sclad__copy {
  cursor: pointer;
}

.modal-need-shipments-to-sclad__block {
  gap: 10px;
}

.modal-need-shipments-to-sclad__head-row:first-child
  th.modal-need-shipments-to-sclad__th[rowspan='2'] {
  border-bottom: 0.5px solid var(--border-color);
}

.modal-need-shipments-to-sclad__head-row:first-child {
  background-color: var(--border-color);
  border: 0.5px solid var(--border-color);
}
.modal-need-shipments-to-sclad__table {
  --border-radius: 11px;
}
.modal-need-shipments-to-sclad__row:last-child
  .modal-need-shipments-to-sclad__td:first-child {
  border-bottom-left-radius: var(--border-radius);
}

.modal-need-shipments-to-sclad__row:last-child
  .modal-need-shipments-to-sclad__td:last-child {
  border-bottom-right-radius: var(--border-radius);
}

.modal-need-shipments-to-sclad__head-row:nth-child(2) {
  color: var(--primary-color);
}

.modal-need-shipments-to-sclad__head-row:nth-child(2)
  th.modal-need-shipments-to-sclad__th {
  height: 50px;
}

th.modal-need-shipments-to-sclad__th {
  height: 30px;
  line-height: 100%;
}
.modal-need-shipments-to-sclad__th_number,
.modal-need-shipments-to-sclad__th_type {
  width: 70px;
}

.modal-need-shipments-to-sclad__th_popover {
  width: 28px;
}

.modal-need-shipments-to-sclad__th_designation {
  width: 190px;
}

.modal-need-shipments-to-sclad__th_name {
  width: 430px;
}

.modal-need-shipments-to-sclad__th_demand {
  width: 110px;
}

.modal-need-shipments-to-sclad__th_result {
  width: 130px;
}

.modal-need-shipments-to-sclad__th_zp,
.modal-need-shipments-to-sclad__th_zs {
  width: 80px;
}

.modal-need-shipments-to-sclad th.modal-need-shipments-to-sclad__th_zp {
  border-left: 0.5px solid var(--border-color);
}

.modal-need-shipments-to-sclad__td {
  --td-vertical-padding: 9px;
  hyphens: auto;
  overflow-wrap: anywhere;
}

.modal-need-shipments-to-sclad__wrapper {
  display: flex;
  justify-content: center;
}

.modal-need-shipments-to-sclad__info {
  color: var(--primary-color);
  font-weight: 700;
}

.modal-need-shipments-to-sclad .modal-need-shipments-to-sclad__tooltip {
  display: flex;
}
</style>
