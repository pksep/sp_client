<template>
  <BasePage class="complect-kit">
    <template #title> Скомплектованные наборы </template>

    <template #default>
      <div class="complect-kit__area">
        <OrderFilter
          class="complect-kit__order-filter"
          data-testid="ComplectKit-Filters-OrderFilter"
          is-single
          :access-type-entity="[]"
          :selected-ids="state.shipmentId ? [state.shipmentId] : []"
          @unmount-open="open => (state.openOrderFilter = open)"
          @unmount-select="toSetOrders"
        />

        <div
          class="complect-kit__filters"
          data-testid="ComplectKit-Block-Filter"
        >
          <FilterSelect
            data-testid="ComplectKit-Filters-FilterResponsible"
            title="Сборщик: "
            :selected-label="state.responsible_user?.login"
            @clear="unmount_user(null)"
            @click="selectUser('filter_responsible')"
          />

          <YFilterTag
            data-testid="ComplectKit-Filters-Status"
            title="По наборам: "
            :multiply="false"
            :options="[
              {
                label: 'Не переданы на производство',
                value: 'no_transfer',
                type: 'blue'
              },
              {
                label: 'Не отгружены полностью',
                value: 'no_ship',
                type: 'blue'
              }
            ]"
            :selected-values="[state.sortKitCount]"
            @change="values => (state.sortKitCount = values[0])"
          />
        </div>

        <div
          class="complect-kit__content"
          data-testid="ComplectKit-SelectList-TableBlock"
        >
          <div
            class="center_align"
            data-testid="ComplectKit-SelectList-Shipments"
            style="gap: 10px; margin-bottom: 10px"
          >
            <Chip
              v-model="state.listType"
              class="order-filter-settings__chip"
              name="order"
              type="radio"
              value="all"
              @click="cleanSelectedShipments"
            >
              {{ 'Все наборы' }}
            </Chip>
            <Chip
              v-model="state.listType"
              class="order-filter-settings__chip"
              name="order"
              type="radio"
              value="edited"
              variant="danger"
              :disabled="!Boolean(state.disactiveCount)"
              @click="showDesactiveKits"
            >
              Измененные наборы ({{ state.disactiveCount }})
            </Chip>
          </div>

          <div data-testid="ComplectKit-TableScroll">
            <YTable
              class="complect-table"
              data-testid="ComplectKit-Table-Main"
              :column-count="22"
              @unmount-scroll="callPaginationAssmeble"
            >
              <template #colspan>
                <col style="width: 50px" />
                <col style="width: 68px" />
                <col style="width: 140px" />
                <col style="width: 70px" />
                <col style="width: 140px" />
                <col style="width: 256px" />
                <col style="width: 100px" />
                <col style="width: 100px" />
                <col style="width: 120px" />
                <col style="width: 100px" />
                <col style="width: 100px" />
                <col style="width: 100px" />
                <col style="width: 160px" />
                <col style="width: 28px" />
                <col style="width: 80px" />
                <col style="width: 145px" />
                <col style="width: 150px" />
                <col style="width: 160px" />
                <col style="width: 100px" />
                <col style="width: 100px" />
                <col style="width: 100px" />
                <col style="width: 100px" />
              </template>
              <template #head>
                <YHeadTableRow
                  data-testid="ComplectKit-Table-HeadRow"
                  style="height: 50px; color: var(--text-color)"
                >
                  <YTableTh
                    data-testid="ComplectKit-TableHeader-Check"
                    rowspan="3"
                  />
                  <YTableTh
                    data-testid="ComplectKit-TableHeader-Number"
                    rowspan="3"
                  >
                    №
                  </YTableTh>
                  <YTableTh
                    data-testid="ComplectKit-TableHeader-Image"
                    rowspan="3"
                  >
                    Изображение
                  </YTableTh>
                  <YTableTh
                    data-testid="ComplectKit-TableHeader-Type"
                    rowspan="3"
                  >
                    Тип
                  </YTableTh>
                  <YTableTh
                    data-testid="ComplectKit-TableHeader-Designation"
                    rowspan="3"
                  >
                    Обозначение
                  </YTableTh>
                  <YTableTh
                    data-testid="ComplectKit-TableHeader-Name"
                    rowspan="3"
                  >
                    Наименование
                  </YTableTh>
                  <YTableTh
                    data-testid="ComplectKit-TableHeader-Ordered"
                    rowspan="3"
                  >
                    Заказано
                  </YTableTh>
                  <YTableTh
                    class="p-5"
                    data-testid="ComplectKit-TableHeader-StartTime"
                    rowspan="3"
                  >
                    Начало работ
                  </YTableTh>
                  <YTableTh
                    class="p-5"
                    data-testid="ComplectKit-TableHeader-EstimateDate"
                    rowspan="3"
                  >
                    Расчётная дата изготовления
                  </YTableTh>
                  <YTableTh
                    data-testid="ComplectKit-TableHeader-DueDate"
                    rowspan="3"
                  >
                    Дата по срочности
                  </YTableTh>
                  <YTableTh
                    data-testid="ComplectKit-TableHeader-PlannedShipmentDate"
                    rowspan="3"
                  >
                    Дата плановой отгрузки
                  </YTableTh>
                  <YTableTh
                    data-testid="ComplectKit-TableHeader-Assembled"
                    rowspan="3"
                  >
                    Собрано
                  </YTableTh>
                  <YTableTh
                    data-testid="ComplectKit-TableHeader-Comment"
                    rowspan="3"
                  >
                    Комментарии
                  </YTableTh>
                  <YTableTh
                    data-testid="ComplectKit-TableHeader-Popover"
                    rowspan="3"
                  />
                  <YTableTh
                    colspan="8"
                    data-testid="ComplectKit-TableHeader-Kits"
                  >
                    Наборы
                  </YTableTh>
                </YHeadTableRow>
                <YHeadTableRow
                  data-testid="ComplectKit-TableHeadRow-Kits"
                  style="height: 50px; color: var(--text-color)"
                >
                  <YTableTh
                    class="border-left"
                    colspan="4"
                    data-testid="ComplectKit-TableHeader-AssemblyInfo"
                  >
                    Информация о сборке набора
                  </YTableTh>
                  <YTableTh
                    data-testid="ComplectKit-TableHeader-RemainingToAssemble"
                    rowspan="2"
                  >
                    Осталось собрать
                  </YTableTh>
                  <YTableTh
                    data-testid="ComplectKit-TableHeader-InStock"
                    rowspan="2"
                  >
                    На складе
                  </YTableTh>
                  <YTableTh
                    data-testid="ComplectKit-TableHeader-TransferredToAssembly"
                    rowspan="2"
                  >
                    Передано на сборку
                  </YTableTh>
                  <YTableTh
                    data-testid="ComplectKit-TableHeader-RemainingToTransfer"
                    rowspan="2"
                  >
                    Осталось передать
                  </YTableTh>
                </YHeadTableRow>
                <YHeadTableRow
                  data-testid="ComplectKit-MovementTable-FixedRow"
                  style="height: 50px; color: var(--primary-color)"
                >
                  <YTableTh
                    class="border-left"
                    data-testid="ComplectKit-MovementTable-QuantityColumn"
                  >
                    Кол-во
                  </YTableTh>
                  <YTableTh
                    data-testid="ComplectKit-MovementTable-OrderNumberColumn"
                  >
                    № заказа
                  </YTableTh>
                  <YTableTh
                    data-testid="ComplectKit-MovementTable-KitNumberColumn"
                  >
                    № Комплектации
                  </YTableTh>
                  <YTableTh
                    data-testid="ComplectKit-MovementTable-EmployeeColumn"
                  >
                    Сотрудник
                  </YTableTh>
                </YHeadTableRow>
              </template>
              <template #search>
                <YSearch
                  class="complect-table__search"
                  data-testid="DeficitCbed-SearchInput"
                  placeholder="Поиск по обозначению и наименованию"
                  show-history
                  @choosed="keySearch"
                  @enter="keySearch"
                />
              </template>
              <template #body>
                <template
                  v-for="(ass, inx) of state.getAssembles"
                  :key="ass.id"
                >
                  <YTableRow
                    class="td-row"
                    :data-testid="`ComplectKit-TableBody-Row${ass.id}`"
                    @click="toProduction(ass)"
                  >
                    <!-- checkbox -->
                    <YTableTd
                      data-testid="ComplectKit-TableCell-Checkbox"
                      :rowspan="kitsLength(ass) + 1"
                    >
                      <div class="center_block" @click.stop>
                        <YCheckbox
                          size="small"
                          :model-value="state.selectedAssembly?.id === ass.id"
                          @update:model-value="toProduction(ass)"
                        />
                      </div>
                    </YTableTd>

                    <!-- № -->
                    <YTableTd
                      class="center"
                      data-testid="ComplectKit-TableCell-Number"
                      :rowspan="kitsLength(ass) + 1"
                    >
                      {{ returnOffsetInx(inx) }}
                    </YTableTd>

                    <!-- Изображение -->
                    <YTableTd
                      class="center"
                      data-testid="ComplectKit-TableCell-Image"
                      :rowspan="kitsLength(ass) + 1"
                    >
                      <TableImage
                        class="complect-kit__image"
                        data-testid="ResultWork-TbodyRow-Image"
                        :ava-alt="'Enitity Image'"
                        :ava-path="ass?.cbed?.ava_path"
                      />
                    </YTableTd>

                    <!-- Тип -->
                    <YTableTd
                      class="center"
                      data-testid="ComplectKit-TableCell-Type"
                      :rowspan="kitsLength(ass) + 1"
                    >
                      <div class="center_block">
                        <YBadges
                          type="contrast-blue"
                          :text="
                            ass.type_izd === AssemblyTypeIzdEnum.cbed
                              ? 'СБ'
                              : 'ИЗД'
                          "
                        />
                      </div>
                    </YTableTd>

                    <!-- Обозначение -->
                    <YTableTd
                      data-testid="ComplectKit-TableCell-Designation"
                      :rowspan="kitsLength(ass) + 1"
                    >
                      {{ ass.cbed?.designation || '-' }}
                    </YTableTd>

                    <!-- Наименование -->
                    <YTableTd
                      class="link"
                      data-testid="ComplectKit-TableCell-Name"
                      :rowspan="kitsLength(ass) + 1"
                      @click.stop="showInformIzdel(ass)"
                    >
                      {{ ass.cbed?.name }}
                      <AlertTriangle
                        v-if="ass?.cbed?.attention"
                        :text="ass?.cbed?.description"
                      />
                      <DiscontinuedIcon v-if="ass.cbed?.discontinued" />
                    </YTableTd>

                    <!-- Заказано -->
                    <YTableTd
                      class="center"
                      data-testid="ComplectKit-TableCell-Ordered"
                      :rowspan="kitsLength(ass) + 1"
                    >
                      {{ moreMinNull(ass.kolvo_shipments - ass.kolvo_create) }}
                    </YTableTd>

                    <!-- Начало работ -->
                    <YTableTd
                      class="center"
                      data-testid="ComplectKit-TableCell-StartTime"
                      :rowspan="kitsLength(ass) + 1"
                    >
                      {{ getLocalDateAndTime(ass.startTime, true) || '-' }}
                    </YTableTd>

                    <!-- Расчетная дата изготовления -->
                    <YTableTd
                      class="center"
                      data-testid="ComplectKit-TableCell-DueDate"
                      :rowspan="kitsLength(ass) + 1"
                    >
                      {{
                        getLocalDateAndTime(
                          calculateEndDate(new Date(), 0),
                          true
                        )
                      }}
                    </YTableTd>

                    <!-- Дата по срочности -->
                    <YTableTd
                      class="center"
                      data-testid="ComplectKit-TableCell-DueDate"
                      :rowspan="kitsLength(ass) + 1"
                    >
                      {{ returnFirstDate(ass, 'date_by_urgency') }}
                    </YTableTd>

                    <!-- Дата плановой отгрузки -->
                    <YTableTd
                      class="center"
                      data-testid="ComplectKit-TableCell-PlannedShipmentDate"
                      :rowspan="kitsLength(ass) + 1"
                    >
                      {{ returnFirstDate(ass, 'date_shipments') }}
                    </YTableTd>

                    <!-- Собрано -->
                    <YTableTd
                      class="center"
                      data-testid="ComplectKit-TableCell-Assembled"
                      :rowspan="kitsLength(ass) + 1"
                    >
                      {{ ass?.collected }}
                    </YTableTd>

                    <!-- Комментарии -->
                    <YTableTd
                      data-testid="ComplectKit-TableCell-Comment"
                      :rowspan="kitsLength(ass) + 1"
                      @dblclick="handleSelectEntityId(ass.id)"
                    >
                      <div
                        v-html="
                          ass.comment?.content || '<p>Оставьте комментарий</p>'
                        "
                        class="comment-content link"
                      />
                    </YTableTd>
                  </YTableRow>

                  <YTableRow
                    v-for="(kit, inx) of ass.assembly_kits"
                    :key="kit.id"
                    style="height: 57px"
                    :class="{
                      red_back: !kit.actual_spetificatoin,
                      'td-row': true
                    }"
                    :data-testid="`ComplectKit-TableRow-Kit${kit.id}`"
                    @click="() => selectAssemblyKit(kit)"
                  >
                    <!-- popover -->
                    <YTableTd
                      class="border-left"
                      data-testid="ComplectKit-TableCell-Popover"
                      @click.stop="openPopover(kit.id)"
                    >
                      <div class="center_block">
                        <YPopover
                          tooltip="Примечание и др."
                          :is-show="state.openPopover[kit.id]"
                          :options="[
                            {
                              value: 'Примечание',
                              function: () => openDescription(ass?.description)
                            },
                            {
                              value: 'Информация об отгрузке',
                              function: () => openListWaybillForStock(ass)
                            },
                            ...(!kit.actual_spetificatoin
                              ? [
                                  {
                                    value: 'Перенести в архив',
                                    function: () => (state.banId = kit.id),
                                    style: 'color: var(--error-dark-color)'
                                  }
                                ]
                              : [])
                          ]"
                          @close="closePopover(kit.id)"
                        />
                      </div>
                    </YTableTd>

                    <!-- Кол-во -->
                    <YTableTd
                      class="center"
                      data-testid="ComplectKit-TableCell-Quantity"
                    >
                      {{ kit?.kolvo_collected }}
                    </YTableTd>

                    <!-- № заказа -->
                    <YTableTd data-testid="ComplectKit-TableCell-OrderNumber">
                      {{ numShipmentsKit(kit) }}
                    </YTableTd>

                    <!-- № комплектации -->
                    <YTableTd data-testid="ComplectKit-TableCell-KitNumber">
                      {{
                        kit?.number_order ||
                        new Date(kit?.createdAt).toLocaleDateString('ru-RU')
                      }}
                    </YTableTd>

                    <!-- Сотрудники -->
                    <YTableTd
                      class="link"
                      data-testid="ComplectKit-TableCell-Employee"
                      @click="handleOpenProfile(kit?.responsible_id)"
                    >
                      {{ showUserInitial(kit?.responsible_id) }}
                    </YTableTd>

                    <!-- Осталось собрать -->
                    <YTableTd
                      v-if="inx === 0"
                      class="center"
                      data-testid="ComplectKit-TableCell-RemainingToAssemble"
                      :rowspan="kitsLength(ass) + 1"
                    >
                      {{ needCollect(ass) }}
                    </YTableTd>

                    <!-- На складе -->
                    <YTableTd
                      v-if="inx === 0"
                      class="center"
                      data-testid="ComplectKit-TableCell-InStock"
                      :rowspan="kitsLength(ass) + 1"
                    >
                      {{ collectedInSclad(ass) }}
                    </YTableTd>

                    <!-- Передано на сборку -->
                    <YTableTd
                      v-if="inx === 0"
                      class="center"
                      data-testid="ComplectKit-TableCell-TransferredToAssembly"
                      :rowspan="kitsLength(ass) + 1"
                    >
                      {{ ass.submitted }}
                    </YTableTd>

                    <!-- Осталось передать -->
                    <YTableTd
                      v-if="inx === 0"
                      class="center"
                      data-testid="ComplectKit-TableCell-RemainingToTransfer"
                      :rowspan="kitsLength(ass) + 1"
                    >
                      {{ leftSubmitted(ass) }}
                    </YTableTd>
                  </YTableRow>
                </template>
              </template>
            </YTable>
          </div>
        </div>
        <div v-if="state.hasAcess" class="action-buttons">
          <YButton
            v-if="routerAssemblyId()"
            data-testid="ComplectKit-Button-ShowAllKits"
          >
            <router-link to="/complect_kit/0/null/null">
              Показать все наборы</router-link
            >
          </YButton>
          <YButton
            data-testid="ComplectKit-Button-Unassemble"
            :disabled="!state.selectedAssembly"
            @click="uncomplect"
          >
            Разкомплектовать
          </YButton>

          <YButton
            data-testid="ComplectKit-Button-TransferToAssembly"
            :disabled="!state.selectedAssembly"
            @click="start"
          >
            Передать на сборку
          </YButton>
        </div>
      </div>
      <ModalShipmentsToIzed
        v-if="state.shipmentKey"
        :id="state.idForSchipment"
        :key="state.shipmentKey"
        :acess="state.hasAcess"
        :data-testid="`ComplectKit-Modal-ShipmentsToProduct${state.idForSchipment}`"
        :type="state.typeForShipment"
      />
      <ModalDescription
        :data-testid="`ComplectKit-Modal-Description`"
        :open="state.showDescription"
        :parametrs="state.description"
        @unmount-close="state.showDescription = false"
      />
      <ModalCbed
        :id="state.parametrsCbed"
        :data-testid="`ComplectKit-Modal-Cbed${state.parametrsCbed}`"
        :open="state.isShowCbedModal"
        @unmount="unmountCloseModal"
      />
      <ModalProduct
        :id="state.parametrsProduct"
        :data-testid="`ComplectKit-Modal-Product${state.parametrsProduct}`"
        :open="state.isShowProductModal"
        @unmount="unmountCloseModal"
      />
      <ModalComplectKit
        :data-testid="`ComplectKit-Modal-ComplectKit${state.selectedAssembly?.id}`"
        :open="state.showComplectKitModal"
        :select-kit="state.selectedAssembly"
        @unmount="unmountComplect"
      />
      <ModalUsersList
        v-if="state.showModalUser"
        data-testid="ComplectKit-Modal-UsersList"
        :get-one="true"
        :open-modal="state.showModalUser"
        :users-list="[state.selectUserIndex]"
        @close="state.showModalUser = false"
        @unmount="unmount_user"
      />
      <ModalUncomplectKit
        :data-testid="`ComplectKit-Modal-UncomplectKit`"
        :open="state.showModalUncomplect"
        :select-kit="state.selectedAssembly"
        @unmount="unmountUncomplect"
      />
      <ModalListWaybillForStock
        :data-testid="`ComplectKit-Modal-WaybillListForStock${state.selectedAssembly?.id}`"
        :open="state.listWaybillOpen"
        :stock-id="state.selectedAssembly?.id"
        @unmount-close="handleCloseListModal"
      />
      <ModalComments
        :entity-id="state.selectedEntityId"
        :entity-type="ActionEntityTypes.ass"
        :open="Boolean(state.selectedEntityId)"
        @unmount-change-first-comment="handleUpdateComment"
        @unmount-close="unmountCloseModal"
      />
      <ModalConfirm
        v-if="!!state.banId"
        :open="!!state.banId"
        @unmount-close="state.banId = null"
        @unmount-confirm="banComplect"
      >
        <template #title>Архив</template>

        <template #default>
          Вы уверены, что хотите перенести позицию в архив?
        </template>
      </ModalConfirm>
      <Loader v-if="state.loader" data-testid="ComplectKit-Loader-Main" />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { AssemblyTypeIzdEnum } from '@/components/Sclad/interfaces/interfaces';
import { showMessage } from '@/utils/';
import { random } from 'lodash';
import {
  ActionEntityTypes,
  calculateEndDate,
  IzdType,
  ModelAssemble,
  ModelComment,
  ModelUser,
  moreMinusNum,
  openInNewTab
} from '@pksep/zod-shared';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import ModalComplectKit from '@/components/Sclad/Complect/ComplectKit/ModalComplectKit';
import ModalUncomplectKit from '@/components/Sclad/Complect/ComplectKit/ModalUncomplectKit';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalDescription from '@/UI/ModalDescription.vue';
import ModalUsersList from '@/components/Users/ModalListUser';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed';
import ModalListWaybillForStock from '@/components/Sclad/Complect/ModalListWaybillForStock';
import { handleScroll } from '@/utils/pagination';
import { useAssembleStore } from '@/stores/assemble';
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useUsersStore } from '@/stores/users';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import Chip from '@/UI/Chips/Chip.vue';
import FilterSelect from '@/UI/FilterSelect.vue';
import { useShipmentStore } from '@/stores/shipments';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import ModalComments from '@/UI/ModalComments.vue';
import TableImage from '@/UI/TableImage.vue';
import { getLocalDate, getLocalDateAndTime } from '@/utils/date/date-to-locale';

const usersStore = useUsersStore();
const assembleStore = useAssembleStore();
const shipmentsStore = useShipmentStore();
const authStore = useAuthStore();
const route = useRoute();
const router = useRouter();
const scrollRef = ref(null);

const state = reactive({
  currentPage: 0,
  isAssembleScroll: false,
  cbedsIds: [],
  shipmentId: null,
  productIds: [],
  isShowDeactivate: false,
  disactiveCount: 0,

  idForSchipment: null,
  typeForShipment: null,
  shipmentKey: null,
  loader: false,
  keyWhenModalGenerateFileOpen: random(1, 999),
  showModalUser: false,
  type_open: 'open',

  description: '',

  showDescription: false,
  parametrsCbed: null,
  isShowCbedModal: false,
  parametrsProduct: null,
  isShowProductModal: false,
  toProductionEntity: null,
  showComplectKitModal: false,
  selectUserIndex: 0,
  type_open_user: 'set_for_kits', // filter_responsible
  selectedAssembly: null,
  selectedAssemblyKit: null,
  banId: null,
  kolvo_uncomplit: 1,

  val_status: 'Собрано',
  searchStr: '',
  val_change_offset: 0,

  sortKitCount: 'all',

  responsible_user: null,
  showModalUncomplect: false,

  listWaybillOpen: false,
  getAssembles: computed(() => assembleStore.getAssembles),
  getUsers: computed(() => usersStore.getUsers),
  getAssemblesCount: computed(() => assembleStore.getAssemblesCount),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'completeSets', true)
  ),
  pathCDN: computed(() => PATH_TO_FILE_CDN),
  isShowShipments: false,
  listType: 'all',
  openPopover: {},
  openOrderFilter: false,
  selectedEntityId: null
});

const shipmentListRef = ref(null);

const unmountCloseModal = (): void => {
  state.isShowCbedModal = false;
  state.isShowProductModal = false;
  state.parametrsCbed = null;
  state.parametrsProduct = null;
  state.selectedEntityId = null;
};

const handleUpdateComment = (comment: ModelComment): void => {
  assembleStore.updateAssembleComment(comment, state.selectedEntityId);
};

watch(
  () => state.sortKitCount,
  async function (newValue, oldValue) {
    if (!state.sortKitCount) {
      state.sortKitCount = 'all';
    }
    if (newValue !== oldValue) {
      state.loader = true;
      assembleStore.clearAssemble();
      state.searchStr = '';
      state.currentPage = 0;
      state.cbedsIds = [];
      state.shipmentId = null;
      state.productIds = [];
      await updateData();
      state.loader = false;
    }
  }
);

watch(
  () => route.params.assembly_id,
  async function () {
    state.loader = true;
    assembleStore.clearAssemble();
    state.responsible_user = null;
    state.sortKitCount = 'all';
    state.searchStr = '';
    state.currentPage = 0;
    state.cbedsIds = [];
    state.shipmentId = null;
    state.productIds = [];
    await updateData();
    state.loader = false;
  }
);

const selectAssemblyKit = (kit): void => {
  state.selectedAssemblyKit = kit.actual_spetificatoin ? null : kit;
};

const handleOpenProfile = (id: number): void => {
  const route = router.resolve({
    name: 'profile',
    params: {
      id
    }
  });
  openInNewTab(route.fullPath);
};

const clearAssembleFilters = async () => {
  assembleStore.clearAssemble();
  state.responsible_user = null;
  state.sortKitCount = 'all';
  state.searchStr = '';
  state.shipmentId = null;
  state.currentPage = 0;
  state.isShowDeactivate = false;
  state.cbedsIds = [];
  state.productIds = [];
  await updateData();
  state.loader = false;
};

const toSetOrders = async (ids: number[]): Promise<void> => {
  state.loader = true;
  state.responsible_user = null;
  state.sortKitCount = 'all';
  state.searchStr = '';
  state.shipmentId = ids[0];
  if (state.shipmentId) {
    const shipment = await shipmentsStore.fetchAllIzdToShipments(
      state.shipmentId
    );
    state.shipmentId = shipment.id;
    state.cbedsIds = shipment.cbeds.map(c => c.id);
    state.productIds = [shipment.productId];
  } else {
    state.shipmentId = null;
    state.cbedsIds = [];
    state.productIds = [];
  }

  assembleStore.clearAssemble();
  state.currentPage = 0;
  await updateData();
  state.loader = false;
};

const unmountUncomplect = async (haveChange: boolean): Promise<void> => {
  state.selectedAssembly = null;
  state.showModalUncomplect = false;

  if (haveChange) {
    await clearAllKomplect();
  }
};

const unmountComplect = async (haveChange: boolean): Promise<void> => {
  state.selectedAssembly = null;
  state.showComplectKitModal = false;

  if (haveChange) {
    await clearAllKomplect();
  }
};

const handleCloseListModal = (): void => {
  state.listWaybillOpen = false;
};

const returnOffsetInx = (inx: number): number => {
  return inx + state.val_change_offset * 25 + 1;
};

const moreMinNull = (num: number): number => {
  return moreMinusNum(num);
};

const unmount_user = async (user: ModelUser): Promise<void> => {
  if (state.type_open_user === 'set_for_kits') {
    await assembleStore.fetchUpdateAssembleKitResponsible({
      id: state.getAssembles[state.selectUserIndex]?.kit?.id,
      userId: user?.id
    });
  }
  if (state.type_open_user === 'filter_responsible') {
    state.loader = true;
    assembleStore.clearAssemble();
    state.currentPage = 0;
    state.sortKitCount = 'all';
    state.searchStr = '';
    state.cbedsIds = [];
    state.shipmentId = null;
    state.productIds = [];
    state.responsible_user = user;
    await updateData();
    state.loader = false;
  }
  state.showModalUser = false;
};

const toProduction = (ass: ModelAssemble) => {
  if (state.selectedAssembly?.id === ass.id) {
    state.selectedAssembly = null;
  } else {
    state.selectedAssembly = {
      ...ass,
      assembly_kits: ass.assembly_kits.filter(
        assembleKit => assembleKit.actual_spetificatoin
      )
    };
  }
};

const showUserInitial = user_id => {
  if (!user_id) return 'Не выбран';
  for (const item of state.getUsers) {
    if (item.id == user_id) return item.login;
  }

  return 'Не выбран';
};

const start = () => {
  if (!state.selectedAssembly) return showMessage('', 'Выберите набор', 'i');

  const activeKits = state.selectedAssembly.assembly_kits.filter(
    assembleKit => assembleKit.actual_spetificatoin
  );
  if (activeKits.length) state.showComplectKitModal = true;
  else showMessage('', 'Невозможно отправить на сборку выбрнанный набор', 'w');
};

/**
 * set_for_kits - Для выбора исполнителя для набора, передается с индексом
 * filter_responsible - пользователь по которому будут отсортированы наборы
 */
const selectUser = (type_open = 'set_for_kits', inx = null) => {
  if (type_open === 'set_for_kits') state.selectUserIndex = inx;

  state.type_open_user = type_open;
  state.showModalUser = true;
};

const returnFirstDate = (ass, key: string): string => {
  return getLocalDate(ass?.shipment?.[key], '-');
};

const openDescription = (description: string) => {
  state.showDescription = true;
  state.description = description;
};

const showInformIzdel = ass => {
  const { cbed, type_izd } = ass;

  if (!cbed || !cbed.id)
    return showMessage('', 'Ошибка при открытии подробной информации', 'w');

  if (type_izd === IzdType.cbed) {
    state.parametrsCbed = cbed.id;
    state.isShowCbedModal = true;
  } else if (type_izd === IzdType.product) {
    state.parametrsProduct = cbed.id;
    state.isShowProductModal = true;
  }
};

const keySearch = async str => {
  state.loader = true;
  state.searchStr = str;
  state.currentPage = 0;
  state.sortKitCount = 'all';
  state.shipmentId = null;
  state.cbedsIds = [];
  state.productIds = [];
  state.responsible_user = null;
  assembleStore.clearAssemble();
  state.currentPage = 0;
  await updateData();
  state.loader = false;
};

const uncomplect = async () => {
  if (!state.selectedAssembly)
    return showMessage('', 'Выберите скомплектованный набор', 'w');
  const activeKits = state.selectedAssembly.assembly_kits.filter(
    assembleKit => assembleKit.actual_spetificatoin
  );
  if (activeKits.length) state.showModalUncomplect = true;
  else showMessage('', 'Невозможно раскомплектовать выбрнанный набор', 'w');
};

const banComplect = async () => {
  if (!state.banId)
    return showMessage('', 'Выберите неактивный скомплектованный набор', 'w');

  state.loader = true;
  await assembleStore.fetchAssemblyKitBan(state.banId);
  await keySearch('');
  state.disactiveCount = await assembleStore.fetchСountDisactiveKits('all');
  state.loader = false;
};

const routerAssemblyId = () => {
  return Number(route.params.assemblyId);
};

const updateData = async () => {
  state.selectedAssembly = null;
  state.loader = true;

  await assembleStore.fetchGetAssembleKit({
    currentPage: state.currentPage,
    offset: 0,
    status: state.val_status,
    childId: Number(route.params?.childId)
      ? Number(route.params?.childId)
      : null,
    childType: route.params?.childType || null,
    searchStr: state.searchStr,
    shipmentId: state.shipmentId,
    sortKitCount: state.sortKitCount,
    responsibleId: state.responsible_user?.id,
    assemblyId: routerAssemblyId(),
    cbedsIds: state.cbedsIds,
    productIds: state.productIds,
    isShowDeactivate: state.isShowDeactivate
  });

  state.loader = false;
};

const needCollect = ({ collected, kolvo_shipments, kolvo_create }): number =>
  moreMinusNum(kolvo_shipments - kolvo_create - collected);

const collectedInSclad = ({ collected, submitted }): number =>
  moreMinusNum(collected - submitted);

const leftSubmitted = ({ submitted, collected }): number =>
  moreMinusNum(collected - submitted);

const kitsLength = ass => ass.assembly_kits?.length || 0;

const numShipmentsKit = ({ shipments }) => {
  if (!shipments?.length) return '-';
  return shipments.map(el => el.number_order).join(', ');
};

const openListWaybillForStock = (assembly: ModelAssemble) => {
  state.selectedAssembly = {
    ...assembly,
    assembly_kits: assembly.assembly_kits.filter(
      assembleKit => assembleKit.actual_spetificatoin
    )
  };
  state.listWaybillOpen = true;
};

const paginationAssembleFetch = async () => {
  if (state.getAssembles?.length) {
    state.currentPage++;
    const res = await updateData();
    return res;
  }
};

const callPaginationAssmeble = (event: Event) => {
  handleScroll({
    event,
    fetchFunction: paginationAssembleFetch,
    itemsCount: state.getAssemblesCount,
    itemsLength: state.getAssembles.length,
    state: state,
    scrollElement: '.scroll-wrapper__slot'
  });
};

const clearAllKomplect = async () => {
  state.loader = true;
  state.searchStr = '';
  assembleStore.clearAssemble();
  state.currentPage = 0;
  state.isShowDeactivate = false;
  await updateData();

  state.loader = false;
};

const cleanSelectedShipments = async (): Promise<void> => {
  await shipmentListRef.value?.clearFilter();
  await clearAllKomplect();
  await clearAssembleFilters();
};

const showDesactiveKits = async (): Promise<void> => {
  state.loader = true;
  state.searchStr = '';
  assembleStore.clearAssemble();
  state.currentPage = 0;
  state.isShowDeactivate = true;
  await updateData();
  state.loader = false;
};

const openPopover = (id: number): void => {
  if (!state.openPopover[id]) {
    state.openPopover = {};
  }
  state.openPopover[id] = !state.openPopover[id];
};

const closePopover = (id: number): void => {
  state.openPopover[id] = false;
};

const handleSelectEntityId = (id: number): void => {
  state.selectedEntityId = id;
};

onMounted(async () => {
  state.loader = true;
  state.disactiveCount = await assembleStore.fetchСountDisactiveKits('all');

  assembleStore.clearAssemble();
  state.currentPage = 0;
  await updateData();

  await usersStore.getAllUsers({
    light: true,
    checkedCache: false,
    includeRole: false
  });

  state.loader = false;
  scrollRef.value = document.querySelector('.table-scroll__listener');
});
</script>
<style scoped>
.red_back {
  background-color: var(--ban-color);
}

#operation > p {
  font-size: small;
  font-weight: bold;
  margin: 0;
}

.complect-kit__area {
  display: grid;
  gap: 15px 10px;
  width: 100%;
  grid-template-columns: 382px auto;
  grid-template-rows: 44px auto;

  grid-template-areas:
    'order filter'
    'table table'
    'footer footer';
}

.complect-kit:has(.order-filter_open) .complect-kit__area {
  grid-template-areas:
    'order filter'
    'order table'
    'footer footer';
}

.complect-kit__filters {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  grid-area: filter;
}

.filter-resp-body span {
  padding-left: 20px;
}

.filter-resp > img {
  margin-left: 5px;
}

.complect-kit__content {
  overflow: auto;
  height: calc(100vh - 274px);
  background-color: var(--white);
  padding: 10px;
  border-radius: 10px;
  grid-area: table;
}

.complect-kit__order-filter {
  width: 383px;
  overflow: hidden;
  padding-block: 9px;
  --order-filter-table-height: calc(100vh - 290px);

  grid-area: order;
}

.complect-table {
  max-height: calc(100vh - 345px);

  & th {
    line-height: 18px;
    height: 30px;
  }

  & td {
    width: 100px;
    word-break: break-word;
  }

  & .td-flex {
    margin-left: 22px;
    display: flex;
    gap: 10px;

    & > div {
      margin: 0;
    }
  }

  & .icon-yui-kit.red5 {
    color: var(--color, var(--error-color));
  }
}

.complect-table__search {
  max-width: 590px;
  height: 40px !important;
}

.action-buttons {
  display: flex;
  height: 40px;
  justify-content: end;
  gap: 10px;

  grid-area: footer;

  & button {
    min-height: 40px;
  }
}

.border-left {
  border-left: 0.5px solid var(--border-color) !important;
}

:deep(.filter-yui-kit__select-wrapper) {
  width: 237px !important;
}

.complect-kit__image {
  --width: 86px;
  --height: 86px;
}

.comment-content {
  max-height: 85px;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
