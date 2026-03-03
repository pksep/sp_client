<template>
  <YTable
    class="result-work-table"
    data-testid="ResultWork-TableSection-ScrollTable"
    @unmount-paginate="unmountPaginate"
    @unmount-scroll="emit('unmount-scroll', $event)"
  >
    <template #colspan>
      <col class="result-work__col_popover" />
      <col class="result-work__col_number" />
      <col class="result-work__col_tabel" />
      <col class="result-work__col_employes" />
      <col class="result-work__col_date" />
      <col class="result-work__col_operation" />
      <col class="result-work__table-tr2__col-image" />
      <col class="result-work__table-tr2__col-type" />
      <col class="result-work__table-tr2__col-designation" />
      <col class="result-work__table-tr2__col-name" />
      <col class="result-work__table-tr2__col-count" />
      <col class="result-work__col_time-mark" />
      <col class="result-work__table-tr2__col-time-mark" />
      <col class="result-work__table-tr2__col-categories" />
      <col class="result-work__table-tr2__col-time" />
      <col class="result-work__table-tr2__col-other" />
      <col />
      <col />
      <col />
    </template>

    <template #head>
      <YHeadTableRow data-testid="ResultWork-Thead-Row1">
        <YTableTh
          class="result-work__table-description"
          data-testid="ResultWork-TheadRow1-More"
          rowspan="2"
        />

        <YTableTh
          class="result-work__table-number"
          data-testid="ResultWork-TheadRow1-Number"
          rowspan="2"
        >
          №
        </YTableTh>

        <YTableTh
          v-for="(item, inx) in resultWorkItems.header"
          :key="inx"
          :class="[`result-work__table-${item.label}`]"
          :colspan="item?.colspan"
          :data-testid="`ResultWork-TheadRow1-${toPascalCase(item.label)}`"
          :rowspan="item.rowspan || 1"
        >
          {{ $tt(`resultWork.table.${item.label}`) }}
        </YTableTh>
      </YHeadTableRow>

      <YHeadTableRow
        class="result-work__table-tr2"
        data-testid="ResultWork-Thead-Row2"
      >
        <YTableTh
          v-for="(item, inx) in resultWorkItems.subHeader"
          :key="inx"
          scope="col"
          :class="`result-work__table-${item.label}`"
          :data-testid="`ResultWork-TheadRow2-${toPascalCase(item.label)}`"
        >
          <AbbreviatedText
            v-if="item.tooltip"
            :full="$tt(`resultWork.table.${item.tooltip?.label}`)"
            :position="item.tooltip?.position"
            :short="$tt(`resultWork.table.${item.label}`)"
          />

          <template v-else>
            {{ $tt(`resultWork.table.${item.label}`) }}
          </template>
        </YTableTh>
      </YHeadTableRow>

      <YHeadTableRow>
        <YTableTh class="search" colspan="19">
          <YSearch
            v-model="stateNew.searchValue"
            class="table-yui-kit__td-search__input"
            placeholder="Поиск по детали, сборке и изделию"
            show-history
            @choosed="handleSearch"
            @enter="handleSearch"
          />
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template v-if="stateNew.items?.length" #body>
      <YTableRow
        v-for="(mark, idx) of stateNew.items"
        :key="mark.id"
        class="result-work__tr"
        data-testid="ResultWork-TbodyRow"
      >
        <YTableTd
          class="result-work__table-tbody__td-popover"
          data-testid="ResultWork-TbodyRow-More"
          @click="togglePopover(mark.id, $event)"
          @click.stop
        >
          <YPopover
            tooltip="Примечание"
            :is-show="statePopover.popoverOpen[mark.id]"
            :options="mark.popover"
            @close="closePopover(mark.id)"
          />
        </YTableTd>

        <YTableTd class="center" data-testid="ResultWork-TbodyRow-Number">
          <span>{{ idx + 1 }}</span>
        </YTableTd>

        <YTableTd data-testid="ResultWork-TbodyRow-Tabel">
          {{ mark?.user?.tabel || '-' }}
        </YTableTd>

        <YTableTd
          class="link"
          data-testid="ResultWork-TbodyRow-Login"
          @click="handleOpenUserModal(mark?.user?.id)"
        >
          {{ mark?.user?.login || '-' }}
        </YTableTd>

        <YTableTd data-testid="ResultWork-TbodyRow-Date">
          {{ getLocalDate(mark.date_build) }}
        </YTableTd>

        <YTableTd data-testid="ResultWork-TbodyRow-actionDescription">
          {{ mark.operation?.full_name }}
        </YTableTd>

        <YTableTd class="center" data-testid="ResultWork-TbodyRow-Image">
          <TableImage
            class="result-work__table-image"
            data-testid="ResultWork-TbodyRow-Image"
            :ava-alt="mark.entity?.name || 'Enitity Image'"
            :ava-path="mark.entity?.ava?.path"
          />
        </YTableTd>

        <YTableTd data-testid="ResultWork-TbodyRow-Type">
          {{ mark.entityType ? $tt(`entityNames.${mark.entityType}`) : '-' }}
        </YTableTd>

        <YTableTd
          class="link"
          data-testid="ResultWork-TbodyRow-Designation"
          @click.stop="openModalEntity(mark)"
          @dblclick.stop="openModalEntity(mark)"
        >
          {{ mark.entity?.designation || mark.entity?.articl }}
        </YTableTd>

        <YTableTd
          class="link"
          data-testid="ResultWork-TbodyRow-Name"
          @click.stop="openModalEntity(mark)"
          @dblclick.stop="openModalEntity(mark)"
        >
          <TableNameCell
            :attention="mark.entity?.attention"
            :description="mark.entity?.description"
            :discontinued="mark.entity?.discontinued"
          >
            {{ mark?.entity?.name }}
          </TableNameCell>
        </YTableTd>

        <YTableTd class="center" data-testid="ResultWork-TbodyRow-NumberOrder">
          {{ mark.kol }}
        </YTableTd>

        <YTableTd class="center" data-testid="ResultWork-TbodyRow-PreTime">
          {{
            getTimeFromMinute(
              getTime(mark.operation_execution_time).count * mark.kol
            )
          }}
        </YTableTd>

        <YTableTd class="center" data-testid="ResultWork-TbodyRow-HelperTime">
          {{ getTimeFromMinute(getTime(mark.operation).preTime) }}
        </YTableTd>

        <YTableTd class="center" data-testid="ResultWork-TbodyRow-HelperTime">
          {{ getTimeFromMinute(getTime(mark.operation).helperTime) }}
        </YTableTd>

        <YTableTd class="center" data-testid="ResultWork-TbodyRow-MainTime">
          {{ getTimeFromMinute(getTime(mark.operation).mainTime) }}
        </YTableTd>

        <YTableTd
          class="center"
          data-testid="ResultWork-TbodyRow-preparationTime"
        >
          {{ getTimeFromMinute(getTime(mark.operation).preTime) }}
        </YTableTd>

        <YTableTd class="center" data-testid="ResultWork-TbodyRow-helperTime">
          {{ getTimeFromMinute(getTime(mark.operation).helperTime * mark.kol) }}
        </YTableTd>

        <YTableTd class="center" data-testid="ResultWork-TbodyRow-machineTime">
          {{ getTimeFromMinute(getTime(mark.operation).mainTime * mark.kol) }}
        </YTableTd>

        <YTableTd
          class="center result-work__td_all-time"
          data-testid="ResultWork-TbodyRow-allTime"
        >
          {{ getTimeFromMinute(calculateTotalTimeMinutes(mark)) }}
        </YTableTd>
      </YTableRow>

      <YTableRow
        class="result-work__tr result-work__tr_result"
        data-testid="ResultWork-TbodyRowTotal"
      >
        <YTableTd
          class="result-work__td result-work__td_result"
          colspan="18"
          data-testid="ResultWork-TbodyRowTotal-Result"
        >
          Итого:
        </YTableTd>

        <YTableTd
          class="result-work__td result-work__td_all-time center"
          data-testid="ResultWork-TbodyRowTotal-AllTime"
        >
          {{ getTimeFromMinute(props.totalTime) }}
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalDescription
          :data-testid="`ResultWork-ModalDescription`"
          :open="stateNew.isShowDescriptionModal"
          :parametrs="stateNew.description"
          @unmount-close="unmountCloseModal"
        />

        <ModalProduct
          :id="stateNew.selectEntityId"
          :data-testid="`TableDetal-Modal${ActionEntityTypes.product}`"
          :open="stateNew.isShowProductModal"
          @unmount="unmountCloseModal"
        />

        <ModalCbed
          :id="stateNew.selectEntityId"
          :data-testid="`TableDetal-Modal${ActionEntityTypes.cbed}`"
          :open="stateNew.isShowCbedModal"
          @unmount="unmountCloseModal"
        />

        <ModalDetal
          v-if="stateNew.isShowDetalModal"
          :id="stateNew.selectEntityId"
          :data-testid="`TableDetal-Modal${ActionEntityTypes.detal}`"
          @unmount="unmountCloseModal"
        />

        <ModalUserInfo
          :id="stateNew.selectedUserId"
          :open="stateNew.isShowUserModal"
          @unmount-close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import { reactive, watch } from 'vue';
import { toPascalCase } from '@/utils';
import { $tt } from '@/utils/translate';

import ModalDescription from '@/UI/ModalDescription.vue';
import AbbreviatedText from '@/components/ResultWork/AbbreviatedText.vue';

import {
  ActionEntityTypes,
  ModelMarks,
  OperationTime
} from '@pksep/zod-shared';
import type {
  IResultWorkTableEmit,
  IResultWorkTableProps
} from './interfaces/interfaces';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import { getTimeFromMinute } from '@/utils/time';
import TableImage from '@/UI/TableImage.vue';
import ModalUserInfo from '../Users/ModalUserInfo.vue';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import usePopover from '@/extensions/popover/use-popover';
import { resultWorkItems } from '@/components/ResultWork/result-work-items';
import { ITableItemPopover } from '@/UI/interfaces/interfaces';
import { getLocalDate } from '@/utils/date/date-to-locale';

const props = defineProps<IResultWorkTableProps>();
const emit = defineEmits<IResultWorkTableEmit>();

const { closePopover, togglePopover, state: statePopover } = usePopover();

const stateNew = reactive<{
  items: (ModelMarks & {
    entity?: {
      id: number;
      name: string;
      designation: string;
      articl: string;
      attention: boolean;
      description: string;
      discontinued: boolean;
      ava: {
        path: string;
      };
    };
    entityType?: string;
  } & ITableItemPopover)[];
  searchValue: string;
  description: string;
  selectedUserId: number | null;
  selectEntityId: number | null;
  isShowUserModal: boolean;
  isShowProductModal: boolean;
  isShowCbedModal: boolean;
  isShowDetalModal: boolean;
  isShowDescriptionModal: boolean;
}>({
  items: [],
  searchValue: props.searchValue,
  description: '',
  selectedUserId: null,
  selectEntityId: null,
  isShowCbedModal: false,
  isShowProductModal: false,
  isShowDetalModal: false,
  isShowDescriptionModal: false,
  isShowUserModal: false
});

const unmountPaginate = (value: boolean): void => {
  emit('unmount-paginate', value);
};

const initItems = (): void => {
  if (!props.items || !Array.isArray(props.items)) return;
  const originItems = JSON.parse(JSON.stringify(props.items));

  stateNew.items = originItems.map(item => {
    const popover: ITableItemPopover = {
      popover: [
        {
          value: 'Примечание',
          function: () => {
            openDescription(item.description);
          }
        }
      ]
    };
    return {
      ...item,
      ...popover
    };
  });
};

watch(
  () => props.searchValue,
  () => {
    stateNew.searchValue = props.searchValue;
  }
);

watch(
  () => props.items,
  () => {
    initItems();
  },
  {
    deep: true,
    immediate: true
  }
);

const openDescription = (description: string): void => {
  stateNew.isShowDescriptionModal = true;
  stateNew.description = description;
};

const getTime = (operation: {
  preTime: number;
  helperTime: number;
  mainTime: number;
}): {
  preTime: number;
  helperTime: number;
  mainTime: number;
  count: number;
} => {
  if (!operation) return { preTime: 0, helperTime: 0, mainTime: 0, count: 0 };
  const ot = new OperationTime(operation);
  return ot;
};

const calculateTotalTimeMinutes = (mark: ModelMarks): number => {
  const operationTime = new OperationTime(mark.operation, mark.kol);

  return operationTime.count;
};

const handleSearch = async (newValue: string): Promise<void> => {
  emit('unmount-search', newValue);
};

const openModalEntity = (
  mark: ModelMarks & {
    entity?: {
      id: number;
    };
    entityType?: string;
  }
): void => {
  stateNew.selectEntityId = mark?.entity?.id;
  switch (mark.entityType) {
    case ActionEntityTypes.product:
      stateNew.isShowProductModal = true;
      break;

    case ActionEntityTypes.cbed:
      stateNew.isShowCbedModal = true;
      break;

    case ActionEntityTypes.detal:
      stateNew.isShowDetalModal = true;
      break;
  }
};

const unmountCloseModal = (): void => {
  stateNew.selectEntityId = null;
  stateNew.selectedUserId = null;
  stateNew.isShowCbedModal = false;
  stateNew.isShowProductModal = false;
  stateNew.isShowDetalModal = false;
  stateNew.isShowDescriptionModal = false;
  stateNew.isShowUserModal = false;
};

const handleOpenUserModal = (id?: number): void => {
  stateNew.selectedUserId = id;
  stateNew.isShowUserModal = true;
};
</script>
<style scoped>
.result-work__table-tr2,
.result-work__table-tr2:hover {
  color: var(--primary-color);
}

td div.result-work-table__image-div {
  display: flex;
  justify-content: center;
  & img.result-work-table__image {
    object-fit: contain;
    max-width: 100%;
  }
}

.result-work__table-designation {
  text-align: center;
}

.link {
  text-decoration: underline;
  user-select: none;
}

.tooltip-yui-kit {
  width: 100% !important;
}

.tooltip-yui-kit__hint {
  z-index: 10 !important;
}

:deep(.tooltip-yui-kit:has(.popover-yui-kit__wrapper.active-yui-kit)) {
  & .tooltip-yui-kit__hint_show {
    display: none;
  }
}

col.result-work__table-tr2__col-image {
  width: 117px;
}

col.result-work__table-tr2__col-type {
  width: 90px;
}

col.result-work__table-tr2__col-designation {
  width: 120px;
}

col.result-work__table-tr2__col-name {
  width: 150px;
}

col.result-work__table-tr2__col-count {
  width: 70px;
}

.result-work__col_time-mark {
  width: 140px;
}
.result-work__col_popover {
  width: 28px;
}

.result-work__col_number {
  width: 68px;
}

.result-work__col_tabel {
  width: 110px;
}

.result-work__col_employes {
  width: 170px;
}

.result-work__col_date {
  width: 100px;
}

.result-work__col_operation {
  width: 190px;
}

.result-work-table {
  height: calc(100vh - 300px);
  --th-vertical-padding: 10px;
  --th-horizontal-padding: 8px;

  & th {
    line-height: 100%;
  }

  & td {
    --td-vertical-padding: 5.5px;
    --td-horizontal-padding: 8px;
  }

  & th.result-work__table-image {
    border-left: 0.5px solid #e5e5e5;
  }

  & th.result-work__table-description {
    width: 28px;
  }
  & th.result-work__table-number {
    width: 45px;
  }

  & th.result-work__table-tabelNumber {
    width: 110px;
  }

  & th.result-work__table-employee {
    width: 170px;
  }

  & th.result-work__table-date {
    width: 100px;
  }

  & th.result-work__table-operation {
    width: 190px;
  }

  & th.result-work__table-oneItem,
  & th.result-work__table-party {
    width: 240px;
  }

  & th.result-work__table-allTime {
    width: 100px;
  }

  th.table-th.search {
    --th-vertical-padding: 4px;
    --th-horizontal-padding: 5px;
    background-color: var(--white);
  }
  .table-yui-kit__td-search__input {
    max-width: 590px;
    height: 40px !important;
  }
}

.result-work__table-image {
  --width: 85px;
  --height: 76px;
}

.result-work__td_all-time {
  background-color: var(--white);
  transition: all 0.2s ease;
}

:is(
    .result-work__tr:nth-child(2n),
    .result-work__tr:nth-child(2n) .result-work__td_all-time
  ) {
  background-color: var(--background-light-color);
}

.result-work__tr:nth-child(2n + 1) {
  background-color: var(--white);
}

.result-work .result-work__tr:hover,
.result-work__tr:hover .result-work__td_all-time {
  background-color: var(--primary-hover-light-color);
}

.result-work__tr_result,
.result-work__table-allTime,
.result-work__td_all-time {
  position: sticky;
  z-index: 1;
}

.result-work__table-allTime,
.result-work__td_all-time {
  right: 0;
}

.result-work__tr_result {
  height: 40px;
  bottom: 0;
}

.result-work__td_result {
  font-weight: 700;
  font-size: 16;
}
</style>
