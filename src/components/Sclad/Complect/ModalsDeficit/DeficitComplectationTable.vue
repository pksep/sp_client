<template>
  <YTable class="deficit-complectation-table" :data-testid>
    <template #head>
      <YHeadTableRow
        class="deficit-complectation-table__head-row"
        :data-testid="`${dataTestid}-HeadRow `"
      >
        <YTableTh
          v-if="isSelect"
          class="deficit-complectation-table__th deficit-complectation-table__th_checkbox no-print"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow-Checkbox`"
        >
          <div
            class="deficit-complectation-table__wrapper"
            :data-testid="`${dataTestid}-HeadRow-Checkbox-Wrapper`"
          >
            <YCheckbox
              v-model="state.isTotalSelect"
              class="deficit-complectation-table__checkbox"
              size="small"
              :data-testid="`${dataTestid}-HeadRow-Checkbox-Checkbox`"
              :disabled="isDisabledTotalCheckbox"
              @change="handleTotalSelect"
            />
          </div>
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th deficit-complectation-table__th_popover no-print"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow-Popover`"
        />

        <YTableTh
          v-if="isFull"
          class="deficit-complectation-table__th deficit-complectation-table__th_belongin"
          colspan="2"
          :data-testid="`${dataTestid}-HeadRow-Belongin`"
        >
          Принадлежность
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th deficit-complectation-table__th_designation"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow-Designation`"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th deficit-complectation-table__th_name"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow-Name`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th deficit-complectation-table__th_ei"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow-EI`"
        >
          ЕИ
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th deficit-complectation-table__th_count-per-unit"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow-CountPerUnit`"
        >
          Кол-во на ед.
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th deficit-complectation-table__th_demand"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow-Demand`"
        >
          Потребность
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th deficit-complectation-table__th_deficit-by-complectation"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow-DeficitByComplectation`"
        >
          Дефицит по комплектации
        </YTableTh>

        <YTableTh
          v-if="isFull"
          class="deficit-complectation-table__th deficit-complectation-table__th_complited-by-parent"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow-ComplitedByParent`"
        >
          Собрано наборов родителя
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th deficit-complectation-table__th_total-demand"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow-TotalDemand`"
        >
          Общая потребность на склад
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th deficit-complectation-table__th_total-deficit"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow-TotalDeficit`"
        >
          Общий дефицит
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th deficit-complectation-table__th_on-storage"
          colspan="4"
          :data-testid="`${dataTestid}-HeadRow-OnStorage`"
        >
          На складе
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th deficit-complectation-table__th_status"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow-Status`"
        >
          Статус
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th deficit-complectation-table__th_order-on-production"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow-OrderOnProduction`"
        >
          Заказано на производство
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th deficit-complectation-table__th_readness"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow-Readness`"
        >
          Процент готовности
        </YTableTh>
      </YHeadTableRow>

      <YHeadTableRow
        class="deficit-complectation-table__head-row deficit-complectation-table__head-row_sub"
        :data-testid="`${dataTestid}-HeadRowSub`"
      >
        <YTableTh
          v-if="isFull"
          class="deficit-complectation-table__th deficit-complectation-table__th_sub-designation"
          :data-testid="`${dataTestid}-HeadRowSub-Designation`"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          v-if="isFull"
          class="deficit-complectation-table__th deficit-complectation-table__th_sub-name"
          :data-testid="`${dataTestid}-HeadRowSub-Name`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th deficit-complectation-table__th_free-count"
          :data-testid="`${dataTestid}-HeadRowSub-FreeCount`"
        >
          Свободное кол-во
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th deficit-complectation-table__th_count"
          :data-testid="`${dataTestid}-HeadRowSub-Count`"
        >
          Кол-во
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th deficit-complectation-table__th_in-kits"
          :data-testid="`${dataTestid}-HeadRowSub-InKits`"
        >
          В наборах
        </YTableTh>

        <YTableTh
          class="deficit-complectation-table__th deficit-complectation-table__th_pleace"
          :data-testid="`${dataTestid}-HeadRowSub-Pleace`"
        >
          Место
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <template v-if="state.items.length">
        <template v-for="(items, idx) in state.items" :key="idx">
          <YTableRow
            :id="`${items.label}`"
            class="deficit-complectation-table__row deficit-complectation-table__row_title"
            :data-testid="`${dataTestid}-RowTitle${idx}`"
          >
            <YTableTd
              class="YTableTd deficit-complectation-table__td deficit-complectation-table__td_title"
              :colspan="columnCount"
              :data-testid="`${dataTestid}-RowTitle${idx}-TdTitle`"
            >
              <div
                class="deficit-complectation-table__title"
                :data-testid="`${dataTestid}-RowTitle${idx}-Title`"
              >
                {{ items.label }}
              </div>
            </YTableTd>
          </YTableRow>

          <YTableRow
            v-for="(item, idy) in items.items"
            :id="`${items.label}-${item.id}`"
            :key="`${idx}-${idy}-${item.id}`"
            class="deficit-complectation-table__row deficit-complectation-table__row_item"
            :data-testid="`${dataTestid}-TableRow${idx}${item.id}`"
          >
            <!-- checkbox -->
            <YTableTd
              v-if="isSelect"
              class="deficit-complectation-table__td no-print"
              :data-testid="`${dataTestid}-TableRow${idx}${item.id}-TdCheckbox`"
              @click="handleSelect(item, !item.isSelected)"
            >
              <div
                class="deficit-complectation-table__wrapper"
                :data-testid="`${dataTestid}-TableRow${idx}${item.id}-TdCheckbox-WrapperCheckbox`"
              >
                <YCheckbox
                  v-model="item.isSelected"
                  class="deficit-complectation-table__checkbox"
                  size="small"
                  :data-testid="`${dataTestid}-TableRow${idx}${item.id}-TdCheckbox-WrapperCheckbox-Checkbox`"
                  @change="value => handleSelect(item, value)"
                  @click.stop
                />
              </div>
            </YTableTd>

            <!-- popover -->
            <YTableTd
              v-if="
                item.type === SpetificationEntityKeys.listCbed ||
                item.type === SpetificationEntityKeys.listDetal
              "
              class="deficit-complectation-table__td no-print"
              :data-testid="`${dataTestid}-TableRow${idx}${item.id}-TdPopover`"
              @click.stop="togglePopover(`${idx}-${item.id}`, $event)"
            >
              <div
                class="deficit-complectation-table__wrapper"
                :data-testid="`${dataTestid}-TableRow${idx}${item.id}-TdPopover-WrapperPopover`"
              >
                <YPopover
                  class="deficit-complectation-table__popover"
                  tooltip="Операции"
                  :data-testid="`${dataTestid}-TableRow${idx}${item.id}-TdPopover-WrapperPopover-Popover`"
                  :is-show="statePopover.popoverOpen[`${idx}-${item.id}`]"
                  :options="item.popover"
                  @click.stop="togglePopover(`${idx}-${item.id}`, $event)"
                  @close="closePopover(`${idx}-${item.id}`)"
                />
              </div>
            </YTableTd>

            <YTableTd
              v-else
              class="deficit-complectation-table__td no-print"
              :data-testid="`${dataTestid}-TableRow${idx}${item.id}-TdPopover`"
            />

            <!-- обозначение принадлежности -->
            <YTableTd
              v-if="isFull"
              class="deficit-complectation-table__td"
              :data-testid="`${dataTestid}-TableRow${idx}${item.id}-SubDesignation`"
            >
              {{ item?.parent?.designation }}
            </YTableTd>

            <!-- Наименование принадлежности -->
            <YTableTd
              v-if="isFull"
              class="deficit-complectation-table__td link"
              :data-testid="`${dataTestid}-TableRow${idx}${item.id}-SUBName`"
              @click="handleClickParentName(item)"
            >
              <TableNameCell
                class="deficit-complectation-table"
                :attention="item?.parent?.attention"
                :data-testid="`${dataTestid}-TableRow${idx}${item.id}-SubName-NameCell`"
                :description="item?.parent?.description"
                :discontinued="item?.parent?.discontinued"
              >
                {{ item?.parent?.name }}
              </TableNameCell>
            </YTableTd>

            <!-- обозначение -->
            <YTableTd
              class="deficit-complectation-table__td"
              :data-testid="`${dataTestid}-TableRow${idx}${item.id}-Designation`"
            >
              {{ item.designation }}
            </YTableTd>

            <!-- Наименование -->
            <YTableTd
              class="deficit-complectation-table__td link"
              :data-testid="`${dataTestid}-TableRow${idx}${item.id}-Name`"
              @click="handleClickName(item)"
            >
              <TableNameCell
                class="deficit-complectation-table"
                :attention="item.attention"
                :data-testid="`${dataTestid}-TableRow${idx}${item.id}-Name-NameCell`"
                :description="item.description"
                :discontinued="item.discontinued"
              >
                {{ item.name }}
              </TableNameCell>
            </YTableTd>

            <!-- ЕИ -->
            <YTableTd
              class="deficit-complectation-table__td center"
              :data-testid="`${dataTestid}-TableRow${idx}${item.id}-Ei`"
            >
              {{ item.ei }}
            </YTableTd>

            <!-- Кол-во на ед. -->
            <YTableTd
              class="deficit-complectation-table__td center"
              :data-testid="`${dataTestid}-TableRow${idx}${item.id}-CountPerUnit`"
            >
              {{ item.countPerUnit }}
            </YTableTd>

            <!-- Потребность -->
            <YTableTd
              class="deficit-complectation-table__td center"
              :data-testid="`${dataTestid}-TableRow${idx}${item.id}-Demand`"
            >
              {{ item.demand }}
            </YTableTd>

            <!-- Дефицит по комплектации -->
            <YTableTd
              class="deficit-complectation-table__td center"
              :data-testid="`${dataTestid}-TableRow${idx}${item.id}-DeficitByComplectation`"
            >
              {{ item.deficitByComplectation }}
            </YTableTd>

            <!-- Собрано наборов родителя -->
            <YTableTd
              v-if="isFull"
              class="deficit-complectation-table__td center"
              :data-testid="`${dataTestid}-TableRow${idx}${item.id}-CollectedSetsOfParent`"
            >
              {{ item?.parent?.countCompleted || 0 }}
            </YTableTd>

            <!-- Общая потребность на склад -->
            <YTableTd
              class="deficit-complectation-table__td center"
              :class="{
                link:
                  item.type === SpetificationEntityKeys.listCbed ||
                  item.type === SpetificationEntityKeys.listDetal
              }"
              :data-testid="`${dataTestid}-TableRow${idx}${item.id}-TotalDemand`"
              @click="handleClickOnStorage(item)"
            >
              {{ item.totalDemand }}
            </YTableTd>

            <!-- Общий дефицит -->
            <YTableTd
              class="deficit-complectation-table__td center"
              :data-testid="`${dataTestid}-TableRow${idx}${item.id}-TotalDeficit`"
            >
              {{ item.totalDeficit }}
            </YTableTd>

            <!-- свободное кол-во -->
            <YTableTd
              class="deficit-complectation-table__td center"
              :data-testid="`${dataTestid}-TableRow${idx}${item.id}-FreeCount`"
            >
              {{ item.freeCount }}
            </YTableTd>

            <!-- Кол-во -->
            <YTableTd
              class="deficit-complectation-table__td center link"
              :data-testid="`${dataTestid}-TableRow${idx}${item.id}-Count`"
              @click="handleClickOnCount(item)"
              @click.middle="handleClickOnCount(item)"
            >
              {{ item.count }}
            </YTableTd>

            <!-- В наборах -->
            <YTableTd
              class="deficit-complectation-table__td center"
              :class="{
                link:
                  item.type === SpetificationEntityKeys.listCbed ||
                  item.type === SpetificationEntityKeys.listDetal
              }"
              :data-testid="`${dataTestid}-TableRow${idx}${item.id}-InKits`"
              @click="handleClickOnKits(item)"
            >
              {{ item.inKits }}
            </YTableTd>

            <!-- Место -->
            <YTableTd
              class="deficit-complectation-table__td center"
              :data-testid="`${dataTestid}-TableRow${idx}${item.id}-Pleace`"
            >
              {{ item.pleace }}
            </YTableTd>

            <!-- Статус -->
            <YTableTd
              class="deficit-complectation-table__td"
              :data-testid="`${dataTestid}-TableRow${idx}${item.id}-Status`"
            >
              <YBadges
                class="deficit-complectation-table__badges"
                disabled
                :data-testid="`${dataTestid}-TableRow${idx}${item.id}-Status-Badges`"
                :text="item.status"
                :type="item.statusType"
              />
            </YTableTd>

            <!-- Заказано на производство -->
            <YTableTd
              class="deficit-complectation-table__td center"
              :data-testid="`${dataTestid}-TableRow${idx}${item.id}-OrderedOnProduction`"
            >
              {{ item.orderedOnProduction }}
            </YTableTd>

            <!-- Процент готовности -->
            <YTableTd
              class="deficit-complectation-table__td"
              :data-testid="`${dataTestid}-TableRow${idx}${item.id}-Reandess`"
            >
              <div
                class="deficit-complectation-table__wrapper"
                :data-testid="`${dataTestid}-TableRow${idx}${item.id}-Reandess-wrapper`"
              >
                <TableProgressCell
                  class="deficit-complectation-table__progress"
                  :data-testid="`${dataTestid}-TableRow${idx}${item.id}-Reandess-progress`"
                  :percent="item.reandess"
                />
              </div>
            </YTableTd>
          </YTableRow>
        </template>
      </template>

      <YTableRow
        v-else
        class="deficit-complectation-table__row"
        :data-testid="`${dataTestid}-TableRowEmpty`"
      >
        <YTableTd
          class="deficit-complectation-table__td"
          :colspan="columnCount"
        >
          <div class="deficit-complectation-table__title">Нет данных</div>
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalCbed
          :id="state.selectedId"
          :data-testid="`${dataTestid}-ModalCbed`"
          :open="state.isShowCbedModal"
          @unmount="unmountCloseModal"
        />

        <ModalDetal
          :id="state.selectedId"
          :data-testid="`${dataTestid}-ModalDetal`"
          :open="state.isShowDetalModal"
          @unmount="unmountCloseModal"
        />

        <ModalMaterialInformation
          :id="state.selectedId"
          :data-testid="`${dataTestid}-ModalMaterialInformation`"
          :open="state.isShowMatertialModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalOperationPathMetaloworking
          :data-testid="`${dataTestid}-ModalOperationPathMetaloworking`"
          :metaloworking-id="state.selectedId"
          :open="state.isShowMetalloworkinOperationModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalOperationPath
          :assemble-id="state.selectedId"
          :data-testid="`${dataTestid}-ModalOperationPath`"
          :open="state.isShowAssembleOperationModal"
          @unmount-close="unmountCloseModal"
        />

        <AssemblyKitByParent
          :data-testid="`${dataTestid}-AssemblyKitByParent`"
          :entity-id="state.selectedId"
          :entity-type="state.selectedType"
          :open="state.isShowKitsByParents"
          @unmount-close="unmountCloseModal"
        />

        <ModalNeedShipmentsToSclad
          :id="state.selectedId"
          :data-testid="`${dataTestid}-ModalNeedShipmentsToSclad`"
          :open="state.isShowBelongin"
          :type="IzdType[state.selectedType]"
          @unmount-close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import AssemblyKitByParent from '@/components/Assembly/AssemblyKitByParent.vue';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking.vue';
import {
  IDeficitCompectationItem,
  IDeficitCompectationTableProps,
  IDeficitComplectationArrItems,
  IDeficitComplectationItemWithAction,
  IDeficitComplectationTableEmit
} from '@/components/Sclad/Complect/ModalsDeficit/interface';
import ModalNeedShipmentsToSclad from '@/components/Sclad/ModalNeedShipmentsToSclad.vue';
import usePopover from '@/extensions/popover/use-popover';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import TableProgressCell from '@/UI/Table/TableProgressCell.vue';
import { showMessage } from '@/utils';
import {
  ActionEntityTypes,
  EntityTypes,
  IzdType,
  openInNewTab,
  SpetificationEntityKeys
} from '@pksep/zod-shared';
import { computed, onMounted, reactive, watch } from 'vue';
import { useRouter } from 'vue-router';

defineOptions({
  name: 'DeficitComplectationTable'
});

const { closePopover, togglePopover, state: statePopover } = usePopover();
const router = useRouter();

const props = withDefaults(defineProps<IDeficitCompectationTableProps>(), {
  dataTestid: 'DeficitComplectationTable',
  isFull: false,
  isSelect: false
});

const emit = defineEmits<IDeficitComplectationTableEmit>();

const selectedItemsIds = computed<IDeficitComplectationArrItems<number>[]>(
  () => {
    return state.items.map(itemsType => ({
      label: itemsType.label,
      items: itemsType.items
        .filter(item => item.isSelected)
        .map(item => item.id)
    }));
  }
);

const isDisabledTotalCheckbox = computed(
  () =>
    state.items.flatMap(items => items.items.map(item => item.id)).length === 0
);

const columnCount = computed(() => {
  // минимальный размер
  let count = 16;

  // Добавляем колонку выбора
  if (props.isSelect) count += 1;

  // Добавляем колонки из полного представления
  if (props.isFull) count += 3;

  return count;
});

const state = reactive<{
  items:
    | IDeficitComplectationArrItems<IDeficitComplectationItemWithAction>[]
    | null;
  isTotalSelect: boolean;
  isShowCbedModal: boolean;
  isShowDetalModal: boolean;
  isShowMatertialModal: boolean;
  isShowProductModal: boolean;
  isShowMetalloworkinOperationModal: boolean;
  isShowAssembleOperationModal: boolean;
  isShowKitsByParents: boolean;
  isShowBelongin: boolean;
  selectedId: number | null;
  selectedType: ActionEntityTypes | null;
}>({
  items: [],
  isTotalSelect: false,
  isShowCbedModal: false,
  isShowDetalModal: false,
  isShowMatertialModal: false,
  isShowAssembleOperationModal: false,
  isShowProductModal: false,
  isShowMetalloworkinOperationModal: false,
  isShowKitsByParents: false,
  isShowBelongin: false,
  selectedId: null,
  selectedType: null
});

const unmountCloseModal = (): void => {
  state.isShowCbedModal = false;
  state.isShowDetalModal = false;
  state.isShowMatertialModal = false;
  state.isShowAssembleOperationModal = false;
  state.isShowProductModal = false;
  state.isShowMetalloworkinOperationModal = false;
  state.isShowKitsByParents = false;
  state.isShowBelongin = false;
  state.selectedId = null;
  state.selectedType = null;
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

/**
 * Обрабатывает клик по наименованию
 *
 * Открывает модальное окно краткой информации по типу (сборка, деталь, материал)
 * @param item
 */
const handleClickName = (item: IDeficitComplectationItemWithAction): void => {
  state.selectedId = item.id;
  switch (item.type) {
    case SpetificationEntityKeys.listCbed:
      state.isShowCbedModal = true;
      break;

    case SpetificationEntityKeys.listDetal:
      state.isShowDetalModal = true;
      break;

    case SpetificationEntityKeys.listPokDet:
      state.isShowMatertialModal = true;
      break;

    case SpetificationEntityKeys.materialList:
      state.isShowMatertialModal = true;
      break;

    default:
      break;
  }
};

const handleClickParentName = (
  item: IDeficitComplectationItemWithAction
): void => {
  if (!item.parent) return;
  state.selectedId = item.parent.id;
  switch (item.parent.type) {
    case EntityTypes.cbed:
      state.isShowCbedModal = true;
      break;

    case EntityTypes.product:
      state.isShowProductModal = true;
      break;
  }
};

/**
 * Обрабатывает клик по наборам
 *
 * Открывает модальное окно "Набор по родителям"  по типу (сборка, деталь)
 * @param item
 */
const handleClickOnKits = (item: IDeficitComplectationItemWithAction): void => {
  if (
    !(
      item.type === SpetificationEntityKeys.listDetal ||
      item.type === SpetificationEntityKeys.listCbed
    )
  )
    return;
  state.selectedId = item.id;
  state.selectedType = item.entityType;

  state.isShowKitsByParents = true;
};

/**
 * Обрабатывает клик по "общая потребность на склад"
 *
 * Открывает модальное окно "Принадлежность" по типу (сборка, деталь)
 * @param item
 */
const handleClickOnStorage = (
  item: IDeficitComplectationItemWithAction
): void => {
  state.selectedId = item.id;
  state.selectedType = item.entityType;

  state.isShowBelongin = true;
};

/**
 * Обрабатывает клик на "Кол-во"
 *
 * Открывает страницу ревизи в новой вкладке
 * @param entityId
 * @param entityType
 */
const handleClickOnCount = (
  item: IDeficitComplectationItemWithAction
): void => {
  const route = router.resolve({
    name: 'revision',
    params: {
      entityId: item.id,
      entityType: item.entityType
    }
  });

  openInNewTab(route.fullPath);
};

/**
 * Обрабатывает событие выбора элемента
 * @param item
 * @param isSeleced
 */
const handleSelect = (
  item: IDeficitComplectationItemWithAction,
  isSeleced: boolean
): void => {
  item.isSelected = isSeleced;

  checkAndSetTotalSelect();

  emit('unmount-select', selectedItemsIds.value);
};

/**
 * Устанавливает состояние для глобального чекбокаса таблицы
 *
 * Если элементов нет, то сбрасывает состояние глобального чекбокса
 *
 * Если все элементы выбраны, то устанавливает состояние глобального чекбокса
 */
const checkAndSetTotalSelect = (): void => {
  let isSelect = state.items.length === 0 ? false : true;

  if (isSelect)
    isSelect = state.items
      .flatMap(items => items.items.map(item => item))
      .every(item => item.isSelected);

  state.isTotalSelect = isSelect;
};

/**
 * Обрабатывает событие изменения глобального чекбокса таблицы
 *
 * Изменяет состояние чекбоксов всех элементов
 * @param isSelected
 */
const handleTotalSelect = (isSelected: boolean): void => {
  state.isTotalSelect = isSelected;

  state.items.forEach(itemsType => {
    itemsType.items.forEach(item => {
      item.isSelected = isSelected;
    });
  });

  emit('unmount-select', selectedItemsIds.value);
};

/**
 * Возвращает элемент с действиями
 * @param item
 */
const getItemWithAction = (
  item: IDeficitCompectationItem
): IDeficitComplectationItemWithAction => {
  return {
    ...item,
    isSelected: false,
    popover: [
      {
        value: 'Операции',
        function: () => {
          if (item.type === SpetificationEntityKeys.listDetal) {
            if (!item.metalloworkingId) {
              showMessage('', 'Деталь не отправлена на сборку', 'i');
              return;
            }

            state.selectedId = item.metalloworkingId;
            state.isShowMetalloworkinOperationModal = true;
          }

          if (item.type === SpetificationEntityKeys.listCbed) {
            if (!item.assembleId) {
              showMessage('', 'Сборка не отправлена на сборку', 'i');
              return;
            }

            state.selectedId = item.assembleId;
            state.isShowAssembleOperationModal = true;
          }
        }
      }
    ]
  };
};

/**
 * Инициализирует данные
 */
const init = (): void => {
  state.items = props.items.map(item => ({
    label: item.label,
    items: item.items.map(item => getItemWithAction(item))
  }));
};

onMounted(() => {
  init();
});
</script>

<style scoped>
.deficit-complectation-table {
  color: var(--text-color);
}

.deficit-complectation-table__head-row {
  position: sticky;
  top: 0;
}

.deficit-complectation-table__head-row_sub {
  color: var(--primary-color);
}

th.deficit-complectation-table__th {
  line-height: 100%;
  height: 30px;
  border-bottom: 0.5px solid var(--border-color);
}

.deficit-complectation-table
  .deficit-complectation-table__head-row_sub
  th.deficit-complectation-table__th {
  height: 50px;
}

.deficit-complectation-table__head-row_sub
  th.deficit-complectation-table__th:first-child {
  border-left: 0.5px solid var(--border-color);
}

.deficit-complectation-table__th_checkbox {
  width: 50px;
}

.deficit-complectation-table__th_popover {
  width: 28px;
}

.deficit-complectation-table__th_designation {
  width: 170px;
}

.deficit-complectation-table__th_name {
  width: 250px;
}

.deficit-complectation-table__th_ei,
.deficit-complectation-table__th_count-per-unit {
  width: 70px;
}

.deficit-complectation-table__th_demand {
  width: 120px;
}

.deficit-complectation-table__th_deficit-by-complectation,
.deficit-complectation-table__th_order-on-production {
  width: 125px;
}

.deficit-complectation-table__th_total-demand {
  width: 110px;
}

.deficit-complectation-table__th_total-deficit {
  width: 90px;
}

th.deficit-complectation-table__th_on-storage {
  width: 340px;
  border-bottom: 0.5px solid transparent;
}

.deficit-complectation-table__th_status {
  width: 105px;
}

th.deficit-complectation-table__th_belongin {
  width: 285px;
  border-bottom: 0.5px solid transparent;
}

.deficit-complectation-table__th_sub-designation {
  width: 135px;
}

.deficit-complectation-table__th_sub-name {
  width: 150px;
}

.deficit-complectation-table__th_complited-by-parent {
  width: 110px;
}

.deficit-complectation-table__th_readness {
  width: 115px;
}

.deficit-complectation-table__th_free-count,
.deficit-complectation-table__th_in-kits {
  width: 90px;
}

.deficit-complectation-table__th_count,
.deficit-complectation-table__th_pleace {
  width: 80px;
}

.deficit-complectation-table__td {
  hyphens: auto;
  overflow-wrap: anywhere;
}

.deficit-complectation-table__td_title {
  position: relative;
  color: var(--primary-color);
  font-weight: 700;
  font-size: 14px;
}

.deficit-complectation-table__title {
  position: sticky;
  display: inline-block;
  left: 50%;
  transform: translateX(-50%);
}

.deficit-complectation-table__wrapper {
  display: flex;
  justify-content: center;
}
</style>
