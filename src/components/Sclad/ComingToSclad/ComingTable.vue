<template>
  <YTableNew class="coming-table" :data-testid @unmount-scroll="unmountScroll">
    <template #head>
      <YHeadTableRowNew
        class="coming-table__head-row"
        :data-testid="`${dataTestid}-HeadRow`"
      >
        <YTableTh
          class="coming-table__th coming-table__th_checkbox"
          :data-testid="`${dataTestid}-HeadRow-Checkbox`"
        >
          <div
            class="coming-table__wrapper"
            :data-testid="`${dataTestid}-HeadRow-Checkbox-Wrapper`"
          >
            <YCheckbox
              v-model="state.isAllSelected"
              class="coming-table__checkbox"
              size="small"
              :data-testid="`${dataTestid}-HeadRow-Checkbox-Wrapper-Checkbox`"
              :disabled="!isTotalAvailable"
              @change="handleChangeAllSelected"
            />
          </div>
        </YTableTh>

        <YTableTh
          class="coming-table__th coming-table__th_popover"
          :data-testid="`${dataTestid}-HeadRow-ThPopover`"
        />

        <YTableTh
          class="coming-table__th coming-table__th_designation"
          :data-testid="`${dataTestid}-HeadRow-ThDesignation`"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="coming-table__th coming-table__th_image"
          :data-testid="`${dataTestid}-HeadRow-ThImage`"
        >
          Изображение
        </YTableTh>

        <YTableTh
          class="coming-table__th coming-table__th_name"
          :data-testid="`${dataTestid}-HeadRow-ThName`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          v-if="isCbed"
          class="coming-table__th coming-table__th_type"
          :data-testid="`${dataTestid}-HeadRow-ThType`"
        >
          Тип
        </YTableTh>

        <YTableTh
          class="coming-table__th coming-table__th_counts"
          :data-testid="`${dataTestid}-HeadRow-ThCounts`"
        >
          Заказано
        </YTableTh>

        <YTableTh
          class="coming-table__th coming-table__th_count-parish"
          :data-testid="`${dataTestid}-HeadRow-ThCountParish`"
        >
          Кол-во на приход
        </YTableTh>

        <YTableTh
          class="coming-table__th coming-table__th_max"
          :data-testid="`${dataTestid}-HeadRow-ThMax`"
        >
          Макс. доступное по отметкам
        </YTableTh>

        <YTableTh
          class="coming-table__th coming-table__th_procent"
          :data-testid="`${dataTestid}-HeadRow-ThProcent`"
        >
          Процент готовности
        </YTableTh>

        <YTableTh
          class="coming-table__th coming-table__th_plane"
          :data-testid="`${dataTestid}-HeadRow-ThPlane`"
        >
          План. дата прихода
        </YTableTh>
      </YHeadTableRowNew>
    </template>

    <template #search>
      <YSearch
        class="coming-table__search"
        placeholder="Поиск по обозначению и наименованию"
        show-history
        :data-testid="`${dataTestid}-Search`"
        @choosed="unmountSearch"
        @enter="unmountSearch"
      />
    </template>

    <template #body>
      <YTableRowNew
        v-for="coming in state.comings"
        :key="coming.id"
        class="coming-table__row"
        :class="{ 'coming-table__row_disabled': !coming.maxCreateKol }"
        :data-testid="`${dataTestid}-Row${coming.id}`"
        @mousedown="handleChangeSelected(coming, !coming.isSelected)"
      >
        <YTableTd
          class="coming-table__td"
          :data-testid="`${dataTestid}-Row${coming.id}-TdCheckbox`"
        >
          <div
            class="coming-table__wrapper"
            :data-testid="`${dataTestid}-Row${coming.id}-TdCheckbox-Wrapper`"
          >
            <YCheckbox
              v-model="coming.isSelected"
              class="coming-table__checkbox"
              size="small"
              :data-testid="`${dataTestid}-Row${coming.id}-TdCheckbox-Wrapper-Checkbox`"
              :disabled="!coming.maxCreateKol"
              @change="isSelected => handleChangeSelected(coming, isSelected)"
              @mousedown.stop
            />
          </div>
        </YTableTd>

        <YTableTd
          class="coming-table__td"
          :data-testid="`${dataTestid}-Row${coming.id}-TdPopover`"
          @click.stop="togglePopover(coming.id, $event)"
          @mousedown.stop
        >
          <div
            class="coming-table__wrapper"
            :data-testid="`${dataTestid}-Row${coming.id}-TdPopover-Wrapper`"
          >
            <YPopover
              class="coming-table__popver"
              tooltip="Заказы, операции"
              :data-testid="`${dataTestid}-Row${coming.id}-TdPopover-Wrapper-Popover`"
              :is-show="statePopover.popoverOpen[coming.id]"
              :options="coming.popover"
              @close="closePopover(coming.id)"
            />
          </div>
        </YTableTd>

        <!-- Обозначение -->
        <YTableTd
          class="coming-table__td"
          :data-testid="`${dataTestid}-Row${coming.id}-TdDesignation`"
        >
          {{ coming.designation }}
        </YTableTd>

        <!-- Изображение -->
        <YTableTd
          class="coming-table__td coming-table__td_center"
          :data-testid="`${dataTestid}-Row${coming.id}-TdImage`"
        >
          <TableImage
            class="coming-table__image"
            :ava-alt="coming.name"
            :ava-path="coming?.avaPath"
            :data-testid="`${dataTestid}-Row${coming.id}-TdImage-Image`"
          />
        </YTableTd>

        <!-- Наименование -->
        <YTableTd
          class="coming-table__td coming-table__td_link"
          :data-testid="`${dataTestid}-Row${coming.id}-TdName`"
          @click="handleClickName(coming)"
          @mousedown.stop
        >
          <div
            class="coming-table__label"
            :data-testid="`${dataTestid}-Row${coming.id}-TdName-Label`"
          >
            {{ coming.name }}

            <div
              class="coming-table__icons"
              :data-testid="`${dataTestid}-Row${coming.id}-TdName-Label-Icons`"
            >
              <DiscontinuedIcon
                v-if="returnComintEntity(coming)?.discontinued"
                :data-testid="`${dataTestid}-Row${coming.id}-TdName-Label-Icons-DiscontinuedIcon`"
              />

              <AlertTriangle
                v-if="returnComintEntity(coming)?.attention"
                :data-testid="`${dataTestid}-Row${coming.id}-TdName-Label-Icons-AlertTriangle`"
                :text="returnComintEntity(coming)?.description"
              />
            </div>
          </div>
        </YTableTd>

        <!-- Тип -->
        <YTableTd
          v-if="isCbed"
          class="coming-table__td"
          :data-testid="`${dataTestid}-Row${coming.id}-TdType`"
        >
          <YBadges
            type="contrast-blue"
            disabled
            :data-testid="`${dataTestid}-Row${coming.id}-TdType-Badges`"
            :text="$t(`entityType.${coming.type}`)"
          />
        </YTableTd>

        <!-- Заказано(все заказаны - сделанные) -->
        <YTableTd
          class="coming-table__td coming-table__td_center"
          :data-testid="`${dataTestid}-Row${coming.id}-TdShipment`"
        >
          {{ coming.kolvo_shipments - coming.kolvo_create }}
        </YTableTd>

        <!-- Кол-во на приход -->
        <YTableTd
          v-if="isMetalloworking"
          class="coming-table__td coming-table__td_input"
          :data-testid="`${dataTestid}-Row${coming.id}-TdInput`"
        >
          <YInputNumber
            v-model="coming.countParish"
            class="coming-table__input minor"
            size="small"
            is-integer
            :data-testid="`${dataTestid}-Row${coming.id}-TdInput-Input`"
            :disabled="isCbed"
            :max="coming.maxCreateKol"
            :min="coming.maxCreateKol ? 1 : 0"
            @mousedown.stop
          />
        </YTableTd>

        <YTableTd
          v-if="isCbed"
          class="coming-table__td coming-table__td_center coming-table__td_link"
          :data-testid="`${dataTestid}-Row${coming.id}-TdParish`"
          @click="handleClickOnParish(coming)"
          @mousedown.stop
        >
          {{ coming.countParish }}
        </YTableTd>

        <!-- Макс. доступное по отметкам -->
        <YTableTd
          class="coming-table__td coming-table__td_center"
          :data-testid="`${dataTestid}-Row${coming.id}-TdMax`"
        >
          {{ coming.maxCreateKol }}
        </YTableTd>

        <!-- Процент готовности -->
        <YTableTd
          class="coming-table__td"
          :data-testid="`${dataTestid}-Row${coming.id}-TdPercent`"
        >
          <div
            class="coming-table__wrapper coming-table__wrapper_percent"
            :data-testid="`${dataTestid}-Row${coming.id}-TdPercent-Wrapper`"
          >
            <YCircularProgress
              :data-testid="`${dataTestid}-Row${coming.id}-TdPercent-Wrapper-CircularProgress`"
              :percent="precentWorksAsOperation(coming)"
            />

            <div
              class="coming-table__percent"
              :data-testid="`${dataTestid}-Row${coming.id}-TdPercent-Wrapper-Percent`"
            >
              {{ precentWorksAsOperation(coming) }}%
            </div>
          </div>
        </YTableTd>

        <!-- План. дата прихода -->
        <YTableTd
          class="coming-table__td"
          :data-testid="`${dataTestid}-Row${coming.id}-TdPlanDate`"
        >
          {{ compareShipmentWorkingDate(coming) }}
        </YTableTd>
      </YTableRowNew>

      <Teleport to="body">
        <ModalShipmentsToIzed
          v-if="state.keyOrders"
          :id="state.selectedId"
          :key="state.keyOrders"
          :data-testid="`${dataTestid}-ModalShipmentsToIzed`"
          :type="state.selectedType"
        />

        <ModalOperationPath
          :assemble-id="state.selectedId"
          :data-testid="`${dataTestid}-ModalOperationPath`"
          :open="state.isShowAssembleOperation"
          @unmount-close="unmountCloseModal"
        />

        <ModalOperationPathMetaloworking
          :data-testid="`${dataTestid}-ModalOperationPathMetaloworking`"
          :metaloworking-id="state.selectedId"
          :open="state.isShowMetalloworkingOperation"
          @unmount-close="unmountCloseModal"
        />

        <ModalDetal
          v-if="state.isShowDetal"
          :id="state.selectedEntityId"
          :data-testid="`${dataTestid}-ModalDetal`"
          @unmount="unmountCloseModal"
        />

        <ModalProduct
          :id="state.selectedEntityId"
          :data-testid="`${dataTestid}-ModalProduct`"
          :open="state.isShowProduct"
          @unmount="unmountCloseModal"
        />

        <ModalCbed
          :id="state.selectedEntityId"
          :data-testid="`${dataTestid}-ModalCbed`"
          :open="state.isShowCbed"
          @unmount="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTableNew>
</template>

<script setup lang="ts">
import ModalOperationPath from '@/components/Assembly/ModalOperationPath.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking.vue';
import {
  IComingTableProps,
  IComingTableEmit,
  IComingWithPopover,
  IComing
} from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';
import usePopover from '@/extensions/popover/use-popover';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import TableImage from '@/UI/TableImage.vue';
import { showMessage } from '@/utils';
import {
  compareShipmentWorkingDate,
  ModelCbed,
  ModelDetal,
  ModelProduct,
  EntityTypes,
  precentWorksAsOperation,
  WaybilTypeComingEnums
} from '@pksep/zod-shared';
import { random } from 'lodash';
import { computed, onMounted, reactive, watch } from 'vue';

defineOptions({
  name: 'ComingTable'
});

const { togglePopover, state: statePopover, closePopover } = usePopover();

const isTotalAvailable = computed(() =>
  state.comings.some(coming => Boolean(coming.maxCreateKol))
);

const props = withDefaults(defineProps<IComingTableProps>(), {
  dataTestid: 'comingTable'
});
const emit = defineEmits<IComingTableEmit>();

const isCbed = computed(() => props.type === WaybilTypeComingEnums.cbed);
const isMetalloworking = computed(
  () => props.type === WaybilTypeComingEnums.metal
);

const state = reactive<{
  comings: IComingWithPopover[];
  isAllSelected: boolean;
  isShowOrders: boolean;
  isShowDetal: boolean;
  isShowProduct: boolean;
  isShowCbed: boolean;
  isShowAssembleOperation: boolean;
  isShowMetalloworkingOperation: boolean;
  selectedId: number | null;
  selectedEntityId: number | null;
  selectedType: EntityTypes;
  selectedIds: number[];
  keyOrders: number;
  keyMetalloworkingOperation: number | null;
}>({
  comings: [],
  isAllSelected: false,
  isShowOrders: false,
  isShowDetal: false,
  isShowCbed: false,
  isShowProduct: false,
  isShowAssembleOperation: false,
  isShowMetalloworkingOperation: false,
  selectedId: null,
  selectedEntityId: null,
  keyOrders: null,
  keyMetalloworkingOperation: null,
  selectedType: EntityTypes.detal,
  selectedIds: []
});

const unmountSearch = (value: string): void => {
  emit('unmount-search', value);
};

const unmountScroll = (event: Event): void => {
  emit('unmount-scroll', event);
};

const unmountCloseModal = (): void => {
  state.isShowDetal = false;
  state.selectedEntityId = null;
  state.isShowCbed = false;
  state.isShowProduct = false;
  state.isShowAssembleOperation = false;
  state.isShowMetalloworkingOperation = false;
  state.keyMetalloworkingOperation = null;
};

watch(
  [() => props.comings, () => props.hideIds],
  () => {
    init();
  },
  {
    deep: true
  }
);

const handleClickOrders = (coming: IComing): void => {
  state.selectedId = coming.entityId;
  state.selectedType = coming.type;
  state.isShowOrders = true;
  state.keyOrders = random(1, 999);
};

const handleClickOperations = (coming: IComing): void => {
  state.selectedId = coming.id;

  if (coming.type === EntityTypes.detal) {
    state.isShowMetalloworkingOperation = true;
    state.keyMetalloworkingOperation = random(1, 999);
  } else {
    state.isShowAssembleOperation = true;
  }
};

const handleClickName = (coming: IComingWithPopover): void => {
  state.selectedEntityId = coming.entityId;
  switch (coming.type) {
    case EntityTypes.detal:
      state.isShowDetal = true;
      break;

    case EntityTypes.cbed:
      state.isShowCbed = true;
      break;

    case EntityTypes.product:
      state.isShowProduct = true;
      break;

    default:
      break;
  }
};

/**
 * Обрабатывает клик на количество при сборках
 * @param id
 */
const handleClickOnParish = (coming: IComing): void => {
  if (coming.maxCreateKol > 0) {
    emit('unmount-select-kits', coming.id);
  } else {
    showMessage('', 'У сборки нет кол-ва на приход', 'i');
  }
};

const returnComintEntity = (entity): ModelProduct | ModelCbed | ModelDetal => {
  return entity?.detal || entity?.cbed || entity?.product || null;
};

const handleChangeAllSelected = (isSelected: boolean): void => {
  state.isAllSelected = isSelected;

  state.comings = state.comings.map(coming => ({
    ...coming,
    isSelected: coming.maxCreateKol ? isSelected : false
  }));

  if (isSelected) {
    const permittedComings = state.comings.filter(coming => coming.isSelected);
    emit('unmount-select', permittedComings);
  } else {
    emit('unmount-select', []);
  }
};

const handleChangeSelected = (
  coming: IComingWithPopover,
  isSelected: boolean
): void => {
  if (coming.maxCreateKol) {
    coming.isSelected = isSelected;
    setAllSelected();

    const selectedComings = state.comings.filter(coming => coming.isSelected);
    emit('unmount-select', selectedComings);
  }
};

const setAllSelected = (): void => {
  const isEveryUnavailable = state.comings.every(
    coming => !coming.maxCreateKol
  );
  if (state.comings.length === 0 || isEveryUnavailable) {
    state.isAllSelected = false;
    return;
  }

  state.isAllSelected = state.comings.every(
    coming => coming.isSelected || !coming.maxCreateKol
  );
};

const getComings = (): IComingWithPopover[] => {
  const showingComings = props.comings.filter(
    coming => !props.hideIds.includes(coming.id)
  );

  const result: IComingWithPopover[] = showingComings.map(coming => ({
    ...coming,
    popover: [
      {
        value: 'Заказы',
        function: () => {
          handleClickOrders(coming);
        }
      },
      {
        value: 'Операции',
        function: () => {
          handleClickOperations(coming);
        }
      }
    ]
  }));

  return result;
};

const init = (): void => {
  // Получаем уже отмеченные элементы
  const selectedIds = state.comings
    .filter(coming => coming.isSelected)
    .map(coming => coming.id);

  // получаем новые элементы
  state.comings = getComings();

  // если среди новых есть старые отмеченные элементы, то выставляем им значения выбора
  state.comings = state.comings.map(coming => {
    const isSelected = selectedIds.includes(coming.id);
    return {
      ...coming,
      isSelected
    };
  });

  setAllSelected();
  const permittedComings = state.comings.filter(coming => coming.isSelected);
  emit('unmount-select', permittedComings);
};

onMounted(() => {
  init();
});
</script>

<style scoped>
:deep(.scroll-wrapper__slot) {
  background-color: var(--white);
}

.coming-table {
  color: var(--text-color);
}

th.coming-table__th {
  line-height: 100%;
  height: 66px;

  --th-horizontal-padding: 4px;
}
.coming-table__th_checkbox {
  width: 52px;
}

.coming-table__th_popover {
  width: 28px;
}

.coming-table__th_designation,
.coming-table__th_counts,
.coming-table__th_plane {
  width: 120px;
}

.coming-table__th_image {
  width: 140px;
}

.coming-table__th_name {
  width: 265px;
}

.coming-table__th_type {
  width: 70px;
}

.coming-table:has(.coming-table__th_type) .coming-table__th_name {
  width: 190px;
}

.coming-table__th_count-parish {
  width: 115px;
}

.coming-table__th_max,
.coming-table__th_procent {
  width: 100px;
}

.coming-table__wrapper {
  display: flex;
  justify-content: center;
}

.coming-table__wrapper_percent {
  gap: 10px;
}

.coming-table__percent {
  min-width: 4.7ch;
}

.coming-table__search {
  max-width: 580px;
}

.coming-table .coming-table__row_disabled {
  cursor: inherit;
}

.coming-table__td {
  --td-vertical-padding: 2px;
  hyphens: auto;
  overflow-wrap: anywhere;
}

.coming-table__td_input {
  --td-vertical-padding: 4px;
}

.coming-table__td_center {
  text-align: center;
}

.coming-table__td_link {
  color: var(--link-color);
  text-decoration: underline;
  text-decoration-skip-ink: none;
  text-underline-offset: 3px;
  cursor: pointer;
}

.coming-table__input {
  width: 100%;
}

.coming-table__image {
  --width: 85px;
  --height: 76px;
  border-radius: 5px;
}

.coming-table__label {
  display: flex;
  gap: 10px;
  justify-content: space-between;
}

.coming-table__icons {
  display: flex;
  align-items: center;
}

.coming-table__alert {
  color: var(--warning-color);
}
</style>
