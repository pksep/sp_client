<template>
  <BasePage class="deficit-material" data-testid="DeficitMaterial">
    <template #title> Дефицит материалов </template>

    <template #default>
      <div
        class="deficit-material__content"
        data-testid="DeficitMaterial-Content"
      >
        <div
          class="deficit-material__body"
          data-testid="DeficitMaterial-Content-Body"
        >
          <OrderFilter
            class="deficit-material__order"
            data-testid="DeficitMaterial-Content-Body-OrderFilter"
            :access-type-entity="[OrderTypeEnum.buyer]"
            :selected-ids="staticOrderIds"
            :subtype-entity="[IzdType.material]"
            :type-entity="stateTable.selectedTypeOrder"
            @unmount-select="unmountSelectOrderFilter"
            @unmount-type="unmountChangeTypeOrderFilter"
          />

          <div
            class="deficit-material__filters"
            data-testid="DeficitMaterial-Content-Body-Filters"
          >
            <YFilterTag
              class="deficit-material__filter deficit-material__filter_status"
              data-testid="DeficitMaterial-Content-Body-Filters-Status"
              :multiply="false"
              :options="stateTable.statusWorkings"
              :selected-values="[stateTable.selectedStatusWorking]"
              :title="`${$t('deficit.izd.filters.titles.status')}:`"
              @change="unmountChangeStatusWorking"
            />

            <YFilterTag
              class="deficit-material__filter deficit-material__filter_deficit"
              data-testid="DeficitMaterial-Content-Body-Filters-Deficit"
              :multiply="false"
              :options="stateTable.enumDeficit"
              :selected-values="[stateTable.selectedEnumDeficit]"
              :title="`${$t('deficit.izd.filters.titles.deficit')}:`"
              @change="unmountChangeEnumDeficit"
            />
          </div>

          <div
            class="deficit-material__main"
            data-testid="DeficitMaterial-Content-Body-Main"
          >
            <div
              class="deficit-material__type-filter"
              data-testid="DeficitMaterial-Content-Body-Main-TypeFilter"
            >
              <div
                class="deficit-material__recources-label"
                data-testid="DeficitMaterial-Content-Body-Main-TypeFilter-Label"
              >
                Выбор типа и подтипа
              </div>

              <RecourcesRepresintation
                class="deficit-material__recources"
                data-testid="DeficitMaterial-Content-Body-Main-TypeFilter-Recources"
                type="contrast"
                :is-show-entity="false"
                :selected-subtype="subtypeEntityLabel"
                :selected-subtype-id="stateTable.entitySubtypeId"
                :selected-type="typeEntityLabel"
                :selected-type-id="stateTable.entityTypeId"
                :switches-type="[EnumEntityDeliveryItem.material]"
                @unmount-change-entity-subtype="unmountChangeEntitySubType"
                @unmount-change-entity-type="unmountChangeEntityType"
                @unmount-select-subtype="unmountSelectEntitySubtype"
                @unmount-select-type="unmountSelectEntityType"
              />
            </div>

            <div
              class="deficit-material__table-wrapper"
              data-testid="DeficitMaterial-Content-Body-Main-TableWrapper"
            >
              <DeficitMaterialTable
                class="deficit-material__table"
                data-testid="DeficitMaterial-Content-Body-Main-TableWrapper-Table"
                :items="stateTable.items"
                :search-value="stateTable.searchValue"
                @unmount-scroll="callPagination"
                @unmount-search="unmountSearch"
                @unmount-select="unmountSelectItems"
              />
            </div>
          </div>
        </div>

        <YButton
          class="deficit-material__button"
          data-testid="DeficitMaterial-Content-Button-IntoProduction"
          size="small"
          :disabled="isDisabledToCreateOrder"
          @click="handleClickOnCreateOrder"
        >
          <template #left-icon>
            <YIcon
              class="deficit-material__icon"
              data-testid="DeficitMaterial-Content-Button-IntoProduction-Icon"
              height="16"
              name="plus"
              width="16"
            />
          </template>

          <template #default> Создать заказ </template>
        </YButton>
      </div>

      <ModalAddProviderOrderSupply
        data-testid="DeficitMaterial-ModalAddProviderOrderSupply"
        :open="state.isShowOrderSupply"
        :selected-items="state.selectedOriginItems"
        @unmount-close="unmountCloseModal"
        @unmount-create="unmountCreateDelivery"
      />

      <Loader v-if="state.loader" />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive } from 'vue';
import useDeficitMaterialTable from '@/components/Sclad/DeficitMaterial/extension/use-deficit-material-table';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import RecourcesRepresintation from '@/components/Recources/RecourcesRepresintation.vue';
import DeficitMaterialTable from '@/components/Sclad/DeficitMaterial/DeficitMaterialTable.vue';
import {
  enumDeficit,
  EnumEntityDeliveryItem,
  IzdType,
  ModelDeliveries,
  OrderTypeEnum,
  PromisePoolService,
  statusWorkingsDeficit
} from '@pksep/zod-shared';
import ModalAddProviderOrderSupply from '@/components/Sclad/OrderSuppliers/ModalAddProviderOrderSupply.vue';
import { IDeficitMaterialItem } from '@/components/Sclad/DeficitMaterial/interfaces/interfaces';
import { TRecourceEntity } from '@/components/Recources/interface/interface';
import useMaterials from '@/api/materials';

defineOptions({
  name: 'DeficitMaterial'
});

const { fetchMaterialById } = useMaterials();

const props = defineProps<{
  q?: string;
  sTypeEntity?: EnumEntityDeliveryItem;
  sSubtypeEntity?: string;
  statusWorking?: statusWorkingsDeficit;
  statusDeficit?: enumDeficit;
  ordersIds?: string[];
  orderType?: OrderTypeEnum;
  entityTypeId?: string;
  entitySubtypeId?: string;
}>();

const {
  unmountSearch,
  callPagination,
  state: stateTable,
  staticOrderIds,
  fetchMaterials,
  subtypeEntityLabel,
  typeEntityLabel,
  getTableMaterialDeficitItem,
  unmountChangeStatusWorking,
  unmountChangeEnumDeficit,
  unmountChangeEntityType,
  unmountChangeEntitySubType,
  unmountSelectOrderFilter,
  unmountChangeTypeOrderFilter,
  unmountSelectEntitySubtype,
  unmountSelectEntityType
} = useDeficitMaterialTable({
  decorators: {
    fetch: calle => {
      return async (...args) => {
        try {
          state.loader = true;

          return await calle(...args);
        } finally {
          state.loader = false;
        }
      };
    }
  },
  filters: {
    searchValue: props.q,
    selectedEntityType: props.sTypeEntity,
    selectedEntitySubType: props.sSubtypeEntity
      ? +props.sSubtypeEntity
      : undefined,
    selectedStatusWorking: props.statusWorking,
    selectedEnumDeficit: props.statusDeficit,
    selectedOrderIds: props.ordersIds
      ? Array.isArray(props.ordersIds)
        ? props.ordersIds.map(order => Number(order))
        : [Number(props.ordersIds)]
      : undefined,
    selectedTypeOrder: props.orderType,
    entityTypeId: +props.entityTypeId,
    entitySubtypeId: +props.entitySubtypeId
  }
});

const state = reactive<{
  loader: boolean;
  isShowOrderSupply: boolean;
  selectedItems: IDeficitMaterialItem[];
  selectedOriginItems: (TRecourceEntity & { myQuantity?: number })[];
}>({
  loader: false,
  isShowOrderSupply: false,
  selectedItems: [],
  selectedOriginItems: []
});

const isDisabledToCreateOrder = computed(
  () => state.selectedItems.length === 0
);

/**
 * Обрабатывает закрытие модальных окон
 */
const unmountCloseModal = (): void => {
  state.isShowOrderSupply = false;
};

/**
 * Обрабатывает выбор элементов из таблицы
 *
 * Записывает форматированные данные в массив,
 * записывает оригинальные данные с сервера в массим, добавляя количество
 * @param items
 */
const unmountSelectItems = (items: IDeficitMaterialItem[]): void => {
  const ids = items.map(item => item.id);

  state.selectedItems = items;
  state.selectedOriginItems = stateTable.originItems.filter(item =>
    ids.includes(item.id)
  );

  // Выбираем оригинальные данные из TRecourceEntity и добавляем к нему myQyuantity
  state.selectedOriginItems = state.selectedOriginItems.map(item => {
    const formatedItem = state.selectedItems.find(i => i.id === item.id);

    if (formatedItem) {
      const baseMeasurementId =
        formatedItem.originUnits.find(unit => unit.isBase)?.unitTypeId || 1;

      const unitItem = formatedItem.unitItems.find(
        unit => unit.measurementId === baseMeasurementId
      );

      return {
        ...item,
        myQuantity: unitItem ? unitItem.myQuantity : 0
      };
    }
  });
};

/**
 * Обрабатывает создание заказа
 *
 * Получает оригинальные данные элементов из таблицы и делает перерасчет значений
 * @param deliver
 */
const unmountCreateDelivery = (deliver: ModelDeliveries): void => {
  // Очередь в 10 одновременных выполнений
  const pool = new PromisePoolService(10);
  const promises = [];

  const deliveryPositionList = deliver.delivery_position_list;

  for (const deliveryPosition of deliveryPositionList) {
    // Находим ModelMaterial
    const loadedOriginItem = stateTable.originItems.find(
      item => item.id === deliveryPosition.entityId
    );

    // Находим форматированные данные для таблицы
    const loadedItem = stateTable.items.find(
      item => item.id === deliveryPosition.entityId
    );

    // Проверка на пустоту
    if (!loadedOriginItem || !loadedItem) continue;

    const promiseFunc = async (): Promise<void> => {
      // Для каждой позиции подгружаем новый ModelMaterial
      const material = await fetchMaterialById(loadedOriginItem.id);

      if (!material) return;

      // Совмещаем данные из запроса на получения материала с данными из запроса на пагинацию
      // т.к. в пагинации есть доп поля
      const mergedMaterial = {
        ...loadedOriginItem,
        ...material
      };

      // Форматируем данные на основе новых значений
      const formatedItem = getTableMaterialDeficitItem(mergedMaterial);

      // Заменяем старый элемент новым
      Object.assign(loadedItem, formatedItem);
    };

    // Добавляем функция в очередь
    promises.push(promiseFunc);
  }

  // Запускаем выполнение функций из очереди
  pool.runTasks(promises);
};

/**
 * Обрабатывает клик на кнопку "Создать заказ"
 *
 * Открывает модальное окно заказа у поставщика
 */
const handleClickOnCreateOrder = (): void => {
  state.isShowOrderSupply = true;
};

const reset = (): void => {
  state.selectedItems = [];
  state.selectedOriginItems = [];
};

onMounted(() => {
  fetchMaterials();
});

onUnmounted(() => {
  reset();
});
</script>

<style scoped>
.deficit-material__content {
  --horizontal-gap: 10px;

  display: flex;
  flex-direction: column;
  gap: 15px;
}

.deficit-material__body {
  display: grid;

  gap: 15px var(--horizontal-gap, 10px);

  grid-template-columns: 380px auto;
  grid-template-rows: 44px calc(100vh - 273px);

  grid-template-areas:
    'order filter'
    'table table';
}

.deficit-material:has(.order-filter_open) .deficit-material__body {
  grid-template-areas:
    'order filter'
    'order table';
}

.deficit-material__order {
  grid-area: order;
  --order-filter-table-height: calc(100vh - 326px);
}

.deficit-material__filters {
  grid-area: filter;
  display: flex;
  gap: var(--horizontal-gap, 10px);
}

.deficit-material__recources-label {
  font-size: 14px;
  color: var(--text-color);
}

.deficit-material__main {
  --max-height-table: calc(100vh - 412px);
  grid-area: table;

  width: 100%;

  display: flex;
  gap: var(--horizontal-gap, 10px);
  overflow: auto;
}

.deficit-material__type-filter {
  width: 602px;

  display: flex;
  flex-direction: column;
  gap: 10px;

  padding: 10px 1px 10px 10px;

  flex-shrink: 0;

  background-color: var(--white);
  border-radius: 10px;
}

.deficit-material__table-wrapper {
  overflow: auto;
  background-color: var(--white);
  padding: 10px;
  border-radius: 10px;
}

.deficit-material__table {
  height: calc(100vh - 293px);
}

.deficit-material__button {
  align-self: flex-end;
}
</style>
