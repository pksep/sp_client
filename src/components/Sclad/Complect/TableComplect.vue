<template>
  <YTable
    class="table-complect"
    :data-testid="`${props.dataTestid}`"
    @unmount-scroll="unmountScroll"
  >
    <template #head>
      <YHeadTableRow
        class="table-complect__head-row"
        :data-testid="`${props.dataTestid}-Thead-TableRow`"
      >
        <YTableTh
          class="table-complect__th table-complect__th_popover"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-Popover`"
        />

        <YTableTh
          class="table-complect__th table-complect__th_number"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-Number`"
        >
          №
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_number-pt"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-NumberPT`"
        >
          Номер ПЗ
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_image"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-Image`"
        >
          Изображение
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_designation"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-Designation`"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_name"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-Name`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_ordered"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-Ordered`"
        >
          Заказано
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_ordered-pt"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-OrderedPT`"
        >
          Заказано по ПЗ
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_date-urgency"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-StartTime`"
        >
          Начало работ
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_required-time"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-EstimateDate`"
        >
          Требуемое время готовности
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_estimate-date"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-EstimateDate`"
        >
          Расчётная дата изготовления
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_date-urgency"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-DateUrgency`"
        >
          Дата по срочности
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_date-shipment"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-DateShipment`"
        >
          Дата плановой отгрузки
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_operation"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-Operation`"
        >
          Операции
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_readness"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-Readness`"
        >
          Готово к комплектации
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_status"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-Status`"
        >
          Статус
        </YTableTh>

        <YTableTh
          v-if="props.type === IzdType.cbed"
          class="table-complect__th table-complect__th_deficit"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-Deficit`"
        >
          Дефициты
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_readness"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-Readness`"
        >
          Уровень готовности к комплектации
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_complited"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-Complited`"
        >
          Сделано, шт
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_remaining"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-Remaining`"
        >
          Осталось, шт
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_remaining-pt"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-RemainingPT`"
        >
          Осталось сделать по ПЗ
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_comment"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-Comment`"
        >
          Комментарии
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_popover"
          rowspan="2"
          :data-testid="`${props.dataTestid}-Thead-Popover`"
        />

        <YTableTh
          class="table-complect__th table-complect__th_kits"
          colspan="3"
          :data-testid="`${props.dataTestid}-Thead-Kits`"
        >
          Наборы
        </YTableTh>
      </YHeadTableRow>

      <YHeadTableRow
        class="table-complect__head-row table-complect__head-row_kits"
        :data-testid="`${props.dataTestid}-Thead-TableRow`"
      >
        <YTableTh
          class="table-complect__th table-complect__th_date-complite"
          :data-testid="`${props.dataTestid}-Thead-DateComplite`"
        >
          Дата исполнения
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_coun-complite"
          :data-testid="`${props.dataTestid}-Thead-CounComplite`"
        >
          Кол-во, собрано
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_executor"
          :data-testid="`${props.dataTestid}-Thead-Executor`"
        >
          Исполнитель
        </YTableTh>
      </YHeadTableRow>

      <YHeadTableRow
        class="table-complect__head-row"
        :data-testid="`${props.dataTestid}-Thead-TableRow`"
      >
        <YTableTh
          class="table-complect__th table-complect__th_search"
          :colspan="countCol"
          :data-testid="`${props.dataTestid}-Thead-Search`"
        >
          <YSearch
            class="table-complect__search"
            placeholder="Поиск по обозначению и наименованию"
            show-history
            :data-testid="`${props.dataTestid}-SearchInput`"
            @choosed="unmountSearch"
            @enter="unmountSearch"
          />
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <template
        v-for="(item, idx) in state.items"
        :key="`${item.productionTaskNumber}-${item.entityId}`"
      >
        <YTableRow
          class="table-complect__row table-complect__row_cbed"
          :data-testid="`${props.dataTestid}-TableRow${item.id}`"
          @dblclick="handleDoubleClick(item.id)"
        >
          <!-- Заказы, операции и др. -->
          <YTableTd
            class="table-complect__td"
            :data-testid="`${props.dataTestid}-TableRow${item.id}-Popover`"
            :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
            @click.stop="toggleShipmentPopover(`${item.id}-${idx}`, $event)"
            @dblclick.stop
          >
            <div
              class="table-complect__wrapper"
              :data-testid="`${props.dataTestid}-TableRow${item.id}-Popover-wrapper`"
            >
              <YPopover
                class="table-complect__popover"
                tooltip="Заказы и др."
                :data-testid="`${props.dataTestid}-TableRow${item.id}-Popover-wrapper-Popover`"
                :is-show="stateShipmentPopover.popoverOpen[`${item.id}-${idx}`]"
                :options="item.shipmentPopover"
                @click.stop="toggleShipmentPopover(`${item.id}-${idx}`, $event)"
                @close="closeShipmentPopover(`${item.id}-${idx}`)"
              />
            </div>
          </YTableTd>

          <!-- № -->
          <YTableTd
            class="table-complect__td center"
            :data-testid="`${props.dataTestid}-TableRow${item.id}-Number`"
            :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
          >
            {{ idx + 1 }}
          </YTableTd>

          <!-- Номер ПЗ -->
          <YTableTd
            class="table-complect__td center"
            :data-testid="`${props.dataTestid}-TableRow${item.id}-NumberPT`"
            :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
          >
            {{ item.productionTaskNumber }}
          </YTableTd>

          <!-- Изображение -->
          <YTableTd
            class="table-complect__td"
            :data-testid="`${props.dataTestid}-TableRow${item.id}-Image`"
            :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
          >
            <div
              class="table-complect__wrapper"
              :data-testid="`${props.dataTestid}-TableRow${item.id}-Image-wrapper`"
            >
              <BaseImage
                class="table-complect__image"
                :alt="item.name"
                :src="item.image"
              />
            </div>
          </YTableTd>

          <!-- Обозначение -->
          <YTableTd
            class="table-complect__td"
            :data-testid="`${props.dataTestid}-TableRow${item.id}-Designation`"
            :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
          >
            {{ item.designation || '-' }}
          </YTableTd>

          <!-- Наименование -->
          <YTableTd
            class="table-complect__td link"
            :data-testid="`${props.dataTestid}-TableRow${item.id}-Name`"
            :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
            @click.stop="handleClickName(item.entityId)"
            @dblclick.stop
          >
            <div class="table-complect__name-wrapper">
              {{ item.name }}

              <div class="table-complect__icons">
                <DiscontinuedIcon
                  v-if="item.discontinued"
                  class="parent-filter__table-td__name-discontuned"
                />

                <AlertTriangle
                  v-if="item?.attention"
                  :text="item?.description"
                />
              </div>
            </div>
          </YTableTd>

          <!-- Заказано -->
          <YTableTd
            class="table-complect__td center"
            :data-testid="`${props.dataTestid}-TableRow${item.id}-Ordred`"
            :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
          >
            {{ item.ordred }}
          </YTableTd>

          <!-- Заказано по ПЗ -->
          <YTableTd
            class="table-complect__td center"
            :data-testid="`${props.dataTestid}-TableRow${item.id}-OrdredPT`"
            :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
          >
            {{ item.orderedByProductionTask }}
          </YTableTd>

          <!-- Начало работ -->
          <YTableTd
            class="table-complect__td center"
            :data-testid="`${props.dataTestid}-TableRow${item.id}-DateUrgency`"
            :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
          >
            {{ getLocalDateAndTime(item.startTime, true) || '-' }}
          </YTableTd>

          <!-- Требуемое время готовности -->
          <YTableTd
            class="table-complect__td center"
            :data-testid="`${props.dataTestid}-TableRow${item.id}-EstimateDate`"
            :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
          >
            {{
              item.totalTime ? getLocalDateAndTime(item.totalTime, true) : '-'
            }}
          </YTableTd>

          <!-- Расчётная дата изготовления -->
          <YTableTd
            class="table-complect__td center"
            :class="[getAlertDateClass(item.requiredTime, item.totalTime)]"
            :data-testid="`${props.dataTestid}-TableRow${item.id}-EstimateDate`"
            :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
          >
            {{
              item.requiredTime
                ? getLocalDateAndTime(item.requiredTime, true)
                : '-'
            }}
          </YTableTd>

          <!-- Дата по срочности -->
          <YTableTd
            class="table-complect__td center"
            :data-testid="`${props.dataTestid}-TableRow${item.id}-DateUrgency`"
            :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
          >
            {{ item.dateUrgency }}
          </YTableTd>

          <!-- Дата плановой отгрузки -->
          <YTableTd
            class="table-complect__td center"
            :data-testid="`${props.dataTestid}-TableRow${item.id}-DataShipment`"
            :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
          >
            {{ item.dataShipment }}
          </YTableTd>

          <!-- Операции -->
          <YTableTd
            class="table-complect__td center link"
            :data-testid="`${props.dataTestid}-TableRow${item.id}-Operations`"
            :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
            @click="handleClickOperation(item.id)"
            @dblclick.stop
          >
            {{ item.operations }}
          </YTableTd>

          <!-- Готово к комплектации -->
          <YTableTd
            class="table-complect__td center"
            :data-testid="`${props.dataTestid}-TableRow${item.id}-DateUrgency`"
            :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
          >
            {{ item?.quantityToComplect }}
          </YTableTd>

          <!-- Статус -->
          <YTableTd
            class="table-complect__td center"
            :data-testid="`${props.dataTestid}-TableRow${item.id}-Status`"
            :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
          >
            <div
              class="table-complect__wrapper"
              :data-testid="`${props.dataTestid}-TableRow${item.id}-Status-wrapper`"
            >
              <div
                class="table-complect__percent-wrapper"
                :data-testid="`${props.dataTestid}-TableRow${item.id}-Status-wrapper-Percent`"
              >
                <YCircularProgress
                  class="table-complect__progress"
                  :data-testid="`${props.dataTestid}-TableRow${item.id}-Status-wrapper-Percent-Progress`"
                  :percent="item.status"
                />

                {{ item.status }}%
              </div>
            </div>
          </YTableTd>

          <!-- Дефициты -->
          <YTableTd
            v-if="props.type === IzdType.cbed"
            class="table-complect__td center"
            :data-testid="`${props.dataTestid}-TableRow${item.id}-Deficits`"
            :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
          >
            {{ item.deficits }}
          </YTableTd>

          <!-- Уровень готовности к комплектации -->
          <YTableTd
            class="table-complect__td center"
            :data-testid="`${props.dataTestid}-TableRow${item.id}-Readness`"
            :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
          >
            <div
              class="table-complect__wrapper"
              :data-testid="`${props.dataTestid}-TableRow${item.id}-Readness-wrapper`"
            >
              <div
                class="table-complect__percent-wrapper"
                :data-testid="`${props.dataTestid}-TableRow${item.id}-Readness-wrapper-Percent`"
              >
                <YCircularProgress
                  class="table-complect__progress"
                  :data-testid="`${props.dataTestid}-TableRow${item.id}-Readness-wrapper-Percent-Progress`"
                  :percent="item.readness"
                />

                {{ item.readness }}%
              </div>
            </div>
          </YTableTd>

          <!-- Сделано, шт -->
          <YTableTd
            class="table-complect__td center"
            :data-testid="`${props.dataTestid}-TableRow${item.id}-Complited`"
            :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
          >
            {{ item.complited }}
          </YTableTd>

          <!-- Осталось, шт -->
          <YTableTd
            class="table-complect__td center"
            :data-testid="`${props.dataTestid}-TableRow${item.id}-Left`"
            :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
          >
            {{ item.remaining }}
          </YTableTd>

          <!-- Осталось сделать по ПЗ -->
          <YTableTd
            class="table-complect__td center"
            :data-testid="`${props.dataTestid}-TableRow${item.id}-LeftPT`"
            :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
          >
            {{ item.remainingByProductionTask }}
          </YTableTd>

          <!-- Комментарии -->
          <YTableTd
            class="table-complect__td"
            :data-testid="`${props.dataTestid}-TableRow${item.id}-Comment`"
            :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
            @click="state.selectedCommentEntity = item"
          >
            <div
              v-html="item.comment?.content || '<p>Оставьте комментарий</p>'"
              class="comment-content link"
            />
          </YTableTd>
        </YTableRow>

        <!-- Наборы -->
        <template v-if="item.kits.length">
          <YTableRow
            v-for="(kit, idy) in item.kits"
            :key="idy"
            class="table-complect__row table-complect__row_kit"
            :class="{
              'table-complect__row_danger': !kit.isActualSpecification
            }"
            :data-testid="`${props.dataTestid}-TableRow${item.id}-Kit${kit.id}`"
          >
            <!-- Примечание и др. -->
            <YTableTd
              class="table-complect__td center"
              :data-testid="`${props.dataTestid}-TableRow${item.id}-Kit${kit.id}-Kit`"
              @click.stop="
                toggleKitPopover(`${item.id}-${kit.id}-${idx}`, $event)
              "
              @dblclick.stop
            >
              <div
                class="table-complect__wrapper"
                :data-testid="`${props.dataTestid}-TableRow${item.id}-Kit${kit.id}-Kit-wrapper`"
              >
                <YPopover
                  class="table-complect__popover"
                  position="top-right"
                  tooltip="Примечание и др."
                  :data-testid="`${props.dataTestid}-TableRow${item.id}-Kit${kit.id}-Kit-wrapper-Popover`"
                  :is-show="
                    stateKitPopover.popoverOpen[`${item.id}-${kit.id}-${idx}`]
                  "
                  :options="kit.kitPopover"
                  @click.stop="
                    toggleKitPopover(`${item.id}-${kit.id}-${idx}`, $event)
                  "
                  @close="closeKitPopover(`${item.id}-${kit.id}-${idx}`)"
                />
              </div>
            </YTableTd>

            <!-- Дата исполнения -->
            <YTableTd
              class="table-complect__td center"
              :data-testid="`${props.dataTestid}-TableRow${item.id}-Kit${kit.id}-DateExecute`"
            >
              {{ kit.dataExecute }}
            </YTableTd>

            <!-- Кол-во, собрано -->
            <YTableTd
              class="table-complect__td center"
              :data-testid="`${props.dataTestid}-TableRow${item.id}-Kit${kit.id}-Count`"
            >
              {{ kit.count }}
            </YTableTd>

            <!-- Исполнитель -->
            <YTableTd
              class="table-complect__td"
              :data-testid="`${props.dataTestid}-TableRow${item.id}-Kit${kit.id}-Executer`"
            >
              {{ kit.executer }}
            </YTableTd>
          </YTableRow>
        </template>

        <template v-else>
          <YTableRow
            class="table-complect__row table-complect__row_kit"
            :data-testid="`${props.dataTestid}-TableRow${item.id}-Kit`"
          >
            <YTableTd
              class="table-complect__td center"
              colspan="4"
              :data-testid="`${props.dataTestid}-TableRow${item.id}-Kit-empty`"
            >
              Нет собранных наборов
            </YTableTd>
          </YTableRow>
        </template>
      </template>

      <Teleport to="body">
        <ModalAddWaybill
          type-open="add"
          :assemblyId="state.selectedId"
          :data-testid="`TableComplect-ModalAddWaybill`"
          :open="state.isShowAddWaybill"
          @close="unmountCloseModal"
          @unmount-update-comment="handleUpdateComment"
        />

        <ModalCbed
          :id="state.selectedId"
          :data-testid="`${props.dataTestid}-ModalCbed${state.keyModal}`"
          :open="state.isShowCbed"
          @unmount="unmountCloseModal"
        />

        <ModalProduct
          :id="state.selectedId"
          :data-testid="`${props.dataTestid}-ModalProduct${state.keyModal}`"
          :open="state.isShowProduct"
          @unmount="unmountCloseModal"
        />

        <ModalShipmentsToIzed
          v-if="state.isShowOrders"
          :id="state.selectedId"
          :key="state.keyModal"
          :data-testid="`${props.dataTestid}-ModalShipmentsToIzed${state.keyModal}`"
          :type="PositionItemType[props.type]"
          @unmount-close="unmountCloseModal"
        />

        <ModalDescription
          :data-testid="`${props.dataTestid}-ModalDescription`"
          :open="state.isShowDescription"
          :parametrs="state.selectedDescription"
          @unmount-close="unmountCloseModal"
        />

        <ModalHistoryAction
          :data-testid="`${props.dataTestid}-ModalHistoryAction`"
          :entity-id="state.selectedId"
          :name="[]"
          :open="state.isShowHistory"
          :type="ActionEntityTypes.assembly_kit"
          @unmount-close="unmountCloseModal"
        />

        <ModalOperationPath
          :assembleId="state?.selectedId"
          :data-testid="`${props.dataTestid}-ModalOperationPath`"
          :open="state.isShowOperation"
          @unmount-close="unmountCloseModal"
        />
        <ModalDeficitForObjectNew
          :assemble-id="state.selectedId"
          :open="state.isShowDeficit"
          @unmount-close="unmountCloseModal"
        />

        <ModalComments
          :entity-id="state.selectedCommentEntity?.id || 0"
          :entity-type="ActionEntityTypes.ass"
          :open="Boolean(state.selectedCommentEntity)"
          @unmount-change-first-comment="handleUpdateComment"
          @unmount-close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import ModalOperationPath from '@/components/Assembly/ModalOperationPath.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalHistoryAction from '@/components/Editor/ModalHistoryAction.vue';
import {
  ITableComplectEmit,
  ITableComplectItem,
  ITableComplectItemWithAction,
  ITableComplectKitWithAction,
  ITableComplectNewProps
} from '@/components/Sclad/Complect/interfaces/interfaces';
import ModalAddWaybill from '@/components/Sclad/Complect/ModalAddWaybill.vue';
import ModalDeficitForObjectNew from '@/components/Sclad/Complect/ModalsDeficit/ModalDeficitForObject.vue';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';
import usePopover from '@/extensions/popover/use-popover';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import BaseImage from '@/UI/Files/BaseImage.vue';
import ModalDescription from '@/UI/ModalDescription.vue';
import {
  ActionEntityTypes,
  IzdType,
  ModelComment,
  PositionItemType
} from '@pksep/zod-shared';
import { computed, onMounted, reactive, watch } from 'vue';
import ModalComments from '@/UI/ModalComments.vue';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import getAlertDateClass from '@/utils/date/get-alert-date-class';

defineOptions({
  name: 'TableComplectNew'
});

const {
  closePopover: closeShipmentPopover,
  state: stateShipmentPopover,
  togglePopover: toggleShipmentPopover
} = usePopover();

const {
  closePopover: closeKitPopover,
  state: stateKitPopover,
  togglePopover: toggleKitPopover
} = usePopover();

const props = defineProps<ITableComplectNewProps>();
const emit = defineEmits<ITableComplectEmit>();

const selectedIds = computed(() =>
  state.items.filter(item => item.isSelecte).map(item => item.id)
);

const countCol = computed(() => (props.type === IzdType.cbed ? 25 : 24));

const state = reactive<{
  isShowCbed: boolean;
  isShowProduct: boolean;
  isShowOrders: boolean;
  isShowDescription: boolean;
  isShowHistory: boolean;
  isShowOperation: boolean;
  isShowDeficit: boolean;
  isShowAddWaybill: boolean;
  items: ITableComplectItemWithAction[];
  selectedId: number | null;
  selectedDescription: string;
  keyModal: number;
  selectedCommentEntity: any;
}>({
  isShowCbed: false,
  isShowProduct: false,
  isShowOrders: false,
  isShowDescription: false,
  isShowHistory: false,
  isShowOperation: false,
  isShowDeficit: false,
  isShowAddWaybill: false,
  selectedDescription: '',
  items: [],
  selectedId: null,
  keyModal: 0,
  selectedCommentEntity: null
});

const unmountScroll = (event: Event): void => emit('unmount-scroll', event);
const unmountSearch = (value: string): void => emit('unmount-search', value);

const unmountCloseModal = (): void => {
  state.isShowOperation = false;
  state.isShowCbed = false;
  state.isShowProduct = false;
  state.isShowOrders = false;
  state.isShowDescription = false;
  state.isShowHistory = false;
  state.isShowDeficit = false;
  state.isShowAddWaybill = false;
  state.selectedId = null;
  state.selectedCommentEntity = null;
};

const handleUpdateComment = (comment: ModelComment): void => {
  const id = state.selectedCommentEntity?.id || state.selectedId;
  const index = state.items.findIndex(item => item.id === id);

  if (index > -1) state.items[index].comment = comment;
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

const handleClickName = (id: number): void => {
  state.selectedId = id;
  state.keyModal++;
  switch (props.type) {
    case IzdType.cbed:
      state.isShowCbed = true;
      break;

    case IzdType.product:
      state.isShowProduct = true;
      break;
  }
};

const handleDoubleClick = (id: number): void => {
  state.selectedId = id;
  state.isShowAddWaybill = true;
};

const handleClickOperation = (id: number) => {
  state.selectedId = id;
  state.isShowOperation = true;
};

const getItemsWithAction = (
  item: ITableComplectItem
): ITableComplectItemWithAction => {
  const kits = item.kits;
  let kitWithAction: ITableComplectKitWithAction[] = [];
  if (kits)
    kitWithAction = kits.map(kit => ({
      ...kit,
      kitPopover: [
        {
          value: 'Примечание',
          function: () => {
            state.selectedDescription = kit.description || '';
            state.isShowDescription = true;
          }
        },

        {
          value: 'История изменения',
          function: () => {
            state.selectedId = kit.id;
            state.isShowHistory = true;
          }
        }
      ]
    }));

  return {
    ...item,
    isSelecte: false,
    shipmentPopover: [
      {
        value: 'Заказы',
        function: () => {
          state.keyModal++;
          state.isShowOrders = true;
          state.selectedId = item.entityId;
        }
      },

      {
        value: 'Дефициты',
        function: () => {
          state.isShowDeficit = true;
          state.selectedId = item.id;
        }
      }
    ],
    kits: kitWithAction
  };
};

const init = (): void => {
  const oldSelectedIds: number[] = JSON.parse(
    JSON.stringify(selectedIds.value)
  );

  state.items = props.items.map(item => getItemsWithAction(item));

  state.items.forEach(item => {
    item.isSelecte = oldSelectedIds.includes(item.id);
  });
};

onMounted(() => {
  init();
});
</script>

<style scoped>
.table-complect {
  min-height: 210px;
}

.table-complect__head-row:nth-child(2) > *:first-child {
  border-left: 0.5px solid var(--border-color);
}

.table-complect__head-row:nth-child(2) > * {
  height: 50px;
}

th.table-complect__th {
  line-height: 120%;
  --th-vertical-padding: 7px;
  --th-horizontal-padding: 5px;
}
.table-complect__th_checkbox {
  width: 50px;
}

.table-complect__th_popover {
  width: 28px;
}
.table-complect__th_number-pt {
  width: 70px;
}

.table-complect__th_number {
  width: 45px;
}

.table-complect__th_image,
.table-complect__th_designation {
  width: 140px;
}

.table-complect__th_name {
  width: 250px;
}

.table-complect__th_ordered,
.table-complect__th_date-urgency,
.table-complect__th_date-shipment,
.table-complect__th_ordered-pt,
.table-complect__th_required-time {
  width: 100px;
}

.table-complect__th_estimate-date {
  width: 120px;
}

.table-complect__th_operation,
.table-complect__th_remaining-pt {
  width: 95px;
}

.table-complect__th_status,
.table-complect__th_deficit,
.table-complect__th_complited,
.table-complect__th_remaining {
  width: 88px;
}

.table-complect__th_comment {
  width: 144px;
}

.table-complect__th_readness {
  width: 125px;
}

.table-complect .table-complect__th_search {
  --th-vertical-padding: 5px;
  --th-horizontal-padding: 5px;

  background-color: var(--white);
}

.table-complect__th_date-complite {
  width: 100px;
}

.table-complect__th_coun-complite {
  width: 90px;
}

.table-complect__th_executor {
  width: 150px;
}

.table-complect__th_kits {
  width: 340px;
}

.table-complect__wrapper {
  display: flex;
  justify-content: center;
}

.table-complect .table-complect__tooltip {
  width: initial;
}

.table-complect__search {
  max-width: 580px;
}

.table-complect__row_kit:nth-child(2) > * {
  border-top: none;
}

.table-complect__row_kit > *:first-child {
  border-left: 0.5px solid var(--border-color);
}

.table-complect__td {
  hyphens: auto;
  overflow-wrap: anywhere;
}

.table-complect__name-wrapper {
  display: flex;
  justify-content: space-between;
}

.table-complect__icons {
  display: flex;
}

.table-complect__percent-wrapper {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 6.5ch;
  gap: 5px;
}

.table-complect__image {
  width: 85px;
  height: 76px;
  border-radius: 5px;
}

.table-complect__row_danger > td {
  background-color: var(--ban-active-color);
  border-left: 0.5px solid var(--border-color);
  border-top: 0.5px solid var(--border-color);
}

.table-complect__row.table-complect__row_danger:last-child > * {
  border-bottom: 0.5px solid transparent;
}

.table-complect__head-row_kits {
  color: var(--primary-color);
}

.comment-content {
  max-height: 85px;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
