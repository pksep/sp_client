<template>
  <YTable class="deficit-object-table" :data-testid>
    <template #head>
      <YHeadTableRow
        class="deficit-object-table__head-row"
        :data-testid="`${dataTestid}-HeadRow`"
      >
        <YTableTh
          class="deficit-object-table__th deficit-object-table__th_image"
          :data-testid="`${dataTestid}-HeadRow-Image`"
        >
          Изображение
        </YTableTh>

        <YTableTh
          class="deficit-object-table__th deficit-object-table__th_designation"
          :data-testid="`${dataTestid}-HeadRow-Designation`"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="deficit-object-table__th deficit-object-table__th_name"
          :data-testid="`${dataTestid}-HeadRow-Name`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="deficit-object-table__th deficit-object-table__th_date-urgency"
          :data-testid="`${dataTestid}-HeadRow-DateUrgency`"
        >
          Дата по срочности
        </YTableTh>

        <YTableTh
          class="deficit-object-table__th deficit-object-table__th_date-shipment"
          :data-testid="`${dataTestid}-HeadRow-DateShipment`"
        >
          Дата плановой отргузки
        </YTableTh>

        <YTableTh
          v-if="isFull"
          class="deficit-object-table__th deficit-object-table__th_ordered"
          :data-testid="`${dataTestid}-HeadRow-Ordered`"
        >
          Заказано
        </YTableTh>

        <YTableTh
          v-if="isFull"
          class="deficit-object-table__th deficit-object-table__th_completed-kits"
          :data-testid="`${dataTestid}-HeadRow-CompletedKits`"
        >
          Собрано наборов
        </YTableTh>

        <YTableTh
          class="deficit-object-table__th deficit-object-table__th_required-kits"
          :data-testid="`${dataTestid}-HeadRow-RequiredKits`"
        >
          Необходимое кол-во наборов
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow
        v-if="item"
        class="deficit-object-table__row"
        :data-testid="`${dataTestid}-Row`"
      >
        <!-- Изображение -->
        <YTableTd
          class="deficit-object-table__td deficit-object-table__td_image"
          :data-testid="`${dataTestid}-Row-Image`"
        >
          <div
            class="deficit-object-table__wrapper"
            :data-testid="`${dataTestid}-Row-Image-Wrapper`"
          >
            <TableImage
              class="deficit-object-table__image"
              :ava-alt="item.name"
              :ava-path="item.image"
              :data-testid="`${dataTestid}-Row-Image-Image`"
            />
          </div>
        </YTableTd>
        <!-- Обозначение -->
        <YTableTd
          class="deficit-object-table__td"
          :data-testid="`${dataTestid}-Row-Designation`"
        >
          {{ item.designation }}
        </YTableTd>

        <!-- Наименование -->
        <YTableTd
          class="deficit-object-table__td link"
          :data-testid="`${dataTestid}-Row-Name`"
          @click="handleClickName"
        >
          <TableNameCell
            :attention="item.attention"
            :data-testid="`${dataTestid}-Row-Name-NameCell`"
            :description="item.description"
            :discontinued="item.discontinued"
          >
            {{ item.name }}
          </TableNameCell>
        </YTableTd>

        <!-- Дата по срочности -->
        <YTableTd
          class="deficit-object-table__td center"
          :data-testid="`${dataTestid}-Row-DateUrgency`"
        >
          {{ item.dateUrgency }}
        </YTableTd>

        <!-- Дата плановой отгрузки -->
        <YTableTd
          class="deficit-object-table__td center"
          :data-testid="`${dataTestid}-Row-DateShipment`"
        >
          {{ item.dateShipment }}
        </YTableTd>

        <!-- Заказано -->
        <YTableTd
          v-if="isFull"
          class="deficit-object-table__td center"
          :data-testid="`${dataTestid}-Row-Ordered`"
        >
          {{ item.ordered }}
        </YTableTd>

        <!-- Собрано наборов -->
        <YTableTd
          v-if="isFull"
          class="deficit-object-table__td center link"
          :data-testid="`${dataTestid}-Row-CompletedKits`"
          @click="handleClickOrdered"
          @click.middle="handleClickOrdered"
        >
          {{ item.completedKits }}
        </YTableTd>

        <!-- Необходимое кол-во наборов -->
        <YTableTd
          class="deficit-object-table__td center"
          :data-testid="`${dataTestid}-Row-RequiredKits`"
        >
          {{ item.requiredKits }}
        </YTableTd>
      </YTableRow>

      <YTableRow
        v-else
        class="deficit-object-table__row"
        :data-testid="`${dataTestid}-RowEmpty`"
      >
        <YTableTd
          class="deficit-object-table__td center"
          :colspan="countColumn"
          :data-testid="`${dataTestid}-RowEmpty-Td`"
        >
          Нет данных
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalProduct
          :id="item?.id"
          :data-testid="`${dataTestid}-ModalProduct`"
          :open="state.isShowProductModal"
          @unmount="unmountCloseModals"
        />

        <ModalCbed
          :id="item?.id"
          :data-testid="`${dataTestid}-ModalCbed`"
          :open="state.isShowCbedModal"
          @unmount="unmountCloseModals"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import { IDeficitObjectTableProps } from '@/components/Sclad/Complect/ModalsDeficit/interface';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import TableImage from '@/UI/TableImage.vue';
import { IzdType, openInNewTab } from '@pksep/zod-shared';
import { computed, reactive } from 'vue';
import { RouteLocationResolvedGeneric, useRouter } from 'vue-router';

defineOptions({
  name: 'DeficitObjectTable'
});

const router = useRouter();

const props = withDefaults(defineProps<IDeficitObjectTableProps>(), {
  dataTestid: 'DeficitObjectTable',
  isFull: false
});

const countColumn = computed<number>(() => {
  let count = 6;

  if (props.isFull) count += 2;

  return count;
});

const state = reactive<{
  isShowProductModal: boolean;
  isShowCbedModal: boolean;
}>({
  isShowCbedModal: false,
  isShowProductModal: false
});

const unmountCloseModals = (): void => {
  state.isShowCbedModal = false;
  state.isShowProductModal = false;
};

const handleClickName = (): void => {
  if (props.item.type === IzdType.product) {
    state.isShowProductModal = true;
  }

  if (props.item.type === IzdType.cbed) {
    state.isShowCbedModal = true;
  }
};

const handleClickOrdered = (): void => {
  const route = getRoute();
  openInNewTab(route.fullPath);
};

const getRoute = (): RouteLocationResolvedGeneric =>
  router.resolve({
    name: 'complect-kit',
    params: {
      assembly_id: props.item.assemblyId,
      childId: 'null',
      childType: 'null'
    }
  });
</script>

<style scoped>
.deficit-object-table {
  color: var(--text-color);
}

th.deficit-object-table__th {
  line-height: 100%;
  --th-horizontal-padding: 5px;
  height: 66px;
}
.deficit-object-table__th_image {
  width: 140px;
}

.deficit-object-table__th_designation {
  width: 170px;
}

.deficit-object-table__th_name {
  width: clamp(150px, 100%, 600px);
}

.deficit-object-table__th_date-urgency {
  width: 115px;
}

.deficit-object-table__th_date-shipment {
  width: 130px;
}

.deficit-object-table__th_ordered,
.deficit-object-table__th_completed-kits {
  width: 120px;
}

.deficit-object-table__th_required-kits {
  width: 135px;
}

.deficit-object-table__td {
  height: 85px;
  hyphens: auto;
  overflow-wrap: anywhere;
}

.deficit-object-table__td_image {
  --td-vertical-padding: 4px;
}

.deficit-object-table__image {
  --width: 86px;
  --height: 75px;
}

@media print {
  .deficit-object-table__image {
    width: 86px;
    height: 75px;
  }
}
</style>
