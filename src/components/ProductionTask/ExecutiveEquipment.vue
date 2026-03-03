<template>
  <YTable class="executive-table" :data-testid>
    <template #colspan>
      <!-- drag -->
      <col
        style="width: 50px"
        :data-testid="`${dataTestid}-Table-ColumnDrag`"
      />

      <!-- popover -->
      <col
        style="width: 28px"
        :data-testid="`${dataTestid}-Table-ColumnPopover`"
      />

      <!-- № -->
      <col
        style="width: 68px"
        :data-testid="`${dataTestid}-Table-ColumnNumber`"
      />

      <!-- № ПЗ -->
      <col
        style="width: 90px"
        :data-testid="`${dataTestid}-Table-ColumnNumberPZ`"
      />

      <!-- Оборудование -->
      <col
        style="width: 140px"
        :data-testid="`${dataTestid}-Table-Equipment`"
      />

      <!-- Дата выполнения -->
      <col
        style="width: 110px"
        :data-testid="`${dataTestid}-Table-ColumnDate`"
      />

      <!-- Описание -->
      <col
        style="width: 150px"
        :data-testid="`${dataTestid}-Table-ColumnDescription`"
      />

      <!-- Создать отметку -->
      <col
        style="width: 80px"
        :data-testid="`${dataTestid}-Table-ColumnCreateMark`"
      />

      <!-- тип -->
      <col
        style="width: 60px"
        :data-testid="`${dataTestid}-Table-ColumnType`"
      />

      <!-- Изображение -->
      <col
        style="width: 140px"
        :data-testid="`${dataTestid}-Table-ColumnImage`"
      />

      <!-- Обозначение -->
      <col
        style="width: 140px"
        :data-testid="`${dataTestid}-Table-ColumnDesignation`"
      />

      <!-- Наименование -->
      <col
        style="width: 200px"
        :data-testid="`${dataTestid}-Table-ColumnName`"
      />

      <!-- Начало работ по операции -->
      <col
        style="width: 100px"
        :data-testid="`${dataTestid}-Table-ColumnTime`"
      />

      <!-- Дата требуемой готовности на операцию -->
      <col
        style="width: 110px"
        :data-testid="`${dataTestid}-Table-ColumnStartTime`"
      />

      <!-- Дата планируемой готовности на операцию -->
      <col
        style="width: 120px"
        :data-testid="`${dataTestid}-Table-ColumnReadyTime`"
      />

      <!-- Расчетное время выполнения -->
      <col
        style="width: 150px"
        :data-testid="`${dataTestid}-Table-ColumnCalculateDate`"
      />

      <!-- Кол-во заказанное по ПЗ -->
      <col
        style="width: 120px"
        :data-testid="`${dataTestid}-Table-ColumnQuantity`"
      />

      <!-- Осталось сделать -->
      <col
        style="width: 100px"
        :data-testid="`${dataTestid}-Table-ColumnQuantityLeft`"
      />

      <!-- Время на изготовление ч/мин  -->
      <col
        style="width: 140px"
        :data-testid="`${dataTestid}-Table-ColumnTimePerMinute`"
      />

      <!-- Операции -->
      <col
        style="width: 100px"
        :data-testid="`${dataTestid}-Table-ColumnOperations`"
      />

      <!-- Предыдущая операция -->
      <col
        style="width: 150px"
        :data-testid="`${dataTestid}-Table-ColumnPreviousOperation`"
      />

      <!-- Текущая операция -->
      <col
        style="width: 130px"
        :data-testid="`${dataTestid}-Table-ColumnCurrentOperation`"
      />

      <!-- Следующая операция -->
      <col
        style="width: 130px"
        :data-testid="`${dataTestid}-Table-ColumnNextOperation`"
      />

      <!-- Дата исполнения -->
      <col
        style="width: 110px"
        :data-testid="`${dataTestid}-Table-ColumnExecutorDate`"
      />

      <!-- Время ч/мин -->
      <col
        style="width: 130px"
        :data-testid="`${dataTestid}-Table-ColumnTimePerMinute`"
      />

      <!-- Кол-во, собрано -->
      <col
        style="width: 100px"
        :data-testid="`${dataTestid}-Table-ColumnQuantity`"
      />
    </template>

    <template #head>
      <YHeadTableRow
        class="executive-table__head-row"
        :data-testid="`${dataTestid}-HeadRow1`"
      >
        <YTableTh
          class="executive-table__th executive-table__th_drag"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow1-ThNumber`"
        />

        <YTableTh
          class="executive-table__th executive-table__th_popover"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow1-ThPopover`"
        />

        <YTableTh
          class="executive-table__th executive-table__th_number"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow1-ThNumber`"
        >
          №
        </YTableTh>

        <YTableTh
          class="executive-table__th executive-table__th_pt"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow1-ThNumber`"
        >
          № ПЗ
        </YTableTh>

        <YTableTh
          class="executive-table__th executive-table__th_equipment"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow1-ThEquipment`"
        >
          Оборудование
        </YTableTh>

        <YTableTh
          class="executive-table__th executive-table__th_date-execute"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow1-ThNumber`"
        >
          Дата выполнения
        </YTableTh>

        <YTableTh
          class="executive-table__th executive-table__th_description"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow1-ThNumber`"
        >
          Описание
        </YTableTh>

        <YTableTh
          id="executive-table__th_mark"
          class="executive-table__th executive-table__th_mark"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow1-ThMark`"
        >
          Создать отметку
        </YTableTh>

        <YTableTh
          class="executive-table__th executive-table__th_type"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow1-ThType`"
        >
          Тип
        </YTableTh>

        <YTableTh
          class="executive-table__th executive-table__th_image"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow1-ThImage`"
        >
          Изображение
        </YTableTh>

        <YTableTh
          class="executive-table__th executive-table__th_designation"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow1-ThDesignation`"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="executive-table__th executive-table__th_name"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow1-ThName`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="executive-table__th executive-table__th_startTime"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow1-ThRequiredTime`"
        >
          Начало работ по операции
        </YTableTh>

        <YTableTh
          class="executive-table__th executive-table__th_required-time"
          rowspan="2"
        >
          Дата Требуемой готовности на операцию
        </YTableTh>

        <YTableTh
          class="executive-table__th executive-table__th_calculated-date"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow1-ThCalculatedDate`"
        >
          Дата планируемой готовности на операцию
        </YTableTh>

        <YTableTh
          class="executive-table__th executive-table__th_date-shipment"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow1-ThDateShipment`"
        >
          Расчетное время выполнения ч/мин
        </YTableTh>

        <YTableTh
          class="executive-table__th executive-table__th_count-by-production-task"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow1-ThCountByProductionTask`"
        >
          Кол-во заказанное по ПЗ
        </YTableTh>

        <YTableTh
          class="executive-table__th executive-table__th_remaining"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow1-ThRemaining`"
        >
          Осталось сделать
        </YTableTh>

        <YTableTh
          class="executive-table__th executive-table__th_time-to-prepare"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow1-ThTimeToPrepare`"
        >
          Время на изготовление ч/мин
        </YTableTh>

        <YTableTh
          class="executive-table__th executive-table__th_operation"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow1-ThOperation`"
        >
          Операции
        </YTableTh>

        <YTableTh
          class="executive-table__th executive-table__th_prev-operation"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow1-ThPrevOperation`"
        >
          Предыдущая операция
        </YTableTh>

        <YTableTh
          class="executive-table__th executive-table__th_current-operation"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow1-ThCurrentOperation`"
        >
          Текущая операция
        </YTableTh>

        <YTableTh
          class="executive-table__th executive-table__th_next-operation"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow1-ThNextOperation`"
        >
          Следующая операция
        </YTableTh>

        <YTableTh
          class="executive-table__th executive-table__th_mark-of-completion"
          colspan="3"
          :data-testid="`${dataTestid}-HeadRow1-ThMarkOfCompletion`"
        >
          Отметки о выполнении
        </YTableTh>
      </YHeadTableRow>

      <YHeadTableRow
        class="executive-table__head-row"
        :data-testid="`${dataTestid}-HeadRow2`"
      >
        <YTableTh
          class="executive-table__th executive-table__th_date-execution"
          :data-testid="`${dataTestid}-HeadRow2-ThDateExecute`"
        >
          Дата исполнения
        </YTableTh>

        <YTableTh
          class="executive-table__th executive-table__th_time-execution"
          :data-testid="`${dataTestid}-HeadRow2-ThTimeExecute`"
        >
          Время ч/мин
        </YTableTh>

        <YTableTh
          class="executive-table__th executive-table__th_count-complited"
          :data-testid="`${dataTestid}-HeadRow2-ThCountComplited`"
        >
          Кол-во, собрано
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body-group>
      <draggableComponent
        v-model="state.positions"
        class="executive-table__body"
        group="tasks"
        handle=".drag-handle_active"
        item-key="operationPosId"
        tag="tbody"
        @change="handleChangeOrder"
      >
        <template #item="{ element: item, index: idx }">
          <YTableRow
            class="executive-table__row"
            :data-testid="`${dataTestid}-Row${item.id}`"
          >
            <!-- drag -->
            <YTableTd
              class="executive-table__td drag-handle"
              :class="{
                'drag-handle_active': item.type === IzdType.detal
              }"
              :data-testid="`${dataTestid}-Tbody-Row${idx}-TdDrag`"
            >
              <div
                class="center_block"
                style="height: 100%"
                :data-testid="`${dataTestid}-Tbody-Row${idx}-TdDrag-Div`"
              >
                <YIcon
                  name="move"
                  :data-testid="`${dataTestid}-Tbody-Row${idx}-TdDrag-Div-IconMove`"
                />
              </div>
            </YTableTd>

            <!-- Popopover -->
            <YTableTd
              class="executive-table__td center"
              :data-testid="`${dataTestid}-Row${item.id}-Popover`"
              @click.stop="togglePopover(item.id)"
            >
              <div
                class="executive-table__wrapper"
                :data-testid="`${dataTestid}-Row${item.id}-Popover-Wrapper`"
              >
                <YPopover
                  class="executive-table__popover"
                  :data-testid="`${dataTestid}-Row${item.id}-Popover-Wrapper`"
                  :is-show="statePopover.popoverOpen[item.id]"
                  :options="[
                    {
                      value: 'Список заказов',
                      function: () => {
                        openShipmentsModal(item);
                      }
                    }
                  ]"
                  @click.stop="togglePopover(item.id)"
                  @close="closePopover"
                />
              </div>
            </YTableTd>

            <!-- № -->
            <YTableTd
              class="executive-table__td center"
              :data-testid="`${dataTestid}-Row${item.id}-Number`"
            >
              {{ idx + 1 }}
            </YTableTd>

            <!-- № ПЗ -->
            <YTableTd
              class="executive-table__td center"
              :data-testid="`${dataTestid}-Row${item.id}-Number`"
            >
              {{ item.productionTaskId }}
            </YTableTd>

            <!-- Оборудование -->
            <YTableTd
              class="executive-table__td center"
              :data-testid="`${dataTestid}-Row${item.id}-Equipment`"
            >
              <YBaseFilter
                class="executive-table__equipment-filter"
                is-search
                is-use-anchor
                :options="
                  stateEquipment.optionsByTypeOperationId[
                    item.currentOperation.typeOperationId
                  ] || []
                "
                @change="
                  (id: string) => handleChangeExecuter(item.operationPosId, id)
                "
                @unmount-open.once="
                  handleLoadOptionsEquipment(
                    item.currentOperation.typeOperationId
                  )
                "
                @unmount-pagination="
                  paginate(item.currentOperation.typeOperationId)
                "
              >
                <template #body="slotBodyProps">
                  <div
                    v-if="item.executerEntity"
                    class="executive-table__executer-wrapper"
                  >
                    <div
                      class="executive-table__executer link"
                      @click="handleClickOnExecuter(item)"
                    >
                      {{ item?.executerEntity?.label }}
                    </div>

                    <YButton
                      class="executive-table__executer-button"
                      size="little"
                      type="secondary"
                      @click="
                        () => {
                          handleResetExecuter(item.operationPosId);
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
            <YTableTd
              class="executive-table__td center"
              :data-testid="`${dataTestid}-Row${item.id}-Number`"
            >
              {{ item.dateExecution }}
            </YTableTd>

            <!-- Описание -->
            <YTableTd
              class="executive-table__td"
              :data-testid="`${dataTestid}-Row${item.id}-Number`"
            >
              {{ item.positionDescription }}
            </YTableTd>

            <!-- Создать отметку -->
            <YTableTd
              id="executive-table__td_mark"
              class="executive-table__td"
              :data-testid="`${dataTestid}-Row${item.id}-CreateMark`"
            >
              <div
                class="executive-table__wrapper"
                :data-testid="`${dataTestid}-Row${item.id}-CreateMark-Wrapper`"
              >
                <YButton
                  class="executive-table__button"
                  type="ghost"
                  :data-testid="`${dataTestid}-Row${item.id}-CreateMark-Button`"
                  @click="handleClickCreateMark(item)"
                >
                  <YIcon
                    class="executive-table__icon"
                    height="16"
                    name="open-document"
                    width="16"
                    :data-testid="`${dataTestid}-Row${item.id}-CreateMark-Button-Icon`"
                  />
                </YButton>
              </div>
            </YTableTd>

            <!-- Тип -->
            <YTableTd
              class="executive-table__td"
              :data-testid="`${dataTestid}-Row${item.id}-Type`"
            >
              <div
                class="executive-table__wrapper"
                :data-testid="`${dataTestid}-Row${item.id}-Type-Wrapper`"
              >
                <YBadges
                  class="executive-table__badges"
                  type="contrast-blue"
                  disabled
                  :data-testid="`${dataTestid}-Row${item.id}-Type-Badges`"
                  :text="item.typeLabel"
                />
              </div>
            </YTableTd>

            <!-- Изображение -->
            <YTableTd
              class="executive-table__td"
              :data-testid="`${dataTestid}-Row${item.id}-Image`"
            >
              <div
                class="executive-table__wrapper"
                :data-testid="`${dataTestid}-Row${item.id}-Image-Wrapper`"
              >
                <TableImage
                  class="executive-table__table-image"
                  :ava-alt="item.name"
                  :ava-path="item.image"
                  :data-testid="`${dataTestid}-Row${item.id}-Image-TableImage`"
                />
              </div>
            </YTableTd>

            <!-- Обозначение -->
            <YTableTd
              class="executive-table__td"
              :data-testid="`${dataTestid}-Row${item.id}-Designation`"
            >
              {{ item.designation }}
            </YTableTd>

            <!-- Наименование -->
            <YTableTd
              class="executive-table__td link"
              :data-testid="`${dataTestid}-Row${item.id}-Name`"
              @click.stop="handleClickName(item)"
            >
              <TableNameCell
                :attention="item.attention"
                :data-testid="`${dataTestid}-Row${item.id}-Name-TableNameCell`"
                :description="item?.description"
                :discontinued="item.discontinued"
              >
                {{ item.name }}
              </TableNameCell>
            </YTableTd>

            <!-- Начало работ по операции -->
            <YTableTd
              class="executive-table__td center"
              :data-testid="`${dataTestid}-Row${item.id}-RequiredTime`"
            >
              {{ item?.startTime || '-' }}
            </YTableTd>

            <!-- Дата Требуемой готовности на операцию -->
            <YTableTd
              class="executive-table__td center"
              :data-testid="`${dataTestid}-Row${item.id}-DateShipment`"
            >
              {{
                item.requiredTime
                  ? getLocalDateAndTime(item.requiredTime, true)
                  : '-'
              }}
            </YTableTd>

            <!-- Дата планируемой готовности на операцию -->
            <YTableTd
              class="executive-table__td center"
              :class="{
                'executive-table__td_danger':
                  item.requiredTime && item.calculatedTime
                    ? new Date(item.requiredTime) <
                      new Date(item.calculatedTime)
                    : false
              }"
            >
              {{
                item.calculatedTime
                  ? getLocalDateAndTime(item.calculatedTime, true)
                  : '-'
              }}
            </YTableTd>

            <!-- Расчетное время выполнения ч/мин -->
            <YTableTd
              class="executive-table__td center"
              :data-testid="`${dataTestid}-Row${item.id}-DateShipment`"
            >
              {{ item.dateShipment }}
            </YTableTd>

            <!-- Кол-во заказанное по ПЗ -->
            <YTableTd
              class="executive-table__td center"
              :data-testid="`${dataTestid}-Row${item.id}-CountByProductionTask`"
            >
              {{ item.countByProductionTask }}
            </YTableTd>

            <!-- Осталось сделать -->
            <YTableTd
              class="executive-table__td center"
              :data-testid="`${dataTestid}-Row${item.id}-Remaining`"
            >
              {{ item.remaining }}</YTableTd
            >

            <!-- Время на изготовление ч/мин -->
            <YTableTd
              class="executive-table__td center"
              :data-testid="`${dataTestid}-Row${item.id}-TimeToPrepare`"
            >
              {{ item.timeToPrepare }}
            </YTableTd>

            <!-- Операции -->
            <YTableTd
              class="executive-table__td center link"
              :data-testid="`${dataTestid}-Row${item.id}-Operation`"
              @click="handleClickOperation(item)"
            >
              {{ item.operation }}
            </YTableTd>

            <!-- Предыдущая операция -->
            <TableTdOperation
              class="executive-table__td"
              :count="item?.prevOperation?.total"
              :data-testid="`${dataTestid}-Row${item.id}-PrevOperation`"
              :finished-count="item?.prevOperation?.complited"
            >
              {{ item.prevOperation.name }}
            </TableTdOperation>

            <!-- Текущая операция -->
            <TableTdOperation
              class="executive-table__td"
              :count="item?.currentOperation?.total"
              :data-testid="`${dataTestid}-Row${item.id}-CurrentOperation`"
              :finished-count="item?.currentOperation?.complited"
            >
              {{ item.currentOperation.name }}
            </TableTdOperation>

            <!-- Следующая операция -->
            <TableTdOperation
              class="executive-table__td"
              :count="item?.nextOperation?.total"
              :data-testid="`${dataTestid}-Row${item.id}-NextOperation`"
              :finished-count="item?.nextOperation?.complited"
            >
              {{ item.nextOperation.name }}
            </TableTdOperation>

            <!-- marks -->
            <YTableTd
              class="executive-table__td center p-0"
              colspan="3"
              :data-testid="`${dataTestid}-Tbody-Row${item}-TdMarks`"
            >
              <div
                v-if="item.marks.length"
                class="marks"
                :data-testid="`${dataTestid}-Tbody-Row${item}-TdMarks-Div`"
              >
                <div
                  v-for="(mark, idx) in item.marks"
                  :key="idx"
                  :data-testid="`${dataTestid}-Tbody-Row${item}-TdMarks-Div-Mark${mark.id}`"
                  @click="handleClickMark(item, mark)"
                >
                  <div
                    class="center_block"
                    :data-testid="`${dataTestid}-Tbody-Row${item}-TdMarks-Div-Mark${mark.id}-DateExecute`"
                  >
                    {{ mark.dateExecution }}
                  </div>

                  <div
                    class="center_block"
                    :data-testid="`${dataTestid}-Tbody-Row${item}-TdMarks-Div-Mark${mark.id}-TimeExecute`"
                  >
                    {{ mark.timeExecution }}
                  </div>

                  <div
                    class="center_block"
                    :data-testid="`${dataTestid}-Tbody-Row${item}-TdMarks-Div-Mark${mark.id}-CountComplited`"
                  >
                    {{ mark.countComplited }}
                  </div>
                </div>
              </div>

              <div
                v-else
                class="marks"
                :data-testid="`${dataTestid}-Tbody-Row${item}-TdMarks-Div`"
              >
                <div
                  :data-testid="`${dataTestid}-Tbody-Row${item}-TdMarks-Div-Empty`"
                >
                  <div
                    class="center_block"
                    :data-testid="`${dataTestid}-Tbody-Row${item}-TdMarks-Div-Empty-DateExecute`"
                  >
                    -
                  </div>

                  <div
                    class="center_block"
                    :data-testid="`${dataTestid}-Tbody-Row${item}-TdMarks-Div-Empty-TimeExecute`"
                  >
                    -
                  </div>

                  <div
                    class="center_block"
                    :data-testid="`${dataTestid}-Tbody-Row${item}-TdMarks-Div-Empty-CountComplited`"
                  >
                    -
                  </div>
                </div>
              </div>
            </YTableTd>
          </YTableRow>
        </template>
      </draggableComponent>

      <YTableRow
        v-if="items.length"
        class="executive-table__row executive-table__row_result"
      >
        <YTableTd
          class="executive-table__td executive-table__td_bold"
          colspan="13"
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

        <YTableTd class="executive-table__td" colspan="8" />
      </YTableRow>

      <Teleport to="body">
        <ModalCbed
          :id="state.selectedId"
          :data-testid="`${dataTestid}-ModalCbed`"
          :open="state.isShowCbedModal"
          @unmount="unmountCloseModal"
        />

        <ModalShipmentsToIzed
          :id="state.selectedId"
          :data-testid="`${dataTestid}-ModalShipmentsToIzed`"
          :open="state.isShowOrdersModal"
          :type="state.selectedType"
          @unmount-close="unmountCloseModal"
        />

        <ModalInformation
          :id="state.selectedId"
          :data-testid="`${dataTestid}-ModalEquipment`"
          :open="state.isShowEquipmentModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalProduct
          :id="state.selectedId"
          :data-testid="`${dataTestid}-ModalProduct`"
          :open="state.isShowProductModal"
          @unmount="unmountCloseModal"
        />

        <ModalDetal
          :id="state.selectedId"
          :data-testid="`${dataTestid}-ModalDetal`"
          :open="state.isShowDetalModal"
          @unmount="unmountCloseModal"
        />

        <ModalOperationPathMetaloworking
          :data-testid="`${dataTestid}-ModalOperationPathMetaloworking`"
          :metaloworking-id="state.selectedId"
          :open="state.isShowMetalloworkingOperationModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalOperationPath
          :assemble-id="state.selectedId"
          :data-testid="`${dataTestid}-ModalOperationPath`"
          :open="state.isShowAssembleOperationModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalMark
          :id="state.selectedMarkItem?.id"
          :data-testid="`${dataTestid}-ModalMark`"
          :mark-id="state?.selectedMarkId"
          :open="state?.isShowMarkModal"
          :operation-id="state?.selectedMarkItem?.currentOperation?.id"
          :production-taks-id="state?.selectedMarkItem?.productionTaskId"
          :t-operation-id="
            state?.selectedMarkItem?.currentOperation?.typeOperationId
          "
          :type-izd="state?.selectedMarkItem?.productionOperationType"
          :update="isMarkModalUpdate"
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
  IExecutiveEquipmentEmit,
  IExecutiveMark,
  IExecutiveTableItem,
  IExecutiveTableProps
} from '@/components/ProductionTask/interface';
import ModalMark from '@/components/Sclad/ModalMark.vue';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';
import useEquipemntesFilter from '@/extensions/equipments/use-equipments-filter';
import usePopover from '@/extensions/popover/use-popover';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import TableTdOperation from '@/UI/Table/TableTdOperation.vue';
import TableImage from '@/UI/TableImage.vue';
import { showMessage } from '@/utils';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import { getTimeFromMinute } from '@/utils/time';
import { IzdType, ProductionOperationType } from '@pksep/zod-shared';
import { computed, reactive, watch } from 'vue';
import draggableComponent from 'vuedraggable';

defineOptions({
  name: 'ExecutiveTable'
});

const props = withDefaults(defineProps<IExecutiveTableProps>(), {
  isShowExtensionTime: false
});

const emit = defineEmits<IExecutiveEquipmentEmit>();

const {
  loadEquipmentForFilter,
  paginate,
  state: stateEquipment,
  getEquipmentById
} = useEquipemntesFilter();

const { closePopover, togglePopover, state: statePopover } = usePopover();

const isMarkModalUpdate = computed(() => Boolean(state.selectedMarkId));

const state = reactive<{
  selectedId: number | null;
  selectedType: IzdType | null;
  selectedMarkItem: IExecutiveTableItem | null;
  selectedMarkId: number | null;
  isShowCbedModal: boolean;
  isShowProductModal: boolean;
  isShowDetalModal: boolean;
  isShowMetalloworkingOperationModal: boolean;
  isShowAssembleOperationModal: boolean;
  isShowOrdersModal: boolean;
  isShowEquipmentModal: boolean;
  isShowMarkModal: boolean;
  oldPositions: IExecutiveTableItem[];
  positions: IExecutiveTableItem[];
}>({
  isShowCbedModal: false,
  isShowDetalModal: false,
  isShowProductModal: false,
  isShowMetalloworkingOperationModal: false,
  isShowAssembleOperationModal: false,
  isShowOrdersModal: false,
  isShowEquipmentModal: false,
  isShowMarkModal: false,
  selectedMarkItem: null,
  selectedMarkId: null,
  selectedId: null,
  selectedType: null,
  oldPositions: [],
  positions: []
});

const unmountCloseModal = (): void => {
  state.isShowCbedModal = false;
  state.isShowProductModal = false;
  state.isShowDetalModal = false;
  state.isShowMetalloworkingOperationModal = false;
  state.isShowAssembleOperationModal = false;
  state.isShowOrdersModal = false;
  state.isShowEquipmentModal = false;
  state.isShowMarkModal = false;
  state.selectedMarkItem = null;
  state.selectedMarkId = null;
  state.selectedId = null;
  state.selectedType = null;
};

const handleClickName = (item: IExecutiveTableItem): void => {
  state.selectedId = item.entityId;
  state.selectedType = item.type;
  switch (item.type) {
    case IzdType.cbed:
      state.isShowCbedModal = true;
      break;

    case IzdType.product:
      state.isShowProductModal = true;
      break;

    case IzdType.detal:
      state.isShowDetalModal = true;
      break;
  }
};

const init = (): void => {
  state.positions = JSON.parse(JSON.stringify(props.items));

  state.oldPositions = JSON.parse(JSON.stringify(props.items));
};

watch(
  () => props.items,
  () => {
    init();
  },
  {
    immediate: true
  }
);

const handleClickOperation = (item: IExecutiveTableItem): void => {
  state.selectedId = item.id;
  if (item.productionOperationType === ProductionOperationType.metalworking) {
    state.isShowMetalloworkingOperationModal = true;
  }

  if (item.productionOperationType === ProductionOperationType.assembly) {
    state.isShowAssembleOperationModal = true;
  }
};

const handleClickCreateMark = (item: IExecutiveTableItem): void => {
  state.selectedMarkItem = item;
  state.isShowMarkModal = true;
};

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

const handleClickMark = (
  item: IExecutiveTableItem,
  mark: IExecutiveMark
): void => {
  state.selectedMarkId = mark.id;
  handleClickCreateMark(item);
};

const handleChangeOrder = (val: {
  moved: { oldIndex: number; newIndex: number; element: IExecutiveTableItem };
}): void => {
  const newIdx = props.items[val.moved.newIndex].idxByCurrentEquipment;

  emit('unmount-change-idx', val.moved.element.operationPosId, newIdx);
};

const handleLoadOptionsEquipment = (typeOperationId: number): void => {
  if (
    !stateEquipment.optionsByTypeOperationId?.[typeOperationId] ||
    stateEquipment.optionsByTypeOperationId?.[typeOperationId]?.length === 0
  ) {
    loadEquipmentForFilter(typeOperationId);
  }
};

/**
 * Обрабатывает клик по исполнителю
 *
 * Открывает модально окно исполнителя (пользователя / оборудования)
 * @param position
 */
const handleClickOnExecuter = (position: IExecutiveTableItem): void => {
  if (!position.executerEntity) return;

  state.selectedId = position.executerEntity.id;

  if (position.executerType === ExecutiveTypeEnum.equipment) {
    state.isShowEquipmentModal = true;
  }
};

const openShipmentsModal = (item: IExecutiveTableItem): void => {
  state.selectedId = item.entityId;
  state.isShowOrdersModal = true;
  state.selectedType = item.type;
};

defineExpose({
  init
});
</script>

<style scoped>
.executive-table {
  color: var(--text-color);
}

.executive-table__head-row:nth-child(2) .executive-table__th:first-child {
  border-left: 0.5px solid var(--border-color);
}

th.executive-table__th {
  height: 30px;
  line-height: 100%;
  --th-horizontal-padding: 5px;
}

.executive-table .executive-table__head-row:nth-child(2) .executive-table__th {
  height: 50px;
  color: var(--primary-color);
}

.executive-table__head-row:first-child .executive-table__th {
  border-bottom: 0.5px solid var(--border-color);
}

.executive-table__head-row:first-child .executive-table__th:last-child {
  border-bottom: 0.5px solid transparent;
}
.executive-table__th_number {
  width: 68px;
}

.executive-table__th_mark {
  width: 80px;
}

.executive-table__th_type {
  width: 60px;
}

.executive-table__th_pt {
  width: 90px;
}

.executive-table__th_drag {
  width: 32px;
}

.executive-table__th_image,
.executive-table__th_designation,
.executive-table__th_time-to-prepare {
  width: 140px;
}

.executive-table__th_name {
  width: 410px;
}

.executive-table__th_date-shipment,
.executive-table__th_remaining,
.executive-table__th_operation,
.executive-table__th_count-complited,
.executive-table__th_startTime {
  width: 100px;
}

.executive-table__th_count-by-production-task,
.executive-table__th_calculated-date {
  width: 120px;
}

.executive-table__th_prev-operation {
  width: 150px;
}

.executive-table__th_current-operation,
.executive-table__th_next-operation,
.executive-table__th_time-execution {
  width: 130px;
}

.executive-table__th_mark-of-completion {
  width: 340px;
}

.executive-table__th_date-execution,
.executive-table__th_required-time {
  width: 110px;
}

.executive-table__row_mark .executive-table__td:first-child {
  border-left: 0.5px solid var(--border-color);
}

.executive-table__row_mark:nth-child(2) .executive-table__td {
  border-top: 0.5px solid transparent;
}

.executive-table__td {
  hyphens: auto;
  overflow-wrap: anywhere;
}

.executive-table__td_danger {
  color: var(--error-dark-color);
}

.executive-table__wrapper {
  display: flex;
  justify-content: center;
}

.executive-table__operation {
  text-align: center;
}

.executive-table__operation-count {
  font-weight: 700;
}

.executive-table__name-wrapper {
  display: flex;
  justify-content: space-between;
  gap: 5px;
}

.executive-table__icons {
  display: flex;
}
.executive-table__table-image {
  --width: 85px;
  --height: 76px;
}

button.executive-table__button {
  min-height: auto;
  display: flex;
  padding: 7px 8px;

  background-color: var(--background-light-color);
  color: var(--primary-color);
}

.executive-table__td .marks {
  display: grid;
  min-height: 126px;

  & > div {
    display: flex;
    height: 100%;
    &:last-child {
      & > div {
        border-bottom: none;
      }
    }

    & > div {
      border-right: 0.5px solid var(--border-color);
      border-bottom: 0.5px solid var(--border-color);
      &:nth-child(1) {
        width: 110px;
      }
      &:nth-child(2) {
        width: 130px;
      }
      &:nth-child(3) {
        width: 100px;
        border-right: none;
      }
    }
  }
}

.drag-handle {
  color: var(--border-color);
}

.drag-handle_active {
  color: var(--text-light-color);
}

.executive-table:has(.executive-table__row_result)
  .table-yui-kit__body
  .executive-table__row:last-child
  .executive-table__td {
  border-bottom: 0.5px solid transparent;
}

.executive-table__td_bold {
  font-weight: 700;
  font-size: 16px;
}

.executive-table__row_result {
  position: sticky;
  z-index: 1;
  bottom: 0;
  background-color: var(--white);
}

.executive-table__executer-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 5px;
}
.executive-table__executer-empty {
  display: flex;
  justify-content: center;
}
</style>
