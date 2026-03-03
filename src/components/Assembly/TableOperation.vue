<template>
  <YTable
    class="assembly-table-operation"
    :data-testid="props.dataTestid"
    @unmount-scroll="handlePagination"
  >
    <template #head>
      <YHeadTableRow :data-testid="`${props.dataTestid}-TableRow`">
        <YTableTh
          v-if="false"
          class="table-operation__th-checkbox no-print"
          rowspan="2"
          :data-testid="`${props.dataTestid}-TableHeader-Checkbox`"
        >
          <YCheckbox
            size="small"
            :data-testid="`${props.dataTestid}-TableHeader-CheckboxSelectAll`"
            :disabled="props.tableBody.length === 0"
            :modelValue="
              state.checkOperations.size === props.tableBody.length &&
              props.tableBody.length !== 0
            "
            @change="handleCheckAll"
          />
        </YTableTh>

        <template v-for="item of props.tableHeader.header" :key="item.label">
          <YTableTh
            :class="[
              `table-operation__th-${item.label}`,
              {
                'table-operation__th-checked': props.selected.has(item.label),
                'no-print':
                  !props.selected.has(item.label) ||
                  item.label === 'checkbox' ||
                  item.label === 'createMark'
              }
            ]"
            :colspan="item.colspan || 1"
            :data-testid="`${props.dataTestid}-TableHeader-${toPascalCase(item.label)}`"
            :rowspan="item.rowspan || 2"
          >
            <template v-if="item.label.startsWith('popover')"></template>

            <template v-else>
              {{ $tt(`tableOperation.${item.label}`) }}
            </template>
          </YTableTh>
        </template>
      </YHeadTableRow>

      <YHeadTableRow :data-testid="`${props.dataTestid}-TableRow2`">
        <template v-for="item of props.tableHeader.subHeader" :key="item.label">
          <YTableTh
            :class="[
              `table-operation__th_2 table-operation__th_2-${item.label}`,
              {
                'table-operation__th-checked': props.selected.has(
                  item.parentLabel
                ),
                'no-print': !props.selected.has(item.parentLabel)
              }
            ]"
            :data-testid="`${props.dataTestid}-TableHeader2-${toPascalCase(item.label)}`"
          >
            <YTooltip
              v-if="item.tooltip?.label"
              :data-testid="`${props.dataTestid}-TableHeader2-${toPascalCase(item.label)}Tooltip`"
              :hint="$tt(`tableOperation.${item.tooltip.label}`)"
              :position="item.tooltip?.position"
            >
              {{ $tt(`tableOperation.${item.label}`) }}
            </YTooltip>

            <template v-else>
              {{ $tt(`tableOperation.${item.label}`) }}
            </template>
          </YTableTh>
        </template>
      </YHeadTableRow>

      <YHeadTableRow :data-testid="`${props.dataTestid}-Search-Row`">
        <YTableTh
          class="search"
          colspan="21"
          :data-testid="`${props.dataTestid}-SearchRow-Search`"
        >
          <YSearch
            v-model="state.searchString"
            class="large-table__search"
            show-history
            :data-testid="`${props.dataTestid}-SearchInput`"
            :placeholder="$tt('tableOperation.placeholder')"
            @enter="handleSearch"
          />
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <template v-for="assemble of props.tableBody" :key="assemble.number">
        <YTableRow
          :data-testid="`${props.dataTestid}-TableBody-TableRow${assemble.id}`"
          @mousedown="handleCheck(assemble)"
        >
          <YTableTd
            v-if="false"
            class="center table-operation__td-checkbox no-print"
            :data-testid="`${props.dataTestid}-TableBody-Checkbox`"
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
          >
            <YCheckbox
              size="small"
              :data-testid="`${props.dataTestid}-TableBody-CheckboxSelect`"
              :model-value="state.checkOperations.has(assemble.id)"
              @mousedown.stop
              @update:model-value="() => handleCheck(assemble)"
            />
          </YTableTd>

          <YTableTd
            class="table-operation__td-popover no-print"
            :data-testid="`${props.dataTestid}-TableBody-Popover`"
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
            @click.stop="
              togglePopover(`${assemble.id} + ${assemble.entityId}`, $event)
            "
          >
            <div class="table-operation__wrapper">
              <YPopover
                tooltip="Заказы"
                :data-testid="`${props.dataTestid}-MainPopover-${assemble.id}`"
                :is-show="
                  statePopovers.popoverOpen[
                    `${assemble.id} + ${assemble.entityId}`
                  ]
                "
                :options="[
                  {
                    value: 'Заказ',
                    function: () => {
                      openShipmentsModal(assemble);
                    }
                  }
                ]"
                @click.stop="
                  togglePopover(`${assemble.id} + ${assemble.entityId}`, $event)
                "
                @close="closePopover"
              />
            </div>
          </YTableTd>

          <YTableTd
            class="center"
            :class="{
              'no-print': !props.selected.has('number')
            }"
            :data-testid="`${props.dataTestid}-TableBody-Index`"
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
          >
            {{ assemble.number }}
          </YTableTd>

          <YTableTd
            class="table-operation__td-create-mark center no-print"
            :data-testid="`${props.dataTestid}-TableBody-CreateMark`"
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
            @click.stop="openAddMark(assemble)"
            @mousedown.stop
          >
            <div class="table-operation__create-mark-wrapper">
              <YButton
                class="table-operation__create-mark"
                size="little"
                type="ghost"
                @click="openAddMark(assemble)"
              >
                <YIcon height="16" name="open-document" width="16" />
              </YButton>
            </div>
          </YTableTd>

          <YTableTd
            class="center assembly__td--long-names"
            :class="{
              'no-print': !props.selected.has('image')
            }"
            :data-testid="`${props.dataTestid}-TableBody-Image`"
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
          >
            <TableImage
              class="assembly__table-image"
              :ava-alt="assemble.name"
              :ava-path="assemble.image"
            />
          </YTableTd>

          <YTableTd
            class="assembly__td-type center"
            :class="{
              'no-print': !props.selected.has('type')
            }"
            :data-testid="`${props.dataTestid}-TableBody-Type`"
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
          >
            <div class="assembly__type">
              <YBadges
                type="contrast-blue"
                disabled
                :text="assemble.type == EntityTypes.product ? 'ИЗД' : 'СБ'"
              />
            </div>
          </YTableTd>

          <YTableTd
            :class="{
              'no-print': !props.selected.has('articl')
            }"
            :data-testid="`${props.dataTestid}-TableBody-Designation`"
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
          >
            {{ assemble.articl }}
          </YTableTd>

          <YTableTd
            class="assembly__td--long-names"
            :class="{
              'no-print': !props.selected.has('name')
            }"
            :data-testid="`${props.dataTestid}-TableBody-Name`"
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
            @click.stop="openObject(assemble.entityId, assemble.type)"
            @mousedown.stop
          >
            <TableNameCell
              :attention="assemble.attention"
              :description="assemble.description"
              :discontinued="assemble.discontinued"
            >
              {{ assemble.name }}
            </TableNameCell>
          </YTableTd>

          <YTableTd
            class="center"
            :class="{
              'no-print': !props.selected.has('count')
            }"
            :data-testid="`${props.dataTestid}-TableBody-Count`"
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
          >
            {{ assemble.count }}
          </YTableTd>

          <YTableTd
            class="center"
            :class="{
              'no-print': !props.selected.has('dateByUrgency')
            }"
            :data-testid="`${props.dataTestid}-TableBody-DateByUrgency`"
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
          >
            {{ assemble.dateByUrgency }}
          </YTableTd>

          <YTableTd
            class="center"
            :class="{
              'no-print': !props.selected.has('datePlanOrdered')
            }"
            :data-testid="`${props.dataTestid}-TableBody-DatePlanOrdered`"
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
          >
            {{ assemble.datePlanOrdered }}
          </YTableTd>

          <YTableTd
            class="center"
            :class="{
              'no-print': !props.selected.has('operation')
            }"
            :data-testid="`${props.dataTestid}-TableBody-Operations`"
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
            @click.stop="assemble.operations > 0 && openOperationPath(assemble)"
            @mousedown.stop
          >
            <button
              v-if="assemble.operations > 0"
              class="none link"
              @click="openOperationPath(assemble)"
            >
              {{ assemble.operations }}
            </button>

            <template v-else>
              {{ assemble.operations }}
            </template>
          </YTableTd>

          <YTableTd
            class="center table-operation__td-badges"
            :class="{
              'no-print': !props.selected.has('status')
            }"
            :data-testid="`${props.dataTestid}-TableBody-Status`"
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
          >
            <div class="table-operation__badges">
              <YBadges
                disabled
                :text="assemble.status"
                :type="assemble.statusBadgesType"
              />
            </div>
          </YTableTd>

          <YTableTd
            class="center"
            :class="{
              'no-print': !props.selected.has('maked')
            }"
            :data-testid="`${props.dataTestid}-TableBody-Maked`"
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
          >
            {{ assemble.maked }}
          </YTableTd>

          <YTableTd
            class="center"
            :class="{
              'no-print': !props.selected.has('remainder')
            }"
            :data-testid="`${props.dataTestid}-TableBody-Remainder`"
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
          >
            {{ assemble.remainder }}
          </YTableTd>

          <YTableTd
            class="center assembly__td--time"
            :class="{
              'no-print': !props.selected.has('timeNorm')
            }"
            :data-testid="`${props.dataTestid}-TableBody-PreTime`"
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
          >
            {{ assemble.preTime }}
          </YTableTd>

          <YTableTd
            class="center assembly__td--time"
            :class="{
              'no-print': !props.selected.has('timeNorm')
            }"
            :data-testid="`${props.dataTestid}-TableBody-AuxTime`"
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
          >
            {{ assemble.auxTime }}
          </YTableTd>

          <YTableTd
            class="center table-operation__td-main-time assembly__td--time"
            :class="{
              'no-print': !props.selected.has('timeNorm')
            }"
            :data-testid="`${props.dataTestid}-TableBody-MainTime`"
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
          >
            {{ assemble.mainTime }}
          </YTableTd>
        </YTableRow>

        <template v-if="assemble.marks.length">
          <YTableRow
            v-for="(mark, inx) of assemble.marks"
            :key="inx"
            :class="[
              'table-operation__row-marks',
              {
                'table-operation__brak': mark.brak,
                'no-print': !props.selected.has('marks')
              }
            ]"
            :data-testid="`${props.dataTestid}-TableBody-Marks`"
            @dblclick="openUpdateMark(assemble, mark.id)"
          >
            <YTableTd
              class="table-operation__td-popover td-popover"
              :data-testid="`${props.dataTestid}-MarksBody-Popover`"
              @click.stop="toggleMarkPopover(mark.id, $event)"
              @dblclick.stop
            >
              <div class="table-operation__wrapper">
                <YPopover
                  position="top-right"
                  tooltip="Примечание"
                  :data-testid="`${props.dataTestid}-Popover2-${mark.id}`"
                  :is-show="stateMarkPopovers.popoverOpen[mark.id]"
                  :options="[
                    {
                      value: 'Примечание',
                      function: () => openDescription(mark.description)
                    }
                  ]"
                  @click.stop="toggleMarkPopover(mark.id, $event)"
                  @close="closePopover"
                />
              </div>
            </YTableTd>

            <YTableTd
              class="center"
              :data-testid="`${props.dataTestid}-MarksBody-DateExecution`"
            >
              <span class="max-content">
                {{ mark.dateExecution }}
              </span>
            </YTableTd>

            <YTableTd
              class="center"
              :data-testid="`${props.dataTestid}-MarksBody-CountOfComplete`"
            >
              {{ mark.countOfComplete }}
            </YTableTd>

            <YTableTd
              class="center"
              :data-testid="`${props.dataTestid}-MarksBody-Executor`"
            >
              {{ mark.executor }}
            </YTableTd>
          </YTableRow>
        </template>

        <YTableRow
          v-else
          :class="{
            'no-print': !props.selected.has('marks')
          }"
          :data-testid="`${props.dataTestid}-Marks-Empty`"
        >
          <YTableTd
            colspan="4"
            :data-testid="`${props.dataTestid}-MarksBody-Empty`"
          />
        </YTableRow>
      </template>
    </template>
  </YTable>

  <Teleport to="body">
    <ModalOpenFile
      :data-testid="`TableOperation-ModalOpenFile${state.keyWhenModalGenerateFileOpen}`"
      :open="state.isShowFileModal"
      :parametrs="state.itemFiles"
      @unmount="unmountCloseModal"
    />

    <ModalDescription
      :data-testid="`TableOperation-ModalDescription-${state.description}`"
      :open="state.showDescription"
      :parametrs="state.description"
      @unmount-close="state.showDescription = false"
    />

    <ModalMark
      :data-testid="`TableOperation-ModalMark-Update${state.selectMarkId}`"
      :mark-id="state?.selectMarkId"
      :max-by-complect="state?.maxByComplect"
      :open="state?.isShowMarkUpdateModal"
      :update="true"
      @close="unmountCloseModal"
      @unmount="unmountMarksUpdate"
    />

    <ModalMark
      :id="state?.assembleId"
      :data-testid="`TableOperation-ModalMark-Create${state.assembleId}`"
      :max-by-complect="state?.maxByComplect"
      :open="state?.isShowMarkModal"
      :operation-id="state?.operationId"
      :t-operation-id="state?.assembleTOId"
      :type-izd="ProductionOperationType.assembly"
      @close="unmountCloseModal"
      @unmount="unmountMarks"
    />

    <ModalShipmentsToIzed
      :id="state.idForSchipment"
      :data-testid="`TableOperation-ModalShipmentsToIzed${state.idForSchipment}`"
      :open="state.openShipment"
      :type="state.typeForShipment"
      @unmount-close="state.openShipment = false"
    />

    <ModalProduct
      :id="state.parametrsObj"
      :data-testid="`TableOperation-ModalProduct${state.parametrsObj}`"
      :open="state.showProduct"
      @unmount="state.showProduct = false"
    />

    <ModalCbed
      :id="state.parametrsObj"
      :data-testid="`TableOperation-ModalCbed${state.parametrsObj}`"
      :open="state.showCbed"
      @unmount="state.showCbed = false"
    />

    <ModalOperationPath
      :assemble-id="state.assembleProps?.id"
      :data-testid="`TableOperation-ModalOperationPath${state.assembleProps?.id}`"
      :open="state.isShowAssembleOperation"
      @unmount-close="unmountCloseModal"
      @unmount-save="unmountOperationPath"
    />
  </Teleport>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { showMessage, toPascalCase } from '@/utils/';
import { onBeforeMount, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useAssembleStore } from '@/stores/assemble';
import {
  EntityTypes,
  ProductionOperationType,
  moreMinusNum
} from '@pksep/zod-shared';
import usePopover from '@/extensions/popover/use-popover';

import TableImage from '@/UI/TableImage.vue';

import ModalMark from '@/components/Sclad/ModalMark.vue';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalDescription from '@/UI/ModalDescription.vue';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath.vue';

import type {
  ITableOperationProps,
  ITableOperationEmits,
  IAssemblyTableOperationBodyItem
} from '@/components/Assembly/interfaces/interfaces';
import TableNameCell from '@/UI/Table/TableNameCell.vue';

const router = useRouter();
const assembleStore = useAssembleStore();

const emits = defineEmits<ITableOperationEmits>();
const props = withDefaults(defineProps<ITableOperationProps>(), {
  dataTestid: 'TableOperation-BodyContainer'
});

const { closePopover, togglePopover, state: statePopovers } = usePopover();
const { togglePopover: toggleMarkPopover, state: stateMarkPopovers } =
  usePopover();

const state = reactive({
  selectMarkId: null,
  maxByComplect: null,
  operationId: null,
  assembleId: null,
  assembleTOId: null,
  itemFiles: [],
  keyWhenModalGenerateFileOpen: random(1, 999),
  description: '',
  showProduct: false,
  showCbed: false,
  showDescription: false,

  showNormTime: false,

  openShipment: false,
  idForSchipment: null,
  typeForShipment: null,
  searchString: '',

  assemblyWorkings: [],
  assemblySet: null,

  parametrsObj: null,

  checkOperations: new Set(),
  openPopover: {},
  openMarkPopover: {},
  assembleProps: null,
  isShowAssembleOperation: false,
  isShowFileModal: false,
  isShowMarkModal: false,
  isShowMarkUpdateModal: false
});

const unmountMarksUpdate = (res): void => {
  if (res?.id) {
    assembleStore.updateOneAssembleMark(res);
  }
};

const unmountCloseModal = (): void => {
  state.isShowAssembleOperation = false;
  state.isShowFileModal = false;
  state.isShowMarkModal = false;
  state.isShowMarkUpdateModal = false;
};

const unmountMarks = (res): void | boolean => {
  if (res === 'closed') return false;
  if (res) {
    assembleStore.addMarksForAssembly(res);
  }
};

const unmountOperationPath = async (assemble): Promise<void> => {
  if (assemble?.id) {
    assembleStore.updateProcessAssemble(assemble);
  }
};

const isVerticalScroll = (event: Event): boolean => {
  const target = event.target as HTMLElement;
  return target.scrollHeight > target.clientHeight;
};

const handlePagination = (event: Event): void => {
  if (isVerticalScroll(event)) {
    emits('unmount-pagination', event);
  }
};

const handleCheckAll = (val: boolean | null): void => {
  if (val === null) return;
  if (val) props.tableBody.forEach(item => state.checkOperations.add(item.id));
  else state.checkOperations.clear();
};

const handleSearch = (str: string): void => {
  state.checkOperations.clear();
  state.searchString = str;
  emits('unmount-search', str);
};

const handleCheck = (
  entity: Pick<IAssemblyTableOperationBodyItem, 'id'>
): void => {
  if (state.checkOperations.has(entity.id)) {
    state.checkOperations.delete(entity.id);
  } else {
    state.checkOperations.add(entity.id);
  }
};

const openObject = (entityId: number, type: EntityTypes): void => {
  if (!entityId) return showMessage('', 'Нет детали!', 'w');

  state.parametrsObj = entityId;
  if (type === EntityTypes.cbed) {
    state.showCbed = true;
  } else {
    state.showProduct = true;
  }
};

const openDescription = (description: string): void => {
  state.showDescription = true;
  state.description = description;
};

const openShipmentsModal = (ass: IAssemblyTableOperationBodyItem): void => {
  if (!ass?.entityId) return showMessage('', 'Ошибка', 'e');

  state.typeForShipment =
    ass.type === 'cbed' ? EntityTypes.cbed : EntityTypes.product;
  state.idForSchipment = ass.entityId;
  state.openShipment = true;
};

const openAddMark = (ass: IAssemblyTableOperationBodyItem): void => {
  if (props.isAssembly && ass.current?.inx === 1)
    return showMessage(
      '',
      'Вы не можете обновить вручную данную операцию',
      'w'
    );

  const createdCount = ass.marks.reduce(
    (acc, { kol, quantityShipped }) =>
      acc + moreMinusNum(kol - quantityShipped),
    0
  );

  if (createdCount >= ass.current.maxCreateByComplect)
    return showMessage(
      '',
      'Вы не можете создать большее количество отметок, чем в комплектации',
      'w'
    );

  state.operationId = ass.current.id;
  state.maxByComplect = ass.current.maxCreateByComplect;
  state.assembleId = ass.id;
  state.isShowMarkModal = true;
};

const openUpdateMark = (
  ass: IAssemblyTableOperationBodyItem,
  markId: number
): void => {
  if (props.isAssembly && ass.current?.inx === 1)
    return showMessage(
      '',
      'Вы не можете вносить изменения в операцию Комплектации, так как она выставляется автоматически',
      'w'
    );

  state.operationId = ass.current.id;
  state.maxByComplect = ass.current.maxCreateByComplect;
  state.selectMarkId = markId;
  state.isShowMarkUpdateModal = true;
};

const openOperationPath = (assemble: IAssemblyTableOperationBodyItem): void => {
  if (assemble?.operations === 0)
    return showMessage('', 'Нет Технологической операции! ', 'w');

  state.assembleProps = assemble;
  state.isShowAssembleOperation = true;
};

onBeforeMount(async () => {
  if (!props.tableBody) return router.back();
});
</script>

<style scoped>
.assembly-table-operation {
  & th {
    --th-vertical-padding: 7.75px;
    --th-horizontal-padding: 8px;
    line-height: 1rem;
  }
  & th.table-operation__th-checkbox {
    width: 50px;
    & input.checkbox-yui-kit {
      margin-top: 1px;
    }
  }
  & th.table-operation__th-popover1,
  & .table-operation__th-popover2 {
    width: 28px;
  }
  & th.table-operation__th-number {
    width: 45px;
  }
  & th.table-operation__th-createMark {
    width: 80px;
  }
  & th.table-operation__th-image,
  th.table-operation__th-articl {
    width: 140px;
  }
  & th.table-operation__th-name {
    width: 170px;
  }
  & th.table-operation__th-type {
    width: 60px;
  }
  & th.table-operation__th-count {
    width: 90px;
  }
  & th.table-operation__th-datePlanOrdered,
  th.table-operation__th-dateByUrgency,
  th.table-operation__th-operation,
  th.table-operation__th-maked,
  th.table-operation__th-remainder {
    width: 100px;
  }
  & th.table-operation__th-status {
    width: 110px;
  }
  & th.table-operation__th-timeNorm {
    width: 210px;
  }
  & th.table-operation__th-marks {
    width: 350px;
  }
}

.assembly-table-operation {
  & th.table-operation__th-checked {
    background-color: var(--primary-hover-light-color);
  }
  & th.table-operation__th_2 {
    color: var(--primary-color);
  }
  & th.table-th.table-operation__th_2-preTime {
    border-left: 0.5px solid var(--border-color);
  }
  & td.table-operation__td-checkbox {
    input.checkbox-yui-kit {
      margin-top: 3px;
    }
  }
  & td.table-operation__td-popover {
    & :deep(div.popover-yui-kit) {
      margin-top: 3px;
      margin-left: 1px;
    }
  }
  & td.table-operation__td-create-mark {
    & .table-operation__create-mark-wrapper {
      display: grid;
    }
    & button.table-operation__create-mark {
      justify-self: center;
    }
  }
  & td.table-operation__td-badges {
    & .table-operation__badges {
      display: grid;
      justify-content: start;
    }
  }
  & td.table-operation__td-main-time {
    border-right: 0.5px solid var(--border-color);
  }
}

button.table-operation__create-mark.ghost-yui-kit {
  background-color: var(--background-light-color);
  & .icon-yui-kit {
    color: var(--primary-color);
  }
}

th.table-th.search {
  --th-vertical-padding: 4px;
  --th-horizontal-padding: 5px;
  background-color: var(--white);
}

.assembly__table-image {
  --width: 85px;
  --height: 76px;
  & :deep(img) {
    border-radius: 5px;
  }
}

.table-operation__row-marks:nth-child(2) > * {
  border-top: 0;
}

tr.table-row:last-child > * {
  border-bottom-color: var(--border-color);
}

tr.table-row:nth-last-child(2) > * {
  border-bottom-color: var(--border-color);
}

td.assembly__td-type {
  div.assembly__type {
    justify-content: center;
    display: grid;
  }
}

.table-operation__wrapper {
  display: flex;
  justify-content: center;
}

td.assembly__td--long-names {
  word-wrap: break-word;
  & button {
    max-width: 100%;
  }
}

td.assembly__td--time {
  overflow: hidden;
  hyphens: auto;
  overflow-wrap: anywhere;
}

tr.table-row.table-operation__brak {
  --ban-color: var(--ban-color);
  --ban-active-color: var(--ban-active-color);
  background-color: var(--ban-color);
  &:hover,
  &.active {
    background-color: var(--ban-active-color);
  }
}
</style>
