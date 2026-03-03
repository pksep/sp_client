<template>
  <YTable
    class="metalloworking-sclad-table"
    :data-testid="`${props.dataTestid}`"
    @unmount-scroll="unmountScroll"
  >
    <template #head>
      <YHeadTableRow
        class="metalloworking-sclad-table__head-row"
        :data-testid="`${props.dataTestid}-HeadRow`"
      >
        <YTableTh
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_checkbox no-print"
          :data-testid="`${props.dataTestid}-HeadRow-TotalCheckbox`"
        >
          <div
            class="metalloworking-sclad-table__wrapper"
            :data-testid="`${props.dataTestid}-HeadRow-TotalCheckbox-Wrapper`"
          >
            <YCheckbox
              v-model="state.isTotalSelect"
              class="metalloworking-sclad-table__checkbox"
              size="small"
              :data-testid="`${props.dataTestid}-HeadRow-TotalCheckbox-Wrapper-Checkbox`"
              :disabled="isDisabledTotalCheckbox"
              @change="handleTotalSelect"
            />
          </div>
        </YTableTh>

        <YTableTh
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_popover no-print"
          :data-testid="`${props.dataTestid}-HeadRow-Popover`"
        />

        <YTableTh
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_number"
          :class="{
            'metalloworking-sclad-table__th_selected':
              props.selectedColumns.has('number'),
            'no-print': !props.selectedColumns.has('number')
          }"
          :data-testid="`${props.dataTestid}-HeadRow-Number`"
        >
          №
        </YTableTh>

        <YTableTh
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_image"
          :class="{
            'metalloworking-sclad-table__th_selected':
              props.selectedColumns.has('image'),
            'no-print': !props.selectedColumns.has('image')
          }"
          :data-testid="`${props.dataTestid}-HeadRow-Image`"
        >
          Изображение
        </YTableTh>

        <YTableTh
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_designation"
          :class="{
            'metalloworking-sclad-table__th_selected':
              props.selectedColumns.has('designation'),
            'no-print': !props.selectedColumns.has('designation')
          }"
          :data-testid="`${props.dataTestid}-HeadRow-Designation`"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_name"
          :class="{
            'metalloworking-sclad-table__th_selected':
              props.selectedColumns.has('name'),
            'no-print': !props.selectedColumns.has('name')
          }"
          :data-testid="`${props.dataTestid}-HeadRow-Name`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_ordered-by-production"
          :class="{
            'metalloworking-sclad-table__th_selected':
              props.selectedColumns.has('orderedByProduction'),
            'no-print': !props.selectedColumns.has('orderedByProduction')
          }"
          :data-testid="`${props.dataTestid}-HeadRow-OrderedByProduction`"
        >
          Заказано по ПЗ
        </YTableTh>

        <YTableTh
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_orderd"
          :class="{
            'metalloworking-sclad-table__th_selected':
              props.selectedColumns.has('ordered'),
            'no-print': !props.selectedColumns.has('ordered')
          }"
          :data-testid="`${props.dataTestid}-HeadRow-Ordered`"
        >
          Заказано
        </YTableTh>

        <YTableTh
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_data-urgency"
          :class="{
            'metalloworking-sclad-table__th_selected':
              props.selectedColumns.has('dateByUrgency'),
            'no-print': !props.selectedColumns.has('dateByUrgency')
          }"
          :data-testid="`${props.dataTestid}-HeadRow-DateByUrgency`"
        >
          Дата по срочности
        </YTableTh>

        <YTableTh
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_data-shipment"
          :class="{
            'metalloworking-sclad-table__th_selected':
              props.selectedColumns.has('dateShipment'),
            'no-print': !props.selectedColumns.has('dateShipment')
          }"
          :data-testid="`${props.dataTestid}-HeadRow-DateShipment`"
        >
          Дата плановой отгрузки
        </YTableTh>

        <YTableTh
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_demand"
          :class="{
            'metalloworking-sclad-table__th_selected':
              props.selectedColumns.has('demand'),
            'no-print': !props.selectedColumns.has('demand')
          }"
          :data-testid="`${props.dataTestid}-HeadRow-Demand`"
        >
          <YTooltip
            class="metalloworking-sclad-table__tooltip"
            hint="Потребность по заказам склада"
            position="top-right"
            :data-testid="`${props.dataTestid}-HeadRow-Demand-Tooltip`"
          >
            Потребность...
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_remaining-deficit"
          :class="{
            'metalloworking-sclad-table__th_selected':
              props.selectedColumns.has('minRemainingDeficit'),
            'no-print': !props.selectedColumns.has('minRemainingDeficit')
          }"
          :data-testid="`${props.dataTestid}-HeadRow-MinRemainingDeficit`"
        >
          <YTooltip
            class="metalloworking-sclad-table__tooltip"
            hint="Дефицит с учетом минимального остатка"
            position="top-right"
            :data-testid="`${props.dataTestid}-HeadRow-MinRemainingDeficit-Tooltip`"
            >Дефицит с учетом...</YTooltip
          >
        </YTableTh>

        <YTableTh
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_count-on-warehouse"
          :class="{
            'metalloworking-sclad-table__th_selected':
              props.selectedColumns.has('countOnWarehouse'),
            'no-print': !props.selectedColumns.has('countOnWarehouse')
          }"
          :data-testid="`${props.dataTestid}-HeadRow-CountOnWarehouse`"
        >
          Кол-во на складе
        </YTableTh>

        <YTableTh
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_operations"
          :class="{
            'metalloworking-sclad-table__th_selected':
              props.selectedColumns.has('operations'),
            'no-print': !props.selectedColumns.has('operations')
          }"
          :data-testid="`${props.dataTestid}-HeadRow-Operations`"
        >
          Операции
        </YTableTh>

        <YTableTh
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_readness"
          :class="{
            'metalloworking-sclad-table__th_selected':
              props.selectedColumns.has('readness'),
            'no-print': !props.selectedColumns.has('readness')
          }"
          :data-testid="`${props.dataTestid}-HeadRow-Readness`"
        >
          Готовность в %
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        class="metalloworking-sclad-table__search"
        placeholder="Поиск по обозначению и наименованию"
        show-history
        :data-testid="`${props.dataTestid}-Search`"
        @choosed="unmountSearch"
        @enter="unmountSearch"
      />
    </template>

    <template #body>
      <YTableRow
        v-for="(item, idx) in state.items"
        :key="item.id"
        class="metalloworking-sclad-table__row"
        :data-testid="`${props.dataTestid}-Row${idx}`"
        @click="handleSelect(item, !item.isSelected)"
      >
        <!-- checkbox -->
        <YTableTd
          class="metalloworking-sclad-table__td no-print"
          :data-testid="`${props.dataTestid}-Row${idx}-Checkbox`"
        >
          <div
            class="metalloworking-sclad-table__wrapper"
            :data-testid="`${props.dataTestid}-Row${idx}-Checkbox-Wrapper`"
          >
            <YCheckbox
              v-model="item.isSelected"
              class="metalloworking-sclad-table__checkbox"
              size="small"
              :data-testid="`${props.dataTestid}-Row${idx}-Checkbox-Wrapper-Checkbox`"
              @change="value => handleSelect(item, value)"
              @click.stop
            />
          </div>
        </YTableTd>

        <!-- Заказы, операции и др. -->
        <YTableTd
          class="metalloworking-sclad-table__td no-print"
          :data-testid="`${props.dataTestid}-Row${idx}-Popover`"
          @click.stop="togglePopover(item.id, $event)"
        >
          <div
            class="metalloworking-sclad-table__wrapper"
            :data-testid="`${props.dataTestid}-Row${idx}-Popover-Wrapper`"
          >
            <YPopover
              class="metalloworking-sclad-table__popover"
              tooltip="Заказы и др."
              :data-testid="`${props.dataTestid}-Row${idx}-Popover-Wrapper-Popover`"
              :is-show="statePopovers.popoverOpen[item.id]"
              :options="item.popovers"
              @click.stop="togglePopover(item.id, $event)"
              @close="closePopover(item.id)"
            />
          </div>
        </YTableTd>

        <!-- № -->
        <YTableTd
          class="metalloworking-sclad-table__td center"
          :class="{
            'metalloworking-sclad-table__td_selected':
              props.selectedColumns.has('number'),
            'no-print': !props.selectedColumns.has('number')
          }"
          :data-testid="`${props.dataTestid}-Row${idx}-Number`"
        >
          {{ idx + 1 }}
        </YTableTd>

        <!-- Изображения -->
        <YTableTd
          class="metalloworking-sclad-table__td center"
          :class="{
            'metalloworking-sclad-table__td_selected':
              props.selectedColumns.has('image'),
            'no-print': !props.selectedColumns.has('image')
          }"
          :data-testid="`${props.dataTestid}-Row${idx}-Image`"
        >
          <TableImage
            class="metalloworking-sclad-table__image"
            :ava-alt="item.name"
            :ava-path="item.image"
            :data-testid="`${props.dataTestid}-Row${idx}-Image-Image`"
          />
        </YTableTd>

        <!-- Обозначение -->
        <YTableTd
          class="metalloworking-sclad-table__td metalloworking-sclad-table__td_designation"
          :class="{
            'metalloworking-sclad-table__td_selected':
              props.selectedColumns.has('designation'),
            'no-print': !props.selectedColumns.has('designation')
          }"
          :data-testid="`${props.dataTestid}-Row${idx}-Designation`"
        >
          {{ item.designation }}
        </YTableTd>

        <!-- Наименование -->
        <YTableTd
          class="metalloworking-sclad-table__td link"
          :class="{
            'metalloworking-sclad-table__td_selected':
              props.selectedColumns.has('name'),
            'no-print': !props.selectedColumns.has('name')
          }"
          :data-testid="`${props.dataTestid}-Row${idx}-Name`"
          @click.stop="handleClickName(item.entityId)"
        >
          <div
            class="metalloworking-sclad-table__name-wrapper"
            :data-testid="`${props.dataTestid}-Row${idx}-Name-Wrapper`"
          >
            <div
              class="metalloworking-sclad-table__name"
              :data-testid="`${props.dataTestid}-Row${idx}-Name-Wrapper-Name`"
            >
              {{ item.name }}
            </div>

            <div
              class="metalloworking-sclad-table__icons"
              :data-testid="`${props.dataTestid}-Row${idx}-Name-Wrapper-Icons`"
            >
              <DiscontinuedIcon
                v-if="item.discontinued"
                :data-testid="`${props.dataTestid}-Row${idx}-Name-Wrapper-Icons-Discontinued`"
                @click.stop
              />

              <AlertTriangle
                v-if="item?.attention"
                :data-testid="`${props.dataTestid}-Row${idx}-Name-Wrapper-Icons-Attention`"
                :text="item?.description"
                @click.stop
              />
            </div>
          </div>
        </YTableTd>

        <!-- Заказано по ПЗ -->
        <YTableTd
          class="metalloworking-sclad-table__td center"
          :class="{
            'metalloworking-sclad-table__td_selected':
              props.selectedColumns.has('orderedByProduction'),
            'no-print': !props.selectedColumns.has('orderedByProduction')
          }"
          :data-testid="`${props.dataTestid}-Row${idx}-OrderedByProduction`"
        >
          {{ item.orderedByProduction }}
        </YTableTd>

        <!-- Заказано -->
        <YTableTd
          class="metalloworking-sclad-table__td center"
          :class="{
            'metalloworking-sclad-table__td_selected':
              props.selectedColumns.has('ordered'),
            'no-print': !props.selectedColumns.has('ordered')
          }"
          :data-testid="`${props.dataTestid}-Row${idx}-Ordered`"
        >
          {{ item.ordered }}
        </YTableTd>

        <!-- Дата по срочности -->
        <YTableTd
          class="metalloworking-sclad-table__td"
          :class="{
            'metalloworking-sclad-table__td_selected':
              props.selectedColumns.has('dateByUrgency'),
            'no-print': !props.selectedColumns.has('dateByUrgency')
          }"
          :data-testid="`${props.dataTestid}-Row${idx}-DateByUrgency`"
        >
          {{ item.dateByUrgency }}
        </YTableTd>

        <!-- Дата плановой отгрузки -->
        <YTableTd
          class="metalloworking-sclad-table__td"
          :class="{
            'metalloworking-sclad-table__td_selected':
              props.selectedColumns.has('dateShipment'),
            'no-print': !props.selectedColumns.has('dateShipment')
          }"
          :data-testid="`${props.dataTestid}-Row${idx}-DateShipment`"
        >
          {{ item.dateShipment }}
        </YTableTd>

        <!-- Потребность по заказам склада -->
        <YTableTd
          class="metalloworking-sclad-table__td center link"
          :class="{
            'metalloworking-sclad-table__td_selected':
              props.selectedColumns.has('demand'),
            'no-print': !props.selectedColumns.has('demand')
          }"
          :data-testid="`${props.dataTestid}-Row${idx}-Demand`"
          @click.stop="handleClickBelongin(item.entityId)"
        >
          {{ item.demand }}
        </YTableTd>

        <!-- Дефицит с учетом минимального остатка -->
        <YTableTd
          class="metalloworking-sclad-table__td center"
          :class="{
            'metalloworking-sclad-table__td_selected':
              props.selectedColumns.has('minRemainingDeficit'),
            'no-print': !props.selectedColumns.has('minRemainingDeficit')
          }"
          :data-testid="`${props.dataTestid}-Row${idx}-MinRemainingDeficit`"
        >
          {{ item.minRemainingDeficit }}
        </YTableTd>

        <!-- Ков-во на складе -->
        <YTableTd
          class="metalloworking-sclad-table__td center"
          :class="{
            'metalloworking-sclad-table__td_selected':
              props.selectedColumns.has('countOnWarehouse'),
            'no-print': !props.selectedColumns.has('countOnWarehouse')
          }"
          :data-testid="`${props.dataTestid}-Row${idx}-CountOnWarehouse`"
        >
          {{ item.countOnWarehouse }}
        </YTableTd>

        <!-- Операции -->
        <YTableTd
          class="metalloworking-sclad-table__td center link"
          :class="{
            'metalloworking-sclad-table__td_selected':
              props.selectedColumns.has('operations'),
            'no-print': !props.selectedColumns.has('operations')
          }"
          :data-testid="`${props.dataTestid}-Row${idx}-Operations`"
          @click.stop="handleClickOperation(item)"
        >
          {{ item.operations }}
        </YTableTd>

        <!-- Готовность в % -->
        <YTableTd
          class="metalloworking-sclad-table__td"
          :class="{
            'metalloworking-sclad-table__td_selected':
              props.selectedColumns.has('readness'),
            'no-print': !props.selectedColumns.has('readness')
          }"
          :data-testid="`${props.dataTestid}-Row${idx}-Readness`"
        >
          <div
            class="metalloworking-sclad-table__wrapper"
            :data-testid="`${props.dataTestid}-Row${idx}-Readness-Wrapper`"
          >
            <div
              class="metalloworking-sclad-table__progress-wrapper"
              :data-testid="`${props.dataTestid}-Row${idx}-Readness-Wrapper-Progress`"
            >
              <YCircularProgress
                class="metalloworking-sclad-table__progress"
                :data-testid="`${props.dataTestid}-Row${idx}-Readness-Wrapper-Progress-Progress`"
                :percent="item.readness"
              />

              {{ item.readness }}%
            </div>
          </div>
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalShipmentsToIzed
          v-if="state.isShowOrders"
          :id="state.selectedDetalId"
          :acess="hasAcess"
          :data-testid="`${props.dataTestid}-ModalShipmentsToIzed`"
          :type="EntityTypes.detal"
          @unmount-close="unmountCloseModal"
        />

        <ModalDetal
          :id="state.selectedDetalId"
          :data-testid="`${props.dataTestid}-ModalDetal`"
          :open="state.isShowDetal"
          @unmount="unmountCloseModal"
        />

        <ModalOperationPathMetaloworking
          :acess="hasAcess"
          :data-testid="`${props.dataTestid}-ModalOperationPathMetaloworking`"
          :metaloworkingId="state.selectedMetalloworkingId"
          :open="state.isShowOperations"
          @unmount-close="unmountCloseModal"
        />

        <ModalWorkersForIzd
          :access="hasAcess"
          :data-testid="`${props.dataTestid}-ModalWorkersForIzd`"
          :izd="state.selectedDetal"
          :open="state.isShowEdit"
          :type="IzdType.detal"
          @unmount-close="unmountCloseModal"
          @unmount-delete-all="unmountDeleteAll"
          @unmount-update="unmountUpdate"
        />

        <ModalNeedShipmentsToSclad
          :id="state.selectedDetalId"
          :acess="hasAcess"
          :data-testid="`${props.dataTestid}-ModalNeedShipmentsToSclad`"
          :open="state.isShowBelongin"
          :type="IzdType.detal"
          @unmount-close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking.vue';
import {
  IMetalloworkingScladExtensionTableItem,
  IMetalloworkingScladTableEmit,
  IMetalloworkingScladTableProps,
  IMetalloworkinScladTableItemWithActions
} from '@/components/Sclad/MetalloworkingSclad/interface';
import ModalNeedShipmentsToSclad from '@/components/Sclad/ModalNeedShipmentsToSclad.vue';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';
import ModalWorkersForIzd from '@/components/Sclad/WorkersForIzd/ModalWorkersForIzd.vue';
import TableImage from '@/UI/TableImage.vue';
import usePopover from '@/extensions/popover/use-popover';
import { useAuthStore } from '@/stores/auth';
import { IzdType, EntityTypes } from '@pksep/zod-shared';
import { computed, onMounted, reactive, watch } from 'vue';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import { showMessage } from '@/utils';

defineOptions({
  name: 'MetalloworkingScladTable'
});

const props = withDefaults(defineProps<IMetalloworkingScladTableProps>(), {
  selectedColumns: () => new Set(),
  dataTestid: 'MetalloworkingScladTable'
});

const emit = defineEmits<IMetalloworkingScladTableEmit>();

const authStore = useAuthStore();
const { closePopover, togglePopover, state: statePopovers } = usePopover();

const selectedIds = computed(() =>
  state.items.filter(item => item.isSelected).map(item => item.id)
);

const isDisabledTotalCheckbox = computed(() => state.items.length === 0);

const hasAcess = computed(() =>
  authStore.hasRoleAccess(
    'sclad',
    'changeEverything',
    'stockOrderMetalworking',
    true
  )
);

const state = reactive<{
  items: IMetalloworkinScladTableItemWithActions[];
  isTotalSelect: boolean;
  isShowOrders: boolean;
  isShowDetal: boolean;
  isShowOperations: boolean;
  isShowEdit: boolean;
  isShowBelongin: boolean;
  selectedDetalId: number | null;
  selectedDetal: {
    id: number;
    name: string;
    designation?: string;
  } | null;
  selectedMetalloworkingId: number | null;
}>({
  items: [],
  isTotalSelect: false,
  isShowOrders: false,
  isShowEdit: false,
  isShowDetal: false,
  isShowBelongin: false,
  isShowOperations: false,
  selectedDetalId: null,
  selectedDetal: null,
  selectedMetalloworkingId: null
});

const unmountSearch = (value: string): void => {
  emit('unmount-search', value);
};

const unmountScroll = (event: Event): void => {
  emit('unmount-scroll', event);
};

const unmountCloseModal = (): void => {
  state.isShowOrders = false;
  state.isShowDetal = false;
  state.isShowOperations = false;
  state.isShowEdit = false;
  state.isShowBelongin = false;
  state.selectedDetalId = null;
  state.selectedDetal = null;
  state.selectedMetalloworkingId = null;
};

const unmountUpdate = (detalId: number): void =>
  emit('unmount-update', detalId);

const unmountDeleteAll = (): void => {
  emit('unmount-delete-all', state.selectedMetalloworkingId);
  unmountCloseModal();
};

watch(
  () => props.items,
  () => {
    init();
  },
  {
    deep: true
  }
);

const handleClickName = (detalId: number): void => {
  state.selectedDetalId = detalId;
  state.isShowDetal = true;
};

const handleTotalSelect = (isSelected: boolean): void => {
  state.isTotalSelect = isSelected;

  state.items = state.items.map(item => ({ ...item, isSelected }));
  emit('unmount-select', selectedIds.value);
};

/**
 * Обрабатывает событие выбора элемента
 * @param item
 * @param isSeleced
 */
const handleSelect = (
  item: IMetalloworkinScladTableItemWithActions,
  isSeleced: boolean
): void => {
  item.isSelected = isSeleced;

  checkAndSetTotalSelect();

  emit('unmount-select', selectedIds.value);
};

const handleClickBelongin = (detalId: number): void => {
  state.selectedDetalId = detalId;
  state.isShowBelongin = true;
};

const handleClickOperation = (
  item: IMetalloworkinScladTableItemWithActions
): void => {
  if (item.operations === 0)
    return showMessage('', 'Нет технологических операций', 'w');
  state.selectedMetalloworkingId = item.id;
  state.isShowOperations = true;
};

const checkAndSetTotalSelect = (): void => {
  let isSelect = state.items.length === 0 ? false : true;

  if (isSelect) isSelect = state.items.every(item => item.isSelected);

  state.isTotalSelect = isSelect;
};

const init = (): void => {
  const oldSelectedIds: number[] = JSON.parse(
    JSON.stringify(selectedIds.value)
  );

  state.items = getItemsWithActions(props.items);

  if (oldSelectedIds.length) {
    state.items = state.items.map(item => ({
      ...item,
      isSelected: oldSelectedIds.includes(item.id)
    }));
  }

  checkAndSetTotalSelect();
};

/**
 * Вовзращает массив с дополнительными полями для взаимодействия в таблице
 * @param items
 */
const getItemsWithActions = (
  items: IMetalloworkingScladExtensionTableItem[]
): IMetalloworkinScladTableItemWithActions[] =>
  items.map(item => {
    return {
      ...item,
      isSelected: false,
      popovers: [
        {
          value: 'Заказы',
          function: () => {
            state.selectedDetalId = item.entityId;
            state.isShowOrders = true;
          }
        },

        {
          value: 'Редактирование',
          function: () => {
            state.selectedDetal = {
              id: item.entityId,
              name: item.name,
              designation: item.designation
            };

            state.selectedMetalloworkingId = item.id;

            state.isShowEdit = true;
          }
        }
      ]
    };
  });

onMounted(() => {
  init();
});
</script>

<style scoped>
.metalloworking-sclad-table {
  width: 100%;
}
.metalloworking-sclad-table__head-row {
}

th.metalloworking-sclad-table__th {
  --th-horizontal-padding: 3px;
  height: 66px;
  line-height: 100%;
}
.metalloworking-sclad-table__th_checkbox {
  width: 50px;
}

.metalloworking-sclad-table__th_popover {
  width: 28px;
}

.metalloworking-sclad-table__th_number {
  width: 45px;
}

.metalloworking-sclad-table__th_image,
.metalloworking-sclad-table__th_designation,
.metalloworking-sclad-table__td_designation {
  width: 140px;
}

.metalloworking-sclad-table__th_name {
  width: 205px;
}

.metalloworking-sclad-table__th_ordered-by-production,
.metalloworking-sclad-table__th_orderd,
.metalloworking-sclad-table__th_data-urgency,
.metalloworking-sclad-table__th_data-shipment,
.metalloworking-sclad-table__th_count-on-warehouse {
  width: 100px;
}

.metalloworking-sclad-table__th_demand {
  width: 88px;
  hyphens: auto;
  overflow: hidden;
}

.metalloworking-sclad-table__th_remaining-deficit,
.metalloworking-sclad-table__th_operations {
  width: 95px;
}

.metalloworking-sclad-table__th_readness {
  width: 125px;
}

th.metalloworking-sclad-table__th_selected {
  background-color: var(--primary-hover-light-color);
}

.metalloworking-sclad-table__wrapper {
  display: flex;
  justify-content: center;
}

.metalloworking-sclad-table .metalloworking-sclad-table__tooltip {
  width: initial;
}

.metalloworking-sclad-table__search {
  max-width: 580px;
}

.metalloworking-sclad-table__row:nth-child(2n) {
  background-color: var(--background-light-color);
}

.metalloworking-sclad-table__td {
  --td-vertical-padding: 2px;
  hyphens: auto;
  overflow-wrap: anywhere;
}

.metalloworking-sclad-table__image {
  --width: 85px;
  --height: 76px;
}

.metalloworking-sclad-table__progress-wrapper {
  width: calc(16px + 4.5ch);
  display: flex;
  justify-content: flex-start;
}

.metalloworking-sclad-table__name-wrapper {
  display: flex;
  justify-content: space-between;
  gap: 5px;
}

.metalloworking-sclad-table__icons {
  display: flex;
}
</style>
