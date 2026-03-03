<template>
  <YTable class="executive-table">
    <template #colspan>
      <!-- <col class="executive-table__col executive-table__col_draggable" /> -->
      <col class="executive-table__col executive-table__col_popover" />
      <col class="executive-table__col executive-table__col_number" />
      <col class="executive-table__col executive-table__col_numbe-pt" />
      <col class="executive-table__col executive-table__col_by-abstract" />

      <col class="executive-table__col executive-table__col_execute-date" />
      <col class="executive-table__col executive-table__col_description" />
      <col class="executive-table__col executive-table__col_create-mark" />
      <col class="executive-table__col executive-table__col_type" />
      <col class="executive-table__col executive-table__col_image" />
      <col class="executive-table__col executive-table__col_designation" />
      <col class="executive-table__col executive-table__col_name" />
      <col
        v-if="false"
        class="executive-table__col executive-table__col_time-work-deficit"
      />
      <col class="executive-table__col executive-table__col_start-time" />
      <col class="executive-table__col executive-table__col_required-time" />
      <col class="executive-table__col executive-table__col_calculated-time" />
      <col
        class="executive-table__col executive-table__col_calculated-time-execute"
      />
      <col class="executive-table__col executive-table__col_quantity-by-pt" />
      <col class="executive-table__col executive-table__col_remaining" />
      <col class="executive-table__col executive-table__col_time-produce" />
      <col class="executive-table__col executive-table__col_operation" />
      <col
        class="executive-table__col executive-table__col_previous-operation"
      />
      <col
        class="executive-table__col executive-table__col_current-operation"
      />
      <col class="executive-table__col executive-table__col_next-operation" />
      <col class="executive-table__col executive-table__col_date-finished" />
      <col class="executive-table__col executive-table__col_time" />
      <col class="executive-table__col executive-table__col_count-finished" />
    </template>

    <template #head>
      <YHeadTableRow class="executive-table__head-row">
        <!-- <YTableTh class="executive-table__th" rowspan="2" /> -->

        <YTableTh class="executive-table__th" rowspan="2" />

        <YTableTh class="executive-table__th" rowspan="2"> № </YTableTh>

        <YTableTh class="executive-table__th" rowspan="2"> № ПЗ </YTableTh>

        <YTableTh class="executive-table__th" rowspan="2">
          {{ executerThLabel }}
        </YTableTh>

        <YTableTh class="executive-table__th" rowspan="2">
          Дата выполнения
        </YTableTh>

        <YTableTh class="executive-table__th" rowspan="2"> Описание </YTableTh>

        <YTableTh class="executive-table__th" rowspan="2">
          Создать отметку
        </YTableTh>

        <YTableTh class="executive-table__th" rowspan="2"> Тип </YTableTh>

        <YTableTh class="executive-table__th" rowspan="2">
          Изображение
        </YTableTh>

        <YTableTh class="executive-table__th" rowspan="2">
          Обозначение
        </YTableTh>

        <YTableTh class="executive-table__th" rowspan="2">
          Наименование
        </YTableTh>

        <YTableTh v-if="false" class="executive-table__th" rowspan="2">
          Время изг. дефицитных Д и СБ
        </YTableTh>

        <YTableTh class="executive-table__th" rowspan="2">
          Начало работ по операции
        </YTableTh>

        <YTableTh class="executive-table__th" rowspan="2">
          Дата требуемой готовности на операцию
        </YTableTh>

        <YTableTh class="executive-table__th" rowspan="2">
          Дата планируемой готовности на операцию
        </YTableTh>

        <YTableTh class="executive-table__th" rowspan="2">
          Расчётное время выполнения ч/мин
        </YTableTh>

        <YTableTh class="executive-table__th" rowspan="2">
          Кол-во заказанное по ПЗ
        </YTableTh>

        <YTableTh class="executive-table__th" rowspan="2">
          Осталось сделать
        </YTableTh>

        <YTableTh class="executive-table__th" rowspan="2">
          Время на изготовление ч/мин
        </YTableTh>

        <YTableTh class="executive-table__th" rowspan="2"> Операции </YTableTh>

        <YTableTh class="executive-table__th" rowspan="2">
          Предыдущая операция
        </YTableTh>

        <YTableTh class="executive-table__th" rowspan="2">
          Текущая операция
        </YTableTh>

        <YTableTh class="executive-table__th" rowspan="2">
          Следующая операция
        </YTableTh>

        <YTableTh class="executive-table__th" colspan="3" rowspan="1">
          Отметки о выполнении
        </YTableTh>
      </YHeadTableRow>

      <YHeadTableRow class="executive-table__head-row">
        <YTableTh class="executive-table__th"> Дата исполнения </YTableTh>

        <YTableTh class="executive-table__th"> Время ч/мин </YTableTh>

        <YTableTh class="executive-table__th"> Кол-во, собрано </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow
        v-for="(position, pIdx) in state.positons"
        :key="`${position.id}-${position.entityId}`"
        class="executive-table__row"
      >
        <!-- Перетаскивание -->
        <!-- <YTableTd class="executive-table__td executive-table__td_drag">
              <div class="executive-table__wrapper">
                <YIcon color="var(--grey4)" name="move" />
              </div>
            </YTableTd> -->

        <!-- Popopover -->
        <YTableTd
          class="executive-table__td center"
          :data-testid="`${dataTestid}-Row${position.id}-Popover`"
          @click.stop="togglePopover(position.operationPosId, $event)"
        >
          <div
            class="executive-table__wrapper"
            :data-testid="`${dataTestid}-Row${position.id}-Popover-Wrapper`"
          >
            <YPopover
              class="executive-table__popover"
              :data-testid="`${dataTestid}-Row${position.id}-Popover-Wrapper`"
              :is-show="statePopover.popoverOpen[position.operationPosId]"
              :options="[
                {
                  value: 'Список заказов',
                  function: () => {
                    openShipmentsModal(position);
                  }
                }
              ]"
              @click.stop="togglePopover(position.operationPosId, $event)"
              @close="closePopover"
            />
          </div>
        </YTableTd>

        <!-- № -->
        <YTableTd class="executive-table__td center">
          {{ pIdx + 1 }}
        </YTableTd>

        <!-- № ПЗ -->
        <YTableTd class="executive-table__td center">
          {{ position.id }}
        </YTableTd>

        <!-- Сущность (Оборудование / пользователь) -->
        <YTableTd class="executive-table__td">
          <YBaseFilter
            class="executive-table__equipment-filter"
            is-search
            is-use-anchor
            :options="stateEquipment.options"
            @change="
              (id: string) => handleChangeExecuter(position.operationPosId, id)
            "
            @unmount-pagination="paginate"
          >
            <template #body="slotBodyProps">
              <div
                v-if="position.executerEntity"
                class="executive-table__executer-wrapper"
              >
                <div
                  class="executive-table__executer link"
                  @click="handleClickOnExecuter(position)"
                >
                  {{ position?.executerEntity?.label }}
                </div>

                <YButton
                  class="executive-table__executer-button"
                  size="little"
                  type="secondary"
                  @click="
                    () => {
                      handleResetExecuter(position.operationPosId);
                      slotBodyProps.closeOpenList();
                    }
                  "
                >
                  <YIcon
                    class="executive-table__executer-icon"
                    height="16"
                    name="reset"
                    width="16"
                  />
                </YButton>
              </div>

              <div v-else class="executive-table__executer-empty">
                <YButton
                  class="executive-table__executer-button"
                  size="little"
                  type="secondary"
                  @click="slotBodyProps.closeOpenList"
                >
                  Выбрать
                </YButton>
              </div>
            </template>
          </YBaseFilter>
        </YTableTd>

        <!-- Дата выполнения -->
        <YTableTd class="executive-table__td center">
          {{ position.dateExecution }}
        </YTableTd>

        <!-- Описание -->
        <YTableTd class="executive-table__td">
          {{ position.positionDescription }}
        </YTableTd>

        <!-- Создать отметку -->
        <YTableTd class="executive-table__td">
          <div class="executive-table__wrapper">
            <YButton
              class="executive-table__button"
              type="ghost"
              @click="handleClickCreateMark(position)"
            >
              <YIcon
                class="executive-table__icon"
                height="16"
                name="open-document"
                width="16"
              />
            </YButton>
          </div>
        </YTableTd>

        <!-- Тип -->
        <YTableTd class="executive-table__td">
          <div class="executive-table__wrapper">
            <YBadges
              class="executive-table__badges"
              type="contrast-blue"
              disabled
              :text="position.typeLabel"
            />
          </div>
        </YTableTd>

        <!-- Изображение -->
        <YTableTd class="executive-table__td">
          <TableImage
            class="executive-table__image"
            :ava-alt="position.imageName"
            :ava-path="position.imageUrl"
          />
        </YTableTd>

        <!-- Обозначение -->
        <YTableTd class="executive-table__td">
          {{ position.designation }}
        </YTableTd>

        <!-- Наименование -->
        <YTableTd
          class="executive-table__td link"
          @click="handleClickOnName(position)"
        >
          <TableNameCell
            :attention="position.attention"
            :description="position.description"
            :discontinued="position.discontinued"
          >
            {{ position.nameEntity }}
          </TableNameCell>
        </YTableTd>

        <!-- Время изг. дефицитных Д и СБ -->
        <YTableTd v-if="false" class="executive-table__td center">
          {{ position.timeToPrepareDeficit }}
        </YTableTd>

        <!-- Начало работ по операции -->
        <YTableTd class="executive-table__td center">
          {{ position.startTime }}
        </YTableTd>

        <!-- Дата требуемой готовности на операцию -->
        <YTableTd class="executive-table__td center">
          {{
            position.planReadyTime
              ? getLocalDateAndTime(position.planReadyTime, true)
              : '-'
          }}
        </YTableTd>

        <!-- Дата планируемой готовности на операцию -->
        <YTableTd
          class="executive-table__td center"
          :class="{
            'executive-table__td_danger':
              position.calculatedCreateTime && position.planReadyTime
                ? new Date(position.calculatedCreateTime) >
                  new Date(position.planReadyTime)
                : false
          }"
        >
          {{
            position.calculatedCreateTime
              ? getLocalDateAndTime(position.calculatedCreateTime, true)
              : '-'
          }}
        </YTableTd>

        <!-- Расчётное время выполнения ч/мин -->
        <YTableTd class="executive-table__td center">
          {{ position.calculatedTimeToPrepare }}
        </YTableTd>

        <!-- Кол-во заказанное по ПЗ -->
        <YTableTd class="executive-table__td center">
          {{ position.quantityByPt }}
        </YTableTd>

        <!-- Осталось сделать -->
        <YTableTd class="executive-table__td center">
          {{ position.remaining }}
        </YTableTd>

        <!-- Время на изготовление ч/мин -->
        <YTableTd class="executive-table__td center">
          {{ position.timeToPrepare }}
        </YTableTd>

        <!-- Операции -->
        <YTableTd
          class="executive-table__td center link"
          @click="handleClickOnOperation(position)"
        >
          {{ position.operations }}
        </YTableTd>

        <!-- Предыдущая операция -->
        <TableTdOperation
          class="executive-table__td"
          :count="position?.prevOperation?.total"
          :finished-count="position?.prevOperation?.complited"
        >
          {{ position?.prevOperation?.name }}
        </TableTdOperation>

        <!-- Текущая операция -->
        <TableTdOperation
          class="executive-table__td"
          :count="position?.currentOperation?.total"
          :finished-count="position?.currentOperation?.complited"
        >
          {{ position?.currentOperation?.name }}
        </TableTdOperation>

        <!-- Следующая операция -->
        <TableTdOperation
          class="executive-table__td"
          :count="position?.nextOperation?.total"
          :finished-count="position?.nextOperation?.complited"
        >
          {{ position?.nextOperation?.name }}
        </TableTdOperation>

        <!-- Дата исполнения -->
        <YTableTd
          class="executive-table__td executive-table__td_mark center"
          colspan="3"
        >
          <div v-if="position.marks.length" class="executive-table__marks">
            <div
              v-for="(mark, idx) in position.marks"
              :key="idx"
              class="executive-table__mark"
            >
              <div class="executive-table__cell">
                {{ mark.dateExecution }}
              </div>

              <div class="executive-table__cell">
                {{ mark.timeExecution }}
              </div>

              <div class="executive-table__cell">
                {{ mark.countComplited }}
              </div>
            </div>
          </div>

          <div v-else class="executive-table__mark">
            <div class="executive-table__cell">-</div>

            <div class="executive-table__cell">-</div>

            <div class="executive-table__cell">-</div>
          </div>
        </YTableTd>
      </YTableRow>

      <YTableRow
        v-if="items.length"
        class="executive-table__row executive-table__row_result"
      >
        <YTableTd
          class="executive-table__td executive-table__td_bold"
          colspan="12"
        >
          Итого:
        </YTableTd>

        <YTableTd class="executive-table__td center">
          {{ getTimeFromMinute(totalInfo?.deficitTime || 0) }}
        </YTableTd>

        <YTableTd class="executive-table__td center">
          {{ totalInfo?.remainingForPt || 0 }}
        </YTableTd>

        <YTableTd class="executive-table__td center">
          {{ totalInfo?.remaining || 0 }}
        </YTableTd>

        <YTableTd class="executive-table__td center">
          {{ getTimeFromMinute(totalInfo?.timeToPrepare || 0) }}
        </YTableTd>

        <YTableTd class="executive-table__td center" colspan="8" />
      </YTableRow>

      <Teleport to="body">
        <ModalProduct
          :id="state.selectedId"
          :open="state.isShowProductModal"
          @unmount="unmountCloseModal"
        />

        <ModalCbed
          :id="state.selectedId"
          :open="state.isShowCbedModal"
          @unmount="unmountCloseModal"
        />

        <ModalShipmentsToIzed
          :id="state.selectedId"
          :open="state.isShowOrdersModal"
          :type="state.selectedType"
          @unmount-close="unmountCloseModal"
        />

        <ModalDetal
          :id="state.selectedId"
          :open="state.isShowDetalModal"
          @unmount="unmountCloseModal"
        />

        <ModalOperationPath
          :assemble-id="state.selectedId"
          :open="state.isShowOperationPathModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalOperationPathMetaloworking
          :metaloworking-id="state.selectedId"
          :open="state.isShowOperationMetalloworkingModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalInformation
          :id="state.selectedId"
          :open="state.isShowEquipmentModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalUserInfo
          :id="state.selectedId"
          :open="state.isShowUserModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalMark
          :id="
            state.selectedMarkItem?.metalloworkinId ||
            state?.selectedMarkItem?.assembleId
          "
          :open="state.isShowMarkModal"
          :operation-id="state.selectedMarkItem?.currentOperation?.id"
          :production-taks-id="state.selectedMarkItem?.id"
          :t-operation-id="
            state.selectedMarkItem?.currentOperation?.typeOperationId
          "
          :type-izd="assigneTypeItem[props.productType]"
          @close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import ModalOperationPath from '@/components/Assembly/ModalOperationPath.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalInformation from '@/components/Equipment/ModalInformation.vue';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking.vue';
import { ExecutiveTypeEnum } from '@/components/ProductionTask/enums';
import {
  IExecutiveTableEmit,
  IExecutiveTableItemNew,
  IExecutiveTableNewProps
} from '@/components/ProductionTask/interface';
import ModalMark from '@/components/Sclad/ModalMark.vue';
import ModalUserInfo from '@/components/Users/ModalUserInfo.vue';
import useEquipemntesFilter from '@/extensions/equipments/use-equipments-filter';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import TableTdOperation from '@/UI/Table/TableTdOperation.vue';
import TableImage from '@/UI/TableImage.vue';
import { getTimeFromMinute } from '@/utils/time';
import { showMessage } from '@/utils';
import {
  IzdType,
  ProductionOperationType,
  StockOrderType
} from '@pksep/zod-shared';
import { computed, onMounted, reactive, watch } from 'vue';
import { useRoute } from 'vue-router';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import usePopover from '@/extensions/popover/use-popover';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';

defineOptions({
  name: 'ExecutiveTable'
});

const props = withDefaults(defineProps<IExecutiveTableNewProps>(), {
  dataTestid: 'ExecutiveTable'
});
const emit = defineEmits<IExecutiveTableEmit>();

const route = useRoute();

const assigneTypeItem = {
  [StockOrderType.ass]: ProductionOperationType.assembly,
  [StockOrderType.metall]: ProductionOperationType.metalworking
};

const { closePopover, togglePopover, state: statePopover } = usePopover();

// получаем текущий тип операции
const typeOperationId = route.query?.tOperationId;

// Инициализируем данные для фильтра по оборудованию
const {
  loadEquipmentForFilter,
  paginate,
  state: stateEquipment,
  getEquipmentById
} = useEquipemntesFilter(+typeOperationId);

const state = reactive<{
  positons: IExecutiveTableItemNew[];
  isShowProductModal: boolean;
  isShowCbedModal: boolean;
  isShowDetalModal: boolean;
  isShowOperationPathModal: boolean;
  isShowOperationMetalloworkingModal: boolean;
  isShowEquipmentModal: boolean;
  isShowUserModal: boolean;
  isShowOrdersModal: boolean;
  selectedId: null | number;
  selectedType: IzdType | null;

  selectedMarkItem: IExecutiveTableItemNew | null;
  isShowMarkModal: boolean;
}>({
  isShowCbedModal: false,
  isShowProductModal: false,
  isShowDetalModal: false,
  isShowOperationPathModal: false,
  isShowOperationMetalloworkingModal: false,
  isShowOrdersModal: false,
  isShowEquipmentModal: false,
  isShowUserModal: false,
  selectedId: null,
  selectedType: null,
  positons: JSON.parse(JSON.stringify(props.items)),
  isShowMarkModal: false,
  selectedMarkItem: null
});

const executerThLabel = computed(() =>
  props.type === ExecutiveTypeEnum.user ? 'Исполнитель' : 'Оборудование'
);

const unmountCloseModal = (): void => {
  state.isShowCbedModal = false;
  state.isShowProductModal = false;
  state.isShowDetalModal = false;
  state.isShowOperationMetalloworkingModal = false;
  state.isShowOperationPathModal = false;
  state.isShowEquipmentModal = false;
  state.isShowUserModal = false;
  state.isShowMarkModal = false;
  state.isShowOrdersModal = false;
  state.selectedId = null;
  state.selectedType = null;
};

watch(
  () => props.items,
  () => {
    refreshPositions();
  },
  {
    deep: true
  }
);

/**
 * Обрабатывает клик по наименованию
 *
 * Открывает модальное окноп элемента
 * @param position
 */
const handleClickOnName = (position: IExecutiveTableItemNew): void => {
  state.selectedId = position.entityId;

  switch (position.type) {
    case IzdType.cbed:
      state.isShowCbedModal = true;
      break;

    case IzdType.detal:
      state.isShowDetalModal = true;
      break;

    case IzdType.product:
      state.isShowProductModal = true;
      break;
  }
};

/**
 * Обрабатывает клик по операциям
 *
 * Открывает модальное окно операций
 * @param position
 */
const handleClickOnOperation = (position: IExecutiveTableItemNew): void => {
  if (position.type === IzdType.detal) {
    state.selectedId = position.metalloworkinId;
    state.isShowOperationMetalloworkingModal = true;
  } else {
    state.selectedId = position.assembleId;
    state.isShowOperationPathModal = true;
  }
};

/**
 * Обрабатывает клик по исполнителю
 *
 * Открывает модально окно исполнителя (пользователя / оборудования)
 * @param position
 */
const handleClickOnExecuter = (position: IExecutiveTableItemNew): void => {
  if (!position.executerEntity) return;

  state.selectedId = position.executerEntity.id;

  if (position.executerType === ExecutiveTypeEnum.user) {
    state.isShowUserModal = true;
  }

  if (position.executerType === ExecutiveTypeEnum.equipment) {
    state.isShowEquipmentModal = true;
  }
};

const handleClickCreateMark = (item: IExecutiveTableItemNew) => {
  state.selectedMarkItem = item;
  state.isShowMarkModal = true;
};

/**
 * Обрабатывает событие клика на кнопку "Выбрать"
 *
 * Отправляет событие родителю на изменение исполнителя
 * @param idTask
 */
const handleChangeExecuter = (
  operationPosId: number,
  executerId: string
): void => {
  const executer = getEquipmentById(executerId);

  if (!executer) {
    showMessage('', 'Не возможно найти исполнителя', 'e');
    return;
  }

  emit('unmount-change-executer', operationPosId, +executerId, executer.name);
};

/**
 * Обрабатывает особый клик на кнопку "Сбросить"
 *
 * Отправляет событие родителю на сброс исполнителя
 * @param idTask
 */
const handleResetExecuter = (operationPosId: number): void => {
  emit('unmount-reset-executer', operationPosId);
};

/**
 * Сбрасывает очердь позиций
 */
const refreshPositions = (): void => {
  state.positons = JSON.parse(JSON.stringify(props.items));
};

const openShipmentsModal = (item: IExecutiveTableItemNew): void => {
  state.selectedId = item.entityId;
  state.isShowOrdersModal = true;
  state.selectedType = item.type;
};

onMounted(() => {
  // Подгружаем данные по фильтру оборудованию
  loadEquipmentForFilter();
});

defineExpose({ refreshPositions });
</script>

<style scoped>
.executive-table__col_draggable {
  width: 32px;
}

.executive-table__col_popover {
  width: 28px;
}

.executive-table__col_number {
  width: 68px;
}

.executive-table__col_numbe-pt {
  width: 90px;
}

.executive-table__col_execute-date,
.executive-table__col_date-finished,
.executive-table__cell:first-child,
.executive-table__col_required-time {
  width: 110px;
}

.executive-table__col_description {
  width: 150px;
}

.executive-table__col_create-mark {
  width: 80px;
}

.executive-table__col_type {
  width: 60px;
}

.executive-table__col_image,
.executive-table__col_designation,
.executive-table__col_time-produce,
.executive-table__col_by-abstract {
  width: 140px;
}

.executive-table__col_name {
  width: 200px;
}

.executive-table__col_time-work-deficit,
.executive-table__col_calculated-time-execute {
  width: 150px;
}

.executive-table__col_start-time,
.executive-table__col_remaining,
.executive-table__col_operation,
.executive-table__col_count-finished,
.executive-table__cell:last-child {
  width: 100px;
}

.executive-table__col_quantity-by-pt,
.executive-table__col_calculated-time {
  width: 120px;
}

.executive-table__col_previous-operation {
  width: 150px;
}

.executive-table__col_time,
.executive-table__col_current-operation,
.executive-table__col_next-operation,
.executive-table__cell:nth-child(2) {
  width: 130px;
}

th.executive-table__th {
  line-height: 100%;
  --th-horizontal-padding: 8px;
  height: 30px;
}

.executive-table__head-row:first-child .executive-table__th:not(:last-child) {
  border-bottom: 0.5px solid var(--border-grey);
}

.executive-table__equipment-filter {
  width: 100%;
}

.executive-table__head-row:nth-child(2) .executive-table__th {
  height: 50px;
  color: var(--blue1);
}

.executive-table__head-row:nth-child(2) .executive-table__th:first-child {
  border-left: 0.5px solid var(--border-grey);
}

.executive-table__td {
  --td-min-height: 136px;
  /* Размеры изображения в строке */
  --width: 85px;
  --height: 76px;

  height: var(--td-min-height);
}

.executive-table__td:is(.executive-table__td_drag, .executive-table__td_mark) {
  --td-horizontal-padding: 0px;
  --td-vertical-padding: 0px;
}

.executive-table__td.executive-table__td_drag {
  cursor: move;
}

.executive-table__td_bold {
  font-weight: 700;
  font-size: 16px;
}

.executive-table__td_danger {
  color: var(--error-dark-color);
}

.executive-table__row_result {
  position: sticky;
  z-index: 1;
  bottom: 0;
  background-color: var(--white);
}

.executive-table:has(.executive-table__row_result)
  .executive-table__body
  .executive-table__row:last-child
  .executive-table__td {
  border-bottom: 0.5px solid transparent;
}

.executive-table__row_result .executive-table__td {
  --td-min-height: auto;
}

.executive-table__wrapper {
  display: flex;
  justify-content: center;
}

.executive-table__marks {
  display: flex;
  flex-direction: column;
  min-height: var(--td-min-height, 136px);
}
.executive-table__mark {
  display: flex;
  flex-grow: 1;
  height: 100%;
}

.executive-table__mark:not(:first-child) {
  border-top: 0.5px solid var(--border-grey);
}

.executive-table__cell {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 30px;

  flex-grow: 0;
  flex-shrink: 0;
}

.executive-table__cell:nth-child(1),
.executive-table__cell:nth-child(2) {
  border-right: 0.5px solid var(--border-grey);
}

.executive-table__executer-wrapper {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 5px;
}

.executive-table__executer {
  flex-grow: 1;
  text-align: center;
}

.executive-table__executer-button {
}

.executive-table__executer-icon {
}

.executive-table__button {
  min-height: auto;
  display: flex;
  padding: 7px 8px;
  background-color: var(--background-light-color);
  color: var(--primary-color);
}

.executive-table__executer-empty {
  display: flex;
  justify-content: center;
}
</style>
