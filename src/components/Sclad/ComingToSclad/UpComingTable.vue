<template>
  <YTableNew class="up-coming-table" :data-testid>
    <template #head>
      <YHeadTableRowNew class="up-coming-table__head-row">
        <YTableTh class="up-coming-table__th up-coming-table__th_designation">
          Обозначение
        </YTableTh>

        <YTableTh
          class="up-coming-table__th up-coming-table__th_name"
          :class="{
            'up-coming-table__th_name-assemble': isAssemble,
            'up-coming-table__th_name-metalloworking': isMetalloworking
          }"
        >
          Наименование
        </YTableTh>

        <YTableTh
          v-if="isProvider || isAssemble"
          class="up-coming-table__th up-coming-table__th_type"
          :class="{ 'up-coming-table__th_type-wide': isProvider }"
        >
          Тип
        </YTableTh>

        <YTableTh
          v-if="isProvider"
          class="up-coming-table__th up-coming-table__th_ez"
        >
          ЕИ
        </YTableTh>

        <YTableTh class="up-coming-table__th up-coming-table__th_count">
          Кол-во
        </YTableTh>

        <YTableTh
          v-if="isProvider"
          class="up-coming-table__th up-coming-table__th_note"
        >
          Примечание
        </YTableTh>

        <YTableTh
          v-if="isProvider"
          class="up-coming-table__th up-coming-table__th_sum"
        >
          Сумма
        </YTableTh>
      </YHeadTableRowNew>
    </template>

    <template #body>
      <YTableRowNew
        v-for="product in items"
        :key="product.id"
        class="up-coming-table__row"
        @dblclick="handleDblclick(product)"
      >
        <!-- Обозначение -->
        <YTableTd class="up-coming-table__td">
          {{ product.designation || '-' }}
        </YTableTd>

        <!-- Наименование -->
        <YTableTd class="up-coming-table__td">
          <div class="up-coming-table__name-wrapper">
            <div class="up-coming-table__name">
              {{ product.name }}
            </div>

            <div class="up-coming-table__icons">
              <AlertTriangle
                v-if="product.attention"
                :text="product.description"
              />

              <DiscontinuedIcon v-if="product.discontionued" />
            </div>
          </div>
        </YTableTd>

        <!-- Тип -->
        <YTableTd
          v-if="isProvider || isAssemble"
          class="up-coming-table__td up-coming-table__td_center"
        >
          <YBadges
            class="up-coming-table__badges"
            type="contrast-blue"
            disabled
            :text="
              $t(
                isAssemble
                  ? `entityType.${product.entity_type}`
                  : `recources.${product.entity_type}`
              )
            "
          />
        </YTableTd>

        <!-- ЕИ -->
        <YTableTd
          v-if="isProvider"
          class="up-coming-table__td up-coming-table__td_center"
        >
          {{
            product?.ez?.short_name
              ? $t(`unitDefignation.${product.ez.short_name}`)
              : 'шт'
          }}
        </YTableTd>

        <!-- Кол-во -->
        <YTableTd class="up-coming-table__td up-coming-table__td_center">
          {{ product.quantity }}
        </YTableTd>

        <!-- Примечание -->
        <YTableTd v-if="isProvider" class="up-coming-table__td">
          {{ product.description || '-' }}
        </YTableTd>

        <!-- Сумма -->
        <YTableTd
          v-if="isProvider"
          class="up-coming-table__td up-coming-table__td_center"
        >
          {{ product.sum }}
        </YTableTd>
      </YTableRowNew>

      <YTableRowNew
        v-if="isProvider"
        class="up-coming-table__row up-coming-table__row_total"
      >
        <YTableTd
          class="up-coming-table__td up-coming-table__td_center"
          colspan="7"
        >
          Общая сумма: {{ totalSum }}
        </YTableTd>
      </YTableRowNew>

      <Teleport to="body">
        <ModalDetal
          v-if="state.isShowDetalModal"
          :id="state.selectedId"
          @unmount="unmountCloseModal"
        />

        <ModalCbed
          :id="state.selectedId"
          :open="state.isShowCbedModal"
          @unmount="unmountCloseModal"
        />

        <ModalProduct
          :id="state.selectedId"
          :open="state.isShowProductModal"
          @unmount="unmountCloseModal"
        />

        <ModalMaterialInformation
          :id="state.selectedId"
          :open="state.isShowMatertialModal"
          @unmount-close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTableNew>
</template>

<script setup lang="ts">
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import { IUpComingTableProps } from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import {
  ModelWaybillProduct,
  PositionItemType,
  WaybilTypeComingEnums
} from '@pksep/zod-shared';
import { computed, reactive } from 'vue';

defineOptions({
  name: 'UpComingTable'
});

const props = withDefaults(defineProps<IUpComingTableProps>(), {
  type: WaybilTypeComingEnums.metal
});

const items = computed(() =>
  props.items.map(item => {
    const name =
      item?.cbed?.name ||
      item?.product?.name ||
      item?.detal?.name ||
      item?.tools?.name ||
      item?.instrument?.name ||
      item?.inventary?.name ||
      item?.equipment?.name ||
      item?.material?.name ||
      '';

    const designation =
      item?.cbed?.designation ||
      item?.product?.designation ||
      item?.detal?.designation ||
      '-';

    const attention =
      item?.detal?.attention ||
      item?.product?.attention ||
      item?.cbed?.attention ||
      item?.equipment?.attention ||
      item?.material?.attention ||
      false;

    const discontionued =
      item?.detal?.discontinued ||
      item?.product?.discontinued ||
      item?.cbed?.discontinued ||
      false;

    const description =
      item?.detal?.description ||
      item?.product?.description ||
      item?.cbed?.description ||
      item?.equipment?.description ||
      item?.material?.description ||
      item?.inventary?.description ||
      item?.tools?.description ||
      item?.instrument?.description ||
      '';

    return {
      ...item,
      name,
      designation,
      attention,
      discontionued,
      description
    };
  })
);

const totalSum = computed(() =>
  props.items.reduce((sum, item) => sum + item.sum, 0)
);

const isProvider = computed<boolean>(
  () => props.type === WaybilTypeComingEnums.provider
);
const isAssemble = computed<boolean>(
  () => props.type === WaybilTypeComingEnums.cbed
);
const isMetalloworking = computed<boolean>(
  () => props.type === WaybilTypeComingEnums.metal
);

const state = reactive<{
  isShowCbedModal: boolean;
  isShowProductModal: boolean;
  isShowDetalModal: boolean;
  isShowMatertialModal: boolean;
  selectedId: number | null;
}>({
  isShowCbedModal: false,
  isShowDetalModal: false,
  isShowProductModal: false,
  isShowMatertialModal: false,
  selectedId: null
});

/**
 * Закрытие модальных окон
 */
const unmountCloseModal = (): void => {
  state.isShowCbedModal = false;
  state.isShowDetalModal = false;
  state.isShowProductModal = false;
  state.isShowMatertialModal = false;
  state.selectedId = null;
};

/**
 * Открываем моадльное окно в зависимости от переданной сущности
 * @param {ModelWaybillProduct} product
 */

const handleDblclick = (product: ModelWaybillProduct): void => {
  switch (product.entity_type) {
    case PositionItemType.detal:
      if (product.detal_id) {
        state.selectedId = product.detal_id;
        state.isShowDetalModal = true;
      }
      break;

    case PositionItemType.cbed:
      if (product.cbed_id) {
        state.selectedId = product.cbed_id;
        state.isShowCbedModal = true;
      }
      break;

    case PositionItemType.product:
      if (product.product_id) {
        state.selectedId = product.product_id;
        state.isShowProductModal = true;
      }
      break;

    case PositionItemType.material:
      if (product.material_id) {
        state.selectedId = product.material_id;
        state.isShowMatertialModal = true;
      }
      break;

    default:
      state.selectedId = null;
      break;
  }
};
</script>

<style scoped>
.up-coming-table {
  color: var(--text-color);
}

.up-coming-table__th {
  height: 66px;
}

.up-coming-table__row_total {
  position: sticky;
  bottom: 0;
  background-color: var(--white);
}
.up-coming-table__th,
.up-coming-table__td {
  hyphens: auto;
}

.up-coming-table__td {
  --td-vertical-padding: 10.5px;
  overflow-wrap: anywhere;
}

.up-coming-table:has(.up-coming-table__badges) .up-coming-table__td {
  --td-vertical-padding: 9px;
}

.up-coming-table__td_center {
  text-align: center;
}

.up-coming-table__th_designation {
  width: 170px;
}

.up-coming-table__th_name {
  width: 308px;
}

.up-coming-table__th_name-assemble {
  width: 843px;
}

.up-coming-table__th_name-metalloworking {
  width: 910px;
}

.up-coming-table__th_ez {
  width: 110px;
}
.up-coming-table__th_sum {
  width: 90px;
}

.up-coming-table__th_type {
  width: 70px;
  max-width: 115px;
}

.up-coming-table__th_type-wide {
  width: 115px;
}

.up-coming-table__th_count {
  width: 110px;
}

.up-coming-table__th_note {
  width: 290px;
}

.up-coming-table__name-wrapper {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 5px;
}

.up-coming-table__name {
}

.up-coming-table__icons {
  display: flex;
}
</style>
