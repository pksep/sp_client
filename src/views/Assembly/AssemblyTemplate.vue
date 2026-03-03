<template>
  <BasePage id="assembly-template" :data-testid="props.dataTestid">
    <template #title> {{ $tt(`views.${props.type}.title`) }}</template>
    <div class="assembly-order">
      <div
        class="order-filter__with-filters"
        :data-testid="`${props.dataTestid}-Filters-Wrapper`"
      >
        <YButton
          class="order-filter__build no-print"
          size="small"
          type="outline"
          :data-testid="`${props.dataTestid}-Filters-ButtonAssemblyByOperation`"
          @click="openBuildOperation"
        >
          Сборка по операциям
        </YButton>

        <OrderFilter
          class="order-filter"
          :data-testid="`${props.dataTestid}-Filters-OrderFilter`"
          :subtype-entity="[IzdType.cbed, IzdType.product]"
          @unmount-select="orderFiltering"
          @unmount-type="typeOrderFiltering"
        />

        <div
          class="order-filter-wrapper__filters"
          :data-testid="`${props.dataTestid}-Filters`"
        >
          <ParentFilter
            class="assembly_parent-filter"
            is-one
            multiple
            :data-testid="`${props.dataTestid}-ParentFilter`"
            :is-show-detal="false"
            @unmount-select="unmountParentFilter"
          />

          <YFilterTag
            class="assembly__filter-type"
            title="Тип: "
            :data-testid="`${props.dataTestid}-Filters-Status`"
            :multiply="false"
            :options="state.sortTypes"
            :selected-values="[state.sortTypeValue]"
            @change="value => selectTypeFilter('selectType', value)"
          />

          <YFilterTag
            v-if="props.type === AssemblyTableTypeEnum.assembly"
            class="assembly__readines"
            title="Готовность к сборке: "
            show-clear-button
            :data-testid="`${props.dataTestid}-Filters-Status`"
            :multiply="false"
            :options="state.sortReadinesTypes"
            :selected-values="[state.sortReadiness]"
            @change="value => selectTypeFilter('selectReadines', value)"
          />

          <YBaseFilter
            v-model="state.choosenUsers"
            default-option="Все"
            title="Исполнители:"
            is-posible-to-clear
            is-search
            is-show-mini-options
            :class="{
              assembly__select: true,
              'assembly__select-margin':
                props.type === AssemblyTableTypeEnum.assembly
            }"
            :options="state.userInitials"
            @change="clearBaseFilter"
            @click="selectUser"
          />
        </div>

        <section
          class="order-filter__section"
          :data-testid="`${props.dataTestid}-Section`"
        >
          <div
            v-if="props.type === AssemblyTableTypeEnum.assembly"
            class="order-filter__chips"
          >
            <Chip
              v-model="state.isReadnessToComplectation"
              name="readness"
              :disabled="!state.getComplectIds.length"
              :value="true"
            >
              Готовность к комплектации ({{ state.getComplectIds.length }})
            </Chip>

            <Chip
              v-model="state.notOrderedByProductionTask"
              name="notOrdered"
              :value="true"
            >
              Не заказано по ПЗ ({{ state.notOrderedAssembleCount }})
            </Chip>
          </div>

          <YTable
            body-id="assemble-table-body"
            class="assembly-table"
            search-id="table-search"
            :data-testid="`${props.dataTestid}-ScrollTable`"
            @unmount-scroll="callPagination"
          >
            <template #head>
              <YHeadTableRow
                :data-testid="`${props.dataTestid}-TableHead-TableRow`"
              >
                <YTableTh
                  id="assembly-table-checkbox"
                  class="assembly__table-th assemble__table-th__checkbox no-print"
                  :data-testid="`${props.dataTestid}-TableHead-Checkbox`"
                >
                  <YCheckbox
                    class="assembly-table__checkbox"
                    size="small"
                    :data-testid="`${props.dataTestid}-TableHeader-CheckboxSelectAll`"
                    :disabled="state.assemblyBodyItems.length === 0"
                    :model-value="
                      state.checkAss.size === state.assemblyBodyItems.length &&
                      state.assemblyBodyItems.length > 0
                    "
                    @change="checkAll"
                  />
                </YTableTh>

                <YTableTh
                  id="assembly-table-popover"
                  class="assembly__table-th assemble__table-th__popover no-print"
                  :data-testid="`${props.dataTestid}-TableHead-Popover`"
                />

                <template
                  v-for="(item, inx) in state.assemblyTableHeaderItems"
                  :key="inx"
                >
                  <YTableTh
                    v-if="
                      type === AssemblyTableTypeEnum.assemblySclad
                        ? !['startTime', 'prevStartTime'].includes(item.label)
                          ? true
                          : false
                        : true
                    "
                    :id="`assembly-table-${item.label}`"
                    class="assembly__table-th"
                    :class="[
                      `assembly__table-${item.label}`,
                      {
                        'assembly__table-checked': state.checkColumns.has(
                          item.label
                        ),
                        'no-print': !state.checkColumns.has(item.label)
                      }
                    ]"
                    :data-testid="`${props.dataTestid}-TableHead-${toPascalCase(item.label)}`"
                  >
                    <YTooltip
                      v-if="item.labelTooltip"
                      position="top-right"
                      size="small"
                      type="black"
                      :hint="$tt(`assembleTable.${item.labelTooltip}`)"
                    >
                      {{ $tt(`assembleTable.${item.label}`) }}
                    </YTooltip>

                    <template v-else>
                      {{ $tt(`assembleTable.${item.label}`) }}
                    </template>
                  </YTableTh>
                </template>
              </YHeadTableRow>
            </template>

            <template #search>
              <YSearch
                class="large-table__search"
                data-testid="${props.dataTestid}-TableHead-Search"
                show-history
                :placeholder="$tt(`views.assembly.placeholder`)"
                @enter="handleSearch"
              />
            </template>

            <template #body>
              <YTableRow
                v-for="assemble of state.assemblyBodyItems"
                :key="assemble.inx"
                :data-testid="`${props.dataTestid}-TableBody-Tr${assemble.id}`"
                @mousedown="getCheck(assemble)"
              >
                <!-- Чекбокс -->
                <YTableTd
                  class="center no-print"
                  :data-testid="`${props.dataTestid}-TableHead-TableTd`"
                >
                  <YCheckbox
                    class="assembly-table__checkbox"
                    data-testid="DeficitCbed-TableData-Checkbox"
                    size="small"
                    :model-value="state.checkAss.has(assemble.id)"
                    @mousedown.stop
                    @update:modelValue="() => getCheck(assemble)"
                  />
                </YTableTd>

                <!-- Действия -->
                <YTableTd
                  class="td-popover center no-print"
                  :data-testid="`${props.dataTestid}-TableHead-Popover`"
                  @click.stop="openPopover(assemble.id)"
                  @mousedown.stop
                >
                  <div
                    class="td-popover__wrapper"
                    :data-testid="`${props.dataTestid}-TableHead-PopoverWrapper`"
                  >
                    <YPopover
                      :is-show="state.openPopover[assemble.id]"
                      :options="getOptionsPopover(assemble)"
                      :tooltip="$tt(`views.${props.type}.tooltipPopover`)"
                      @close="closePopover(assemble.id)"
                    />
                  </div>
                </YTableTd>

                <!-- № -->
                <YTableTd
                  id="th1"
                  class="center"
                  :class="{
                    'no-print': !state.checkColumns.has('number')
                  }"
                  :data-testid="`${props.dataTestid}-TableBody-Index`"
                >
                  {{ assemble.number }}
                </YTableTd>

                <!-- Изображение -->
                <YTableTd
                  id="th2"
                  class="center"
                  :class="{
                    'no-print': !state.checkColumns.has('image')
                  }"
                  :data-testid="`${props.dataTestid}-TableBody-Image`"
                >
                  <TableImage
                    class="assembly__table-image"
                    :ava-alt="assemble.name"
                    :ava-path="assemble.image"
                  />
                </YTableTd>

                <!-- Тип -->
                <YTableTd
                  id="th3"
                  class="assembly__td-type center p-0"
                  :class="{
                    'no-print': !state.checkColumns.has('type')
                  }"
                  :data-testid="`${props.dataTestid}-TableBody-Type`"
                >
                  <div class="assembly__type">
                    <YBadges
                      type="contrast-blue"
                      disabled
                      :text="assemble.type == IzdType.product ? 'ИЗД' : 'СБ'"
                    />
                  </div>
                </YTableTd>

                <!-- Обозначение -->
                <YTableTd
                  id="th4"
                  class="assembly__td--long-names"
                  :class="{
                    'no-print': !state.checkColumns.has('designation')
                  }"
                  :data-testid="`${props.dataTestid}-TableBody-TdDesignation`"
                >
                  {{ assemble?.designation }}
                </YTableTd>

                <!-- Наименование -->
                <YTableTd
                  id="th5"
                  class="assembly__td--long-names assembly__td-name"
                  :class="{
                    'no-print': !state.checkColumns.has('name')
                  }"
                  :data-testid="`${props.dataTestid}-TableBody-TdName`"
                  @click.stop="openIzd(assemble)"
                  @mousedown.stop
                >
                  <button
                    class="none link"
                    :data-testid="`${props.dataTestid}-TableBody-Name`"
                    @click.stop="openIzd(assemble)"
                    @keyup.enter="openIzd(assemble)"
                  >
                    {{ assemble.name }}
                  </button>
                  <AlertTriangle
                    v-if="assemble.attention"
                    :text="assemble.description"
                  />
                  <DiscontinuedIcon v-if="assemble.discontinued" />
                </YTableTd>

                <!-- Заказано по ПЗ -->
                <YTableTd
                  v-if="assemble.orderedByPz !== undefined"
                  id="th7"
                  class="center"
                  :class="{
                    'no-print': !state.checkColumns.has('orderByPz')
                  }"
                  :data-testid="`${props.dataTestid}-TableBody-TdOrderedByPz`"
                >
                  {{ assemble.orderedByPz }}
                </YTableTd>

                <!-- Заказано -->
                <YTableTd
                  id="th6"
                  class="center"
                  :class="{
                    'no-print': !state.checkColumns.has('ordered')
                  }"
                  :data-testid="`${props.dataTestid}-TableBody-TdKolvo`"
                >
                  {{ assemble.ordered }}
                </YTableTd>

                <!-- Начало работ -->
                <YTableTd
                  v-if="type === AssemblyTableTypeEnum.assembly"
                  class="center"
                  data-testid="OperationTable-tdStartTime"
                  :class="{
                    'no-print': !state.checkColumns.has('startTime')
                  }"
                >
                  {{ getLocalDateAndTime(assemble.startTime, true) || '-' }}
                </YTableTd>

                <!-- Требуемая дата изготовления -->
                <YTableTd
                  v-if="type === AssemblyTableTypeEnum.assembly"
                  class="center"
                  data-testid="OperationTable-tdStartTime"
                  :class="{
                    'no-print': !state.checkColumns.has('prevStartTime')
                  }"
                >
                  {{ getLocalDateAndTime(assemble.prevStartTime, true) || '-' }}
                </YTableTd>

                <!-- Расчётная дата изготовления -->
                <YTableTd
                  v-if="type === AssemblyTableTypeEnum.assembly"
                  class="center"
                  data-testid="OperationTable-tdEstimateDate"
                  :class="[
                    {
                      'no-print': !state.checkColumns.has('estimateDate')
                    },
                    getAlertDateClass(
                      assemble.totalTime,
                      assemble.prevStartTime
                    )
                  ]"
                >
                  {{
                    assemble.totalTime
                      ? getLocalDateAndTime(assemble.totalTime, true)
                      : '-'
                  }}
                </YTableTd>

                <YTableTd
                  id="th16"
                  class="center"
                  :class="{
                    'no-print': !state.checkColumns.has('dateByUrgency')
                  }"
                  :data-testid="`${props.dataTestid}-TableBody-TdUrgencyDate`"
                >
                  {{ assemble.dateByUrgency }}
                </YTableTd>

                <YTableTd
                  id="th7"
                  class="center"
                  :class="{
                    'no-print': !state.checkColumns.has('datePlanOrdered')
                  }"
                  :data-testid="`${props.dataTestid}-TableBody-TdFirstDate`"
                >
                  {{ assemble.datePlanOrdered }}
                </YTableTd>

                <YTableTd
                  v-if="assemble.orderDemand !== undefined"
                  id="th8"
                  class="center"
                  :class="{
                    'no-print': !state.checkColumns.has('orderedDemand')
                  }"
                  :data-testid="`${props.dataTestid}-TableBody-TdOrderDemand`"
                  @click.stop="
                    assemble.type === ActionEntityTypes.cbed &&
                      openNeedShipmentsToSclad(assemble)
                  "
                  @mousedown.stop
                >
                  <button
                    v-if="assemble.type === ActionEntityTypes.cbed"
                    class="none link"
                    :data-testid="`${props.dataTestid}-TableBody-OrderDemand`"
                    @click="openNeedShipmentsToSclad(assemble)"
                    @keyup.enter="openNeedShipmentsToSclad(assemble)"
                  >
                    {{ assemble.orderDemand }}
                  </button>
                  <template v-else>
                    {{ assemble.orderDemand }}
                  </template>
                </YTableTd>

                <YTableTd
                  v-if="assemble.deficit !== undefined"
                  id="th9"
                  class="center"
                  :class="{
                    'no-print': !state.checkColumns.has('deficit')
                  }"
                  :data-testid="`${props.dataTestid}-TableBody-TdDeficit`"
                >
                  {{ assemble.deficit }}
                </YTableTd>

                <YTableTd
                  v-if="assemble.countOfSclad !== undefined"
                  id="th9"
                  class="center"
                  :class="{
                    'no-print': !state.checkColumns.has('countOfSclad')
                  }"
                  :data-testid="`${props.dataTestid}-TableBody-TdCountOfSclad`"
                >
                  {{ assemble.countOfSclad }}
                </YTableTd>

                <YTableTd
                  id="th9"
                  class="center"
                  :class="{
                    'no-print': !state.checkColumns.has('operations')
                  }"
                  :data-testid="`${props.dataTestid}-TableBody-TdOperation`"
                  @click.stop="openOperationPath(assemble)"
                  @mousedown.stop
                >
                  <button
                    class="none link"
                    :data-testid="`${props.dataTestid}-TableBodyTrTd9Paragraph`"
                    @click="openOperationPath(assemble)"
                    @keyup.enter="openOperationPath(assemble)"
                  >
                    {{ assemble.operations }}
                  </button>
                </YTableTd>

                <!-- Готовность -->
                <YTableTd
                  id="th10"
                  class="center"
                  :class="{
                    'no-print': !state.checkColumns.has('completionPercent')
                  }"
                  :data-testid="`${props.dataTestid}-TableBody-PrecentCreatedTd`"
                >
                  <span
                    class="assembly__circular-progress"
                    :data-testid="`${props.dataTestid}-TableBody-PrecentCreated`"
                  >
                    <YCircularProgress
                      ::data-testid="`${props.dataTestid}-CircleProgress`"
                      :percent="assemble.completionPercent"
                    />
                    {{ assemble.completionPercent }}%
                  </span>
                </YTableTd>

                <!-- Готово к комплектации -->
                <YTableTd
                  v-if="props.type === AssemblyTableTypeEnum.assembly"
                  id="th18"
                  class="center"
                  :class="{
                    'no-print': !state.checkColumns.has(
                      'readinessToComplectation'
                    )
                  }"
                  :data-testid="`${props.dataTestid}-TableBody-TdQuantityToComplect`"
                  :rowspan="1"
                >
                  {{ assemble.quantityToComplect }}
                </YTableTd>

                <!-- Готовность к сборке -->
                <YTableTd
                  v-if="assemble.completionToBuild !== undefined"
                  id="th11"
                  class="center"
                  :class="{
                    'no-print': !state.checkColumns.has('completionToBuild')
                  }"
                  :data-testid="`${props.dataTestid}-TableBody-Collected`"
                >
                  <div class="assemble__table-td-complete">
                    <YBadges
                      v-if="assemble?.collected > 0"
                      text="Да"
                      type="green"
                      disabled
                    />
                    <YBadges v-else text="Нет" type="red" disabled />
                    <span> {{ assemble.completionToBuild }} </span>
                  </div>
                </YTableTd>

                <!-- Время на изготовление -->
                <YTableTd
                  v-if="assemble.timeComplete !== undefined"
                  id="th13"
                  class="center"
                  :class="{
                    'no-print': !state.checkColumns.has('timeComplete')
                  }"
                  :data-testid="`${props.dataTestid}-TableBody-TimeComplite`"
                >
                  {{ assemble?.timeComplete }}
                </YTableTd>
              </YTableRow>
            </template>
          </YTable>
        </section>

        <div
          v-if="state.hasAcess"
          class="assembly__buttons no-print"
          :data-testid="`${props.dataTestid}-ButtonControl`"
        >
          <YTooltip
            hint="Сначала закончите настройку столбцов"
            position="top-center"
            :is-can-show="state.choosePrint"
          >
            <YButton
              class="assembly__button"
              size="small"
              :data-testid="`${props.dataTestid}-Button-PrintColumns`"
              :disabled="state.choosePrint"
              @click="openChoosePrint"
            >
              <YIcon height="16" name="printer" width="16" />
              Столбцы для печати
            </YButton>
          </YTooltip>

          <YButton
            size="small"
            disabled
            :data-testid="`${props.dataTestid}-Button-ExportToExcel`"
            @click="exportToExcel"
          >
            Экспорт в EXCEL
          </YButton>

          <YButton
            class="assembly__button"
            size="small"
            :data-testid="`${props.dataTestid}-Button-Archive`"
            :disabled="state.checkAss.size === 0"
            @click="openBanDialog"
          >
            <template #left-icon>
              <YIcon height="16" name="archive" width="16" />
            </template>
            Архив
          </YButton>
        </div>
      </div>

      <ShiftTransition>
        <ExportTable
          v-if="state.choosePrint"
          class="assembly__print-choose no-print"
          translation-prefix="assembleTable"
          :columns="tableHeadersFiled"
          :data-testid="`${props.dataTestid}`"
          :elements="state.assemblyBodyItems"
          :type="ExportTypesEnum.pdf"
          @unmount-cancel="state.choosePrint = false"
          @unmount-print="unmountPrint"
          @unmount-select="unmountChooseColumns"
        />
      </ShiftTransition>
    </div>

    <ModalConfirm
      :data-testid="`${props.dataTestid}-BanModal`"
      :open="state.banDialog"
      @unmount-close="state.banDialog = false"
      @unmount-confirm="handleBan"
    >
      <template #title> Архив </template>
      <template #default>
        <template v-if="state.checkAss.size === 1">
          Вы уверены, что хотите переместить в архив "{{
            state.selectAssembly?.name
          }}"?
        </template>
        <template v-else>
          Вы уверены, что хотите переместить в архив
          {{ state.checkAss.size }} сборок?
        </template>
      </template>
    </ModalConfirm>
    <ModalAttachFileComponent
      v-model="state.itemFiles"
      :data-testid="`${props.dataTestid}-Modal-OpenFile`"
      :open="state.showModalFiles"
      @close="state.showModalFiles = false"
    />
    <ModalDescription
      :open="state.showDescriptionModal"
      :parametrs="state.description"
      @unmount-close="state.showDescriptionModal = false"
    />
    <ModalWorkersForIzd
      :access="state.hasAcess"
      :data-testid="`${props.dataTestid}-PrintControls-ModalWorkersForIzd`"
      :izd="state.workersForIzd"
      :open="state.showModalWorkers"
      :type="state.workersForIzd?.type"
      @unmount-close="state.showModalWorkers = false"
      @unmount-update="unmountUpdate"
    />
    <ModalOperationPath
      :assembleId="state.selectAssembly?.id"
      :data-testid="`${props.dataTestid}-Modal-OpenPath${state.selectAssembly?.id}`"
      :open="state.isShowAsembleOperationModal"
      @unmount-close="unmountCloseModal"
      @unmount-save="unmountOperationPath"
    />
    <ModalWorkingsOperations
      :data-testid="`${props.dataTestid}-Modal-WorkingsOperations`"
      :is-type="ProductionOperationType.assembly"
      :open="state.openBuildOperation"
      @unmount-close="state.openBuildOperation = false"
    />
    <ModalNeedShipmentsToSclad
      :id="state.selectAssembly?.cbedId"
      :acess="state.hasAcess"
      :data-testid="`${props.dataTestid}-NeedShipmentsToScladModal${state.selectAssembly?.cbedId}`"
      :open="state.modalShipmentsOpen"
      :type="state.selectAssembly?.type"
      @unmount-close="state.modalShipmentsOpen = false"
    />

    <ModalShipmentsToIzed
      :id="state.idForSchipment"
      :data-testid="`${props.dataTestid}-ModalShipmentsToIzed${state.idForSchipment}`"
      :open="state.showShipments"
      :type="state.typeForShipment"
      @unmount-close="state.showShipments = false"
    />

    <ModalCbed
      :id="state.cbedId"
      :data-testid="`${props.dataTestid}-ModalCbed${state.cbedId}`"
      :open="state.modalCbed"
      @unmount="closeCbed"
    />
    <ModalProduct
      :id="state.productId"
      :data-testid="`${props.dataTestid}-Modal-Product${state.productId}`"
      :open="state.modalProduct"
      @unmount="closeProduct"
    />
    <ModalUsersList
      get-one
      :data-testid="`${props.dataTestid}-Modal-UsersList`"
      :open-modal="state.showModalUserList"
      :users-list="[state.userIds]"
      @close="state.showModalUserList = false"
      @unmount="unmountUser"
    />
    <Loader v-if="state.loader" />
  </BasePage>
</template>

<script setup lang="ts">
import * as XLSX from 'xlsx';
import { random } from 'lodash';
import { showMessage, toPascalCase } from '@/utils/';
import { computed, onBeforeUnmount, onMounted, reactive, watch } from 'vue';
import { handleScroll } from '@/utils/pagination';
import { useAssembleTable } from './extenstions/use-assembly-table';

import { useAssembleStore } from '@/stores/assemble';
import { useAuthStore } from '@/stores/auth';
import { useShipmentStore } from '@/stores/shipments';
import { useProductStore } from '@/stores/product';
import { useCbedStore } from '@/stores/cbed';
import { useStockOrderStore } from '@/stores/stock-order';

import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';
import ModalWorkingsOperations from '@/components/Sclad/ModalWorkingsOperations.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath.vue';
import ModalUsersList from '@/components/Users/ModalListUser.vue';
import ModalAttachFileComponent from '@/components/FileBase/ModalAttachFileComponent.vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import ModalDescription from '@/UI/ModalDescription.vue';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import TableImage from '@/UI/TableImage.vue';
import ParentFilter from '@/UI/ParentFilter.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import ExportTable from '@/UI/ExportTable/ExportTable.vue';
import ModalNeedShipmentsToSclad from '@/components/Sclad/ModalNeedShipmentsToSclad.vue';
import ModalWorkersForIzd from '@/components/Sclad/WorkersForIzd/ModalWorkersForIzd.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';

import {
  ActionEntityTypes,
  AssembleIzdEnum,
  OrderTypeEnum,
  SortReadinesEnum,
  EntityTypes,
  IzdType,
  ProductionOperationType,
  precentWorksAsOperation,
  ModelAssemble,
  IFiltersByByOrder
} from '@pksep/zod-shared';
import { ExportTypesEnum } from '@/UI/ExportTable/interface/interface';
import type { IParentItems } from '@/UI/interfaces/parent-filter';
import { TCroppedUser } from '@/stores/interfaces/users';
import {
  AssemblyTableTypeEnum,
  type AssembleTableBodyItem,
  type IAssemblyTemplateProps
} from './interfaces/interfaces';
import ShiftTransition from '@/UI/Transitions/ShiftTransition.vue';
import Chip from '@/UI/Chips/Chip.vue';
import printJS from 'print-js';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import getAlertDateClass from '@/utils/date/get-alert-date-class';

const productStore = useProductStore();
const cbedStore = useCbedStore();

const authStore = useAuthStore();
const assembleStore = useAssembleStore();
const shipmentStore = useShipmentStore();
const stockStore = useStockOrderStore();

const props = withDefaults(defineProps<IAssemblyTemplateProps>(), {
  dataTestid: 'Assembly',
  type: AssemblyTableTypeEnum.assembly
});

const { assemblyTableBodyItem, assemblyTableHeaderItems } = useAssembleTable({
  type: props.type
});

const state = reactive({
  description: '',
  itemFiles: [],
  showModalFiles: false,
  showDescriptionModal: false,

  isShowAsembleOperationModal: false,

  idForSchipment: null,
  typeForShipment: null,
  shipmentKey: null,

  showModalUserList: false,
  openBuildOperation: false,
  buildOperationKey: random(1, 999),

  loader: false,
  isReadnessToComplectation: false,
  notOrderedByProductionTask: false,

  sortTypes: [
    {
      label: 'СБ',
      value: AssembleIzdEnum.cbed,
      type: 'contrast-blue'
    },
    {
      label: 'ИЗД',
      value: AssembleIzdEnum.product,
      type: 'contrast-blue'
    }
  ],
  sortTypeValue: AssembleIzdEnum.all,

  filteringType: OrderTypeEnum.buyer,
  shipmentIds: null,
  stockIds: null,
  cbedIds: [],
  productIds: [],

  sortReadiness: SortReadinesEnum.any,
  sortReadinesTypes: [
    {
      label: 'Нет',
      value: SortReadinesEnum.no,
      type: 'red'
    },
    {
      label: 'Да',
      value: SortReadinesEnum.yes,
      type: 'green'
    }
  ],

  userInitials: [],
  choosenUsers: [],
  userIds: null,

  cbedId: null,
  productId: null,
  modalProduct: false,
  modalCbed: false,
  modalShipmentsOpen: false,
  showModalWorkers: false,
  workersForIzd: {
    type: IzdType.cbed,
    id: null,
    designation: null,
    name: null
  },

  selectAssembly: null,

  currentPage: 0,
  isScrolling: false,
  isArchive: false,
  searchString: '',
  checkColumns: new Set(),

  isShowShipments: false,
  showShipments: false,
  banDialog: false,
  choosePrint: false,
  chooseExcel: false,
  openPopover: {},
  checkAss: new Set<number>(),
  byParents: {
    productIds: [],
    cbedIds: [],
    detalIds: []
  },
  notOrderedAssembleCount: 0,

  getAssembles: computed(() => assembleStore.getAssembles),
  getAssemblesCount: computed(() => assembleStore.getAssemblesCount),
  getComplectIds: computed(() => assembleStore.getComplectIds),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('assembly', 'changeEverything')
  ),
  assemblyTableHeaderItems,
  assemblyBodyItems: []
});

const tableHeadersFiled = computed(() => {
  return state.assemblyTableHeaderItems.map(item => ({
    field: item.label,
    label: item.label
  }));
});

const unmountUser = (user: TCroppedUser): void => {
  state.userInitials = [
    {
      key: String(user.id),
      value: user.login,
      hint: user.initial
    }
  ];
  state.choosenUsers = [String(user.id)];
  state.userIds = user.id;
};

const unmountCloseModal = (): void => {
  state.isShowAsembleOperationModal = false;
};

const unmountOperationPath = async (
  assemble: AssembleTableBodyItem
): Promise<void> => {
  if (assemble?.id) {
    assembleStore.updateProcessAssemble(assemble);
  }
};

const unmountChooseColumns = (columns: Set<string | number>): void => {
  state.checkColumns = columns;
};

const unmountParentFilter = async (
  value: IParentItems | IParentItems[] | null
): Promise<void> => {
  state.byParents = {
    cbedIds: [],
    detalIds: [],
    productIds: []
  };

  if (!value) return;

  const addToFilter = (value: IParentItems): void => {
    switch (value.type) {
      case EntityTypes.cbed:
        state.byParents.cbedIds.push(value.id);
        break;

      case EntityTypes.product:
        state.byParents.productIds.push(value.id);
        break;

      case EntityTypes.detal:
        state.byParents.detalIds.push(value.id);
        break;

      default:
        break;
    }
  };

  if (Array.isArray(value)) {
    for (const item of value) {
      addToFilter(item);
    }
  } else {
    addToFilter(value);
  }
};

const openBuildOperation = (): void => {
  state.openBuildOperation = true;
  state.buildOperationKey = random(1, 999);
};

const handleSearch = async (str: string): Promise<void> => {
  state.loader = true;
  clearPaginationData();
  state.searchString = str;
  await updateData();
  state.loader = false;
};

const typeOrderFiltering = (filter: OrderTypeEnum): void => {
  state.filteringType = filter;
};

const openBanDialog = (): void => {
  state.banDialog = true;
};

const openChoosePrint = (): void => {
  state.choosePrint = true;
};

const closePopover = (id: number): void => {
  state.openPopover[id] = false;
};

const handleBan = async (): Promise<void> => {
  if (!state.checkAss.size)
    return showMessage('', 'Выберите объект для удаления', 'w');

  state.loader = true;
  for (const assembleId of Array.from(state.checkAss)) {
    await assembleStore.fetchAssemblyDelete(assembleId);
  }

  state.checkAss.clear();
  clearPaginationData();
  await updateData();

  state.loader = false;
  return showMessage('', 'Статус Сборки изменен', 's');
};

const openIzd = (ass: AssembleTableBodyItem): void => {
  const id = ass.cbedId;
  if (!id) return;
  if (ass.type === AssembleIzdEnum.cbed) {
    state.cbedId = id;
    state.modalCbed = true;
  } else {
    state.productId = id;
    state.modalProduct = true;
  }
};

const unmountUpdate = async (entityId: number): Promise<void> => {
  const item = state.getAssembles.find(item => item.cbed?.id === entityId);

  const newEntity = (await assembleStore.fetchAssembleByIdLight(
    entityId
  )) as ModelAssemble;

  const newItemWithAdditionalData = {
    ...newEntity,
    precentCreated: Number(precentWorksAsOperation(newEntity)),
    tech_process: newEntity.cbed?.techProcesses
  };

  const formtedItem = assemblyTableBodyItem(newItemWithAdditionalData);

  Object.assign(item, formtedItem);

  clearPaginationData();
  await updateData();
};

const returnShipmentsDateModal = ({
  type,
  cbedId
}: Pick<AssembleTableBodyItem, 'type' | 'cbedId'>): void => {
  state.typeForShipment =
    type === AssembleIzdEnum.cbed ? EntityTypes.cbed : EntityTypes.product;
  state.idForSchipment = cbedId;
  state.showShipments = true;
};

const openOperationPath = ({
  id,
  operations
}: Pick<AssembleTableBodyItem, 'id' | 'operations'>): void => {
  if (!operations)
    return showMessage('', 'Нет Технологической операции! ', 'w');

  state.selectAssembly = { id };
  state.isShowAsembleOperationModal = true;
};

const openPopover = (id: number): void => {
  if (!state.openPopover[id]) {
    state.openPopover = {};
  }
  state.openPopover[id] = !state.openPopover[id];
};

const orderFiltering = async (ids: number[]): Promise<void> => {
  state.shipmentIds = null;
  state.cbedIds = [];
  state.productIds = [];

  if (state.filteringType === OrderTypeEnum.buyer) {
    state.shipmentIds = ids;
  } else if (state.filteringType === OrderTypeEnum.sclad) {
    state.stockIds = ids;
  }
  state.loader = true;
  for (const id of ids) {
    const entity = await getShipments(id);
    state.cbedIds = [...state.cbedIds, ...entity.cbed];
    state.productIds = [...state.productIds, ...entity.product];
  }
  clearPaginationData();
  await updateData();
  state.loader = false;
};

const getOptionsPopover = computed(() => {
  const orders = (assembly: AssembleTableBodyItem) => ({
    value: 'Заказы',
    function: () => returnShipmentsDateModal(assembly)
  });

  if (props.type === AssemblyTableTypeEnum.assembly) {
    return (assembly: AssembleTableBodyItem) => [
      orders(assembly),
      {
        value: 'Документы',
        function: () => openDocuments(assembly.cbedId, assembly.type)
      },
      {
        value: 'Примечание',
        function: () => openDescription(assembly.description)
      },
      ...(assembly.type !== 'product'
        ? [
            {
              value: 'Принадлежность',
              function: () => openNeedShipmentsToSclad(assembly)
            }
          ]
        : [])
    ];
  } else if (props.type === AssemblyTableTypeEnum.assemblySclad) {
    return (assembly: any) => [
      orders(assembly),
      { value: 'Редактирование', function: () => openWorkers(assembly) }
    ];
  }
  return () => [];
});

const openWorkers = (assembly: AssembleTableBodyItem): void => {
  state.workersForIzd = {
    id: assembly.cbedId,
    type:
      assembly.type === AssembleIzdEnum.cbed ? IzdType.cbed : IzdType.product,
    name: assembly.name,
    designation: assembly.designation
  };
  state.showModalWorkers = true;
};

const openNeedShipmentsToSclad = (assembly: AssembleTableBodyItem): void => {
  state.selectAssembly = {
    cbedId: assembly.cbedId,
    type:
      assembly.type === AssembleIzdEnum.cbed ? IzdType.cbed : IzdType.product
  };
  state.modalShipmentsOpen = true;
};

const openDescription = (description: string): void => {
  state.description = description;
  state.showDescriptionModal = true;
};

const openDocuments = async (
  id: number,
  typeIzd: AssembleIzdEnum
): Promise<void> => {
  state.loader = true;
  const entity =
    typeIzd === AssembleIzdEnum.cbed
      ? await cbedStore.fetchIncludesCbed({
          includes: ['documents'],
          id
        })
      : await productStore.fetchIncludesProduct({
          includes: ['documents'],
          id
        });
  state.loader = false;

  if (!entity?.documents?.length) return showMessage('', 'Документов нет', 'w');

  state.showModalFiles = true;

  state.itemFiles = entity.documents;
};

const exportToExcel = (): void => {
  state.chooseExcel = true;
  let dt: any = new Date().toLocaleString('ru-RU').split(', ');
  dt = dt.join('_');

  const tablebody = document.getElementById('assembly-body');
  const formatName = `Сборка от ${dt}`;

  const workbook = XLSX.utils.table_to_book(tablebody, {
    sheet: 'sheet'
  });

  const wscols = Array.from({ length: 16 }, (_, inx) => {
    if (inx === 0) return { wch: 5 };
    return { wch: 20 };
  });

  const sheet = workbook.Sheets['sheet'];

  sheet['!rows'][0] = { hpt: 25, hpx: 25, level: 2 };
  sheet['!rows'][1] = { hpt: 30, hpx: 30, level: 2 };

  sheet['!cols'] = wscols;
  sheet['!cols'][7] = { hidden: true };
  sheet['!cols'][8] = { hidden: true };
  sheet['!cols'][10] = { hidden: true };
  sheet['!cols'][12] = { hidden: true };
  sheet['!cols'][15] = { hidden: true };

  sheet['A2'] = { t: 's', v: formatName };

  const wopts = {
    bookType: 'xlsx',
    bookSST: false,
    type: 'base64'
  };
  const wbout = XLSX.write(workbook, wopts as any);
  const mediaType =
    'data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,' +
    wbout;
  window.location.href = mediaType;
};

const closeProduct = (): void => {
  state.modalProduct = false;
  state.productId = null;
};

const closeCbed = (): void => {
  state.modalCbed = false;
  state.cbedId = null;
};

const selectTypeFilter = (
  type: 'selectType' | 'selectReadines',
  value: AssembleIzdEnum[] | SortReadinesEnum[]
): void => {
  if (type === 'selectType') {
    state.sortTypeValue = value[0] as AssembleIzdEnum;
  } else {
    state.sortReadiness = value[0] as SortReadinesEnum;
  }
};

const getShipments = async (shipmentsId: number) => {
  const entityIds = {
    cbed: [],
    product: []
  };

  if (state.filteringType === OrderTypeEnum.buyer) {
    state.loader = true;
    const res = await shipmentStore.fetchAllIzdToShipments(shipmentsId);
    state.loader = false;

    const cbedIds =
      res.cbeds?.map((cbed: any) => cbed?.id).filter(Boolean) || [];
    const productIds = res.product ? [res.product.id] : [];

    entityIds.cbed = cbedIds;
    entityIds.product = productIds;
  } else if (state.filteringType === OrderTypeEnum.sclad) {
    stockStore.getStockOrders
      .filter(stock => shipmentsId === stock.id)
      .flatMap(stock =>
        stock.items
          .map(item => {
            const cbedId = item.cbed_id !== null ? item.cbed_id : undefined;
            const productId =
              item.product_id !== null ? item.product_id : undefined;
            return { cbedId, productId };
          })
          .filter(Boolean)
          .map(item => {
            if (item.cbedId) entityIds.cbed.push(item.cbedId);
            if (item.productId) entityIds.product.push(item.productId);
          })
      );
  }
  return entityIds;
};

const clearBaseFilter = (value: []): void => {
  if (Array.isArray(value)) {
    state.choosenUsers = [];
    state.userInitials = [];
    state.userIds = null;
  }
};

watch(
  [
    () => state.sortTypeValue,
    () => state.userIds,
    () => state.sortReadiness,
    () => state.byParents,
    () => state.isReadnessToComplectation,
    () => state.notOrderedByProductionTask
  ],
  async () => {
    state.loader = true;
    clearPaginationData();
    await updateData();
    state.loader = false;
  },
  {
    deep: true
  }
);

const updateAssemblyItems = (): AssembleTableBodyItem[] => {
  const existingIds = new Set();
  if (state.currentPage !== 0) {
    for (const item of state.assemblyBodyItems) {
      existingIds.add(item.id);
    }
  }

  const newItems = [];
  for (const assembly of state.getAssembles) {
    const newItem = assemblyTableBodyItem(assembly);

    if (!existingIds.has(newItem.id)) {
      newItems.push(newItem);
      existingIds.add(newItem.id);
    }
  }

  const updatedList =
    state.currentPage === 0
      ? newItems
      : state.assemblyBodyItems.concat(newItems);

  for (let i = 0; i < updatedList.length; i++) {
    updatedList[i].number = i + 1;
  }

  return updatedList;
};

const updateData = async () => {
  state.loader = true;
  let orderIds = [];

  if (state.filteringType === OrderTypeEnum.buyer) {
    orderIds = state.shipmentIds;
  } else if (state.filteringType === OrderTypeEnum.sclad) {
    orderIds = state.stockIds;
  }

  let byOrder: IFiltersByByOrder | undefined = undefined;

  if (orderIds && orderIds.length) {
    byOrder = {
      orderId: orderIds,
      customer: state.filteringType
    };
  }

  if (props.type === AssemblyTableTypeEnum.assembly) {
    const res = await assembleStore.fetchAssemblePagination({
      page: state.currentPage,
      isBan: state.isArchive,
      searchString: state.searchString,
      type: state.sortTypeValue,
      byParents: state.byParents,
      byOrder,
      sortReadines: state.sortReadiness,
      responsibleUserId: state.userIds,
      onlyCanComplect: state.isReadnessToComplectation,
      notOrderedByProductionTask: state.notOrderedByProductionTask
    });

    state.notOrderedAssembleCount = res.notOrderedAssembleCount;
  } else if (props.type === AssemblyTableTypeEnum.assemblySclad) {
    await assembleStore.fetchAssembleScladPagination({
      page: state.currentPage,
      byParents: state.byParents,
      byOrder,
      type: state.sortTypeValue,
      responsibleUserId: state.userIds,
      searchString: state.searchString
    });
  }

  state.assemblyBodyItems = updateAssemblyItems();

  state.loader = false;
};

const clearPaginationData = () => {
  assembleStore.clearAssemble();
  state.currentPage = 0;
  state.isArchive = false;
  state.checkAss.clear();
  state.assemblyBodyItems = [];
};

const selectUser = (): void => {
  state.showModalUserList = true;
};

const paginationFetch = async () => {
  state.loader = true;
  state.currentPage += 1;
  await updateData();
  state.loader = false;
};

const callPagination = (event: Event): void => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.getAssemblesCount,
    itemsLength: state.getAssembles.length,
    state: state,
    scrollElement: '.scroll-wrapper__slot'
  });
};

const checkAll = (val: boolean | null): void => {
  if (val === null) return;
  if (val)
    state.assemblyBodyItems.forEach(entity => state.checkAss.add(entity.id));
  else state.checkAss.clear();
};

const getCheck = (entity: AssembleTableBodyItem): void => {
  state.selectAssembly = entity;
  if (state.checkAss.has(entity.id)) {
    state.checkAss.delete(entity.id);
  } else {
    state.checkAss.add(entity.id);
  }
};

const unmountPrint = (): void => {
  // Получаем все исппользуемые стили
  const styles = Array.from(
    document.querySelectorAll('link[rel="stylesheet"], style')
  )
    .map(node => node.outerHTML)
    .join('\n');

  printJS({
    printable: 'assembly-template',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Сборка',

    style: `
      ${styles}

      @page {
          size: A4 landscape !important;
          margin: 10mm
        }

      @media print {
        * {
          overflow: visible !important;
          height: auto !important;
          position: static !important;
        }
        body {
          zoom: 0.7;
        }

        body .link {
          color: black !important;
          text-decoration:none !important;
        }

        .no-print{
          display: none !important;
        }



      }
    `
  });
};

onMounted(async () => {
  state.loader = true;
  state.searchString = '';
  clearPaginationData();
  await updateData();
  state.loader = false;
});

onBeforeUnmount(async () => {
  state.loader = true;
  state.searchString = '';
  clearPaginationData();
  state.loader = false;
});
</script>

<style scoped>
.order-filter__with-filters {
  --order-filter-size: 400px;
  display: grid;
  grid-template-columns: var(--order-filter-size) auto;
  row-gap: 15px;
  column-gap: 10px;
  grid-template-areas:
    'build  build'
    'filter filters'
    'table table'
    'footer footer';
}

.order-filter-wrapper__filters {
  &:deep(.select-list-yui-kit.parent-filter) {
    --width: 400px;
  }
}

.order-filter__with-filters:has(.order-filter_open) {
  grid-template-areas:
    'build build'
    'filter filters'
    'filter table'
    'filter footer';

  & .assembly__select-margin {
    margin-left: 0 !important;
  }
}

.assembly-order {
  display: grid;
  gap: 10px;
  margin-top: 0px;
  align-items: start;
}

.assembly-table__checkbox {
  margin-top: 3px;
}

.assembly-order:has(aside.export-table.assembly__print-choose) {
  grid-template-columns: auto 312px;
  overflow-x: hidden;

  .order-filter__section {
    --offset: 312px;
  }

  & :deep(.assembly__readines.filter-yui-kit) {
    grid-row: 1 / span 2;
  }

  & .assembly__filter-type {
    grid-row-start: 1;
  }

  & .assembly__select-margin {
    margin-left: calc(0px - var(--order-filter-size) - 10px);
  }
}

.assembly__select {
  --filter-padding: 11px 10px;
}

td.assembly__td-type {
  div.assembly__type {
    justify-content: center;
    display: grid;
  }
}

.order-filter-wrapper__filters {
  display: grid;
  grid-auto-flow: column dense;
  grid-column: filters;
  justify-content: start;
  gap: 10px;
}

.order-filter__section {
  grid-column: table;

  display: flex;
  flex-direction: column;
  gap: 10px;

  padding: 10px;
  background: var(--white);
  overflow-x: hidden;
  max-width: calc(100vw - 265px - var(--offset));
  height: calc(100vh - 330px);
  border-radius: 10px;
}

.order-filter__chips {
  display: flex;
  gap: 10px;
}

.assembly-table {
  max-height: calc(100vh - 403px);
}

.assembly__circular-progress {
  display: inline-flex;
  gap: 10px;
}

.order-filter {
  overflow: hidden;
  padding-block: 9px;
  grid-area: filter;
  --order-filter-table-height: calc(100vh - 330px);
}

.order-filter__build {
  justify-self: start;
  grid-column: build;
  margin-bottom: -5px;
}

.assembly__buttons {
  grid-column: footer;
  display: grid;
  grid-auto-flow: column;
  gap: 10px;
  justify-self: end;
}

.assembly-table {
  th.assembly__table-checked {
    background-color: var(--primary-hover-light-color);
  }
}

.assembly-table {
  font-size: 14px;
}
th.assemble__table-th__checkbox {
  width: 50px;
}

th.assemble__table-th__popover {
  width: 28px;
}

th.assembly__table-number {
  width: 45px;
}

th.assembly__table-image {
  width: 140px;
}

th.assembly__table-type {
  width: 55px;
}

th.assembly__table-designation {
  width: 160px;
}

th.assembly__table-name {
  width: 200px;
}

th.assembly__table-prevStartTime,
th.assembly__table-calculateNeedsTime {
  width: 120px;
}

th.assembly__table-datePlanOrdered,
th.assembly__table-ordered,
th.assembly__table-dateByUrgency,
th.assembly__table-startTime {
  width: 100px;
}

th.assembly__table-estimateDate,
th.assembly__table-calculatedCreateTime {
  width: 120px;
}

th.assembly__table-operations {
  width: 95px;
}

th.assembly__table-completionPercent {
  width: 125px;
}

th.assembly__table-readinessToComplectation {
  width: 135px;
}

th.assembly__table-completionToBuild {
  width: 110px;
}

th.assembly__table-timeComplete {
  width: 95px;
}

th.assembly__table-th {
  --th-vertical-padding: 7.5px;
  --th-horizontal-padding: 7px;
  line-height: 17px;

  & :deep(div.tooltip-yui-kit) {
    width: initial;
  }
}

td.assembly__td-name {
  overflow: hidden;
  word-wrap: break-word;
}

td.td-popover {
  vertical-align: middle;
  text-align: center;

  & .td-popover__wrapper {
    display: grid;
    justify-content: center;
    margin-left: 2px;
  }
}

td.assembly__td--long-names {
  word-wrap: break-word;

  & button {
    max-width: 100%;
  }
}

.filter-yui-kit.assembly__readines {
  & :deep(.filter-yui-kit__wrapper.active-yui-kit) {
    border-color: var(--border-color);
  }
}

.assembly-table .assemble__table-td-complete {
  display: grid;
  place-items: center;
  place-content: center;
  text-align: center;
  row-gap: 5px;
}

.assembly__table-image {
  --width: 85px;
  --height: 76px;
}

button.assembly__button {
  gap: 10px;
}

@media (width <=1646px) {
  .assembly-order {
    & :deep(.assembly__readines.filter-yui-kit) {
      grid-row: 1 / span 2;
    }

    & .assembly__filter-type {
      grid-row-start: 1;
    }

    & .assembly__select-margin {
      margin-left: calc(0px - var(--order-filter-size) - 10px);
    }
  }
}
</style>
