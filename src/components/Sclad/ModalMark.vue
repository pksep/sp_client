<template>
  <ModalRight
    width="758px"
    :data-testid="`${props.dataTestid}-ModalRight`"
    :open="state.openModal"
    @unmount-close="closeModal"
  >
    <template #title>Отметка о выполнении</template>

    <div class="modal-content" data-testid="ModalMark-ModalContent">
      <div class="head-block" data-testid="ModalMark-HeadBlock">
        <div data-testid="ModalMark-HeadBlock-Type">
          <span class="title" data-testid="ModalMark-TypeLabel">Тип:</span>
          <span data-testid="ModalMark-TypeValue">
            {{
              state.typeIzdFromProps === ProductionOperationType.assembly
                ? 'Сборная единица'
                : 'Деталь'
            }}</span
          >
        </div>
        <div data-testid="ModalMark-HeadBlock-ObjName">
          <span class="title" data-testid="ModalMark-ObjNameLabel"
            >Наименование:</span
          >
          <span
            class="link"
            data-testid="ModalMark-ObjNameValue"
            @click="openChangeEntityPage"
            >{{ state.objName }}</span
          >
        </div>
        <div data-testid="ModalMark-HeadBlock-Designation">
          <span class="title" data-testid="ModalMark-DesignationLabel"
            >Обозначение:</span
          >
          <span
            class="link"
            data-testid="ModalMark-DesignationValue"
            @click="openChangeEntityPage"
            >{{ state.objDesignation }}</span
          >
        </div>
        <div data-testid="ModalMark-HeadBlock-Date">
          <span class="title" data-testid="ModalMark-DateLabel">
            Дата отметки:</span
          >
          <span data-testid="ModalMark-DateValue">
            {{ dateCreatedMark }}
          </span>
        </div>
        <div class="operations" data-testid="ModalMark-HeadBlock-Operations">
          <span class="title" data-testid="ModalMark-OperationLabel"
            >Операция:</span
          >
          <div class="steps" data-testid="ModalMark-OperationSteps">
            <span
              v-if="!!state.izd?.before"
              data-testid="ModalMark-OperationBefore"
            >
              {{
                `${state.izd?.before?.name}. ${state.izd?.before?.full_name} >`
              }}
            </span>
            <span
              v-if="!!state.izd?.current"
              class="current"
              data-testid="ModalMark-OperationCurrent"
            >
              {{
                `${state.izd?.current?.name}. ${state.izd?.current?.full_name} ${!!state.izd?.after ? '>' : ''}`
              }}
            </span>
            <span
              v-if="!!state.izd?.after"
              data-testid="ModalMark-OperationAfter"
            >
              {{ `${state.izd?.after?.name}. ${state.izd?.after?.full_name}` }}
            </span>
          </div>
        </div>
        <div
          v-if="!props.isHideComplet"
          data-testid="ModalMark-HeadBlock-Completed"
        >
          <span class="title" data-testid="ModalMark-CompletedLabel"
            >Выполнено:
          </span>
          <span data-testid="ModalMark-CompletedCount">
            {{ state.objKolvoCreateInOperation }} из
            {{
              props.maxByComplect !== null
                ? props.maxByComplect
                : state.objKolvoAll
            }}</span
          >
        </div>
        <div data-testid="ModalMark-ExecutiveParagraph">
          <span class="title" data-testid="ModalMark-ExecutiveLabel"
            >Кол-во отгруженных
            {{
              state.typeIzdFromProps === ProductionOperationType.metalworking
                ? 'деталей'
                : 'сборочных единиц'
            }}:</span
          >
          <span data-testid="ModalMark-ExecutiveValue">{{
            state.quantityShipped
          }}</span>
        </div>
      </div>

      <div data-testid="ModalMark-Fields">
        <div class="field" data-testid="ModalMark-Fields-Flex">
          <span data-testid="ModalMark-FieldsDateLabel">Дата исполнения:</span>
          <YCalendar
            v-model="state.date"
            data-testid="ModalMark-DatePicterCustom"
            is-small
            @change="changeDatePicter"
          />
        </div>
        <div class="field" data-testid="ModalMark-ExecutiveField">
          <span data-testid="ModalMark-ExecutiveFieldLabel">Исполнитель:</span>
          <YBaseFilter
            v-model="defaultOptionResponsible"
            class="editor__information-responsible"
            data-testid="ModalMark-ExecutiveSelect"
            default-option="Не выбран"
            title="Исполнители:"
            is-search
            :options="state.userOptaions"
            @change="filterUsers"
          />
        </div>
        <div class="block" data-testid="ModalMark-FieldsBlock">
          <div
            class="field"
            data-testid="ModalMark-ExecutiveCountParagraph"
            style="margin-top: 0"
          >
            <span data-testid="ModalMark-ExecutiveCountText"
              >Кол-во выполненных
              {{
                state.typeIzdFromProps === ProductionOperationType.metalworking
                  ? 'деталей'
                  : 'сборочных единиц'
              }}:</span
            >
            <YInputNumber
              v-model="state.actualKol"
              data-testid="ModalMark-ExecutiveCountInput"
              style="width: 97px"
              is-integer
              :max="state.objMaxDet"
              :min="state.minDet"
              @update:model-value="handleChangeActualKol"
            />
          </div>

          <div class="field" data-testid="ModalMark-FlawParagraph">
            <label data-testid="ModalMark-FlawLabel">
              <span data-testid="ModalMark-FlawTitle">Брак:</span>
              <span data-testid="ModalMark-FlawTitleInput">
                <YCheckbox
                  v-model="state.brak"
                  data-testid="ModalMark-FlawInput"
                  style="vertical-align: middle; margin-left: 10px"
                  @update:model-value="updateObjMaxKolvo"
                />
              </span>
            </label>
            <h5 data-testid="ModalMark-Attention" style="margin-left: -5px">
              <span data-testid="ModalMark-AttentionSymbol">*</span
              >{{
                +state.actualKol
                  ? 'Относится ко всем деталям'
                  : 'Кол-во деталей не выбрано'
              }}
            </h5>
          </div>
        </div>
      </div>
      <Accordion
        class="accordion"
        data-testid="ModalMark"
        style="margin-top: 20px"
        title="Распределение времени"
        open
      >
        <div data-testid="ModalMark-FactParagraph">
          <div class="fields-2" data-testid="ModalMark-Time1Operation">
            <span data-testid="ModalMark-Time1Operation-Title"
              >Расчетное время (мин)</span
            >
            <YTable
              data-testid="ModalMark-Time1Operation-Table"
              style="width: 668px"
            >
              <template #colspan>
                <col style="width: 100px" />
                <col style="width: 150px" />
                <col style="width: 150px" />
                <col style="width: 120px" />
                <col />
              </template>
              <template #head>
                <YHeadTableRow data-testid="ModalMark-Time1Operation-TableRow">
                  <YTableTh
                    data-testid="ModalMark-Time1TableHeader-Popover"
                    style="height: 40px"
                  />
                  <YTableTh data-testid="ModalMark-Time1TableHeader-preTime">
                    Подготовительное
                  </YTableTh>
                  <YTableTh data-testid="ModalMark-Time1TableHeader-helperTime">
                    Вспомогательное
                  </YTableTh>
                  <YTableTh data-testid="ModalMark-Time1TableHeader-mainTime">
                    Основное
                  </YTableTh>
                  <YTableTh data-testid="ModalMark-Time1TableHeader-allTime">
                    Общее время
                  </YTableTh>
                </YHeadTableRow>
              </template>
              <template #body>
                <YTableRow data-testid="ModalMark-Time1TableBody-TableRow">
                  <YTableTh data-testid="ModalMark-TableTh-Na1Sht"
                    >На 1 шт</YTableTh
                  >
                  <YTableTd
                    data-testid="ModalMark-Time1TableData-preTime"
                    style="padding: 4px 10px"
                  >
                    {{ state.operationExecutionTime.preTime }}
                  </YTableTd>
                  <YTableTd
                    data-testid="ModalMark-Time1TableData-helperTime"
                    style="padding: 4px 10px"
                  >
                    {{ state.operationExecutionTime.helperTime }}
                  </YTableTd>
                  <YTableTd
                    data-testid="ModalMark-Time2TableData-helperTime"
                    style="padding: 4px 10px"
                  >
                    {{ Number(state.oldMainTime.toFixed(1)) }}
                  </YTableTd>
                  <YTableTd
                    data-testid="ModalMark-Time1TableData-mainTime"
                    style="padding: 4px 10px"
                  >
                    {{
                      state.operationExecutionTime.preTime +
                      state.operationExecutionTime.helperTime +
                      state.oldMainTime
                    }}
                  </YTableTd>
                </YTableRow>
                <YTableRow data-testid="ModalMark-Time2TableBody-TableRow">
                  <YTableTh data-testid="ModalMark-TableTh-NaPartiyu"
                    >На партию</YTableTh
                  >
                  <YTableTd
                    data-testid="ModalMark-Time2TableData-preTime"
                    style="padding: 4px 10px"
                  >
                    {{
                      Number(state.operationExecutionTime.preTime.toFixed(1))
                    }}
                  </YTableTd>
                  <YTableTd
                    data-testid="ModalMark-Time2TableData-helperTime"
                    style="padding: 4px 10px"
                  >
                    {{
                      Number(
                        (
                          state.operationExecutionTime.helperTime *
                          state.actualKol
                        ).toFixed(1)
                      )
                    }}
                  </YTableTd>
                  <YTableTd
                    data-testid="ModalMark-Time3TableData-mainTime"
                    style="padding: 4px 10px"
                    >{{
                      Number((state.oldMainTime * state.actualKol).toFixed(1))
                    }}</YTableTd
                  >
                  <YTableTd
                    data-testid="ModalMark-Time2TableData-mainTime"
                    style="padding: 4px 10px"
                    >{{
                      Number(
                        (
                          state.operationExecutionTime.preTime +
                          state.operationExecutionTime.helperTime *
                            state.actualKol +
                          state.oldMainTime * state.actualKol
                        ).toFixed(1)
                      )
                    }}
                  </YTableTd>
                </YTableRow>
              </template>
            </YTable>
          </div>
          <div
            class="field"
            data-testid="ModalMark-FactSection"
            style="margin-top: 15px"
          >
            <span data-testid="ModalMark-FactTitle"
              >Фактическое время выполнения (мин)</span
            >

            <YInputNumber
              v-model="state.executionTime"
              data-testid="ModalMark-FactInput"
              style="width: 97px"
              :min="
                state.operationExecutionTime.preTime +
                state.operationExecutionTime.helperTime * state.actualKol
              "
              @update:model-value="handleChangeExecutionTime"
            />
          </div>
        </div>

        <div
          class="fields-2"
          data-testid="ModalMark-Time3Operation"
          style="margin-top: 15px"
        >
          <YTable
            data-testid="ModalMark-Time3Operation-Table"
            style="width: 668px"
          >
            <template #colspan>
              <col style="width: 100px" />
              <col style="width: 150px" />
              <col style="width: 150px" />
              <col style="width: 120px" />
              <col />
            </template>
            <template #head>
              <YHeadTableRow data-testid="ModalMark-Time3Operation-TableRow">
                <YTableTh
                  data-testid="ModalMark-Time3TableHeader-popover"
                  style="height: 40px"
                />
                <YTableTh data-testid="ModalMark-Time3TableHeader-preTime">
                  Подготовительное
                </YTableTh>
                <YTableTh data-testid="ModalMark-Time3TableHeader-helperTime">
                  Вспомогательное
                </YTableTh>
                <YTableTh data-testid="ModalMark-Time3TableHeader-mainTime">
                  Основное
                </YTableTh>
                <YTableTh data-testid="ModalMark-Time3TableHeader-allTime">
                  Общее время
                </YTableTh>
              </YHeadTableRow>
            </template>
            <template #body>
              <YTableRow data-testid="ModalMark-Time3TableBody-TableRow">
                <YTableTh
                  data-testid="ModalMark-TableTh-Na1Sht2"
                  style="height: 40px"
                >
                  На 1 шт
                </YTableTh>
                <YTableTd
                  data-testid="ModalMark-Time3TableData-preTime"
                  style="padding: 4px 10px"
                >
                  {{ state.operationExecutionTime.preTime }}
                </YTableTd>
                <YTableTd
                  data-testid="ModalMark-Time3TableData-helperTime"
                  style="padding: 4px 10px"
                >
                  {{ state.operationExecutionTime.helperTime }}
                </YTableTd>
                <YTableTd
                  data-testid="ModalMark-Time3TableData-mainTime"
                  style="padding: 4px 10px"
                  >{{ state.operationExecutionTime.mainTime }}</YTableTd
                >
                <YTableTd
                  data-testid="ModalMark-Time3TableData-mainTime"
                  style="padding: 4px 10px"
                  >{{
                    Number(
                      (
                        state.operationExecutionTime.preTime +
                        state.operationExecutionTime.helperTime +
                        state.operationExecutionTime.mainTime
                      ).toFixed(1)
                    )
                  }}</YTableTd
                >
              </YTableRow>
              <YTableRow data-testid="ModalMark-Time4TableBody-TableRow">
                <YTableTh
                  data-testid="ModalMark-TableTh-NaPartiyu2"
                  style="height: 40px"
                >
                  На партию
                </YTableTh>
                <YTableTd
                  data-testid="ModalMark-Time4TableData-preTime"
                  style="padding: 4px 10px"
                >
                  {{ state.operationExecutionTime.preTime }}
                </YTableTd>
                <YTableTd
                  data-testid="ModalMark-Time4TableData-helperTime"
                  style="padding: 4px 10px"
                >
                  {{
                    Number(
                      (
                        state.operationExecutionTime.helperTime *
                        state.actualKol
                      ).toFixed(1)
                    )
                  }}
                </YTableTd>
                <YTableTd
                  data-testid="ModalMark-Time4TableData-mainTime"
                  style="padding: 4px 10px"
                >
                  {{
                    Number(
                      (
                        state.executionTime -
                        state.operationExecutionTime.helperTime *
                          state.actualKol -
                        state.operationExecutionTime.preTime
                      ).toFixed(1)
                    )
                  }}
                </YTableTd>
                <YTableTd
                  data-testid="ModalMark-Time4TableData-mainTime"
                  style="padding: 4px 10px"
                >
                  {{ Number((+state.executionTime || 0).toFixed(1)) }}
                </YTableTd>
              </YTableRow>
            </template>
          </YTable>
        </div>
      </Accordion>

      <div
        class="fields-2"
        data-testid="ModalMark-Textarea-Section"
        style="margin-top: 20px"
      >
        <span data-testid="ModalMark-Note-Title">Описание/Примечание</span>
        <YTextarea
          v-model="state.description"
          class="description-textarea"
          data-testid="ModalMark-Note-TextArea"
          maxlength="250"
          placeholder="Введите описание / примечание"
          type="minor"
        />
      </div>
      <div
        v-if="props.update"
        class="fields-2"
        data-testid="ModalMark-History-Section"
      >
        <YButton
          data-testid="ModalMark-Button-History"
          size="small"
          type="outline"
          @click="historyActions"
        >
          История изменений
        </YButton>
      </div>

      <div class="btn-control" data-testid="ModalMark-Button-Control">
        <YButton
          data-testid="ModalMark-Button-Cancel"
          type="outline"
          @click="closeModal"
        >
          Отменить
        </YButton>
        <YButton
          v-if="!props.update"
          data-testid="ModalMark-Button-Save"
          :disabled="!state.userId || !state.date || !state.actualKol"
          @click="save"
        >
          Сохранить
        </YButton>
        <YButton
          v-else
          data-testid="ModalMark-Button-Update"
          :disabled="!state.userId || !state.date || !state.actualKol"
          @click="fethUpdate"
        >
          Обновить
        </YButton>
      </div>
    </div>
    <Loader v-if="state.loader" />
    <ModalHistoryAction
      :data-testid="`ModalMark-ModalHistoryAction${props.markId}`"
      :entity-id="props.markId"
      :name="`Отметка о выполнении от ${getLocalDate(state.date, '-')}`"
      :open="state.isShowHistory"
      :type="ActionEntityTypes.mark"
      @unmount-close="state.isShowHistory = false"
    />
  </ModalRight>
</template>

<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * assembly/operation-assemble/3/Заготовительный-зачистная - Операция: Заготовительный-зачистная
 * [DiscoveryConditions]:
 * Кликнул на ячейку "Иконка ручки"
 */
import * as _ from 'lodash';
import { showMessage } from '@/utils';
import ModalHistoryAction from '@/components/Editor/ModalHistoryAction.vue';
import { computed, reactive, ref } from 'vue';
import { useOperationStore } from '@/stores/operation';
import { useMarkStore } from '@/stores/marks';
import { useUsersStore } from '@/stores/users';
import { IModalMarkProps } from '@/components/Sclad/interfaces/interfaces';
import {
  ActionEntityTypes,
  leftToDoByMarks,
  moreMinusNum,
  openInNewTab,
  ProductionOperationType,
  returnKolvoCreateWorking
} from '@pksep/zod-shared';
import Loader from '@/UI/Loader.vue';
import ModalRight from '@/UI/ModalRight.vue';
import Accordion from '@/UI/Accordion/Accordion.vue';
import { getFirstTime } from '@pksep/yui';
import { useRouter } from 'vue-router';
import { isHttpError } from '@pksep/reqi';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { watch } from 'vue';

const usersStore = useUsersStore();
const operationStore = useOperationStore();
const marksStore = useMarkStore();
const router = useRouter();

const props = withDefaults(defineProps<IModalMarkProps>(), {
  maxByComplect: null,
  update: false,
  isHideComplet: false,
  dataTestid: 'ModalMark'
});
const emit = defineEmits(['unmount', 'close']);

const defaultOptionResponsible = ref(null);

const dateCreatedMark = computed(() => {
  if (props.update && props.markId) {
    if (state?.izd?.createdAt) return getLocalDate(state.izd.createdAt);
  }

  return new Date().toLocaleString('ru-RU').split(',')[0];
});

const state = reactive({
  loader: false,
  currentMark: null,
  izd: null,
  objName: null,
  objMaxDet: 0,
  objMaKolInThisMark: 0,
  objKolvoCreateInOperation: 0,
  objKolvoAll: 0,
  minDet: 1,
  openModal: false,
  assembleId: null,
  metaloworkingId: null,
  typeIzdFromProps: null,
  description: '',
  userId: 0,
  kol: 1,
  actualKol: 1,
  quantityShipped: 0,
  brak: false,
  executionTime: 0,
  date: new Date(),
  operationId: null,
  userOptaions: [],
  objDesignation: '',
  historyActionName: computed((): any[] => [
    {
      key: 'Отметка о выполнении от',
      value: state.date
    }
  ]),
  operationExecutionTime: {
    preTime: 0,
    helperTime: 0,
    mainTime: 0
  },
  oldMainTime: 0,
  timeExecutionOneOperation: computed(
    (): number => _.round(state.executionTime / state.kol, 2) || 0
  ),

  isShowHistory: null,
  getUsers: computed(() => usersStore.getUsers),
  getTypeOperations: computed(() => operationStore.getTypeOperations)
});

const recalculateExecutionTime = () => {
  state.executionTime = Number(
    (
      (state.operationExecutionTime.mainTime +
        state.operationExecutionTime.helperTime) *
        state.actualKol +
      state.operationExecutionTime.preTime
    ).toFixed(1)
  );
};

const handleChangeExecutionTime = () => {
  const { helperTime, preTime } = state.operationExecutionTime;
  const { executionTime, actualKol } = state;

  const mainTime = Number(
    ((executionTime - helperTime * actualKol - preTime) / actualKol).toFixed(1)
  );

  state.operationExecutionTime.mainTime = mainTime >= 0 ? mainTime : 0;

  if (mainTime < 0) {
    recalculateExecutionTime();
  }
};

const handleChangeActualKol = () => {
  if (state.operationExecutionTime.mainTime < 0) {
    state.operationExecutionTime.mainTime = 0;
    recalculateExecutionTime();
    return;
  }

  if (state.actualKol > 0) {
    recalculateExecutionTime();
  }
};

const filterUsers = (val: string): void => {
  state.userId = state.userOptaions.find(item => item.key === val)?.id || 0;
};

const closeModal = (): void => {
  state.openModal = false;
  setTimeout(() => emit('close'), 1);
};

const openChangeEntityPage = (): void => {
  switch (state.izd.entityType) {
    case ActionEntityTypes.detal:
      {
        const route = router.resolve({
          name: 'detal-edit',
          params: {
            copy: 'false',
            id: state.izd.entityId
          }
        });
        openInNewTab(route.fullPath);
      }
      break;
    case ActionEntityTypes.product:
      {
        const route = router.resolve({
          name: 'product-edit',
          params: {
            copy: 'false',
            id: state.izd.entityId
          }
        });
        openInNewTab(route.fullPath);
      }
      break;
    case ActionEntityTypes.cbed:
      {
        const route = router.resolve({
          name: 'cbed-edit',
          params: {
            copy: 'false',
            id: state.izd.entityId
          }
        });
        openInNewTab(route.fullPath);
      }
      break;
  }
};

const changeDatePicter = (date: Date): void => {
  state.date = date;
};

const historyActions = (): void => {
  state.isShowHistory = true;
};

const save = async (): Promise<void> => {
  if (!state.minDet) return showMessage('', 'Вы выполнили все', 'w');
  if (state.objMaxDet < state.kol)
    return showMessage(
      '',
      `Вы указали слишком большое кол-во выполненных\n
						Максимальное кол-во выполненных не может быть более: ${state.objMaxDet}`,
      'w'
    );

  const data = {
    kol: +state.actualKol,
    brak: state.brak,
    date_build: getFirstTime(state.date),
    user_id: state.userId,
    oper_id: state.operationId,
    assemble_id: state.assembleId,
    description: state.description,
    metaloworking_id: state.metaloworkingId,
    operation_execution_time: state.operationExecutionTime,
    execution_time: Math.round(+state.executionTime),
    production_task_id: props.productionTaksId || null
  };

  state.loader = true;
  try {
    const res = await marksStore.fetchCreateMarks(data);
    emit('unmount', res);
  } catch (error) {
    if (isHttpError) showMessage('', error.message, 'e');
  } finally {
    state.loader = false;
  }
  closeModal();
};

const fethUpdate = async (): Promise<void> => {
  if (!props.markId) return showMessage('', 'Произошла ошибка', 'e');
  state.loader = true;
  const res = await marksStore.fetchUpdateMarks({
    id: props.markId,
    kol: +state.actualKol,
    date_build: getFirstTime(state.date).toISOString(),
    description: state.description,
    user_id: state.userId,
    brak: state.brak,
    oper_id: state.operationId,
    operation_execution_time: JSON.stringify(state.operationExecutionTime),
    execution_time: Math.round(+state.executionTime)
  });
  state.loader = false;
  if (!res) return;
  emit('unmount', res);
  return closeModal();
};

const markActualisation = (): void => {
  if (!state.izd) closeModal();
  state.kol = moreMinusNum(
    state.currentMark.kol - state.currentMark.quantity_shipped
  );
  state.actualKol = state.currentMark.kol;
  state.quantityShipped = state.currentMark.quantity_shipped;
  state.brak = state.currentMark.brak;
  state.date = new Date(state.currentMark.date_build);

  state.executionTime = state.currentMark.execution_time || 0;
};

const init = async (): Promise<void> => {
  state.loader = true;
  await usersStore.getAllUsers({ light: true, checkedCache: false });

  if (props.update) {
    if (!props.markId) return closeModal();
    state.izd = await marksStore.fetchOneMark(props.markId, false);
    if (!state.izd) {
      state.loader = false;
      showMessage('', 'Информация по отметке не доступна', 'w');
      return closeModal();
    }

    state.currentMark = state.izd.current.marks.find(
      mark => mark.id === Number(props.markId)
    );
    if (state.currentMark) {
      markActualisation();
    }
  } else {
    state.izd = await marksStore.fetchGetDataModelMarkObject({
      operationId: props.operationId,
      id: props.id,
      typeIzd: props.typeIzd,
      isIncludeBan: false
    });

    if (!state.izd) {
      state.loader = false;
      showMessage('', 'Информация по отметке не доступна', 'w');
      return closeModal();
    }
  }

  await operationStore.getAllTypeOperations();
  state.typeIzdFromProps = state.izd.typeIzd;
  state.operationExecutionTime.preTime = state.izd.current.preTime;
  state.operationExecutionTime.mainTime = state.izd.current.mainTime;
  state.oldMainTime = state.izd.current.mainTime;
  state.operationExecutionTime.helperTime = state.izd.current.helperTime;
  state.description = state.izd.current.description;
  state.executionTime = Number(
    (
      state.operationExecutionTime.preTime +
      state.operationExecutionTime.helperTime * state.actualKol +
      state.operationExecutionTime.mainTime * state.actualKol
    ).toFixed(1)
  );
  // Сортируем пользователей по отношению к операции
  const typeOperations = state.getTypeOperations.find(
    item => item.id === state.izd.tOperationId
  );

  if (typeOperations) {
    const userIds = typeOperations.users.map(user => user.id);

    const responsibleUsers = [];
    const otherUsers = [];

    for (const user of state.getUsers) {
      if (userIds.includes(user.id)) {
        responsibleUsers.push({ ...user, used: true });
      } else {
        otherUsers.push(user);
      }
    }

    state.userOptaions = [...responsibleUsers, ...otherUsers];
  }

  if (state.izd?.entityName) {
    state.objName = state.izd.entityName;
    state.objDesignation = state.izd.entityDesignation;
    if (state.typeIzdFromProps === ProductionOperationType.assembly) {
      state.assembleId = state.izd.id;
    } else {
      state.metaloworkingId = state.izd.id;
    }
  }

  const countCreate = returnKolvoCreateWorking(
    (state.izd?.current || state.izd).marks,
    false
  );
  const actualCreateByOrder = moreMinusNum(
    state.izd.kolvo_shipments - state.izd.kolvo_create
  );
  // Максимальное число которое может быть выполнено

  // Количество сделанных по операции
  state.objKolvoCreateInOperation = countCreate;
  // Количество всех сделанных по заказу
  state.objKolvoAll = actualCreateByOrder;

  updateObjMaxKolvo();

  state.operationId = state.izd.operation_id || state.izd.current.id;

  if (state.objMaxDet <= 0) {
    state.minDet = 0;
  }

  if (props.markId) {
    state.izd.currentMarkUser = state.izd.current?.marks?.find(
      mark => mark.id === Number(props.markId)
    );
    state.userId = state.izd?.currentMarkUser?.user?.id || 1;
  } else {
    state.userId = state.userOptaions[0].id;
  }
  state.description = state.currentMark?.description || '';
  defaultOptionResponsible.value = state.userOptaions.find(
    val => val.id === state.userId
  )?.login;

  state.userOptaions = state.userOptaions.map(item => ({
    key: item.login,
    value: item.initial || item.login,
    used: !!item.used,
    id: item.id
  }));
  state.loader = false;
};

const updateObjMaxKolvo = () => {
  if (state.brak) {
    state.objMaxDet = state.objKolvoAll;
    return;
  }

  if (props.maxByComplect !== null) {
    state.objMaxDet = moreMinusNum(
      props.maxByComplect -
        state.izd.current.marks
          .filter(mark => mark.id !== Number(props.markId))
          .reduce((sum, mark) => {
            if (!mark.ban)
              sum += mark.brak
                ? 0
                : moreMinusNum(mark.kol - mark.quantity_shipped);
            return sum;
          }, 0)
    );
  } else if (props.markId) {
    state.objMaxDet =
      moreMinusNum(
        state.objKolvoAll -
          state.izd.current.marks
            .filter(mark => mark.id !== Number(props.markId))
            .reduce((sum, mark) => {
              if (!mark.brak && !mark.ban)
                sum += moreMinusNum(mark.kol - mark.quantity_shipped);
              return sum;
            }, 0)
      ) + state.quantityShipped;
  } else {
    state.objMaxDet =
      leftToDoByMarks(state.izd.current, state.izd) + state.quantityShipped;
  }
  if (state.objMaxDet === 0) {
    state.minDet = 0;
    state.actualKol = 0;
  }
};

watch(
  () => props.open,
  () => {
    state.openModal = props.open;

    if (props.open) {
      init();
    }
  }
);
</script>

<style scoped>
span {
  font-size: 18px;
}
.modal-content {
  padding-bottom: 100px;
}
.block {
  border-radius: 10px;
  padding: 20px;
  background-color: var(--background-light-color);
  margin-top: 20px;
}
.head-block {
  border-radius: 10px;
  padding: 20px;
  background-color: var(--background-light-color);
  display: grid;
  gap: 15px;

  & > div {
    display: flex;
  }

  & span:not(.title) {
    hyphens: auto;
    word-break: break-word;
  }

  & .title {
    color: var(--primary-color);
    margin-right: 10px;
  }

  & .operations {
    display: flex;
    min-height: 28px;

    & .title {
      padding-top: 4px;
    }

    & .steps {
      display: flex;
      flex-wrap: wrap;
      column-gap: 5px;
      align-items: center;

      & .current {
        background-color: var(--background-primary-color);
        color: var(--link-color);
        padding: 3px 8px;
        border-radius: 6px;
      }
    }
  }
}

.subtitle {
  display: block;
  margin-bottom: 15px;
  font-size: 18px;
}

.field {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 20px;
}

.fields-2 {
  margin-top: 15px;
  & span {
    display: block;
    margin-bottom: 10px;
  }
}

.btn-control {
  position: fixed;
  width: 698px;
  height: 80px;
  bottom: 30px;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  box-shadow: 0 0 22px 0 #00000012;
  border-radius: 10px;
  background-color: var(--white);

  & button {
    margin: 0;
  }
}

h5 {
  font-weight: 400;
  font-size: 12px;
  margin: 0;

  & span {
    color: var(--error-dark-color);
    font-size: 12px;
  }
}

.table-td {
  text-align: center;
}

:deep(.accordion h3) {
  color: black !important;
  font-weight: 400 !important;
}

:deep(.description-textarea .input-yui-kit__input) {
  height: 140px !important;
}
</style>
