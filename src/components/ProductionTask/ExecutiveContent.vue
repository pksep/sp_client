<template>
  <div class="executive-content" :data-testid>
    <YTable class="executive-table" :data-testid="`${dataTestid}-Table`">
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
          style="width: 38px"
          :data-testid="`${dataTestid}-Table-ColumnNumber`"
        />

        <!-- № ПЗ -->
        <col
          style="width: 96px"
          :data-testid="`${dataTestid}-Table-ColumnNumberPZ`"
        />

        <!-- Исполнитель -->
        <col
          style="width: 140px"
          :data-testid="`${dataTestid}-Table-ColumnExecutor`"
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

        <!-- Время изг. дефицитных Д/СБ -->
        <col
          style="width: 150px"
          :data-testid="`${dataTestid}-Table-ColumnTime`"
        />

        <!-- Начало работ по операции -->
        <col
          style="width: 100px"
          :data-testid="`${dataTestid}-Table-ColumnStartTime`"
        />

        <!-- Дата требуемой готовности на операцию -->
        <col
          style="width: 110px"
          :data-testid="`${dataTestid}-Table-ColumnReadyTime`"
        />

        <!-- Дата планируемой готовности на операцию -->
        <col
          style="width: 120px"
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
          class="executive-table__head-row executive-table__head-row-1"
          :data-testid="`${dataTestid}-Table-HeadRow1`"
        >
          <YTableTh
            class="executive-table__th"
            rowspan="2"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThDrag`"
          />

          <YTableTh
            class="executive-table__th"
            rowspan="2"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThPopover`"
          />

          <YTableTh
            class="executive-table__th"
            rowspan="2"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThNumberPZ`"
          >
            №
          </YTableTh>

          <YTableTh
            class="executive-table__th"
            rowspan="2"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThDate`"
          >
            № ПЗ
          </YTableTh>

          <YTableTh
            class="executive-table__th"
            rowspan="2"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThExecutor`"
          >
            Исполнитель
          </YTableTh>

          <YTableTh
            class="executive-table__th"
            rowspan="2"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThDate`"
          >
            Дата выполнения
          </YTableTh>

          <YTableTh
            class="executive-table__th"
            rowspan="2"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThDescription`"
          >
            Описание
          </YTableTh>

          <YTableTh
            class="executive-table__th"
            rowspan="2"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThCreateMark`"
          >
            Создать отметку
          </YTableTh>

          <YTableTh
            class="executive-table__th"
            rowspan="2"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThType`"
          >
            Тип
          </YTableTh>

          <YTableTh
            class="executive-table__th"
            rowspan="2"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThImage`"
          >
            Изображение
          </YTableTh>

          <YTableTh
            class="executive-table__th"
            rowspan="2"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThDesignation`"
          >
            Обозначение
          </YTableTh>

          <YTableTh
            class="executive-table__th"
            rowspan="2"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThName`"
          >
            Наименование
          </YTableTh>

          <YTableTh
            class="executive-table__th"
            rowspan="2"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThTime`"
          >
            Время изг. дефицитных Д/СБ
          </YTableTh>

          <YTableTh
            class="executive-table__th"
            rowspan="2"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThTimeStart`"
          >
            Начало работ по операции
          </YTableTh>

          <YTableTh
            class="executive-table__th p-5"
            rowspan="2"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThTimeEnd`"
          >
            Дата требуемой готовности на операцию
          </YTableTh>

          <YTableTh
            class="executive-table__th"
            rowspan="2"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThCalculatedDate`"
          >
            Дата планируемой готовности на операцию
          </YTableTh>

          <YTableTh
            class="executive-table__th"
            rowspan="2"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThQuantity`"
          >
            Кол-во заказанное по ПЗ
          </YTableTh>

          <YTableTh
            class="executive-table__th"
            rowspan="2"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThRemaining`"
          >
            Осталось сделать
          </YTableTh>

          <YTableTh
            class="executive-table__th p-5"
            rowspan="2"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThTimeProduction`"
          >
            Время на изготовление ч/мин
          </YTableTh>

          <YTableTh
            class="executive-table__th"
            rowspan="2"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThOperations`"
          >
            Операции
          </YTableTh>

          <YTableTh
            class="executive-table__th"
            rowspan="2"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThPreviousOperation`"
          >
            Предыдущая операция
          </YTableTh>

          <YTableTh
            class="executive-table__th"
            rowspan="2"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThCurrentOperation`"
          >
            Текущая операция
          </YTableTh>

          <YTableTh
            class="executive-table__th"
            rowspan="2"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThNextOperation`"
          >
            Следующая операция
          </YTableTh>

          <YTableTh
            class="executive-table__th"
            colspan="3"
            :data-testid="`${dataTestid}-Table-HeadRow1-ThMarks`"
          >
            Отметки о выполнении
          </YTableTh>
        </YHeadTableRow>

        <YHeadTableRow
          class="executive-table__head-row executive-table__head-row-2"
          :data-testid="`${dataTestid}-Table-HeadRow2`"
        >
          <YTableTh
            class="executive-table__th"
            :data-testid="`${dataTestid}-Table-HeadRow2-ThDateExecute`"
          >
            Дата исполнения
          </YTableTh>

          <YTableTh
            class="executive-table__th"
            style="padding-inline: 40px"
            :data-testid="`${dataTestid}-Table-HeadRow2-ThTimeExecute`"
          >
            Время ч/мин
          </YTableTh>

          <YTableTh
            class="executive-table__th"
            :data-testid="`${dataTestid}-Table-HeadRow2-ThQuantity`"
          >
            Кол-во, собрано
          </YTableTh>
        </YHeadTableRow>
      </template>

      <template #body>
        <Draggable
          v-model="state.positions"
          class="table-yui-kit__body"
          group="positions"
          handle=".drag-handle_active"
          item-key="operationPositionId"
          style="display: contents"
          tag="tbody"
          :data-testid="`${dataTestid}-Tbody`"
          @change="handleChangeOrder"
        >
          <template #item="{ element: position, index: pIdx }">
            <YTableRow
              class="executive-table__row"
              :data-testid="`${dataTestid}-Tbody-Row${pIdx}`"
            >
              <!-- drag -->
              <YTableTd
                class="executive-table__td drag-handle"
                :class="{
                  'drag-handle_active':
                    position.type !== IzdType.detal &&
                    position?.currentOperation?.typeOperationId !== 26
                }"
                :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdDrag`"
              >
                <div
                  class="center_block"
                  style="height: 100%"
                  :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdDrag-Div`"
                >
                  <YIcon
                    name="move"
                    :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdDrag-Div-IconMove`"
                  />
                </div>
              </YTableTd>

              <!-- Popopover -->
              <YTableTd
                class="executive-table__td center"
                :data-testid="`${dataTestid}-Row${position.id}-Popover`"
                @click.stop="
                  togglePopover(position.operationPositionId, $event)
                "
              >
                <div
                  class="executive-table__wrapper"
                  :data-testid="`${dataTestid}-Row${position.id}-Popover-Wrapper`"
                >
                  <YPopover
                    class="executive-table__popover"
                    :data-testid="`${dataTestid}-Row${position.id}-Popover-Wrapper`"
                    :is-show="
                      statePopover.popoverOpen[position.operationPositionId]
                    "
                    :options="[
                      {
                        value: 'Список заказов',
                        function: () => {
                          openShipmentsModal(position);
                        }
                      }
                    ]"
                    @click.stop="
                      togglePopover(position.operationPositionId, $event)
                    "
                    @close="closePopover"
                  />
                </div>
              </YTableTd>

              <!-- № -->
              <YTableTd
                class="executive-table__td center"
                :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdNumber`"
              >
                {{ pIdx + 1 }}
              </YTableTd>

              <!-- № ПЗ -->
              <YTableTd
                class="executive-table__td center"
                :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdNumberTask`"
              >
                {{ position.numberTask }}
              </YTableTd>

              <!-- Исполнитель -->
              <YTableTd
                class="executive-table__td"
                :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdResponsible`"
              >
                <div
                  class="center_block"
                  :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdResponsible-Div`"
                >
                  <span
                    v-if="!!position.responsibleUser?.login"
                    class="link left"
                    :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdResponsible-Div-Login`"
                    @click="handleClickOnUser(position.responsibleUser?.id)"
                  >
                    {{ position.responsibleUser?.login }}
                  </span>

                  <YButton
                    v-else
                    class="select-button no-print"
                    size="small"
                    type="secondary"
                    :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdResponsible-Div-Choose`"
                    @click.stop="selectUser(position)"
                  >
                    Выбрать
                  </YButton>

                  <YButton
                    v-if="!!position.responsibleUser?.login"
                    class="reset-button no-print"
                    size="small"
                    type="secondary"
                    :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdResponsible-Div-Reset`"
                    @click.stop="selectUser(position)"
                  >
                    <YIcon height="18" name="reset" width="18" />
                  </YButton>
                </div>
              </YTableTd>

              <!-- Дата выполнения -->
              <YTableTd
                class="executive-table__td center"
                :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdDateExecute`"
              >
                {{ position.dateExecution }}
              </YTableTd>

              <!-- Описание -->
              <YTableTd
                class="executive-table__td"
                :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdDescription`"
              >
                {{ position.productionTaskDescription }}
              </YTableTd>

              <!-- Создать отметку -->
              <YTableTd
                id="executive-table__td_mark"
                class="executive-table__td"
                :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdMark`"
              >
                <div
                  class="center_block"
                  :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdMark-Div`"
                >
                  <YButton
                    class="executive-table__button"
                    type="ghost"
                    :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdMark-Div-Button`"
                    @click="handleClickCreateMark(position)"
                  >
                    <YIcon
                      class="executive-table__icon"
                      height="16"
                      name="open-document"
                      width="16"
                      :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdMark-Div-Button-Icon`"
                    />
                  </YButton>
                </div>
              </YTableTd>

              <!-- Тип -->
              <YTableTd
                class="executive-table__td"
                :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdType`"
              >
                <div
                  class="center_block"
                  :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdType-Div`"
                >
                  <YBadges
                    class="executive-table__badges"
                    type="contrast-blue"
                    disabled
                    :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdType-Div-Badges`"
                    :text="position.typeLabel"
                  />
                </div>
              </YTableTd>

              <!-- Изображение -->
              <YTableTd
                class="executive-table__td"
                :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdImage`"
              >
                <TableImage
                  class="executive-table__table-image"
                  :ava-alt="position.name"
                  :ava-path="position.image"
                  :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdImage-TableImage`"
                />
              </YTableTd>

              <!-- Обозначение -->
              <YTableTd
                class="executive-table__td"
                :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdDesignation`"
              >
                {{ position.designation }}
              </YTableTd>

              <!-- Наименование -->
              <YTableTd
                class="executive-table__td link"
                :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdName`"
                @click.stop="handleClickName(position)"
              >
                <TableNameCell
                  :attention="position.attention"
                  :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdName-TableNameCell`"
                  :description="position.description"
                  :discontinued="position.discontinued"
                >
                  {{ position.name }}
                </TableNameCell>
              </YTableTd>

              <!-- Время изг. дефицитных Д/СБ -->
              <YTableTd
                class="executive-table__td center"
                :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdTimeFabrication`"
              >
                {{ getTimeFromMinute(position.fabricationTime) }}
              </YTableTd>

              <!-- Начало работ по операции -->
              <YTableTd
                class="executive-table__td center"
                :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdStartTime`"
              >
                {{ position.startTime }}
              </YTableTd>

              <!-- Дата требуемой готовности на операцию -->
              <YTableTd
                class="executive-table__td center"
                :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdRequiredTime`"
              >
                {{
                  position.calculatedTime
                    ? getLocalDateAndTime(position.calculatedTime, true)
                    : '-'
                }}
              </YTableTd>

              <!-- Дата планируемой готовности на операцию -->
              <YTableTd
                class="executive-table__td center"
                :class="{
                  'executive-table__td_danger':
                    position.calculatedTime && position.requiredTime
                      ? new Date(position.calculatedTime) <
                        new Date(position.requiredTime)
                      : false
                }"
                :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdCalculatedTime`"
              >
                {{
                  position.requiredTime
                    ? getLocalDateAndTime(position.requiredTime, true)
                    : '-'
                }}
              </YTableTd>

              <!-- Кол-во заказанное по ПЗ -->
              <YTableTd
                class="executive-table__td center"
                :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdCountByProductionTask`"
              >
                {{ position?.countByProductionTask || '-' }}
              </YTableTd>

              <!-- Осталось сделать -->
              <YTableTd
                class="executive-table__td center"
                :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdRemaining`"
              >
                {{ position.remaining }}
              </YTableTd>

              <!-- Время на изготовление ч/мин -->
              <YTableTd
                class="executive-table__td center"
                :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdTimeFabricationMinute`"
              >
                {{ getTimeFromMinute(position.createTimeMax) }}
              </YTableTd>

              <!-- Операции -->
              <YTableTd
                class="executive-table__td center link"
                :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdOperation`"
                @click="handleClickOperation(position)"
              >
                {{ position.operation }}
              </YTableTd>

              <TableTdOperation
                class="executive-table__td executive-table__td-operation"
                :count="position.prevOperation?.total"
                :data-testid="`${dataTestid}-Tbody-Row${pIdx}-PrevOperation`"
                :finished-count="position.prevOperation?.complited"
              >
                {{ position.prevOperation.name }}
              </TableTdOperation>

              <TableTdOperation
                class="executive-table__td executive-table__td-operation"
                :count="position.currentOperation?.total"
                :data-testid="`${dataTestid}-Tbody-Row${pIdx}-CurrentOperation`"
                :finished-count="position.currentOperation?.complited"
              >
                {{ position.currentOperation.name }}
              </TableTdOperation>

              <TableTdOperation
                class="executive-table__td executive-table__td-operation"
                :count="position.nextOperation?.total"
                :data-testid="`${dataTestid}-Tbody-Row${pIdx}-NextOperation`"
                :finished-count="position.nextOperation?.complited"
              >
                {{ position.nextOperation.name }}
              </TableTdOperation>

              <!-- marks -->
              <YTableTd
                class="executive-table__td center p-0"
                colspan="3"
                :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdMarks`"
              >
                <div
                  v-if="position.marks.length"
                  class="marks"
                  :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdMarks-Div`"
                >
                  <div
                    v-for="(mark, idx) in position.marks"
                    :key="idx"
                    :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdMarks-Div-Mark${mark.id}`"
                    @click="handleClickMark(position, mark)"
                  >
                    <div
                      class="center_block"
                      :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdMarks-Div-Mark${mark.id}-DateExecute`"
                    >
                      {{ mark.dateExecution }}
                    </div>

                    <div
                      class="center_block"
                      :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdMarks-Div-Mark${mark.id}-TimeExecute`"
                    >
                      {{ mark.timeExecution }}
                    </div>

                    <div
                      class="center_block"
                      :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdMarks-Div-Mark${mark.id}-CountComplited`"
                    >
                      {{ mark.countComplited }}
                    </div>
                  </div>
                </div>

                <div
                  v-else
                  class="marks"
                  :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdMarks-Div`"
                >
                  <div
                    :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdMarks-Div-Empty`"
                  >
                    <div
                      class="center_block"
                      :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdMarks-Div-Empty-DateExecute`"
                    >
                      -
                    </div>

                    <div
                      class="center_block"
                      :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdMarks-Div-Empty-TimeExecute`"
                    >
                      -
                    </div>

                    <div
                      class="center_block"
                      :data-testid="`${dataTestid}-Tbody-Row${pIdx}-TdMarks-Div-Empty-CountComplited`"
                    >
                      -
                    </div>
                  </div>
                </div>
              </YTableTd>
            </YTableRow>
          </template>
        </Draggable>

        <YTableRow
          v-if="positions.length"
          class="executive-table__row executive-table__row_result"
        >
          <YTableTd
            class="executive-table__td executive-table__td_bold"
            colspan="10"
          >
            Итого:
          </YTableTd>

          <YTableTd class="executive-table__td center">
            {{ getTimeFromMinute(totalInfo?.deficitTime || 0) }}
          </YTableTd>

          <YTableTd class="executive-table__td" colspan="3" />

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
      </template>
    </YTable>
  </div>

  <YButton
    id="task-by-user-print"
    class="task-by-user__button"
    size="small"
    :data-testid="`${dataTestid}-PrintButton`"
    @click="handlePrint"
  >
    <template #left-icon>
      <YIcon
        class="task-by-user__icon"
        height="16"
        name="printer"
        width="16"
        :data-testid="`${dataTestid}-PrintButton-Icon`"
      />
    </template>

    <template #default> Печать </template>
  </YButton>

  <!-- Modals -->
  <Teleport to="body">
    <ModalCbed
      :id="state.selectedId"
      :data-testid="`${dataTestid}-ModalCbed`"
      :open="state.isShowCbedModal"
      @unmount="unmountCloseModal"
    />

    <ModalProduct
      :id="state.selectedId"
      :data-testid="`${dataTestid}-ModalProduct`"
      :open="state.isShowProductModal"
      @unmount="unmountCloseModal"
    />

    <ModalDetal
      v-if="state.isShowDetalModal"
      :id="state.selectedId"
      :key="state.keyModal"
      :data-testid="`${dataTestid}-ModalDetal`"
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
      :data-testid="`${dataTestid}-ModalOperationPathAssemble`"
      :open="state.isShowAssembleOperationModal"
      @unmount-close="unmountCloseModal"
    />

    <ModalShipmentsToIzed
      :id="state.selectedId"
      :open="state.isShowOrdersModal"
      :type="state.selectedType"
      @unmount-close="unmountCloseModal"
    />

    <ModalMark
      :id="state?.selectedMarkItem?.id"
      :data-testid="`${dataTestid}-ModalMark`"
      :mark-id="state?.selectedMarkId"
      :open="state?.isShowMarkModal"
      :operation-id="state?.selectedMarkItem?.currentOperation?.id"
      :production-taks-id="state?.selectedMarkItem?.productionTaskId"
      :t-operation-id="
        state?.selectedMarkItem?.currentOperation?.typeOperationId
      "
      :type-izd="state?.selectedMarkItem?.productionOperationType"
      :update="!!state?.selectedMarkId"
      @close="unmountCloseModal"
    />

    <ModalListUser
      :data-testid="`${dataTestid}-ModalListUser`"
      :get-one="true"
      :open-modal="state.showModalUser"
      @close="state.showModalUser = false"
      @unmount="unmountUserModal"
    />

    <ModalUserInfo
      :id="state.selectedId"
      :open="state.isShowUserModal"
      @unmount-close="unmountCloseModal"
    />
  </Teleport>
</template>

<script setup lang="ts">
import {
  IExecutiveContentEmit,
  IExecutiveContentItem,
  IExecutiveContentProps,
  IExecutiveMark,
  IExecutiveTableItem
} from '@/components/ProductionTask/interface';
import { reactive, watch } from 'vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalMark from '@/components/Sclad/ModalMark.vue';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath.vue';
import TableImage from '@/UI/TableImage.vue';
import { IzdType, ModelUser, ProductionOperationType } from '@pksep/zod-shared';
import printJS from 'print-js';
import ModalListUser from '@/components/Users/ModalListUser.vue';
import Draggable from 'vuedraggable';
import { getTimeFromMinute } from '@/utils/time';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import TableTdOperation from '@/UI/Table/TableTdOperation.vue';
import { showMessage } from '@/utils';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import usePopover from '@/extensions/popover/use-popover';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';
import ModalUserInfo from '@/components/Users/ModalUserInfo.vue';

defineOptions({ name: 'ExecutiveContent' });
const emit = defineEmits<IExecutiveContentEmit>();

const { closePopover, togglePopover, state: statePopover } = usePopover();

const props = withDefaults(defineProps<IExecutiveContentProps>(), {
  dataTestid: 'ExecutiveContent'
});

const state = reactive({
  positions: JSON.parse(JSON.stringify(props.positions)),
  oldPositions: JSON.parse(JSON.stringify(props.positions)),
  selectedId: null,
  selectedType: null,
  selectedMarkItem: null,
  selectedMarkId: null,
  isShowCbedModal: false,
  isShowProductModal: false,
  isShowDetalModal: false,
  isShowMetalloworkingOperationModal: false,
  isShowAssembleOperationModal: false,
  isShowUserModal: false,
  isShowOrdersModal: false,
  isShowMarkModal: false,
  keyModal: 0,

  showModalUser: false,
  selectedPosition: null
});

const handleChangeOrder = (val: {
  moved: { oldIndex: number; newIndex: number; element: IExecutiveContentItem };
}): void => {
  const newIdx = state.oldPositions[val.moved.newIndex].idxByCurrentUser;

  emit('unmount-changed-idx', val.moved.element.operationPositionId, newIdx);
};

const selectUser = (position: IExecutiveContentItem) => {
  state.selectedPosition = position;
  state.showModalUser = true;
};

const unmountUserModal = async (user: ModelUser) => {
  if (!user) return;

  emit(
    'unmount-change-executer',
    state.selectedPosition.operationPositionId,
    +user.id,
    user.login
  );

  state.selectedPosition = null;
  state.showModalUser = false;
};

const unmountCloseModal = () => {
  state.isShowCbedModal = false;
  state.isShowProductModal = false;
  state.isShowDetalModal = false;
  state.isShowMetalloworkingOperationModal = false;
  state.isShowAssembleOperationModal = false;
  state.isShowMarkModal = false;
  state.isShowOrdersModal = false;
  state.isShowUserModal = false;
  state.selectedMarkItem = null;
  state.selectedMarkId = null;
  state.selectedId = null;
  state.selectedType = null;
};

const init = (): void => {
  state.positions = JSON.parse(JSON.stringify(props.positions));

  state.oldPositions = JSON.parse(JSON.stringify(props.positions));
};

watch(
  () => props.positions,
  () => {
    init();
  }
);

const handleClickName = (item: IExecutiveTableItem) => {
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
  state.keyModal++;
};

const handleClickOperation = (item: IExecutiveTableItem) => {
  state.selectedId = item.id;
  if (item.productionOperationType === ProductionOperationType.metalworking) {
    state.isShowMetalloworkingOperationModal = true;
    state.keyModal++;
  }
  if (item.productionOperationType === ProductionOperationType.assembly) {
    state.isShowAssembleOperationModal = true;
  }
};

const handleClickCreateMark = (item: IExecutiveTableItem) => {
  if (item.type !== IzdType.detal && item.currentOperation?.idx === 1) {
    showMessage('', 'Невозможно создать отметку для данной операции', 'w');
    return;
  }

  state.selectedMarkItem = item;
  state.isShowMarkModal = true;
  state.keyModal++;
};

const handleClickMark = (item: IExecutiveTableItem, mark: IExecutiveMark) => {
  state.selectedMarkId = mark.id;
  handleClickCreateMark(item);
};

const handlePrint = (): void => {
  const style = document.createElement('style');
  style.textContent = `
    .executive-content * { color: black !important; }
    .no-print { display: none !important; }
  `;
  document.head.appendChild(style);

  printJS({
    printable: 'task-by-user-content',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Производственная задание',
    ignoreElements: [
      'task-by-user-print',
      'executive-table__th_mark',
      'executive-table__td_mark'
    ],
    style: `
      @media print {
        * {
          overflow: visible !important;
          height: auto !important;
        }
        body {
          zoom: 0.5;
        }

        .link {
          text-decoration:none !important;
        }
      }
    `
  });
  style.remove();
};

const handleClickOnUser = (id: number): void => {
  state.selectedId = id;
  state.isShowUserModal = true;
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
.executive-content {
  padding: 15px;
  display: flex;
  flex-direction: column;
  gap: 15px;
  background-color: var(--white);
  border-radius: 10px;
  height: calc(100vh - 310px);
}

.executive-table {
  max-height: calc(100vh - 340px);
}

.task-by-user__button {
  align-self: flex-end;
}

.executive-table__td-operation_complited {
  background-color: #e5ffe5;
}
.executive-table__td-operation_in-work {
  background-color: #fffbe6;
}
.center_block {
  gap: 6px;
  padding: 0;
}
.select-button,
.reset-button {
  display: inline-flex;
  align-items: center;
  min-height: 30px !important;
  padding: 6.5px 13px !important;
}

.reset-button {
  padding: 7px 8px !important;
}

.executive-table__head-row:nth-child(2) .executive-table__th:first-child {
  border-left: 0.5px solid var(--border-color);
}

th.executive-table__th {
  line-height: 18px;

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

.executive-table__td_danger {
  color: var(--error-dark-color);
}

.executive-table__head-row-1 {
  height: 30px;
}

.executive-table__head-row-2 {
  height: 50px;
}

.executive-table__row_result {
  position: sticky;
  z-index: 1;
  bottom: 0;
  background-color: var(--white);
}

.operation {
  padding: 17px 8px;
  text-align: center;

  & .executive-table__operation-count {
    font-weight: 700;
  }
}

.executive-table__td-operation.center {
  background-color: var(--button-neutral-color);
}

.executive-table__table-image {
  --width: 85px;
  --height: 76px;
}

.drag-handle {
  color: var(--border-color);
}

.drag-handle_active {
  color: var(--text-light-color);
}

.executive-table__wrapper {
  display: flex;
  justify-content: center;
}
</style>
