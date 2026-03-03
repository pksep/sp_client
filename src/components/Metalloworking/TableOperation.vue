<template>
  <YTable
    class="table-operation-new"
    :data-testid="`${props.dataTestid}-Element-Modifier`"
    @unmount-scroll="unmountScroll"
  >
    <template #head>
      <YHeadTableRow
        class="table-operation-new__head-row"
        :data-testid="`${props.dataTestid}-HeadRow-Element-Modifier`"
      >
        <YTableTh
          class="table-operation-new__th table-operation-new__th_checkbox no-print"
          style="display: none"
          :data-testid="`${props.dataTestid}-ThCheckbox-Element-Modifier`"
        >
          <div class="table-operation-new__wrapper">
            <YCheckbox
              v-model="state.isTotalSelect"
              class="table-operation-new__checkbox"
              size="small"
              :disabled="isDisabledTotalCheckbox"
              @change="handleTotalSelect"
            />
          </div>
        </YTableTh>

        <YTableTh
          class="table-operation-new__th table-operation-new__th_popover no-print"
          :data-testid="`${props.dataTestid}-ThPopover-Element-Modifier`"
        />

        <YTableTh
          class="table-operation-new__th table-operation-new__th_number"
          :class="{
            'table-operation-new__th_selected': selectedColumns.has('number'),
            'no-print': !selectedColumns.has('number')
          }"
          :data-testid="`${props.dataTestid}-ThNumber-Element-Modifier`"
        >
          №
        </YTableTh>

        <YTableTh
          class="table-operation-new__th table-operation-new__th_create-mark no-print"
          :data-testid="`${props.dataTestid}-ThCreateMark-Element-Modifier`"
        >
          Создать отметку
        </YTableTh>

        <YTableTh
          class="table-operation-new__th table-operation-new__th_image"
          :class="{
            'table-operation-new__th_selected': selectedColumns.has('image'),
            'no-print': !selectedColumns.has('image')
          }"
          :data-testid="`${props.dataTestid}-ThImage-Element-Modifier`"
        >
          Изображение
        </YTableTh>

        <YTableTh
          class="table-operation-new__th table-operation-new__th_designation"
          :class="{
            'table-operation-new__th_selected':
              selectedColumns.has('designation'),
            'no-print': !selectedColumns.has('designation')
          }"
          :data-testid="`${props.dataTestid}-ThDesignation-Element-Modifier`"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="table-operation-new__th table-operation-new__th_name"
          :class="{
            'table-operation-new__th_selected': selectedColumns.has('name'),
            'no-print': !selectedColumns.has('name')
          }"
          :data-testid="`${props.dataTestid}-ThName-Element-Modifier`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="table-operation-new__th table-operation-new__th_count"
          :class="{
            'table-operation-new__th_selected': selectedColumns.has('count'),
            'no-print': !selectedColumns.has('count')
          }"
          :data-testid="`${props.dataTestid}-ThCount-Element-Modifier`"
        >
          Кол-во, шт
        </YTableTh>

        <YTableTh
          class="table-operation-new__th table-operation-new__th_date-urgency"
          :class="{
            'table-operation-new__th_selected':
              selectedColumns.has('dateUrgency'),
            'no-print': !selectedColumns.has('dateUrgency')
          }"
          :data-testid="`${props.dataTestid}-ThDateUrgency-Element-Modifier`"
        >
          Дата по срочности
        </YTableTh>

        <YTableTh
          class="table-operation-new__th table-operation-new__th_date-shipment"
          :class="{
            'table-operation-new__th_selected':
              selectedColumns.has('dateShipment'),
            'no-print': !selectedColumns.has('dateShipment')
          }"
          :data-testid="`${props.dataTestid}-ThDateShipment-Element-Modifier`"
        >
          Дата плановой отгрузки
        </YTableTh>

        <YTableTh
          class="table-operation-new__th table-operation-new__th_patametrs"
          :class="{
            'table-operation-new__th_selected':
              selectedColumns.has('parametrs'),
            'no-print': !selectedColumns.has('parametrs')
          }"
          :data-testid="`${props.dataTestid}-ThParameters-Element-Modifier`"
        >
          Параметры заготовки
        </YTableTh>

        <YTableTh
          class="table-operation-new__th table-operation-new__th_workpiece"
          :class="{
            'table-operation-new__th_selected':
              selectedColumns.has('workpiece'),
            'no-print': !selectedColumns.has('workpiece')
          }"
          :data-testid="`${props.dataTestid}-ThWorkpiece-Element-Modifier`"
        >
          Заготовка
        </YTableTh>

        <YTableTh
          class="table-operation-new__th table-operation-new__th_operations"
          :class="{
            'table-operation-new__th_selected':
              selectedColumns.has('operations'),
            'no-print': !selectedColumns.has('operations')
          }"
          :data-testid="`${props.dataTestid}-ThOperations-Element-Modifier`"
        >
          Операции
        </YTableTh>

        <YTableTh
          class="table-operation-new__th table-operation-new__th_prev-operation"
          :class="{
            'table-operation-new__th_selected':
              selectedColumns.has('prevOperation'),
            'no-print': !selectedColumns.has('prevOperation')
          }"
          :data-testid="`${props.dataTestid}-ThPrevOperation-Element-Modifier`"
        >
          Предыдущая операция
        </YTableTh>

        <YTableTh
          class="table-operation-new__th table-operation-new__th_status"
          :class="{
            'table-operation-new__th_selected': selectedColumns.has('status'),
            'no-print': !selectedColumns.has('status')
          }"
          :data-testid="`${props.dataTestid}-ThStatus-Element-Modifier`"
        >
          Статус
        </YTableTh>

        <YTableTh
          class="table-operation-new__th table-operation-new__th_complited"
          :class="{
            'table-operation-new__th_selected':
              selectedColumns.has('complited'),
            'no-print': !selectedColumns.has('complited')
          }"
          :data-testid="`${props.dataTestid}-ThCompleted-Element-Modifier`"
        >
          Сделано, шт
        </YTableTh>

        <YTableTh
          class="table-operation-new__th table-operation-new__th_remaining"
          :class="{
            'table-operation-new__th_selected':
              selectedColumns.has('remaining'),
            'no-print': !selectedColumns.has('remaining')
          }"
          :data-testid="`${props.dataTestid}-ThRemaining-Element-Modifier`"
        >
          Осталось, шт
        </YTableTh>

        <YTableTh
          class="table-operation-new__th table-operation-new__th_standart-time"
          :class="{
            'table-operation-new__th_selected':
              selectedColumns.has('standartTime'),
            'no-print': !selectedColumns.has('standartTime')
          }"
          :data-testid="`${props.dataTestid}-ThStandardTime-Element-Modifier`"
        >
          Норма времени <br />
          ч/мин
        </YTableTh>

        <YTableTh
          class="table-operation-new__th table-operation-new__th_date-exexcution"
          :class="{
            'table-operation-new__th_selected':
              selectedColumns.has('dataExecution'),
            'no-print': !selectedColumns.has('dataExecution')
          }"
          :data-testid="`${props.dataTestid}-ThDateExecution-Element-Modifier`"
        >
          Дата исполнения
        </YTableTh>

        <YTableTh
          class="table-operation-new__th table-operation-new__th_executer"
          :class="{
            'table-operation-new__th_selected': selectedColumns.has('executer'),
            'no-print': !selectedColumns.has('executer')
          }"
          :data-testid="`${props.dataTestid}-ThExecutor-Element-Modifier`"
        >
          Исполнитель
        </YTableTh>

        <YTableTh
          class="table-operation-new__th table-operation-new__th_worked"
          :class="{
            'table-operation-new__th_selected': selectedColumns.has('worked'),
            'no-print': !selectedColumns.has('worked')
          }"
          :data-testid="`${props.dataTestid}-ThWorked-Element-Modifier`"
        >
          Отработано <br />
          ч/мин
        </YTableTh>

        <YTableTh
          class="table-operation-new__th table-operation-new__th_next-operation"
          :class="{
            'table-operation-new__th_selected':
              selectedColumns.has('nextOperation'),
            'no-print': !selectedColumns.has('nextOperation')
          }"
          :data-testid="`${props.dataTestid}-ThNextOperation-Element-Modifier`"
        >
          Следущая операция
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        class="table-operation-new__search"
        placeholder="Поиск по обозначению, наименованию и заготовке"
        show-history
        :data-testid="`${props.dataTestid}-Search-Element-Modifier`"
        @choosed="unmounSerach"
        @enter="unmounSerach"
      />
    </template>

    <template #body>
      <YTableRow
        v-for="(item, idx) in state.items"
        :key="item.id"
        class="table-operation-new__row"
        :data-testid="`${props.dataTestid}-Row-${item.id}`"
        @click="handleSelect(item, !item.isSelected)"
      >
        <!-- Checkbox -->
        <YTableTd
          class="table-operation-new__td no-print"
          style="display: none"
          :data-testid="`${props.dataTestid}-TdCheckbox-${item.id}`"
        >
          <div class="table-operation-new__wrapper">
            <YCheckbox
              v-model="item.isSelected"
              class="table-operation-new__checkbox"
              size="small"
              :data-testid="`${props.dataTestid}-Checkbox-Element-Modifier`"
              @change="value => handleSelect(item, value)"
              @click.stop
            />
          </div>
        </YTableTd>

        <!-- Выбор действий -->
        <YTableTd
          class="table-operation-new__td no-print"
          :data-testid="`${props.dataTestid}-TdPopover-${item.id}`"
          @click.stop="togglePopover(idx, $event)"
        >
          <div class="table-operation-new__wrapper">
            <YPopover
              class="table-operation-new__popover"
              tooltip="Примечание и др."
              :data-testid="`${props.dataTestid}-Popover-Element-Modifier`"
              :is-show="statePopover.popoverOpen[idx]"
              :options="item.popover"
              @click.stop="togglePopover(idx, $event)"
              @close="closePopover(idx)"
            />
          </div>
        </YTableTd>

        <!-- № -->
        <YTableTd
          class="table-operation-new__td center"
          :class="{
            'no-print': !selectedColumns.has('number')
          }"
          :data-testid="`${props.dataTestid}-TdNumber-${item.id}`"
        >
          {{ idx + 1 }}
        </YTableTd>

        <!-- Создать отметку -->
        <YTableTd
          class="table-operation-new__td no-print"
          :data-testid="`${props.dataTestid}-TdCreateMark-${item.id}`"
          @click.stop="handleClickCreateMark(item)"
        >
          <div class="table-operation-new__wrapper">
            <YButton
              class="table-operation-new__button"
              type="ghost"
              :data-testid="`${props.dataTestid}-ButtonCreateMark-Element-Modifier`"
            >
              <YIcon
                class="table-operation-new__icon"
                height="16"
                name="open-document"
                width="16"
                :data-testid="`${props.dataTestid}-IconCreateMark-Element-Modifier`"
              />
            </YButton>
          </div>
        </YTableTd>

        <!-- Изображение -->
        <YTableTd
          class="table-operation-new__td"
          :class="{
            'no-print': !selectedColumns.has('image')
          }"
          :data-testid="`${props.dataTestid}-TdImage-${item.id}`"
        >
          <TableImage
            class="table-operation-new__image"
            :ava-alt="item.name"
            :ava-path="item.image"
            :data-testid="`${props.dataTestid}-Image-Element-Modifier`"
          />
        </YTableTd>

        <!-- Обозначение -->
        <YTableTd
          class="table-operation-new__td"
          :class="{
            'no-print': !selectedColumns.has('designation')
          }"
          :data-testid="`${props.dataTestid}-TdDesignation-${item.id}`"
        >
          {{ item.designation }}
        </YTableTd>

        <!-- Наименование -->
        <YTableTd
          class="table-operation-new__td link"
          :class="{
            'no-print': !selectedColumns.has('name')
          }"
          :data-testid="`${props.dataTestid}-TdName-${item.id}`"
          @click.stop="handleClickName(item.detalId)"
        >
          <TableNameCell
            class="table-operation-new__name"
            :attention="item.attention"
            :discontinued="item.discontinued"
          >
            {{ item.name }}
          </TableNameCell>
        </YTableTd>

        <!-- Кол-во, шт -->
        <YTableTd
          class="table-operation-new__td center"
          :class="{
            'no-print': !selectedColumns.has('count')
          }"
          :data-testid="`${props.dataTestid}-TdCount-${item.id}`"
        >
          {{ item.count }}
        </YTableTd>

        <!-- Дата по срочности -->
        <YTableTd
          class="table-operation-new__td"
          :class="{
            'no-print': !selectedColumns.has('dateUrgency')
          }"
          :data-testid="`${props.dataTestid}-TdDateUrgency-${item.id}`"
        >
          {{ item.dateUrgency }}
        </YTableTd>

        <!-- Дата плановой отгрузки -->
        <YTableTd
          class="table-operation-new__td"
          :class="{
            'no-print': !selectedColumns.has('dateShipment')
          }"
          :data-testid="`${props.dataTestid}-TdDateShipment-${item.id}`"
        >
          {{ item.dateShipment }}
        </YTableTd>

        <!-- Параметры заготовки -->
        <YTableTd
          class="table-operation-new__td table-operation-new__td_parametrs"
          :class="{
            'no-print': !selectedColumns.has('parametrs')
          }"
          :data-testid="`${props.dataTestid}-TdParameters-${item.id}`"
        >
          <TableZag
            :characteristics="item.parametrs"
            :data-testid="`${props.dataTestid}-TableZag-Element-Modifier`"
          />
        </YTableTd>

        <!-- Заготовка -->
        <YTableTd
          class="table-operation-new__td"
          :class="{
            'no-print': !selectedColumns.has('workpiece')
          }"
          :data-testid="`${props.dataTestid}-TdWorkpiece-${item.id}`"
        >
          {{ item.workpiece }}
        </YTableTd>

        <!-- Операции -->
        <YTableTd
          class="table-operation-new__td center link"
          :class="{
            'no-print': !selectedColumns.has('operations')
          }"
          :data-testid="`${props.dataTestid}-TdOperations-${item.id}`"
          @click.stop="handleClickOperation(item.id)"
        >
          {{ item.operations }}
        </YTableTd>

        <!-- Предыдущая операция -->
        <YTableTd
          v-if="item.prevOperation"
          class="table-operation-new__td table-operation-new__td-operation table-operation-new__td_prev-operation"
          :class="{
            'table-operation-new__td-operation_in-work':
              item?.prevOperation?.complited,
            'table-operation-new__td-operation_complited':
              item?.prevOperation?.complited >= item.prevOperation.total,
            'no-print': !selectedColumns.has('prevOperation')
          }"
          :data-testid="`${props.dataTestid}-TdPrevOperation-${item.id}`"
          @click.stop="handleClickNewOperation(item.prevOperation)"
        >
          <div
            class="table-operation-new__operation"
            :data-testid="`${props.dataTestid}-PrevOperation-Element-Modifier`"
          >
            <div
              class="table-operation-new__label link"
              :data-testid="`${props.dataTestid}-PrevOperationLabel-Element-Modifier`"
            >
              {{ item.prevOperation.name }}
            </div>

            <div
              class="table-operation-new__operation-count"
              :data-testid="`${props.dataTestid}-PrevOperationCount-Element-Modifier`"
            >
              {{ item.prevOperation.complited }} /
              {{ item.prevOperation.total }}
            </div>
          </div>
        </YTableTd>

        <YTableTd
          v-else
          class="table-operation-new__td table-operation-new__td-operation table-operation-new__td_prev-operation"
          :class="{
            'no-print': !selectedColumns.has('prevOperation')
          }"
          :data-testid="`${props.dataTestid}-TdPrevOperationEmpty-${item.id}`"
        >
          Нет
        </YTableTd>

        <!-- Статус -->
        <YTableTd
          class="table-operation-new__td"
          :class="{
            'no-print': !selectedColumns.has('status')
          }"
          :data-testid="`${props.dataTestid}-TdStatus-${item.id}`"
        >
          <YBadges
            class="table-operation-new__budges"
            disabled
            :data-testid="`${props.dataTestid}-Badges-Element-Modifier`"
            :text="item.status"
            :type="item.statusBadgesType"
          />
        </YTableTd>

        <!-- Сделано, шт -->
        <YTableTd
          class="table-operation-new__td center"
          :class="{
            'no-print': !selectedColumns.has('complited')
          }"
          :data-testid="`${props.dataTestid}-TdCompleted-${item.id}`"
        >
          {{ item.complited }}
        </YTableTd>

        <!-- Осталось, шт -->
        <YTableTd
          class="table-operation-new__td center"
          :class="{
            'no-print': !selectedColumns.has('remaining')
          }"
          :data-testid="`${props.dataTestid}-TdRemaining-${item.id}`"
        >
          {{ item.remaining }}
        </YTableTd>

        <!-- Норма времени -->
        <YTableTd
          class="table-operation-new__td center"
          :class="{
            'no-print': !selectedColumns.has('standartTime')
          }"
          :data-testid="`${props.dataTestid}-TdStandardTime-${item.id}`"
        >
          {{ item.standartTime }}
        </YTableTd>

        <!-- Дата исполнения -->
        <YTableTd
          class="table-operation-new__td"
          :class="{
            'no-print': !selectedColumns.has('dataExecution')
          }"
          :data-testid="`${props.dataTestid}-TdDateExecution-${item.id}`"
        >
          {{ item.dataExecution }}
        </YTableTd>

        <!-- Исполнитель -->
        <YTableTd
          class="table-operation-new__td center"
          :class="{
            'no-print': !selectedColumns.has('executer')
          }"
          :data-testid="`${props.dataTestid}-TdExecutor-${item.id}`"
        >
          {{ item.executer }}
        </YTableTd>

        <!-- Отработано, н.ч. -->
        <YTableTd
          class="table-operation-new__td center"
          :class="{
            'no-print': !selectedColumns.has('worked')
          }"
          :data-testid="`${props.dataTestid}-TdWorked-${item.id}`"
        >
          {{ item.worked }}
        </YTableTd>

        <!-- Следущая операция -->
        <YTableTd
          v-if="item.nextOperation"
          class="table-operation-new__td table-operation-new__td-operation table-operation-new__td_next-operation"
          :class="{
            'table-operation-new__td-operation_in-work':
              item?.nextOperation?.complited,
            'table-operation-new__td-operation_complited':
              item?.nextOperation?.complited >= item.nextOperation.total,
            'no-print': !selectedColumns.has('nextOperation')
          }"
          :data-testid="`${props.dataTestid}-TdNextOperation-${item.id}`"
          @click.stop="handleClickNewOperation(item.nextOperation)"
        >
          <div
            class="table-operation-new__operation"
            :data-testid="`${props.dataTestid}-NextOperation-Element-Modifier`"
          >
            <div
              class="table-operation-new__label link"
              :data-testid="`${props.dataTestid}-NextOperationLabel-Element-Modifier`"
            >
              {{ item.nextOperation.name }}
            </div>

            <div
              class="table-operation-new__operation-count"
              :data-testid="`${props.dataTestid}-NextOperationCount-Element-Modifier`"
            >
              {{ item.nextOperation.complited }} /
              {{ item.nextOperation.total }}
            </div>
          </div>
        </YTableTd>

        <YTableTd
          v-else
          class="table-operation-new__td table-operation-new__td-operation table-operation-new__td_next-operation"
          :class="{
            'no-print': !selectedColumns.has('nextOperation')
          }"
          :data-testid="`${props.dataTestid}-TdNextOperationEmpty-${item.id}`"
        >
          Нет
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalDetal
          :id="state.selectedDetalId"
          :data-testid="`${props.dataTestid}-ModalDetal-Element-Modifier`"
          :open="state.isShowDetalModal"
          @unmount="unmountCloseModal"
        />

        <ModalOperationPathMetaloworking
          :data-testid="`${props.dataTestid}-ModalOperationPath-Element-Modifier`"
          :metaloworkingId="state.selectedMetalloworkingId"
          :open="state.isShowOperationPathModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalAttachFileComponent
          v-model="state.selectedDocuments"
          :data-testid="`${props.dataTestid}-ModalAttachFile-Element-Modifier`"
          :open="state.isShowDocumentModal"
          @close="unmountCloseModal"
        />

        <ModalDescription
          :data-testid="`${props.dataTestid}-ModalDescription-Element-Modifier`"
          :open="state.isShowDescription"
          :parametrs="state.selectedDescription"
          @unmount-close="unmountCloseModal"
        />

        <ModalShipmentsToIzed
          v-if="state.isShowOrderModal"
          :id="state.selectedShipmentId"
          :key="state.keyModal"
          :data-testid="`${props.dataTestid}-ModalShipments-Element-Modifier`"
          :type="EntityTypes.detal"
          @unmount-close="unmountCloseModal"
        />

        <ModalNeedShipmentsToSclad
          :id="state.selectedDetalId"
          :acess="hasAcess"
          :data-testid="`${props.dataTestid}-ModalBelonging-Element-Modifier`"
          :open="state.isShowBelongingModal"
          :type="IzdType.detal"
          @unmount-close="unmountCloseModal"
        />

        <ModalMark
          :id="state?.selectedMetalloworkingId"
          :data-testid="`${props.dataTestid}-ModalMark-Element-Modifier`"
          :open="state?.isShowMarkModal"
          :operation-id="state?.selecteOperationId"
          :t-operation-id="state?.selecteTypeOperationId"
          :type-izd="ProductionOperationType.metalworking"
          @close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalAttachFileComponent from '@/components/FileBase/ModalAttachFileComponent.vue';
import {
  IMetalloworkingTableOperationItemExtenasion,
  IMetalloworkingTableOperationItemWithAction,
  IMetalloworkinTableOperationEmit,
  IMetalloworkinTableOperationProps,
  IShortOperationItem
} from '@/components/Metalloworking/interfaces/interfaces';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking.vue';
import TableZag from '@/components/Metalloworking/TableZag.vue';
import ModalMark from '@/components/Sclad/ModalMark.vue';
import ModalNeedShipmentsToSclad from '@/components/Sclad/ModalNeedShipmentsToSclad.vue';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';
import usePopover from '@/extensions/popover/use-popover';
import { useAuthStore } from '@/stores/auth';
import ModalDescription from '@/UI/ModalDescription.vue';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import TableImage from '@/UI/TableImage.vue';
import {
  EntityTypes,
  IzdType,
  ModelDocuments,
  openInNewTab,
  ProductionOperationType
} from '@pksep/zod-shared';
import { computed, onMounted, reactive, watch } from 'vue';
import { useRouter } from 'vue-router';

defineOptions({
  name: 'TableOperationNew'
});

const authStore = useAuthStore();
const router = useRouter();
const { closePopover, state: statePopover, togglePopover } = usePopover();

const props = withDefaults(defineProps<IMetalloworkinTableOperationProps>(), {
  selectedColumns: () => new Set()
});
const emit = defineEmits<IMetalloworkinTableOperationEmit>();

const selectedIds = computed(() =>
  state.items.filter(item => item.isSelected).map(item => item.id)
);

const isDisabledTotalCheckbox = computed(() => state.items.length === 0);

const hasAcess = computed(() =>
  authStore.hasRoleAccess('metalloworking', 'changeEverything')
);

const state = reactive<{
  isShowDetalModal: boolean;
  isShowOperationPathModal: boolean;
  isShowDocumentModal: boolean;
  isShowBelongingModal: boolean;
  isShowOrderModal: boolean;
  isShowDescription: boolean;
  isShowMarkModal: boolean;
  isTotalSelect: boolean;
  items: IMetalloworkingTableOperationItemWithAction[];
  keyModal: number;
  selectedDetalId: number | null;
  selectedMetalloworkingId: number | null;
  selectedDescription: string;
  selectedDocuments: ModelDocuments[];
  selectedShipmentId: number | null;
  selecteOperationId: number | null;
  selecteTypeOperationId: number | null;
}>({
  isShowDetalModal: false,
  isShowOperationPathModal: false,
  isShowDocumentModal: false,
  isShowBelongingModal: false,
  isShowOrderModal: false,
  isShowDescription: false,
  isShowMarkModal: false,
  isTotalSelect: false,
  items: [],
  keyModal: 0,
  selectedDetalId: null,
  selectedShipmentId: null,
  selectedDocuments: [],
  selectedMetalloworkingId: null,
  selectedDescription: '',
  selecteOperationId: null,
  selecteTypeOperationId: null
});

const unmountSelect = (): void => emit('unmount-select', selectedIds.value);

const unmountScroll = (event: Event): void => emit('unmount-scroll', event);

const unmounSerach = (value: string): void => emit('unmount-search', value);

const unmountCloseModal = (): void => {
  state.isShowDetalModal = false;
  state.isShowOperationPathModal = false;
  state.isShowDocumentModal = false;
  state.isShowBelongingModal = false;
  state.isShowOrderModal = false;
  state.isShowDescription = false;
  state.isShowMarkModal = false;
  state.selectedDetalId = null;
  state.selectedMetalloworkingId = null;
  state.selectedShipmentId = null;
  state.selectedDocuments = [];
  state.selectedDescription = '';
  state.selecteOperationId = null;
  state.selecteTypeOperationId = null;
  state.keyModal = 0;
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

const handleTotalSelect = (isSelected: boolean): void => {
  state.isTotalSelect = isSelected;

  state.items.forEach(item => {
    item.isSelected = isSelected;
  });

  unmountSelect();
};

const handleSelect = (
  item: IMetalloworkingTableOperationItemWithAction,
  isSelected: boolean
): void => {
  item.isSelected = isSelected;

  checkAndSetTotalCheckbox();

  unmountSelect();
};

const handleClickName = (detalId: number): void => {
  state.selectedDetalId = detalId;
  state.isShowDetalModal = true;
};

const handleClickOperation = (metalloworkingId: number): void => {
  state.selectedMetalloworkingId = metalloworkingId;
  state.isShowOperationPathModal = true;
  state.keyModal++;
};

/**
 * Обрабатывает клик на предыдущию и следующую операцию
 */
const handleClickNewOperation = (operation: IShortOperationItem): void => {
  const route = router.resolve({
    name: 'operation-metall',
    params: {
      operationId: operation.tOperationId,
      operationName: operation.name
    }
  });
  openInNewTab(route.fullPath);
};

const handleClickCreateMark = (
  item: IMetalloworkingTableOperationItemWithAction
): void => {
  state.selectedMetalloworkingId = item.id;
  state.selecteOperationId = item.currentId;
  state.selecteTypeOperationId = item.currentTypeId;
  state.keyModal++;
  state.isShowMarkModal = true;
};

const checkAndSetTotalCheckbox = (): void => {
  let isSelected = state.items.length === 0 ? false : true;

  if (isSelected) isSelected = state.items.every(item => item.isSelected);

  state.isTotalSelect = isSelected;
};

const getItemWithAction = (
  item: IMetalloworkingTableOperationItemExtenasion
): IMetalloworkingTableOperationItemWithAction => {
  return {
    ...item,
    isSelected: false,
    popover: [
      {
        value: 'Заказ',
        function: () => {
          state.selectedShipmentId = item.detalId;
          state.isShowOrderModal = true;
          state.keyModal++;
        }
      },

      {
        value: 'Принадлженость',
        function: () => {
          state.selectedDetalId = item.detalId;
          state.isShowBelongingModal = true;
        }
      },

      {
        value: 'Документы',
        function: () => {
          state.selectedDocuments = item.documents;
          state.isShowDocumentModal = true;
        }
      },

      {
        value: 'Примечание',
        function: () => {
          state.selectedDescription = item.descriptions;
          state.isShowDescription = true;
        }
      }
    ]
  };
};

const init = (): void => {
  const oldSelectedIds: number[] = JSON.parse(
    JSON.stringify(selectedIds.value)
  );

  state.items = props.items.map(item => getItemWithAction(item));

  state.items.forEach(item => {
    item.isSelected = oldSelectedIds.includes(item.id);
  });

  checkAndSetTotalCheckbox();
};

onMounted(() => {
  init();
});
</script>

<style scoped>
.table-operation-new {
  color: var(--text-color);
}

th.table-operation-new__th {
  --th-horizontal-padding: 3px;
  line-height: 120%;
  height: 80px;
}
.table-operation-new__th_checkbox {
  width: 50px;
}

.table-operation-new__th_popover {
  width: 28px;
}

.table-operation-new__th_number {
  width: 45px;
}

.table-operation-new__th_create-mark {
  width: 80px;
}

.table-operation-new__th_image,
.table-operation-new__th_designation {
  width: 140px;
}

.table-operation-new__th_name {
  width: 170px;
}

.table-operation-new__th_count,
.table-operation-new__th_date-urgency,
.table-operation-new__th_date-shipment,
.table-operation-new__th_complited,
.table-operation-new__th_remaining,
.table-operation-new__th_standart-time {
  width: 100px;
}

.table-operation-new__th_patametrs {
  width: 270px;
}

.table-operation-new__th_workpiece,
.table-operation-new__th_executer,
.table-operation-new__th_next-operation {
  width: 150px;
}

.table-operation-new__th_operations {
  width: 90px;
}

.table-operation-new__th_prev-operation {
  width: 115px;
}

.table-operation-new__th_status {
  width: 110px;
}

.table-operation-new__th_date-exexcution,
.table-operation-new__th_worked {
  width: 110px;
}

.table-operation-new__wrapper {
  display: flex;
  justify-content: center;
}

.table-operation-new__search {
  max-width: 580px;
}

.table-operation-new__td {
  hyphens: auto;
  overflow-wrap: anywhere;
}

.table-operation-new__td_next-operation,
.table-operation-new__td_prev-operation {
  text-align: center;
}

.table-operation-new__td-operation {
  background-color: var(--orange-light-color);
}

.table-operation-new__td-operation_in-work {
  background-color: var(--primary-pressed-light-color);
}

.table-operation-new__td-operation_complited {
  background-color: var(--positive-color);
}

.table-operation-new__td_prev-operation {
}

.table-operation-new__td_next-operation {
}

.table-operation-new__td_parametrs {
  --td-vertical-padding: 8px;
}

.table-operation-new__row .table-operation-new__td:nth-child(2) {
  border-left: 0.5px solid transparent;
}

.table-operation-new__image {
  --width: 85px;
  --height: 76px;
}

.table-operation-new__operation {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
}

.table-operation-new__name-wrapper {
  display: flex;
  justify-content: space-between;
  gap: 5px;
}

.table-operation-new__icons {
  display: flex;
}

th.table-operation-new__th_selected {
  background-color: var(--primary-hover-light-color);
}

button.table-operation-new__button {
  min-height: auto;
  display: flex;
  padding: 7px 8px;

  background-color: var(--background-light-color);
}

.table-operation-new__icon {
  color: var(--primary-color);
}
</style>
