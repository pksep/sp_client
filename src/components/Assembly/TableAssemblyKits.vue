<template>
  <YTable class="table-assembly-kits" :data-testid>
    <template #head>
      <YHeadTableRow
        class="table-assembly-kits__head-row"
        :data-testid="`${dataTestid}-HeadRow`"
      >
        <YTableTh
          class="table-assembly-kits__th table-assembly-kits__th_number"
          :data-testid="`${dataTestid}-HeadRow-Number`"
        >
          №
        </YTableTh>

        <YTableTh
          class="table-assembly-kits__th table-assembly-kits__th_designation"
          :data-testid="`${dataTestid}-HeadRow-Designation`"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="table-assembly-kits__th table-assembly-kits__th_name"
          :data-testid="`${dataTestid}-HeadRow-Name`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="table-assembly-kits__th table-assembly-kits__th_type"
          :data-testid="`${dataTestid}-HeadRow-Type`"
        >
          Тип
        </YTableTh>

        <YTableTh
          class="table-assembly-kits__th table-assembly-kits__th_number-kit"
          :data-testid="`${dataTestid}-HeadRow-NumberKit`"
        >
          Номер набора
        </YTableTh>

        <YTableTh
          class="table-assembly-kits__th table-assembly-kits__th_complited"
          :data-testid="`${dataTestid}-HeadRow-Complited`"
        >
          Собрано
        </YTableTh>

        <YTableTh
          class="table-assembly-kits__th table-assembly-kits__th_received"
          :data-testid="`${dataTestid}-HeadRow-Received`"
        >
          Оприходовано
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <template v-if="props.items.length">
        <template v-for="(item, idx) of props.items" :key="item.id">
          <YTableRow
            class="table-assembly-kits__row"
            :data-testid="`${dataTestid}-Row${item.id}`"
          >
            <!-- № -->
            <YTableTd
              class="table-assembly-kits__td center"
              :data-testid="`${dataTestid}-Row${item.id}-Number`"
              :rowspan="item.kits.length + 1"
            >
              {{ idx + 1 }}
            </YTableTd>

            <!-- Обозначение -->
            <YTableTd
              class="table-assembly-kits__td"
              :data-testid="`${dataTestid}-Row${item.id}-Designation`"
              :rowspan="item.kits.length + 1"
            >
              {{ item.designation }}
            </YTableTd>

            <!-- Наименование -->
            <YTableTd
              class="table-assembly-kits__td"
              :data-testid="`${dataTestid}-Row${item.id}-Name`"
              :rowspan="item.kits.length + 1"
              @click="handleClickName(item)"
            >
              {{ item.name }}
            </YTableTd>

            <!-- Тип -->
            <YTableTd
              class="table-assembly-kits__td"
              :data-testid="`${dataTestid}-Row${item.id}-Type`"
              :rowspan="item.kits.length + 1"
            >
              <div
                class="table-assembly-kits__wrapper"
                :data-testid="`${dataTestid}-Row${item.id}-Type-Wrapper`"
              >
                <YBadges
                  class="table-assembly-kits__badges"
                  disabled="disabled"
                  type="contrast-blue"
                  :data-testid="`${dataTestid}-Row${item.id}-Type-Wrapper-Badges`"
                  :text="item.type"
                />
              </div>
            </YTableTd>
          </YTableRow>

          <!-- Наборы -->
          <YTableRow
            v-for="(kit, idx) in item.kits"
            :key="idx"
            class="table-assembly-kits__row table-assembly-kits__row_kits"
            :data-testid="`${dataTestid}-Row${item.id}-Kit${kit.id}`"
          >
            <!-- Номер набора -->
            <YTableTd
              class="table-assembly-kits__td center"
              :data-testid="`${dataTestid}-Row${item.id}-Kit${kit.id}-NumberKit`"
            >
              {{ kit.numberKit }}
            </YTableTd>

            <!-- Собрано -->
            <YTableTd
              class="table-assembly-kits__td center"
              :data-testid="`${dataTestid}-Row${item.id}-Kit${kit.id}-Complited`"
            >
              {{ kit.complited }}
            </YTableTd>

            <!-- Оприходовано -->
            <YTableTd
              class="table-assembly-kits__td center"
              :data-testid="`${dataTestid}-Row${item.id}-Kit${kit.id}-Received`"
            >
              {{ kit.received }}
            </YTableTd>
          </YTableRow>
        </template>
      </template>

      <YTableRow
        v-else
        class="table-assembly-kits__row"
        :data-testid="`${dataTestid}-Empty`"
      >
        <YTableTd
          class="center"
          colspan="7"
          :data-testid="`${dataTestid}-Empty-TableTd`"
        >
          Нет наборов
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalCbed
          :id="state.selecetedId"
          :data-testid="`${dataTestid}-ModalCbed`"
          :open="state.isShowCbedModal"
          @unmount="unmountCloseModal"
        />

        <ModalProduct
          :id="state.selecetedId"
          :data-testid="`${dataTestid}-ModalProduct`"
          :open="state.isShowProductModal"
          @unmount="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import {
  ITableAssemblyKitItem,
  ITableAssemblyKitProps
} from '@/components/Assembly/interfaces/interfaces';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import { reactive } from 'vue';

defineOptions({
  name: 'TableAssemblyKits'
});

const props = withDefaults(defineProps<ITableAssemblyKitProps>(), {
  dataTestid: 'TableAssemblyKits'
});

const state = reactive<{
  isShowCbedModal: boolean;
  isShowProductModal: boolean;
  selecetedId: number | null;
}>({
  isShowCbedModal: false,
  isShowProductModal: false,
  selecetedId: null
});

const unmountCloseModal = (): void => {
  state.isShowCbedModal = false;
  state.isShowProductModal = false;
  state.selecetedId = null;
};

const handleClickName = (item: ITableAssemblyKitItem): void => {
  state.selecetedId = item.id;
  if (item.type === 'ИЗД') {
    state.isShowProductModal = true;
  } else {
    state.isShowCbedModal = true;
  }
};
</script>

<style scoped>
.table-assembly-kits {
  color: var(--text-color);
}
.table-assembly-kits__head-row {
}

th.table-assembly-kits__th {
  line-height: 100%;
  height: 66px;
  --th-horizontal-padding: 5px;
}
.table-assembly-kits__th_number {
  width: 60px;
}

.table-assembly-kits__th_designation {
  width: 130px;
}

.table-assembly-kits__th_name {
  width: 170px;
}

.table-assembly-kits__th_type {
  width: 50px;
}

.table-assembly-kits__th_number-kit {
  width: 120px;
}

.table-assembly-kits__th_complited {
  width: 80px;
}

.table-assembly-kits__th_received {
  width: 80px;
  hyphens: auto;
}

.table-assembly-kits__row:first-child
  + .table-assembly-kits__row
  .table-assembly-kits__td {
  border-top: 0.5px solid transparent;
}

.table-assembly-kits__row:last-child .table-assembly-kits__td {
  border-bottom: 0.5px solid transparent;
}
.table-assembly-kits__row_kits .table-assembly-kits__td:first-child {
  border-left: 0.5px solid var(--border-color);
}

.table-assembly-kits__td {
}

.table-assembly-kits__wrapper {
  display: flex;
  justify-content: center;
}

.table-assembly-kits__badges {
}

.center {
}
</style>
