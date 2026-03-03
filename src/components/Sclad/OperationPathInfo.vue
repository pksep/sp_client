<template>
  <div v-if="state.operation_list.length" :data-testid="props.dataTestid">
    <MiniLoader
      v-if="state.loader"
      data-testid="OperationPathInfo-MiniLoader"
    />
    <YTable v-else data-testid="OperationPathInfo-Table" style="width: auto">
      <template #colspan>
        <col style="width: 66px" />
        <col style="width: 415px" />
        <col style="width: 95px" />
        <col style="width: 95px" />
        <col style="width: 100px" />
        <col style="width: 105px" />
        <col style="width: 95px" />
        <col style="width: 95px" />
        <col style="width: 28px" />
        <col style="width: 100px" />
        <col style="width: 100px" />
        <col />
      </template>

      <template #head>
        <YHeadTableRow
          data-testid="OperationPathInfo-TableRow"
          style="height: 50px"
        >
          <YTableTh
            colspan="8"
            data-testid="OperationPathInfo-TableHead-Operations"
          >
            Операции
          </YTableTh>
          <YTableTh colspan="4" data-testid="OperationPathInfo-TableHead-Marks">
            Отметки
          </YTableTh>
        </YHeadTableRow>

        <YHeadTableRow
          data-testid="OperationPathInfo-TheadTableRow"
          style="height: 56px; color: var(--primary-color)"
        >
          <YTableTh data-testid="OperationPathInfo-TheadTableRow-Number">
            №
          </YTableTh>
          <YTableTh data-testid="OperationPathInfo-Thead-Operation">
            Операции
          </YTableTh>

          <YTableTh data-testid="OperationPathInfo-Thead-TimeForm1">
            Норма вр., на 1 шт, ч/мин
          </YTableTh>

          <YTableTh data-testid="OperationPathInfo-Thead-TimeNorm">
            Норма вр., Итого ч/мин
          </YTableTh>

          <YTableTh
            data-testid="OperationPathInfo-Thead-Complete"
            style="padding-inline: 10px"
          >
            Выполнено в нормо ч/мин
          </YTableTh>

          <YTableTh
            data-testid="OperationPathInfo-Thead-Status"
            style="padding-inline: 10px"
          >
            Готовность в %
          </YTableTh>

          <YTableTh
            data-testid="OperationPathInfo-Thead-Maked"
            style="padding-inline: 10px"
          >
            Сделано, шт
          </YTableTh>
          <YTableTh data-testid="OperationPathInfo-Thead-RemainsToDo">
            Осталось сделать, шт.
          </YTableTh>

          <YTableTh />

          <YTableTh data-testid="OperationPathInfo-Thead-DateExucator">
            Дата исполнения
          </YTableTh>

          <YTableTh data-testid="OperationPathInfo-Thead-Make">
            Кол-во сделано, шт.
          </YTableTh>

          <YTableTh data-testid="OperationPathInfo-Thead-Exucator">
            Исполнитель
          </YTableTh>
        </YHeadTableRow>
      </template>

      <template #body>
        <template v-if="state.tableData.length > 0">
          <template v-for="obj in state.tableData" :key="obj.operation.id">
            <YTableRow
              class="operation-path-info__operation-row"
              :class="{
                'operation-path-info__row_ban': obj.brak,
                'selected-tr': state.selectedOperationId === obj.operation.id
              }"
              @click="handleClickRowOperation(obj.operation)"
            >
              <!-- № -->
              <YTableTd
                class="center"
                data-testid="OperationPathInfo-Tbody-Number"
                :rowspan="obj.operation.rowSpan"
              >
                {{ obj.operation.idx }}
              </YTableTd>

              <!-- Операции -->
              <YTableTd
                data-testid="OperationPathInfo-Tbody-FullName"
                :rowspan="obj.operation.rowSpan"
              >
                {{ obj.operation.full_name }}
              </YTableTd>

              <!-- Норма времени на 1 шт.,час -->
              <YTableTd
                class="center"
                data-testid="OperationPathInfo-Tbody-worksHorsHandle"
                :rowspan="obj.operation.rowSpan"
              >
                {{ getTimeFromMinute(worksHorsHandle(obj.operation)) }}
              </YTableTd>

              <!-- Норма времени, итого -->
              <YTableTd
                class="center"
                data-testid="OperationPathInfo-Tbody-Izdeles"
                :rowspan="obj.operation.rowSpan"
              >
                {{
                  getTimeFromMinute(
                    worksHorsHandle(
                      obj.operation,
                      props.izdeles.kolvo_shipments
                    )
                  )
                }}
              </YTableTd>

              <!-- Выполнено в нормо ч/мин -->
              <YTableTd
                class="center"
                data-testid="OperationPathInfo-Tbody-Marks"
                :rowspan="obj.operation.rowSpan"
              >
                {{
                  getTimeFromMinute(
                    worksHorsHandle(
                      obj.operation,
                      props?.izdeles?.kolvo_shipments -
                        returnKolvoCreateMark(obj.operation, false)
                    )
                  )
                }}
              </YTableTd>

              <!-- Готовность в % -->
              <YTableTd
                data-testid="OperationPathInfo-Tbody-Status"
                :rowspan="obj.operation.rowSpan"
              >
                <div
                  class="td-flex"
                  :data-testid="`${props.dataTestid}-CircleProgress-Wrapper`"
                >
                  <YCircularProgress
                    :data-testid="`${props.dataTestid}-CircleProgress`"
                    :percent="returnStatus(obj.operation)"
                  />
                  {{ returnStatus(obj.operation) + '%' }}
                </div>
              </YTableTd>

              <!-- Сделано, шт. -->
              <YTableTd
                class="center"
                data-testid="OperationPathInfo-tbodysdelano-sh"
                :rowspan="obj.operation.rowSpan"
              >
                {{ returnKolvoCreateMark(obj.operation, false) }}
              </YTableTd>

              <!-- Осталось сделать, шт -->
              <YTableTd
                class="center"
                data-testid="OperationPathInfo-Tbody-MakeSh"
                :rowspan="obj.operation.rowSpan"
              >
                {{ returnLeftToDoByMarks(obj.operation, props.izdeles) }}
              </YTableTd>
            </YTableRow>

            <!-- Список отметок для операции -->
            <YTableRow
              v-for="mark of obj.marks"
              :key="`${obj.operation.id}-${mark.id}`"
              class="operation-path-info__mark-row"
              :class="{
                'operation-path-info__row_ban': obj.brak,
                'selected-tr': state.selectedMarkId === mark.id
              }"
              @click="handleClickRowMark(mark)"
              @dblclick="handleDoubleClickMark(mark)"
            >
              <YTableTd @click.stop="openPopover(mark.id)">
                <div class="center_block">
                  <YPopover
                    tooltip="Примечание и др."
                    :is-show="state.openPopover[mark.id]"
                    :options="[
                      {
                        value: 'Примечание',
                        function: () => openDescription(mark.description)
                      },
                      ...(mark.idx !== 1 || !props.isAssembly
                        ? [
                            {
                              value: 'Перенести в архив',
                              function: () => (state.confirmBunId = mark.id),
                              style: 'color: var(--error-dark-color)'
                            }
                          ]
                        : [])
                    ]"
                    @close="() => (state.openPopover[mark.id] = false)"
                  />
                </div>
              </YTableTd>

              <!-- Дата исполнения -->
              <YTableTd data-testid="OperationPathInfo-TbodyData-Build">
                {{ getLocalDate(mark.date_build, '-') }}
              </YTableTd>

              <!-- Кол-во сделано, шт. -->
              <YTableTd
                class="center"
                data-testid="OperationPathInfo-TbodyKol-MakeShipped"
              >
                {{ moreMinusNum(mark.kol - mark.quantity_shipped) }}
              </YTableTd>

              <YTableTd
                class="border-right-none"
                data-testid="OperationPathInfo-Tbody-TheNumberOfMade"
              >
                {{ mark?.user?.login || '-' }}
              </YTableTd>
            </YTableRow>
          </template>
        </template>
      </template>
    </YTable>
    <ModalDescription
      :data-testid="`OperationPathInfo-Modal-Description${state.description.id}`"
      :open="state.isShowDescription"
      :parametrs="state.description"
      @unmount-close="state.isShowDescription = false"
    />

    <ModalMark
      :data-testid="`OperationPathInfo-Modal-MarkUpdate${state.markId}`"
      :markId="state?.markId"
      :max-by-complect="state.complectOperation ? state.maxByComplect : null"
      :open="state.isShowMarkUpdateModal"
      :update="true"
      @close="unmountCloseModal"
      @unmount="unmountMarksUpdate"
    />
    <ModalMark
      :id="props?.izdeles.id || props?.metaloworkingId"
      :data-testid="`OperationPathInfo-ModalMark-Create${state.objId}`"
      :max-by-complect="state?.complectOperation ? state?.maxByComplect : null"
      :open="state.isShowMarkModal"
      :operation-id="state?.operationId"
      :tOperationId="state?.objOperationId"
      :typeIzd="state?.typeIzd"
      @close="unmountCloseModal"
      @unmount="unmountMarksCreate"
    />
  </div>

  <ModalConfirm
    :open="!!state.confirmBunId"
    @unmount-close="state.confirmBunId = null"
    @unmount-confirm="deleteMarkChild"
  >
    <template #title>Архив</template>

    <template #default>
      Вы уверены, что хотите перенести отметку в архив?
    </template>
  </ModalConfirm>
</template>
<script setup lang="ts">
import ModalMark from '@/components/Sclad/ModalMark.vue';
import {
  ProductionOperationType,
  moreMinusNum,
  worksHors,
  returnKolvoCreateWorking,
  leftToDoByMarks,
  ModelOperation,
  ModelMarks
} from '@pksep/zod-shared';
import ModalDescription from '@/UI/ModalDescription.vue';
import { showMessage } from '@/utils';
import { computed, onMounted, reactive } from 'vue';
import { useUsersStore } from '@/stores/users';
import { useMarkStore } from '@/stores/marks';
import {
  IOperationPathInfoEmit,
  IOperationPathInfoProps
} from '@/components/Sclad/interfaces/interfaces';
import { useTechProcess } from '@/stores/techprocess';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import { getTimeFromMinute } from '@/utils/time';
import { getLocalDate } from '@/utils/date/date-to-locale';

const usersStore = useUsersStore();
const markStore = useMarkStore();
const techProcessStore = useTechProcess();

const props = withDefaults(defineProps<IOperationPathInfoProps>(), {
  isAssembly: false
});
const emit = defineEmits<IOperationPathInfoEmit>();

const state = reactive({
  description: '',
  isShowDescription: false,
  operation_list: [],
  tableData: [],
  complectOperation: null,

  markId: null,
  operationId: null,
  mark_data: null,
  objId: null,
  objOperationId: null,

  typeIzd: ProductionOperationType.metalworking,
  set_operation: null,

  selectedOperationId: null,
  selectedMarkId: null,

  loader: false,
  openPopover: {},
  confirmBunId: null,
  maxByComplect: computed(() =>
    state.complectOperation?.marks?.reduce((prev, current) => {
      prev += moreMinusNum(current.kol - current.quantity_shipped);
      return prev;
    }, 0)
  ),
  getUsers: computed(() => usersStore.getUsers),

  isShowMarkUpdateModal: false,
  isShowMarkModal: false
});

const unmountCloseModal = (): void => {
  state.isShowMarkModal = false;
  state.isShowMarkUpdateModal = false;
};

const unmountMarksUpdate = async (res): Promise<void> => {
  if (!res || res == 'closed') return null;
  await setTechProcess();
  emit('unmount-change-operations', state.operation_list);
};

const unmountMarksCreate = async (result): Promise<void> => {
  if (!result || result == 'closed') return null;
  if (result) await setTechProcess();
  emit('unmount-change-operations', state.operation_list);
};

/**
 * Обрабатывает клик по операции
 *
 * Устанавливает состояние активности на данную операцию
 * @param operation
 */
const handleClickRowOperation = (operation: ModelOperation): void => {
  setOperation(operation);
};

/**
 * Обрабатывает клик по отметке
 *
 * Устанавливает состояние активности на данную отметку
 * @param mark
 */
const handleClickRowMark = (mark: ModelMarks): void => {
  if (!props.isAssembly) setMark(mark);
};

/**
 * Обрабатывает двойной клик по отметке
 *
 * Открывает модальное окно отметки
 * @param mark
 */
const handleDoubleClickMark = (mark: ModelMarks): void => {
  if (!props.isAssembly) openMark(mark.id);
};

const addMark = operation => {
  const createdKol = returnKolvoCreateWorking(operation.marks, false);
  if (
    createdKol >=
    state.complectOperation?.marks?.reduce((prev, current) => {
      prev += moreMinusNum(current.kol - current.quantity_shipped);
      return prev;
    }, 0)
  )
    return showMessage(
      '',
      'Вы не можете создать большее количество отметок, чем в комплектации',
      'w'
    );

  state.set_operation = operation;
  const entity = {
    ...operation,
    ...props.izdeles,
    operationId: operation.id,
    description: operation.description,
    operation_id: operation.id,
    mark: operation.marks
  };
  state.objId = props.izdeles.id;
  state.operationId = operation.id;
  state.objOperationId = operation.tOperationId;
  state.mark_data = entity;
  state.selectedOperationId = null;
  state.isShowMarkModal = true;
};

const deleteMarkChild = async (): Promise<void> => {
  state.loader = true;
  const res = await markStore.fetchBanMarks(state.confirmBunId);
  state.loader = false;
  if (!res) {
    return showMessage('', 'Не получилось перенести отметку в архив', 'e');
  }

  showMessage('', 'Отметка успешно отправлена в архив', 's');
  emit('unmount-ban-mark', res);
  await setTechProcess();
  emit('unmount-change-operations', state.operation_list);
};

const returnKolvoCreateMark = (oper, brak = true) => {
  if (!oper) return 0;

  return returnKolvoCreateWorking(oper.marks, brak);
};

const returnLeftToDoByMarks = (oper, izdeles) => {
  if (props.isAssembly) {
    return leftToDoByMarks(oper, izdeles);
  } else {
    return (
      props.izdeles.detal.production_ordered -
      returnKolvoCreateMark(oper, false)
    );
  }
};

const returnStatus = oper => {
  if (props.isAssembly) {
    const { kolvo_shipments, kolvo_create } = props.izdeles;
    const created = returnKolvoCreateMark(oper, false);
    const left = kolvo_shipments - kolvo_create;
    return Math.round((created / left) * 100) || 0;
  } else {
    return Math.round(
      (returnKolvoCreateMark(oper, false) * 100) /
        props.izdeles.detal.production_ordered
    );
  }
};

const openMark = markId => {
  state.markId = markId;
  state.isShowMarkUpdateModal = true;
};

const openDescription = (des: string) => {
  state.isShowDescription = true;
  state.description = des;
};

const worksHorsHandle = (operation, kolvo_all = 1) => {
  return worksHors(operation, kolvo_all);
};

const setOperation = (operation: ModelOperation): void => {
  state.selectedOperationId = operation.id;
  state.selectedMarkId = null;
  emit('unmount-operation', operation);
};

const setMark = (mark: ModelMarks): void => {
  state.selectedOperationId = null;
  state.selectedMarkId = mark.id;
  emit('unmount-mark', mark);
};

const openPopover = (id: number): void => {
  if (!state.openPopover[id]) {
    state.openPopover = {};
  }
  state.openPopover[id] = !state.openPopover[id];
};

const setTechProcess = async () => {
  if (!props.tp?.id) return 0;
  state.loader = true;
  const techprocess = await techProcessStore.fetchTechProcess(props.tp?.id);
  state.loader = false;
  state.operation_list = (techprocess as any)?.operations || [];
  state.complectOperation = props.isAssembly
    ? state.operation_list.sort((a, b) => a?.idx - b?.idx)?.[0] || null
    : null;

  state.tableData = [];
  state.operation_list.forEach((operation, index) => {
    const object = operation;
    object.number = index + 1;
    object.rowSpan = operation.marks.length + 1;
    const item = {
      operation: object,
      marks: []
    };

    operation.marks.forEach(mark => {
      const object = mark;
      object.idx = operation.idx;
      item.marks.push(object);
    });
    state.tableData.push(item);

    state.tableData = state.tableData.sort(
      (a, b) => a.operation.idx - b.operation.idx
    );
  });
};

onMounted(async () => {
  if (!props.tp) return 0;

  if (props.izdeles?.cbed_id) state.typeIzd = ProductionOperationType.assembly;
  else state.typeIzd = ProductionOperationType.metalworking;

  await setTechProcess();

  await usersStore.getAllUsers({ light: true, checkedCache: false });
});

defineExpose({
  setOperation,
  deleteMarkChild,
  addMark
});
</script>

<style scoped>
.table-th {
  line-height: 18px !important;
}
.head-table-row .marks_done > span:hover {
  color: #797979;
}

.marks_done > span {
  text-transform: uppercase;
  font-weight: bold;
  cursor: pointer;
}

.td-flex {
  display: flex;
  justify-content: center;
  gap: 10px;

  & > div {
    margin: 0;
  }
}

:deep(.table__table) {
  border-collapse: collapse !important;
}

.table-td {
  overflow-wrap: anywhere;
  hyphens: auto;
  border: 0.5px solid var(--border-color);
}

:is(
    .operation-path-info__operation-row:last-child,
    .operation-path-info__operation-row:has(
        + .operation-path-info__mark-row:last-child
      )
  )
  .table-td {
  border-bottom: none;
}

.border-right-none {
  border-right: none !important;
}

.table-row:last-child {
  .table-td {
    border-bottom: none !important;
  }
}

.selected-tr {
  background-color: var(--primary-hover-light-color);
}

.operation-path-info__row_ban {
  background-color: var(--ban-color);
}
</style>
