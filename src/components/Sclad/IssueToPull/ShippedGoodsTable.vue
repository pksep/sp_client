<template>
  <YTable class="shipped-goods-table">
    <template #head>
      <YHeadTableRow class="shipped-goods-table__head-row">
        <YTableTh
          class="shipped-goods-table__th shipped-goods-table__th_number"
        >
          № Заказа / подзаказа
        </YTableTh>

        <YTableTh
          class="shipped-goods-table__th shipped-goods-table__th_articule"
        >
          Артикул заказа / подзаказа
        </YTableTh>

        <YTableTh
          class="shipped-goods-table__th shipped-goods-table__th_name-order"
        >
          Наименование заказа / подзаказа
        </YTableTh>

        <YTableTh
          class="shipped-goods-table__th shipped-goods-table__th_name-product"
        >
          Наименование изделия
        </YTableTh>

        <YTableTh
          class="shipped-goods-table__th shipped-goods-table__th_shipped"
        >
          Отгружено по этой отгрузке
        </YTableTh>

        <YTableTh
          class="shipped-goods-table__th shipped-goods-table__th_shipped-total"
        >
          Отгружено всего
        </YTableTh>

        <YTableTh
          class="shipped-goods-table__th shipped-goods-table__th_remaining"
        >
          Оставшееся кол-во
        </YTableTh>

        <YTableTh
          class="shipped-goods-table__th shipped-goods-table__th_shipped-date"
        >
          Дата фактической отгрузки
        </YTableTh>

        <YTableTh
          class="shipped-goods-table__th shipped-goods-table__th_name-collector"
        >
          ФИО сборщика
        </YTableTh>

        <YTableTh
          class="shipped-goods-table__th shipped-goods-table__th_name-controller"
        >
          ФИО контроль
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <template v-if="items.length">
        <YTableRow
          v-for="item in items"
          :key="item.id"
          class="shipped-goods-table__row"
        >
          <!-- № Заказа / подзаказа -->
          <YTableTd class="shipped-goods-table__td">
            {{ item.numberOrder }}
          </YTableTd>

          <!-- Артикул заказа / подзаказа -->
          <YTableTd class="shipped-goods-table__td">
            {{ item.designation }}
          </YTableTd>

          <!-- Наименование заказа / подзаказа -->
          <YTableTd class="shipped-goods-table__td">
            {{ item.nameOrder }}
          </YTableTd>

          <!-- Наименование изделия -->
          <YTableTd
            class="shipped-goods-table__td link"
            @click="handleClickName(item.productId)"
          >
            <TableNameCell
              :attention="item.attention"
              :description="item.description"
              :discontinued="item.discontinued"
            >
              {{ item.nameProduct }}
            </TableNameCell>
          </YTableTd>

          <!-- Отгружено по этой отгрузке -->
          <YTableTd class="shipped-goods-table__td center">
            {{ item.shippedByCurrentShipments }}
          </YTableTd>

          <!-- Отгружено всего -->
          <YTableTd class="shipped-goods-table__td center">
            {{ item.totalShipped }}
          </YTableTd>

          <!-- Оставшееся кол-во -->
          <YTableTd class="shipped-goods-table__td center">
            {{ item.remaining }}
          </YTableTd>

          <!-- Дата фактической отгрузки -->
          <YTableTd class="shipped-goods-table__td center">
            {{ item.dateFactShipment }}
          </YTableTd>

          <!-- ФИО сборщика -->
          <YTableTd class="shipped-goods-table__td">
            <TableUserCell
              class="shipped-goods-table__user"
              :login="item.nameCollector"
              @unmount-choose="handleClickUser(item, 'collector')"
              @unmount-reset="handleClickResetUser(item.productId, 'collector')"
            />
          </YTableTd>

          <!-- ФИО контроль -->
          <YTableTd class="shipped-goods-table__td">
            <TableUserCell
              class="shipped-goods-table__user"
              :login="item.nameController"
              @unmount-choose="handleClickUser(item, 'controller')"
              @unmount-reset="
                handleClickResetUser(item.productId, 'controller')
              "
            />
          </YTableTd>
        </YTableRow>
      </template>

      <YTableRow v-else class="shipped-goods-table__row">
        <YTableTd class="shipped-goods-table__td center" colspan="10">
          Нет данных
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalProduct
          :id="state.selectedProductId"
          :open="state.isShowProductModal"
          @unmount="unmountCloseModal"
        />

        <ModalListUser
          get-one
          :open-modal="state.isShowUserModal"
          @close="unmountCloseModal"
          @unmount="unmountChooseUser"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import {
  IShippedGoodsTableEmit,
  IShippedGoodsTableProps,
  IShippedItemGoods,
  TShippedItemUser
} from '@/components/Sclad/IssueToPull/interfaces/interfaces';
import ModalListUser from '@/components/Users/ModalListUser.vue';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import TableUserCell from '@/UI/Table/TableUserCell.vue';
import { ModelUser } from '@pksep/zod-shared';
import { reactive } from 'vue';

defineOptions({
  name: 'ShippedGoodsTable'
});

defineProps<IShippedGoodsTableProps>();
const emit = defineEmits<IShippedGoodsTableEmit>();

const state = reactive<{
  isShowProductModal: boolean;
  isShowUserModal: boolean;
  selectedProductId: number | null;
  mutableProductId: number | null;
  mutableUser: TShippedItemUser | null;
}>({
  isShowProductModal: false,
  isShowUserModal: false,
  selectedProductId: null,
  mutableProductId: null,
  mutableUser: null
});

const unmountCloseModal = (): void => {
  state.isShowProductModal = false;
  state.isShowUserModal = false;
  state.selectedProductId = null;
};

/**
 * Обрабатывает смену пользователя для продукта
 *
 * Меняет в продукте информацию о сборщике или контролере
 * @param user
 */
const unmountChooseUser = (user: ModelUser): void => {
  // Если нет выбранно продукта, который должен быть изменен, то выходим
  if (!state.mutableProductId) return;

  if (state.mutableUser === 'collector') {
    emit('unmount-change-user', state.mutableProductId, user, 'collector');
  } else if (state.mutableUser === 'controller') {
    emit('unmount-change-user', state.mutableProductId, user, 'controller');
  }
};

/**
 * Обрабатывает клик по наименованию продукта
 *
 * Открывает модальное окно с краткой информацие о продукте
 * @param id
 */
const handleClickName = (id: number): void => {
  state.selectedProductId = id;
  state.isShowProductModal = true;
  state.isShowUserModal = false;
};

/**
 * Обрабатывает клик по кнопке выбрать "сборщика" или "контролера"
 *
 * устанавливает id изменяемого продукта и тип изменяемого пользователя, после открывает модальное окно
 * @param product
 * @param type
 */
const handleClickUser = (
  product: IShippedItemGoods,
  type: TShippedItemUser
): void => {
  state.mutableProductId = product.productId;
  state.mutableUser = type;
  showUserChoseModal();
};

/**
 * Обрабатывает клик по кнопке ресет в поле "сборщик" или "контролер"
 *
 * Отправляет событие сброса "сборщика" или "контролера"
 * @param productId
 * @param type
 */
const handleClickResetUser = (
  productId: number,
  type: TShippedItemUser
): void => {
  emit('unmount-change-user', productId, null, type);
};

/**
 * Открывает модальное окно с выбором пользователя
 */
const showUserChoseModal = (): void => {
  state.isShowUserModal = true;
};
</script>

<style scoped>
.shipped-goods-table {
}
.shipped-goods-table__head-row {
}

th.shipped-goods-table__th {
  height: 66px;
  line-height: 100%;
}
.shipped-goods-table__th_number,
.shipped-goods-table__th_articule {
  width: 150px;
}

.shipped-goods-table__th_name-order,
.shipped-goods-table__th_name-product {
  width: 200px;
}

.shipped-goods-table__th_shipped {
  width: 130px;
}

.shipped-goods-table__th_shipped-total {
  width: 100px;
}

.shipped-goods-table__th_remaining,
.shipped-goods-table__th_shipped-date {
  width: 120px;
}

.shipped-goods-table__th_name-collector,
.shipped-goods-table__th_name-controller {
  width: 214px;
}

.shipped-goods-table__row {
}

.shipped-goods-table__td {
}
.shipped-goods-table__user {
  justify-content: center;
}
</style>
