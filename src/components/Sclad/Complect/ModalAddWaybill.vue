<template>
  <ModalRight
    v-bind="props"
    width="1880px"
    :data-testid="props.dataTestid"
    @unmount-close="closeModal"
  >
    <template #title> {{ modalLabel }} </template>

    <MiniLoader
      v-if="state.loader"
      data-testid="ModalAddWaybill-ControlButtons-Loader"
    />
    <div v-else :id="`tablebody${state.ass?.id}`">
      <div class="row1" data-testid="ModalAddWaybill-WaybillDetails-Right">
        <div
          class="header-waybill"
          data-testid="ModalAddWaybill-WaybillDetails-WaybillHeader"
        >
          <div data-testid="ModalAddWaybill-WaybillDetails-InfoBlock">
            <h3 data-testid="ModalAddWaybill-WaybillDetails-InfoHeading">
              Информация по {{ informationLabel }}
            </h3>

            <YTable
              data-testid="ModalAddWaybill-WaybillDetails-AssemblyTable"
              style="width: 580px; margin-bottom: 15px"
            >
              <template #colspan>
                <col style="width: 110px" />
                <col style="width: 170px" />
                <col style="width: 95px" />
                <col style="width: 120px" />
                <col />
              </template>
              <template #head>
                <YTableRow
                  data-testid="ModalAddWaybill-WaybillDetails-AssemblyTableHeaderRow"
                >
                  <YTableTh
                    data-testid="ModalAddWaybill-WaybillDetails-DesignationColumn"
                  >
                    Обозначение
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-WaybillDetails-NameColumn"
                  >
                    Наименование
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-WaybillDetails-ShipmentDateColumn"
                  >
                    Дата плановой отгрузки
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-WaybillDetails-RequiredQuantityColumn"
                  >
                    Необходимое кол-во по<br />заказу склада
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-WaybillDetails-CollectedQuantityColumn"
                  >
                    Скомплек-товано
                  </YTableTh>
                </YTableRow>
              </template>
              <template #body>
                <YTableRow
                  data-testid="ModalAddWaybill-WaybillDetails-AssemblyTableRow"
                >
                  <!-- Обозначение сборки -->
                  <YTableTd
                    data-testid="ModalAddWaybill-WaybillDetails-DesignationCell"
                  >
                    {{
                      state.ass?.cbed?.designation ||
                      state?.product?.designation ||
                      '-'
                    }}
                  </YTableTd>

                  <!-- Наименование сборки -->
                  <YTableTd
                    data-testid="ModalAddWaybill-WaybillDetails-NameCell"
                  >
                    <TableNameCell
                      :attention="
                        state.ass?.cbed?.attention || state.product?.attention
                      "
                      :discontinued="
                        state.ass?.cbed?.discontinued ||
                        state.product?.discontinued
                      "
                      :is-link="false"
                    >
                      {{ state.ass?.cbed?.name || state.product.name || '-' }}
                    </TableNameCell>
                  </YTableTd>

                  <!-- Дата отгрузки -->
                  <YTableTd
                    class="center"
                    data-testid="ModalAddWaybill-WaybillDetails-ShipmentDateCell"
                  >
                    {{
                      returnFirstDate(
                        state.ass?.shipments || state.shipmentsList || []
                      )
                    }}
                  </YTableTd>

                  <!-- Необходимое кол-во -->
                  <YTableTd
                    class="center"
                    data-testid="ModalAddWaybill-WaybillDetails-RequiredQuantityCell"
                  >
                    {{ state?.allKolvoLeftToDo || 0 }}
                  </YTableTd>

                  <!-- Скомплектовано -->
                  <YTableTd
                    class="center"
                    data-testid="ModalAddWaybill-WaybillDetails-CollectedQuantityCell"
                    :class="{
                      link: assemblyId
                    }"
                    @click="handleOpenComplect(state.ass?.id)"
                  >
                    {{ state?.ass?.collected || 0 }}
                  </YTableTd>
                </YTableRow>
              </template>
            </YTable>

            <YTable
              data-testid="ModalAddWaybill-WaybillDetails-OwnQuantityTable"
              style="width: 336px"
            >
              <template #colspan>
                <col style="width: 136px" />
                <col />
              </template>
              <template #head>
                <YTableRow
                  data-testid="ModalAddWaybill-WaybillDetails-OwnQuantityTableHeaderRow"
                >
                  <YTableTh
                    data-testid="ModalAddWaybill-WaybillDetails-OwnQuantityColumn"
                    style="height: 40px"
                  >
                    Свое кол-во
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-WaybillDetails-CompletionLevelColumn"
                    style="height: 40px"
                  >
                    Уровень комплектации
                  </YTableTh>
                </YTableRow>
              </template>
              <template #body>
                <YTableRow
                  data-testid="ModalAddWaybill-WaybillDetails-OwnQuantityTableRow"
                >
                  <YTableTd
                    class="counter"
                    data-testid="ModalAddWaybill-WaybillDetails-OwnQuantityInputCell"
                    style="height: 45px; padding: 6px 12px"
                  >
                    <YInputNumber
                      v-model="state.myCount"
                      class="minor"
                      data-testid="ModalAddWaybill-WaybillDetails-OwnQuantityInput"
                      size="small"
                      style="width: 74px"
                      is-integer
                      :max="maxMeKol"
                      :min="1"
                    />
                  </YTableTd>
                  <YTableTd class="center" style="height: 45px">
                    <div
                      class="td-flex"
                      :data-testid="`${props.dataTestid}-CircleProgress-Wrapper`"
                    >
                      <YCircularProgress
                        :data-testid="`${props.dataTestid}-CircleProgress`"
                        :percent="getPrecentComplect(state.ass)"
                      />
                      {{ getPrecentComplect(state.ass) + '%' }}
                    </div>
                  </YTableTd>
                </YTableRow>
              </template>
            </YTable>
          </div>

          <div>
            <h3></h3>
            <YTable
              data-testid="ModalAddWaybill-ShipmentDetailsTable-Table"
              style="width: 602px"
            >
              <template #colspan>
                <col style="width: 52px" />
                <col style="width: 100px" />
                <col style="width: 100px" />
                <col style="width: 100px" />
                <col style="width: 170px" />
                <col />
              </template>
              <template #head>
                <YHeadTableRow
                  data-testid="ModalAddWaybill-ShipmentDetailsTable-TableHeaderRow"
                >
                  <YTableTh
                    data-testid="ModalAddWaybill-ShipmentDetailsTable-SelectColumn"
                  />
                  <YTableTh
                    data-testid="ModalAddWaybill-ShipmentDetailsTable-OrderNumberColumn"
                  >
                    № заказа
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-ShipmentDetailsTable-UrgencyDateColumn"
                  >
                    Дата по срочности
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-ShipmentDetailsTable-PlannedShipmentDateColumn"
                  >
                    Дата плановой отгрузки
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-ShipmentDetailsTable-CustomerColumn"
                  >
                    Заказчик
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalAddWaybill-ShipmentDetailsTable-QuantityColumn"
                  >
                    Кол-во
                  </YTableTh>
                </YHeadTableRow>
              </template>
              <template #body>
                <YTableRow
                  v-for="item of state.shipmentsList"
                  :key="item.id"
                  data-testid="ModalAddWaybill-ShipmentDetailsTable-TableRow"
                  @click="addShipments(item.id)"
                  @dblclick="openShipments(item.id)"
                >
                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-ShipmentDetailsTable-Row${item.id}-SelectCell`"
                  >
                    <div
                      class="center_block checkbox_parent"
                      :data-testid="`ModalAddWaybill-ShipmentDetailsTable-Row${item.id}CheckboxParent`"
                      @click.stop
                    >
                      <YCheckbox
                        size="small"
                        :data-testid="`ModalAddWaybill-ShipmentDetailsTable-Row${item.id}CheckboxSelect`"
                        :disabled="!assemblyId"
                        :model-value="item.id === state.activeShipmentId"
                        @update:model-value="addShipments(item.id)"
                      />
                    </div>
                  </YTableTd>

                  <YTableTd
                    :data-testid="`ModalAddWaybill-ShipmentDetailsTable-Row${item.id}-OrderNumberCell`"
                  >
                    {{ item.number_order }}
                  </YTableTd>

                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-ShipmentDetailsTable-Row${item.id}-UrgencyDateCell`"
                  >
                    {{ getLocalDate(item?.date_by_urgency) || '-' }}
                  </YTableTd>

                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-ShipmentDetailsTable-Row${item.id}-PlannedShipmentDateCell`"
                  >
                    {{ getLocalDate(item.date_shipments) || '-' }}
                  </YTableTd>

                  <YTableTd
                    :data-testid="`ModalAddWaybill-ShipmentDetailsTable-Row${item.id}-CustomerCell`"
                  >
                    {{ item?.company?.name }}
                  </YTableTd>

                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-ShipmentDetailsTable-Row${item.id}-QuantityCell`"
                  >
                    {{ item.countPerShipment }}
                  </YTableTd>
                </YTableRow>

                <YTableRow
                  data-testid="ModalAddWaybill-ShipmentDetailsTable-ScladSetRow"
                  @click="addShipments(-1)"
                >
                  <YTableTd
                    class="center"
                    data-testid="ModalAddWaybill-ShipmentDetailsTable-ScladSetCheckboxCell"
                  >
                    <div
                      class="center_block checkbox_parent"
                      data-testid="ModalAddWaybill-ShipmentDetailsTable-ScladSetSelectedCheckbox"
                      @click.stop
                    >
                      <YCheckbox
                        data-testid="ModalAddWaybill-ShipmentDetailsTable-ScladSetCheckbox"
                        size="small"
                        :disabled="!assemblyId"
                        :model-value="state.activeShipmentId === -1"
                        @update:model-value="addShipments(-1)"
                      />
                    </div>
                  </YTableTd>

                  <YTableTd
                    class="center"
                    colspan="5"
                    data-testid="ModalAddWaybill-ShipmentDetailsTable-ScladSetLabel"
                  >
                    Набор на склад
                  </YTableTd>
                </YTableRow>
                <YTableRow
                  data-testid="ModalAddWaybill-ShipmentDetailsTable-TotalRow"
                >
                  <YTableTh
                    class="th-blue"
                    colspan="6"
                    data-testid="ModalAddWaybill-ShipmentDetailsTable-TotalQuantityLabel"
                  >
                    Всего: {{ state.allKolvo }}
                  </YTableTh>
                </YTableRow>
                <YTableRow
                  data-testid="ModalAddWaybill-ShipmentDetailsTable-StockOrdersHeadingRow"
                >
                  <YTableTh
                    class="th-blue"
                    colspan="6"
                    data-testid="ModalAddWaybill-ShipmentDetailsTable-StockOrdersLabel"
                  >
                    Заказы склада
                  </YTableTh>
                </YTableRow>
                <YTableRow
                  v-for="item of state.stockOrders"
                  :key="item.id"
                  :data-testid="`ModalAddWaybill-ShipmentDetailsTable-StockOrderRow-${item.id}`"
                  @click="openScladShipments(item)"
                >
                  <YTableTd class="center">
                    <YCheckbox size="small" disabled />
                  </YTableTd>
                  <YTableTd
                    colspan="1"
                    :data-testid="`ModalAddWaybill-ShipmentDetailsTable-StockOrderRow${item.id}-OrderNumberCell`"
                  >
                    №{{ item?.stock_order?.number_order }}
                  </YTableTd>
                  <YTableTd class="center">-</YTableTd>
                  <YTableTd class="center">-</YTableTd>
                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-ShipmentDetailsTable-StockOrderRow${item.id}-TypeCell`"
                  >
                    {{ 'Склад' }}
                  </YTableTd>
                  <YTableTd
                    class="center"
                    :data-testid="`ModalAddWaybill-ShipmentDetailsTable-StockOrderRow${item.id}-RemainingQuantityCell`"
                  >
                    {{ item.count_shipments - item.count_create }}
                  </YTableTd>
                </YTableRow>
                <YTableRow
                  data-testid="ModalAddWaybill-ShipmentDetailsTable-TotalLeftToDoRow"
                >
                  <YTableTh
                    class="th-blue"
                    colspan="6"
                    data-testid="ModalAddWaybill-ShipmentDetailsTable-TotalLeftToDoLabel"
                  >
                    Всего: {{ state.allKolvoLeftToDo }}
                  </YTableTh>
                </YTableRow>
              </template>
            </YTable>
          </div>
          <div
            class="main_img_container"
            data-testid="ModalAddWaybill-MainImgContainer"
          >
            <h3>Медиа</h3>
            <MediaSlider
              data-testid="ModalAddWaybill-MediaSlider"
              style="width: 451px"
              :data="state.documents"
            />

            <div v-if="assemblyId">
              <h3
                data-testid="ModalAddWaybill-Comment-label"
                style="margin-block: 15px 10px"
              >
                Комментарии:
              </h3>

              <CommentItemView
                v-if="state.ass"
                :comment="state.ass.comment"
                :entity-id="state.ass.id"
                :entity-type="ActionEntityTypes.ass"
                @update-comment="handleUpdateComment"
              />
            </div>
          </div>
        </div>

        <div
          v-if="!state.miniLoader"
          class="complectation"
          data-testid="ModalAddWaybill-MiniLoader"
        >
          <h3 data-testid="ModalAddWaybill-Complectation-Header">
            Комплектация
            {{
              state.ass?.type_izd === ActionEntityTypes.cbed
                ? 'Сборочной единицы'
                : 'Изделия'
            }}
          </h3>

          <Accordion class="accordion" title="Сборки" open>
            <div
              class="table-scroll"
              data-testid="ModalAddWaybill-CbedTable-Wrapper"
            >
              <YTable
                class="modal-add-waybill__table"
                data-testid="ModalAddWaybill-CbedTable-Table"
              >
                <template #colspan>
                  <col style="width: 28px" />
                  <col style="width: 28px" />
                  <col style="width: 170px" />
                  <col style="width: 140px" />
                  <col style="width: 205px" />
                  <col style="width: 70px" />
                  <col style="width: 110px" />
                  <col style="width: 155px" />
                  <col style="width: 115px" />
                  <col style="width: 115px" />
                  <col style="width: 90px" />
                  <col style="width: 100px" />
                  <col style="width: 40px" />
                  <col style="width: 80px" />
                  <col style="width: 62px" />
                  <col style="width: 115px" />
                  <col style="width: 100px" />
                  <col style="width: 125px" />
                </template>
                <template #head>
                  <YHeadTableRow
                    data-testid="ModalAddWaybill-CbedTable-FirstHeaderRow"
                  >
                    <YTableTh rowspan="2" />
                    <YTableTh
                      data-testid="ModalAddWaybill-CbedTable-NumberColumn"
                      rowspan="2"
                    >
                      №
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-CbedTable-ImageColumn"
                      rowspan="2"
                    >
                      Изображение
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-CbedTable-DesignationColumn"
                      rowspan="2"
                    >
                      Обозначение
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-CbedTable-NameColumn"
                      rowspan="2"
                    >
                      Наименование
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-CbedTable-QuantityPerUnitColumn"
                      rowspan="2"
                    >
                      Кол-во на ед.
                    </YTableTh>
                    <YTableTh
                      class="tooltip"
                      data-testid="ModalAddWaybill-CbedTable-NeedColumn"
                      rowspan="2"
                    >
                      Потребность
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-CbedTable-CollectedSetsColumn"
                      rowspan="2"
                    >
                      Скомплектованные наборы
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-CbedTable-DeficitColumn"
                      rowspan="2"
                    >
                      Дефицит по комплектации
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-CbedTable-ScladNeedColumn"
                      rowspan="2"
                    >
                      Потребность по заказам склада
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-CbedTable-TotalDeficitColumn"
                      rowspan="2"
                    >
                      Общий дефицит
                    </YTableTh>
                    <YTableTh
                      colspan="4"
                      data-testid="ModalAddWaybill-CbedTable-OnScladColumns"
                    >
                      На складе
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-CbedTable-StatusColumn"
                      rowspan="2"
                    >
                      Статус <br />(со склада, деф. сборок)
                    </YTableTh>
                    <YTableTh
                      colspan="2"
                      data-testid="ModalAddWaybill-CbedTable-AssemblyColumns"
                    >
                      Сборка
                    </YTableTh>
                  </YHeadTableRow>
                  <YHeadTableRow
                    data-testid="ModalAddWaybill-CbedTable-SecondHeaderRow"
                  >
                    <YTableTh
                      class="th-color-blue border-left"
                      data-testid="ModalAddWaybill-CbedTable-FreeQuantityColumn"
                    >
                      Свободное кол-во
                    </YTableTh>
                    <YTableTh
                      class="th-color-blue"
                      data-testid="ModalAddWaybill-CbedTable-QuantityColumn"
                    >
                      Кол-во
                    </YTableTh>
                    <YTableTh
                      class="th-color-blue"
                      data-testid="ModalAddWaybill-CbedTable-InKitsColumn"
                    >
                      В наборах
                    </YTableTh>
                    <YTableTh
                      class="th-color-blue"
                      data-testid="ModalAddWaybill-CbedTable-LocationColumn"
                    >
                      Место
                    </YTableTh>
                    <YTableTh
                      class="th-color-blue"
                      data-testid="ModalAddWaybill-CbedTable-OrderedColumn"
                    >
                      Заказано
                    </YTableTh>
                    <YTableTh
                      class="th-color-blue"
                      data-testid="ModalAddWaybill-CbedTable-CompletionPercentageColumn"
                    >
                      Готовность в %
                    </YTableTh>
                  </YHeadTableRow>
                </template>
                <template #body>
                  <YTableRow
                    v-for="(cbed, inx) in state.cbed"
                    :key="cbed.id"
                    class="td-row"
                    :data-testid="`ModalAddWaybill-CbedTable-TableRow-${cbed.id}`"
                    @dblclick="handleDoubleClickToWaybill(cbed)"
                  >
                    <!-- popover -->
                    <YTableTd
                      class="p-5"
                      @click.stop="togglePopover(`cbed${cbed.id}`)"
                    >
                      <YPopover
                        tooltip="Документы, примечание и др."
                        :data-testid="`${props.dataTestid}-Popover${cbed.id}`"
                        :is-show="state.openPopoverId === `cbed${cbed.id}`"
                        :options="[
                          {
                            value: 'Документы',
                            function: () =>
                              openDocuments(cbed.id, ActionEntityTypes.cbed)
                          },
                          {
                            value: 'Примечание',
                            function: () => openDescription(cbed.description)
                          },
                          {
                            value: 'Операции',
                            function: () => openOperationPathAssembly(cbed)
                          },
                          {
                            value: 'Заказы',
                            function: () => returnShipmentsDateModal(cbed)
                          }
                        ]"
                        @close="() => (state.openPopoverId = null)"
                      />
                    </YTableTd>

                    <!-- № -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-NumberCell`"
                    >
                      {{ Number(inx) + 1 }}
                    </YTableTd>

                    <!-- Изображение -->
                    <YTableTd
                      class="center img_preload"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-ImageCell`"
                    >
                      <TableImage
                        class="img_preload"
                        :ava-alt="cbed?.name"
                        :ava-path="cbed?.ava_path"
                        :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-Image`"
                      />
                    </YTableTd>

                    <!-- Обозначение -->
                    <YTableTd
                      class="left"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-DesignationCell`"
                    >
                      {{ cbed.designation }}
                    </YTableTd>

                    <!-- Наименование -->
                    <YTableTd
                      class="link left modal-add-waybill__name"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-NameCell`"
                      @click.stop="openCbed(cbed)"
                    >
                      <TableNameCell
                        :attention="cbed?.attention"
                        :description="cbed?.description"
                        :discontinued="cbed?.discontinued"
                      >
                        {{ cbed.name }}
                      </TableNameCell>
                    </YTableTd>

                    <!-- Кол-во на ед. -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-QuantityPerUnitCell`"
                    >
                      {{ cbed.kolForIzd }}
                    </YTableTd>

                    <!-- Потребность -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-NeedCell`"
                    >
                      {{ cbed.kolForIzd * state.myCount }}
                    </YTableTd>

                    <!-- Скомплектованные наборы -->
                    <YTableTd
                      class="center link"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-CollectedSetsCell`"
                      @click="handleOpenComplect(cbed.assemble.id)"
                    >
                      {{ cbed?.assemble?.collected || 0 }}
                    </YTableTd>

                    <!-- Дефицит по комплектации -->
                    <YTableTd
                      class="center"
                      :class="{
                        deficit:
                          returnDeficit(
                            cbed.kolForIzd * state.myCount,
                            cbed.quantity
                          ) < 0
                      }"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-DeficitCell`"
                    >
                      {{
                        returnDeficit(
                          cbed.kolForIzd * state.myCount,
                          cbed.quantity
                        )
                      }}
                    </YTableTd>

                    <!-- Потребность по заказам склада -->
                    <YTableTd
                      class="center"
                      :class="{
                        deficit: cbed.deficit_by_sclad < 0
                      }"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-ScladNeedCell`"
                      @click="
                        openNeedsShipmentsToSclad(cbed, ActionEntityTypes.cbed)
                      "
                    >
                      <span
                        class="link"
                        :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-ScladNeedLink`"
                        >{{ cbed.deficit_by_sclad }}</span
                      >
                    </YTableTd>

                    <!-- Общий дефицит -->
                    <YTableTd
                      class="center"
                      :class="{
                        deficit: cbed.deficit < 0
                      }"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-TotalDeficitCell`"
                    >
                      {{ cbed.deficit }}
                    </YTableTd>

                    <!-- Свободное кол-во -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-FreeQuantityCell`"
                    >
                      {{ moreMinusNum(cbed.quantity - cbed.in_kit) }}
                    </YTableTd>

                    <!-- Кол-во -->
                    <YTableTd
                      class="center link"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-QuantityCell`"
                      @click="
                        () => {
                          openRevisionPage(cbed.id, ActionEntityTypes.cbed);
                        }
                      "
                    >
                      {{ cbed.quantity }}
                    </YTableTd>

                    <!-- В наборах -->
                    <YTableTd
                      class="center link"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-InKitsCell`"
                      @click="
                        handleOpenComplect(0, cbed.id, Neo4jEntityTypes.cbed)
                      "
                    >
                      {{ cbed.in_kit }}
                    </YTableTd>

                    <!-- Место -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-LocationCell`"
                    >
                      -
                    </YTableTd>

                    <!-- Статус -->
                    <YTableTd
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-StatusCell`"
                    >
                      <YBadges
                        v-if="cbed.production_ordered"
                        type="green"
                        disabled
                        readonly
                        :text="trueStatus()"
                      />

                      <YBadges
                        v-else
                        type="orange"
                        disabled
                        readonly
                        :text="falseStatus()"
                      />
                    </YTableTd>

                    <!-- Заказано -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-OrderedCell`"
                    >
                      {{ cbed.production_ordered }}
                    </YTableTd>

                    <!-- Готовность в % -->
                    <YTableTd
                      :class="'center'"
                      :data-testid="`ModalAddWaybill-CbedTable-Row${cbed.id}-CompletionPercentageCell`"
                    >
                      <div
                        class="td-flex"
                        :data-testid="`${props.dataTestid}-CircleProgress-Wrapper`"
                      >
                        <YCircularProgress
                          :data-testid="`${props.dataTestid}-CircleProgress`"
                          :percent="cbed.assemble?.precentCreated || 0"
                        />
                        {{ cbed.assemble?.precentCreated || 0 }}%
                      </div>
                    </YTableTd>
                  </YTableRow>
                </template>
              </YTable>
            </div>
          </Accordion>

          <Accordion class="accordion" title="Детали" open>
            <div
              class="table-scroll"
              data-testid="ModalAddWaybill-CbedTable-Wrapper"
            >
              <YTable
                class="modal-add-waybill__table"
                data-testid="ModalAddWaybill-DetailsTable-Table"
              >
                <template #colspan>
                  <col style="width: 28px" />
                  <col style="width: 28px" />
                  <col style="width: 170px" />
                  <col style="width: 140px" />
                  <col style="width: 205px" />
                  <col style="width: 70px" />
                  <col style="width: 200px" />
                  <col style="width: 125px" />
                  <col style="width: 110px" />
                  <col style="width: 115px" />
                  <col style="width: 115px" />
                  <col style="width: 90px" />
                  <col style="width: 100px" />
                  <col style="width: 40px" />
                  <col style="width: 80px" />
                  <col style="width: 62px" />
                  <col style="width: 115px" />
                  <col style="width: 100px" />
                  <col style="width: 125px" />
                </template>

                <template #head>
                  <YHeadTableRow
                    data-testid="ModalAddWaybill-DetailsTable-FirstHeaderRow"
                  >
                    <YTableTh rowspan="2" />
                    <YTableTh
                      data-testid="ModalAddWaybill-DetailsTable-NumberColumn"
                      rowspan="2"
                    >
                      №
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-DetailsTable-ImageColumn"
                      rowspan="2"
                    >
                      Изображение
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-DetailsTable-DesignationColumn"
                      rowspan="2"
                    >
                      Обозначение
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-DetailsTable-NameColumn"
                      rowspan="2"
                    >
                      Наименование
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-DetailsTable-QuantityPerUnitColumn"
                      rowspan="2"
                    >
                      Кол-во на ед.
                    </YTableTh>
                    <YTableTh
                      class="th_showZagParam"
                      data-testid="ModalAddWaybill-DetailsTable-ZagParamColumn"
                      rowspan="2"
                    >
                      Параметры заготовки
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-DetailsTable-MaterialColumn"
                      rowspan="2"
                    >
                      Материал
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-DetailsTable-NeedColumn"
                      rowspan="2"
                    >
                      Потребность
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-DetailsTable-DeficitColumn"
                      rowspan="2"
                    >
                      Дефицит по комплектации
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-DetailsTable-ScladNeedColumn"
                      rowspan="2"
                    >
                      Потребность по заказам склада
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-DetailsTable-TotalDeficitColumn"
                      rowspan="2"
                    >
                      Общий дефицит
                    </YTableTh>
                    <YTableTh
                      colspan="4"
                      data-testid="ModalAddWaybill-DetailsTable-OnScladColumns"
                    >
                      На складе
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-DetailsTable-StatusColumn"
                      rowspan="2"
                    >
                      Статус <br />(со склада, деф. деталей)
                    </YTableTh>
                    <YTableTh
                      colspan="2"
                      data-testid="ModalAddWaybill-DetailsTable-MetalworkColumns"
                    >
                      Металлообработка
                    </YTableTh>
                  </YHeadTableRow>
                  <YHeadTableRow
                    data-testid="ModalAddWaybill-DetailsTable-SecondHeaderRow"
                  >
                    <YTableTh
                      class="th-color-blue border-left"
                      data-testid="ModalAddWaybill-DetailsTable-FreeQuantityColumn"
                    >
                      Свободное кол-во
                    </YTableTh>
                    <YTableTh
                      class="th-color-blue"
                      data-testid="ModalAddWaybill-DetailsTable-QuantityColumn"
                    >
                      Кол-во
                    </YTableTh>
                    <YTableTh
                      class="th-color-blue"
                      data-testid="ModalAddWaybill-DetailsTable-InKitsColumn"
                    >
                      В наборах
                    </YTableTh>
                    <YTableTh
                      class="th-color-blue"
                      data-testid="ModalAddWaybill-DetailsTable-LocationColumn"
                    >
                      Место
                    </YTableTh>
                    <YTableTh
                      class="th-color-blue"
                      data-testid="ModalAddWaybill-DetailsTable-OrderedColumn"
                    >
                      Заказано
                    </YTableTh>
                    <YTableTh
                      class="th-color-blue"
                      data-testid="ModalAddWaybill-DetailsTable-CompletionPercentageColumn"
                    >
                      Готовность в %
                    </YTableTh>
                  </YHeadTableRow>
                </template>

                <template #body>
                  <YTableRow
                    v-for="(det, inx) of state.detal"
                    :key="det"
                    class="td-row"
                    :data-testid="`ModalAddWaybill-DetailsTable-TableRow-${det.id}`"
                  >
                    <!-- popover -->
                    <YTableTd @click.stop="togglePopover(`det${det.id}`)">
                      <YPopover
                        tooltip="Документы, примечание и др."
                        :data-testid="`${props.dataTestid}-Popover${det.id}`"
                        :is-show="state.openPopoverId === `det${det.id}`"
                        :options="[
                          {
                            value: 'Документы',
                            function: () =>
                              openDocuments(det.id, ActionEntityTypes.detal)
                          },
                          {
                            value: 'Примечание',
                            function: () => openDescription(det.description)
                          },
                          {
                            value: 'Операции',
                            function: () => openOperationPathMetall(det)
                          },
                          {
                            value: 'Заказы',
                            function: () =>
                              returnShipmentsDateModal(det, EntityTypes.detal)
                          }
                        ]"
                        @close="() => (state.openPopoverId = null)"
                      />
                    </YTableTd>

                    <!-- № -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-NumberCell`"
                    >
                      {{ Number(inx) + 1 }}
                    </YTableTd>

                    <!-- Изображение -->
                    <YTableTd
                      class="center img_preload"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-ImageCell`"
                    >
                      <TableImage
                        class="img_preload"
                        :ava-alt="det?.name"
                        :ava-path="det.ava_path"
                        :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-Image`"
                      />
                    </YTableTd>

                    <!-- Обозначение -->
                    <YTableTd
                      class="left"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-DesignationCell`"
                    >
                      {{ det.designation }}
                    </YTableTd>

                    <!-- Наименование -->
                    <YTableTd
                      class="link left"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-NameCell`"
                      @click.stop="openDetal(det)"
                    >
                      <TableNameCell
                        :attention="det.attention"
                        :description="det.description"
                        :discontinued="det.discontinued"
                      >
                        {{ det.name }}
                      </TableNameCell>
                    </YTableTd>

                    <!-- Кол-во на едю -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-QuantityPerUnitCell`"
                    >
                      {{ det.kolForIzd }}
                    </YTableTd>

                    <!-- Параметры заготовки -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-ZagParamCell`"
                    >
                      <TableZag
                        data-testid="ModalAddWaybill-DetailsTable-RowZagParamTable"
                        :characteristics="det?.workpiece_characterization"
                      />
                    </YTableTd>

                    <!-- Материал -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-MaterialCell`"
                    >
                      {{ det.mat_za_obj?.name || 'Нет заготовки' }}
                    </YTableTd>

                    <!-- Потребность -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-NeedCell`"
                    >
                      {{ det.kolForIzd * state.myCount }}
                    </YTableTd>

                    <!-- Дефицит по комплектации -->
                    <YTableTd
                      class="center"
                      :class="{
                        deficit:
                          returnDeficit(
                            det.kolForIzd * state.myCount,
                            moreMinusNum(det.quantity - det.in_kit)
                          ) < 0
                      }"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-DeficitCell`"
                    >
                      {{
                        returnDeficit(
                          det.kolForIzd * state.myCount,
                          moreMinusNum(det.quantity - det.in_kit)
                        )
                      }}
                    </YTableTd>

                    <!-- Потребность по заказам склада -->
                    <YTableTd
                      class="center link"
                      :class="{
                        deficit: det.deficit_by_sclad < 0
                      }"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-ScladNeedCell`"
                      @click="
                        openNeedsShipmentsToSclad(det, ActionEntityTypes.detal)
                      "
                    >
                      {{ det.deficit_by_sclad }}
                    </YTableTd>

                    <!-- Общий дефицит -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-TotalDeficitCell`"
                    >
                      {{ det.deficit }}
                    </YTableTd>

                    <!-- Свободное кол-во -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-FreeQuantityCell`"
                    >
                      {{ moreMinusNum(det.quantity - det.in_kit) }}
                    </YTableTd>

                    <!-- Кол-во -->
                    <YTableTd
                      class="center link"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-QuantityCell`"
                      @click="
                        () => {
                          openRevisionPage(det.id, ActionEntityTypes.detal);
                        }
                      "
                    >
                      {{ det.quantity }}
                    </YTableTd>

                    <!-- В наборах -->
                    <YTableTd
                      class="center link"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-InKitsCell`"
                      @click="
                        handleOpenComplect(0, det.id, Neo4jEntityTypes.detal)
                      "
                    >
                      {{ det.in_kit }}
                    </YTableTd>

                    <!-- Место -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-LocationCell`"
                    >
                      {{ '-' }}
                    </YTableTd>

                    <!-- Статус со склада -->
                    <YTableTd
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-StatusCell`"
                    >
                      <YBadges
                        v-if="det.production_ordered"
                        type="green"
                        disabled
                        readonly
                        :text="trueStatus()"
                      />
                      <YBadges
                        v-else
                        type="orange"
                        disabled
                        readonly
                        :text="falseStatus()"
                      />
                    </YTableTd>

                    <!-- Заказано -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-OrderedCell`"
                    >
                      {{ det.production_ordered }}
                    </YTableTd>

                    <!-- Готовность в % -->
                    <YTableTd
                      :class="'tooltip center'"
                      :data-testid="`ModalAddWaybill-DetailsTable-Row${det.id}-CompletionPercentageCell`"
                    >
                      <div
                        class="td-flex"
                        :data-testid="`${props.dataTestid}-CircleProgress-Wrapper`"
                      >
                        <YCircularProgress
                          :data-testid="`${props.dataTestid}-CircleProgress`"
                          :percent="det.metaloworking?.precentCreated || 0"
                        />
                        {{ det.metaloworking?.precentCreated || 0 }}%
                      </div>
                    </YTableTd>
                  </YTableRow>
                </template>
              </YTable>
            </div>
          </Accordion>

          <Accordion class="accordion" title="Покупные детали" open>
            <div
              class="table-scroll"
              data-testid="ModalAddWaybill-CbedTable-Wrapper"
            >
              <YTable
                class="modal-add-waybill__table"
                data-testid="ModalAddWaybill-PurchasedDetailsTable-Table"
              >
                <template #colspan>
                  <col style="width: 28px" />
                  <col style="width: 28px" />
                  <col style="width: 227px" />
                  <col style="width: 70px" />
                  <col style="width: 110px" />
                  <col style="width: 120px" />
                  <col style="width: 115px" />
                  <col style="width: 115px" />
                  <col style="width: 80px" />
                  <col style="width: 62px" />
                  <col style="width: 115px" />
                  <col style="width: 90px" />
                  <col style="width: 160px" />
                  <col style="width: 115px" />
                </template>
                <template #head>
                  <YHeadTableRow
                    data-testid="ModalAddWaybill-PurchasedDetailsTable-FirstHeaderRow"
                  >
                    <YTableTh rowspan="2" />
                    <YTableTh
                      data-testid="ModalAddWaybill-PurchasedDetailsTable-NumberColumn"
                      rowspan="2"
                    >
                      №
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-PurchasedDetailsTable-NameColumn"
                      rowspan="2"
                    >
                      Наименование
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-PurchasedDetailsTable-QuantityPerUnitColumn"
                      rowspan="2"
                    >
                      Кол-во на ед.
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-PurchasedDetailsTable-NeedColumn"
                      rowspan="2"
                    >
                      Потребность
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-PurchasedDetailsTable-DeficitColumn"
                      rowspan="2"
                    >
                      Дефицит по комплектации
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-PurchasedDetailsTable-ScladNeedColumn"
                      rowspan="2"
                    >
                      Потребность по заказам склада
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-PurchasedDetailsTable-TotalDeficitColumn"
                      rowspan="2"
                    >
                      Общий дефицит
                    </YTableTh>
                    <YTableTh
                      colspan="2"
                      data-testid="ModalAddWaybill-PurchasedDetailsTable-OnScladColumns"
                    >
                      На складе
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-PurchasedDetailsTable-StatusColumn"
                      rowspan="2"
                    >
                      Статус <br />(со склада, деф. сборок)
                    </YTableTh>
                    <YTableTh
                      colspan="3"
                      data-testid="ModalAddWaybill-PurchasedDetailsTable-SupplierOrdersColumns"
                    >
                      Заказано у поставщиков
                    </YTableTh>
                  </YHeadTableRow>
                  <YHeadTableRow
                    data-testid="ModalAddWaybill-PurchasedDetailsTable-SecondHeaderRow"
                  >
                    <YTableTh
                      class="th-color-blue border-left"
                      data-testid="ModalAddWaybill-PurchasedDetailsTable-QuantityColumn"
                    >
                      Кол-во
                    </YTableTh>
                    <YTableTh
                      class="th-color-blue"
                      data-testid="ModalAddWaybill-PurchasedDetailsTable-LocationColumn"
                    >
                      Место
                    </YTableTh>
                    <YTableTh
                      class="th-color-blue"
                      data-testid="ModalAddWaybill-PurchasedDetailsTable-OrderedQuantityColumn"
                    >
                      Заказано кол-во
                    </YTableTh>
                    <YTableTh
                      class="th-color-blue"
                      data-testid="ModalAddWaybill-PurchasedDetailsTable-PlannedArrivalDateColumn"
                    >
                      Дата планируемого прихода
                    </YTableTh>
                    <YTableTh
                      class="th-color-blue"
                      data-testid="ModalAddWaybill-PurchasedDetailsTable-SupplierOrdersColumn"
                    >
                      Заказы поставщиков
                    </YTableTh>
                  </YHeadTableRow>
                </template>
                <template #body>
                  <YTableRow
                    v-for="(mat, inx) of state.materialPok"
                    :key="mat"
                    class="td-row"
                    :data-testid="`ModalAddWaybill-PurchasedmatailsTable-TableRow-${mat.id}`"
                  >
                    <!-- popover -->
                    <YTableTd
                      @click.stop="togglePopover(`materialPok${mat.id}`)"
                    >
                      <div class="modal-add-waybill__wrapper">
                        <YPopover
                          tooltip="Документы и примечание"
                          :data-testid="`${props.dataTestid}-Popover${mat.id}`"
                          :is-show="
                            state.openPopoverId === `materialPok${mat.id}`
                          "
                          :options="[
                            {
                              value: 'Документы',
                              function: () =>
                                openDocuments(
                                  mat.id,
                                  ActionEntityTypes.material
                                )
                            },
                            {
                              value: 'Примечание',
                              function: () => openDescription(mat.description)
                            },
                            {
                              value: 'Заказы',
                              function: () =>
                                returnShipmentsDateModal(
                                  mat,
                                  EntityTypes.material
                                )
                            }
                          ]"
                          @close="() => (state.openPopoverId = null)"
                        />
                      </div>
                    </YTableTd>

                    <!-- № -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-NumberCell`"
                    >
                      {{ Number(inx) + 1 }}
                    </YTableTd>

                    <!-- Наименование -->
                    <YTableTd
                      class="link left"
                      :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-NameCell`"
                      @click.stop="state.modalMaterialId = mat.id"
                    >
                      {{ mat.name }}
                    </YTableTd>

                    <!-- Кол-во на ед. -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-QuantityPerUnitCell`"
                    >
                      {{ mat.kolForIzd }}
                    </YTableTd>

                    <!-- Потребность -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-NeedCell`"
                    >
                      {{ mat.kolForIzd * state.myCount }}
                    </YTableTd>

                    <!-- Дефицит по комплектации -->
                    <YTableTd
                      class="center"
                      :class="{
                        deficit:
                          returnDeficit(
                            mat.kolForIzd * state.myCount,
                            mat.quantity
                          ) < 0
                      }"
                      :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-DeficitCell`"
                    >
                      {{
                        returnDeficit(
                          mat.kolForIzd * state.myCount,
                          mat.quantity
                        )
                      }}
                    </YTableTd>

                    <!-- Потребность по заказам склада -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-ScladNeedCell`"
                    >
                      {{ mat.shipments_kolvo }}
                    </YTableTd>

                    <!-- Общий дефицит -->
                    <YTableTd
                      class="center"
                      :class="{
                        deficit: mat.deficit < 0
                      }"
                      :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-TotalDeficitCell`"
                    >
                      {{ mat.deficit }}
                    </YTableTd>

                    <!-- Кол-во -->
                    <YTableTd
                      class="center link"
                      :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-QuantityCell`"
                      @click="
                        () => {
                          openRevisionPage(mat.id, ActionEntityTypes.material);
                        }
                      "
                    >
                      {{ mat.quantity }}
                    </YTableTd>

                    <!-- Место -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-LocationCell`"
                    >
                      {{ '-' }}
                    </YTableTd>

                    <!-- Статус -->
                    <YTableTd
                      :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-StatusCell`"
                    >
                      <YBadges
                        v-if="mat.delivery_ordered"
                        type="green"
                        disabled
                        readonly
                        :text="trueStatus()"
                      />

                      <YBadges
                        v-else
                        type="orange"
                        disabled
                        readonly
                        :text="falseStatus()"
                      />
                    </YTableTd>

                    <!-- Заказано кол-во -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-OrderedQuantityCell`"
                    >
                      {{ mat.delivery_ordered }}
                    </YTableTd>

                    <!-- Дата планируемого прихода -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-PlannedArrivalDateCell`"
                    >
                      {{ '-' }}
                    </YTableTd>

                    <!-- Заказы поставщиков -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-PurchasedmatailsTable-Row${mat.id}-SupplierOrdersCell`"
                    >
                      {{ '-' }}
                    </YTableTd>
                  </YTableRow>
                </template>
              </YTable>
            </div>
          </Accordion>

          <Accordion class="accordion" title="Материалы" open>
            <div
              class="table-scroll"
              data-testid="ModalAddWaybill-CbedTable-Wrapper"
            >
              <YTable
                class="modal-add-waybill__table"
                data-testid="ModalAddWaybill-MaterialsTable-Table"
              >
                <template #colspan>
                  <col style="width: 28px" />
                  <col style="width: 28px" />
                  <col style="width: 227px" />
                  <col style="width: 70px" />
                  <col style="width: 110px" />
                  <col style="width: 120px" />
                  <col style="width: 115px" />
                  <col style="width: 115px" />
                  <col style="width: 80px" />
                  <col style="width: 62px" />
                  <col style="width: 115px" />
                  <col style="width: 90px" />
                  <col style="width: 160px" />
                  <col style="width: 115px" />
                </template>
                <template #head>
                  <YHeadTableRow
                    data-testid="ModalAddWaybill-MaterialsTable-FirstHeaderRow"
                  >
                    <YTableTh rowspan="2" />
                    <YTableTh
                      data-testid="ModalAddWaybill-MaterialsTable-NumberColumn"
                      rowspan="2"
                    >
                      №
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-MaterialsTable-NameColumn"
                      rowspan="2"
                    >
                      Наименование
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-MaterialsTable-QuantityPerUnitColumn"
                      rowspan="2"
                    >
                      Кол-во на ед.
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-MaterialsTable-NeedColumn"
                      rowspan="2"
                    >
                      Потребность
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-MaterialsTable-DeficitColumn"
                      rowspan="2"
                    >
                      Дефицит по комплектации
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-MaterialsTable-ScladNeedColumn"
                      rowspan="2"
                    >
                      Потребность по заказам склада
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-MaterialsTable-TotalDeficitColumn"
                      rowspan="2"
                    >
                      Общий дефицит
                    </YTableTh>
                    <YTableTh
                      colspan="2"
                      data-testid="ModalAddWaybill-MaterialsTable-OnScladColumns"
                    >
                      На складе
                    </YTableTh>
                    <YTableTh
                      data-testid="ModalAddWaybill-MaterialsTable-StatusColumn"
                      rowspan="2"
                    >
                      Статус <br />(со склада, деф. сборок)
                    </YTableTh>
                    <YTableTh
                      colspan="3"
                      data-testid="ModalAddWaybill-MaterialsTable-SupplierOrdersColumns"
                    >
                      Заказано у поставщиков
                    </YTableTh>
                  </YHeadTableRow>
                  <YHeadTableRow
                    data-testid="ModalAddWaybill-MaterialsTable-SecondHeaderRow"
                  >
                    <YTableTh
                      class="th-color-blue border-left"
                      data-testid="ModalAddWaybill-MaterialsTable-QuantityColumn"
                    >
                      Кол-во
                    </YTableTh>
                    <YTableTh
                      class="th-color-blue"
                      data-testid="ModalAddWaybill-MaterialsTable-LocationColumn"
                    >
                      Место
                    </YTableTh>
                    <YTableTh
                      class="th-color-blue"
                      data-testid="ModalAddWaybill-MaterialsTable-OrderedQuantityColumn"
                    >
                      Заказано кол-во
                    </YTableTh>
                    <YTableTh
                      class="th-color-blue"
                      data-testid="ModalAddWaybill-MaterialsTable-PlannedArrivalDateColumn"
                    >
                      Дата планируемого прихода
                    </YTableTh>
                    <YTableTh
                      class="th-color-blue"
                      data-testid="ModalAddWaybill-MaterialsTable-SupplierOrdersColumn"
                    >
                      Заказы поставщиков
                    </YTableTh>
                  </YHeadTableRow>
                </template>

                <template #body>
                  <YTableRow
                    v-for="(mat, inx) of state.material"
                    :key="mat"
                    class="td-row"
                    :data-testid="`ModalAddWaybill-MaterialsTable-TableRow-${mat.id}`"
                  >
                    <!-- popover -->
                    <YTableTd @click.stop="togglePopover(`mat${mat.id}`)">
                      <div class="modal-add-waybill__wrapper">
                        <YPopover
                          tooltip="Документы и примечание"
                          :data-testid="`${props.dataTestid}-Popover${mat.id}`"
                          :is-show="state.openPopoverId === `mat${mat.id}`"
                          :options="[
                            {
                              value: 'Документы',
                              function: () =>
                                openDocuments(
                                  mat.id,
                                  ActionEntityTypes.material
                                )
                            },
                            {
                              value: 'Примечание',
                              function: () => openDescription(mat.description)
                            },
                            {
                              value: 'Заказы',
                              function: () =>
                                returnShipmentsDateModal(
                                  mat,
                                  EntityTypes.material
                                )
                            }
                          ]"
                          @close="() => (state.openPopoverId = null)"
                        />
                      </div>
                    </YTableTd>

                    <!-- № -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-NumberCell`"
                    >
                      {{ Number(inx) + 1 }}
                    </YTableTd>

                    <!-- Наименование -->
                    <YTableTd
                      class="link left"
                      :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-NameCell`"
                      @click.stop="state.modalMaterialId = mat.id"
                    >
                      {{ mat.name }}
                    </YTableTd>

                    <!-- Кол-во на ед. -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-QuantityPerUnitCell`"
                    >
                      {{ mat.kolForIzd }}
                    </YTableTd>

                    <!-- Потребность -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-NeedCell`"
                    >
                      {{ mat.kolForIzd * state.myCount }}
                    </YTableTd>

                    <!-- Дефицит по комплектации -->
                    <YTableTd
                      class="center"
                      :class="{
                        deficit:
                          returnDeficit(
                            mat.kolForIzd * state.myCount,
                            mat.quantity
                          ) < 0
                      }"
                      :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-DeficitCell`"
                    >
                      {{
                        returnDeficit(
                          mat.kolForIzd * state.myCount,
                          mat.quantity
                        )
                      }}
                    </YTableTd>

                    <!-- Потребность по заказам покупателя -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-ScladNeedCell`"
                    >
                      {{ mat.shipments_kolvo }}
                    </YTableTd>

                    <!-- Общий дефицит -->
                    <YTableTd
                      class="center"
                      :class="{
                        deficit: mat.deficit < 0
                      }"
                      :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-TotalDeficitCell`"
                    >
                      {{ mat.deficit }}
                    </YTableTd>

                    <!-- Кол-во -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-QuantityCell`"
                    >
                      {{ mat.quantity }}
                    </YTableTd>

                    <!-- Место -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-LocationCell`"
                    >
                      {{ '-' }}
                    </YTableTd>

                    <!-- Статус -->
                    <YTableTd
                      :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-StatusCell`"
                    >
                      <YBadges
                        v-if="mat.delivery_ordered"
                        type="green"
                        disabled
                        readonly
                        :text="trueStatus()"
                      />

                      <YBadges
                        v-else
                        type="orange"
                        disabled
                        readonly
                        :text="falseStatus()"
                      />
                    </YTableTd>

                    <!-- Заказано кол-во -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-OrderedQuantityCell`"
                    >
                      {{ mat.delivery_ordered }}
                    </YTableTd>

                    <!-- ата планируемого прихода -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-PlannedArrivalDateCell`"
                    >
                      {{ '-' }}
                    </YTableTd>

                    <!-- Заказы поставщиков -->
                    <YTableTd
                      class="center"
                      :data-testid="`ModalAddWaybill-MaterialsTable-Row${mat.id}-SupplierOrdersCell`"
                    >
                      {{ '-' }}
                    </YTableTd>
                  </YTableRow>
                </template>
              </YTable>
            </div>
          </Accordion>
        </div>

        <MiniLoader
          v-else
          data-testid="ModalAddWaybill-ControlButtons-MiniLoader"
        />
        <div
          v-if="!state.miniLoader && props.typeOpen !== 'see'"
          id="btnelement"
          class="action-buttons"
          data-testid="ModalAddWaybill-ControlButtons-Container"
        >
          <YButton
            data-testid="ModalAddWaybill-ControlButtons-CancelButton"
            type="outline"
            @click="closeModal"
          >
            Отменить
          </YButton>
          <YButton
            data-testid="ModalAddWaybill-ControlButtons-ActualizeButton"
            @click="initFetch(true)"
          >
            Обновить
          </YButton>

          <div>
            <YButton
              data-testid="ModalAddWaybill-ControlButtons-PrintButton"
              type="outline"
              @click="printInit"
            >
              <template v-slot:left-icon>
                <YIcon name="printer" :height="16" :width="16" />
              </template>
              Печать
            </YButton>

            <template v-if="props.typeOpen === 'add'">
              <YButton
                v-if="state.hasAcess"
                data-testid="ModalAddWaybill-ControlButtons-CreateIncomeButton"
                type="outline"
                @click="createWaybill"
              >
                Создать приход
              </YButton>

              <div
                v-if="state.hasAcess"
                data-testid="ModalAddWaybill-ControlButtons-AccessDiv"
              >
                <YTooltip
                  hint="Вы не можете скомплектовать набор из-за недостатка комплектующих"
                  hint-class="button-tooltip"
                  position="top-right"
                  :is-can-show="!state.isCanCompletations"
                >
                  <YButton
                    data-testid="ModalAddWaybill-ControlButtons-CompleteSetButton"
                    type="outline"
                    :disabled="!state.isCanCompletations"
                    @click="createComplectKit"
                  >
                    Скомплектовать
                  </YButton>
                </YTooltip>
              </div>
            </template>
          </div>
        </div>
      </div>
    </div>

    <!-- Modals -->
    <ModalOperationPathMetaloworking
      :data-testid="`ModalAddWaybill-ControlButtons-ModalOperationPathMetaloworking${state.metalProps?.id}`"
      :metaloworkingId="state.metalProps?.id"
      :open="state.isShowMetalloworkinOperationModal"
      @unmount-close="unmountOperationPathMo"
    />
    <ModalOperationPath
      :assemble-id="state.assemblyProps?.id"
      :open="!!state.assemblyProps"
      @unmount-close="state.assemblyProps = null"
    />
    <ModalShipmentsToIzed
      v-if="state.shipmentKey"
      :id="state.idForSchipment"
      :key="state.shipmentKey"
      :data-testid="`ModalAddWaybill-ControlButtons-ModalShipmentsToIzed${state.idForSchipment}`"
      :type="state.typeForShipment"
    />
    <ModalAttachFileComponent
      v-model="state.itemFiles"
      :data-testid="`ModalAddWaybill-ControlButtons-ModalOpenFile`"
      :open="state.showModalOpenFile"
      @close="state.showModalOpenFile = false"
    />
    <ModalDescription
      :data-testid="`ModalAddWaybill-ControlButtons-ModalDescription`"
      :open="state.modalDescription"
      :parametrs="state.description"
      @close="state.modalDescription = false"
    />
    <ModalDetal
      :id="state.modalDetalId"
      :data-testid="`OstatkPCBD-ModalDetal${state.modalDetalId}`"
      :open="!!state.modalDetalId"
      @unmount="state.modalDetalId = null"
    />
    <ModalCbed
      :id="state.modalCbedId"
      :data-testid="`ModalAddWaybill-ControlButtons-ModalCbed${state.modalCbedId}`"
      :open="!!state.modalCbedId"
      @unmount="state.modalCbedId = null"
    />
    <ModalMaterialInformation
      :id="state.modalMaterialId"
      :data-testid="`ModalAddWaybill-ControlButtons-ModalMaterial${state.modalMaterialId}`"
      :open="!!state.modalMaterialId"
      @close="state.modalMaterialId = null"
    />
    <ModalShipments
      :data-testid="`ModalAddWaybill-ControlButtons-ModalShipments${state.shipmentsId}`"
      :id-shipments="state.shipmentsId"
      :open="state.isShowShipmentModal"
      @unmount-close="unmountCloseShipmentsModal"
    />
    <ModalWorker
      data-testid="ModalAddWaybill-ControlButtons-ModalWorker"
      :open="state.isShowWorkerModal"
      :stock-order-id="state.selectWorkerId"
      @unmount-close="unmountCloseWorkerModal"
    />
    <ModalComing
      :open="state.comingModal"
      :parent-data="{
        parentId: state.ass?.cbed_id,
        parentType: state.ass?.type_izd
      }"
      @unmount-close="state.comingModal = false"
    />
    <ModalNeedShipmentsToSclad
      :id="state.selectIzd?.id"
      :acess="state.hasAcess"
      :data-testid="`ModalAddWaybill-ControlButtons-ModalNeedShipmentsToSclad${state.typeSelectIzd}`"
      :open="state.isShowBelongin"
      :type="state.typeSelectIzd"
      @unmount-close="unmountCloseModal"
    />

    <ModalAddWaybill
      type-open="add"
      :assembly-id="state.selectedAssembleId"
      :open="state.isShowAddWaybillModal"
      @close="unmountCloseModal"
    />
  </ModalRight>
</template>

<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Комплектация сборок на план
 * [DiscoveryConditions]:
 * Кликнул на "картинку с изделием СБ"
 */
import print from 'print-js';
import { showMessage } from '@/utils/';
import { random } from 'lodash';
import ModalDescription from '@/UI/ModalDescription.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalWorker from '@/components/Sclad/ModalWorker.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import TableZag from '@/components/Metalloworking/TableZag.vue';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';
import ModalShipments from '@/components/IssueShipment/ModalShipments.vue';
import ModalComing from '@/components/Sclad/ComingToSclad/ModalComing.vue';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath.vue';
import ModalNeedShipmentsToSclad from '@/components/Sclad/ModalNeedShipmentsToSclad.vue';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking.vue';
import { computed, nextTick, reactive, watch } from 'vue';
import useShipmentsForIzd from '@/extensions/use-shipments-for-Izd';
import { useAuthStore } from '@/stores/auth';
import { useAssembleStore } from '@/stores/assemble';
import { useStockOrderStore } from '@/stores/stock-order';
import {
  IModalAddNewWaybillEmits,
  IModalAddNewWaybillProps
} from '@/components/Sclad/Complect/interfaces/interfaces';
import {
  ActionEntityTypes,
  compareShipmentWorkingDate,
  compressJson,
  EntityTypes,
  IzdType,
  ModelCbed,
  ModelComment,
  ModelDetal,
  ModelMaterial,
  ModuleInclude,
  moreMinusNum,
  Neo4jEntityTypes,
  openInNewTab,
  PromisePoolService
} from '@pksep/zod-shared';
import ModalRight from '@/UI/ModalRight.vue';
import MediaSlider from '@/components/FileBase/MediaSlider.vue';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import Accordion from '@/UI/Accordion/Accordion.vue';
import { useDetalStore } from '@/stores/detal';
import ModalAttachFileComponent from '@/components/FileBase/ModalAttachFileComponent.vue';
import { useMaterialStore } from '@/stores/material';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import MiniLoader from '@/UI/MiniLoader.vue';
import { useRouter } from 'vue-router';
import CommentItemView from '@/components/Comments/CommentItemView.vue';
import TableImage from '@/UI/TableImage.vue';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { isClientError } from '@pksep/reqi';
import useProduct from '@/api/product';
import useCbed from '@/api/cbed';
import TableNameCell from '@/UI/Table/TableNameCell.vue';

const stockOrderStore = useStockOrderStore();
const authStore = useAuthStore();
const assembleStore = useAssembleStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();
const materialStore = useMaterialStore();
const productStore = useProductStore();
const router = useRouter();
const { fetchById: fetchProductById, fetchGetInclude: fetchGetProductInclude } =
  useProduct();
const { fetchById: fetchCbedById, fetchIncludesCbed } = useCbed();

const props = withDefaults(defineProps<IModalAddNewWaybillProps>(), {
  typeOpen: 'see'
});
const emits = defineEmits<IModalAddNewWaybillEmits>();

const state = reactive({
  ass: null,
  product: null,
  stockOrders: [],

  allKolvo: 0,
  allKolvoLeftToDo: 0,

  detal: [],
  cbed: [],
  materialPok: [],
  material: [],
  loader: true,

  initListDetal: [],
  initListCbed: [],
  initListMaterial: [],
  initListPokMaterial: [],

  metalProps: null,
  assemblyProps: null,

  idForSchipment: null,
  typeForShipment: null,
  shipmentKey: null,

  showModalOpenFile: false,
  itemFiles: [],

  description: null,
  modalDescription: false,

  myCount: 0,
  miniLoader: false,
  modalCbedId: null,
  modalDetalId: null,
  modalMaterialId: null,
  isShowShipmentModal: false,
  isShowAssembleModal: false,
  isShowMetalloworkinOperationModal: false,
  shipmentsId: null,
  isShowAddWaybillModal: false,
  selectedAssembleId: null,
  isShowBelongin: false,
  isShowModalComing: false,

  selectWorkerId: null,
  isShowWorkerModal: false,
  isCanCompletations: true,
  activeShipmentId: null,
  comingModal: false,
  selectIzd: null,
  typeSelectIzd: null,
  shipmentsList: [],
  avaPath: '',
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'completeSets', true)
  ),

  actualScladShips: 0,
  openPopoverId: null,
  selectedAss: null,

  documents: []
});

const maxMeKol = computed(() => {
  if (props.typeOpen === 'change' || !props.assemblyId) {
    return Infinity;
  }

  return moreMinusNum(state.actualScladShips - state.ass.collected);
});

const modalLabel = computed(() => {
  let type = 'изделия';

  if (state.ass?.type_izd === ActionEntityTypes.cbed || props.cbedId)
    type = 'сборки';

  if (props.typeOpen === 'change') return 'Комплектация' + ' ' + type;

  const label = `Накладная на комплектацию ${type}`;

  return label;
});

const informationLabel = computed(() => {
  if (props.assemblyId)
    state.ass?.type_izd === ActionEntityTypes.cbed
      ? 'сборочной единице'
      : 'изделию';

  if (props.cbedId) return 'сборочной единице';

  return 'изделию';
});

const { sortedShipmentsAndWorkings, counAllKolvoIzd } =
  useShipmentsForIzd(state);

watch(
  () => props.open,
  () => {
    if (props.open) {
      initFetch();
    } else {
      state.comingModal = false;
      state.activeShipmentId = null;
      state.modalDescription = false;
      state.shipmentKey = null;
      state.assemblyProps = null;
      state.metalProps = null;
      state.cbed = [];
      state.detal = [];
      state.material = [];
      state.materialPok = [];
    }
  }
);

watch(
  () => state.myCount,
  async () => {
    await nextTick();

    state.miniLoader = true;
    watchCountsForComplit();
    state.miniLoader = false;
  }
);

const unmountCloseModal = (): void => {
  state.isShowModalComing = false;
  state.isShowAssembleModal = false;
  state.isShowBelongin = false;
  state.isShowAddWaybillModal = false;
};

const unmountOperationPathMo = () => {
  state.metalProps = null;
  state.isShowMetalloworkinOperationModal = false;
};

const handleOpenComplect = (
  id?: number,
  childId: string = 'null',
  childType: string = 'null'
): void => {
  if (!id) return;
  const route = router.resolve({
    name: 'complect-kit',
    params: {
      assembly_id: id,
      childId,
      childType
    }
  });
  openInNewTab(route.fullPath);
};

const handleUpdateComment = (comment: ModelComment) => {
  emits('unmount-update-comment', comment);
};

const getPrecentComplect = (ass: any): number => {
  if (!ass?.collected) return 0;

  const result = (ass.collected / ass.kolvo_shipments) * 100;
  return Math.ceil(result);
};

const openNeedsShipmentsToSclad = (izd, type) => {
  state.selectIzd = izd;
  if (!state.selectIzd?.id) return showMessage('', 'Деталь не выбрана', 'w');

  state.typeSelectIzd = type;
  state.isShowBelongin = true;
};

const returnDeficit = (needs, kolvo) => {
  return -moreMinusNum(needs - kolvo);
};

const returnFirstDate = shipments => {
  return compareShipmentWorkingDate({ shipment: shipments[0] });
};

const openRevisionPage = (
  entityId: number,
  entityType: ActionEntityTypes
): void => {
  const route = router.resolve({
    name: 'revision',
    params: {
      entityId,
      entityType
    }
  });
  openInNewTab(route.fullPath);
};

const falseStatus = () => {
  return 'Не заказано';
};

const openOperationPathAssembly = cbed => {
  let ass = cbed?.assemble;

  if (props.cbedId || props.productId) {
    if (cbed.assemble?.length) ass = cbed.assemble[0];
  }

  if (!ass) return showMessage('', 'СБ не отправлена на сборку', 'i');
  if (ass?.cbed?.techProcesses) {
    ass.tech_process = ass.cbed.techProcesses;
  } else if (cbed.techProcesses) {
    ass.tech_process = cbed.techProcesses;
  }

  if (!ass?.tech_process?.operations)
    return showMessage('', 'Открыть операцию нельзя', 'w');

  state.assemblyProps = ass;
};

const trueStatus = () => {
  return 'Заказано';
};

const openOperationPathMetall = (detal: any): void => {
  let metal = detal.metaloworking;

  if (props.cbedId || props.productId) {
    if (detal.metaloworking?.length) metal = detal.metaloworking[0];
  }

  if (detal.production_ordered <= 0) {
    return showMessage(
      '',
      'Деталь не заказана на производство, не возможно открыть операцию',
      'w'
    );
  }

  if (metal?.detal?.techProcesses) {
    metal.tech_process = metal.detal.techProcesses;
  } else if (detal?.techProcesses) {
    metal.tech_process = detal.techProcesses;
  }

  if (!metal?.tech_process?.operations)
    return showMessage('', 'Нет операций в технологическом процессе!', 'w');

  state.metalProps = metal;
  state.isShowMetalloworkinOperationModal = true;
};

const returnShipmentsDateModal = (izd, type = EntityTypes.cbed) => {
  state.typeForShipment = type;
  state.idForSchipment = izd.id;
  state.shipmentKey = random(1, 999);
};

const togglePopover = (key: string) =>
  (state.openPopoverId = state.openPopoverId === key ? null : key);

const openDocuments = async (id: number, type: ActionEntityTypes) => {
  if (!id) return showMessage('', 'Документов нет', 'w');

  const { documents } =
    type === ActionEntityTypes.cbed
      ? await cbedStore.fetchIncludesCbed({
          includes: ['documents'],
          id
        })
      : type === ActionEntityTypes.detal
        ? await detalStore.fetchIncludesDetal({
            includes: ['documents'],
            id
          })
        : await materialStore.getIncludeForMaterial({
            includes: ['documents'],
            id
          });

  if (documents && documents.length) {
    state.showModalOpenFile = true;
    state.itemFiles = documents;
  } else showMessage('', 'Документов нет', 'w');
};

const openDescription = (desc: string) => {
  state.description = desc;
  state.modalDescription = true;
};

const printInit = () => {
  const id_table = 'tablebody' + state.ass?.id;

  const style = document.createElement('style');
  style.textContent = `.link { color: black !important; }`;
  document.head.appendChild(style);

  print({
    printable: id_table,
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Комплектация сборки',
    font_size: '10pt',
    maxWidth: '100%',
    ignoreElements: ['btnelement'],
    style: `
      @media print {
        * {
          overflow: visible !important;
          height: auto !important;
        }
        body {
          zoom: 0.7;
        }
      }
    `
  } as any);

  style.remove();
};

const createComplectKit = async () => {
  if (!state.activeShipmentId) return showMessage('', 'Выберите заказ', 'w');

  if (!props.assemblyId) return showMessage('', 'Сборка не выбрана', 'w');

  state.loader = true;
  const res = await assembleStore.fetchCreateAssembleKit({
    kolvoCollected: Number(state.myCount),
    assembleId: state.ass.id,
    actionSendlerId: 0,
    shipmentsIds: state.activeShipmentId === -1 ? [] : [state.activeShipmentId],
    listCbed: compressJson(JSON.stringify(state.initListCbed)),
    listDetal: compressJson(JSON.stringify(state.initListDetal))
  });
  state.loader = false;

  if (res) showMessage('', 'Собрано!', 's');

  return closeModal();
};

const openDetal = (detal: ModelDetal): void => {
  state.modalDetalId = detal.id;
};

const openCbed = (cbed: ModelCbed): void => {
  if (!cbed?.id)
    return showMessage('', 'Не удалось открыть модальное окно', 'w');

  state.modalCbedId = cbed.id;
};

const openShipments = _id => {
  state.isShowShipmentModal = true;
  state.shipmentsId = _id;
};

const unmountCloseShipmentsModal = (): void => {
  state.isShowShipmentModal = false;
};

const openScladShipments = work => {
  if (work?.id) return false;
  state.selectWorkerId = work.id;
  state.isShowWorkerModal = true;
};

const unmountCloseWorkerModal = (): void => {
  state.isShowWorkerModal = false;
};

const watchCountsForComplit = () => {
  state.isCanCompletations = true;

  for (const item of state.detal) {
    if (!item) continue;

    const { in_kit } = item;

    const listDetalItem = state.initListDetal.find(i => i.id === item.id);

    if (!listDetalItem) continue;

    const quantity = listDetalItem?.quantity || 0;

    const kolvo = item?.quantity || 0;
    const needs = quantity * state.myCount;
    item.kolForIzd = quantity;

    if (needs > kolvo - in_kit) state.isCanCompletations = false;
  }

  for (const item of state.cbed) {
    if (!item) continue;

    const { in_kit } = item;

    const listCbedItem = state.initListCbed.find(i => i.id === item.id);

    if (!listCbedItem) continue;

    const quantity = listCbedItem?.quantity || 0;

    const kolvo = item?.quantity || 0;
    const needs = quantity * state.myCount;
    item.kolForIzd = quantity;

    if (needs > kolvo - in_kit) state.isCanCompletations = false;
  }

  for (const item of state.material.concat(state.materialPok)) {
    if (!item) continue;

    let listMaterialItem = state.initListMaterial.find(i => i.id === item.id);

    if (!listMaterialItem)
      listMaterialItem = state.initListPokMaterial.find(i => i.id === item.id);

    if (!listMaterialItem) continue;

    const quantity = listMaterialItem?.quantity || 0;

    const { material_kolvo, in_kit } = item;
    const needs = quantity * state.myCount;
    item.kolForIzd = quantity;

    // Если по потребности больше чем кол-ва = значит скомплектовать не можем.
    if (needs > material_kolvo - in_kit) state.isCanCompletations = false;
  }
};

const handleDoubleClickToWaybill = <
  T extends { production_ordered: number; assemble_id: number }
>(
  cbed: T
): void => {
  if (cbed.production_ordered) {
    state.selectedAssembleId = cbed.assemble_id;
    state.isShowAddWaybillModal = true;
  } else {
    showMessage('', 'Сборка не заказана', 'w');
  }
};

const createWaybill = () => {
  state.comingModal = true;
};

const addShipments = (id: number) => {
  state.activeShipmentId = state.activeShipmentId === id ? null : id;
};

/**
 * Подгружает дочерние cbed
 *
 * Используется для подгрузки для основной cbed
 * @param ids
 */
const getCbedByIds = async (ids: number[]): Promise<ModelCbed[]> => {
  const promises = [];
  const pool = new PromisePoolService(3);
  const cbeds = [];
  for (const id of ids) {
    promises.push(async () => {
      const cbed = await fetchCbedById({
        id,
        modelsInclude: [ModuleInclude.assemble, ModuleInclude.techProcess]
      });

      cbeds.push(cbed);
    });
  }

  await pool.runTasks(promises);

  return cbeds;
};

/**
 * Инициализирует по assemble
 */
const initByAssembleId = async () => {
  // подгружаем сборку
  state.ass = await assembleStore.fetchAssembleWaybil(props.assemblyId);

  // Закрываем если нет информации
  if (!state.ass) {
    state.loader = false;
    closeModal();
    return;
  }

  state.initListCbed = state.ass.cbed.listCbed.slice(0);
  state.initListDetal = state.ass.cbed.listDetal.slice(0);

  state.shipmentsList = state.ass.assembleShipments;

  state.cbed = state.ass.cbeds;
  state.detal = state.ass.detal;
  state.materialPok = state.ass.materialPok;
  state.material = state.ass.material;
  state.avaPath = state.ass.ava_path;
};

/**
 * Инициализирует по cbed
 */

const initByCbedId = async () => {
  try {
    const promise = [
      // Получаем актульные заказы
      (async () => {
        const include = await fetchIncludesCbed({
          id: props.cbedId,
          includes: ['documents']
        });
        state.documents = include?.documents || [];
      })(),

      // Получаем данные по продукту
      (async () => {
        const cbed = await fetchCbedById({
          id: props.cbedId,
          modelsInclude: [
            ModuleInclude.cbed,
            ModuleInclude.detal,
            ModuleInclude.material
          ],
          isExtension: true
        });

        // Продукт
        state.product = cbed;

        state.initListCbed = cbed.listCbed.slice(0);
        state.initListDetal = cbed.listDetal.slice(0);
        state.initListMaterial = cbed.materialList.slice(0);
        state.initListPokMaterial = cbed.listPokDet.slice(0);

        const cbedIds = cbed.listCbed.map(i => i.id);
        state.cbed = await getCbedByIds(cbedIds);
        // фильтруем по спецификации
        state.detal = cbed.detals.filter(item =>
          state.initListDetal.find(i => i.id === item.id)
        );

        // Делим материалы на покупные и производимые
        setMaterials(cbed.materials);

        state.avaPath = cbed.ava_path;
      })()
    ];

    await Promise.all(promise);
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'w');
      return;
    }

    throw error;
  }
};

const initByProductId = async (): Promise<void> => {
  try {
    const promise = [
      // Получаем актульные заказы
      (async () => {
        const include = await fetchGetProductInclude(props.productId, {
          includes: ['shipments', 'documents']
        });
        state.shipmentsList = include.shipments;
        state.documents = include?.documents || [];
      })(),

      // Получаем данные по продукту
      (async () => {
        const product = await fetchProductById({
          id: props.productId,
          modelsInclude: [
            ModuleInclude.cbed,
            ModuleInclude.detal,
            ModuleInclude.material
          ]
        });

        // Продукт
        state.product = product;

        state.initListCbed = product.listCbed.slice(0);
        state.initListDetal = product.listDetal.slice(0);
        state.initListMaterial = product.materialList.slice(0);
        state.initListPokMaterial = product.listPokDet.slice(0);

        // фильтруем по спецификации
        state.cbed = product.cbeds.filter(item =>
          state.initListCbed.find(i => i.id === item.id)
        );
        state.detal = product.detals.filter(item =>
          state.initListDetal.find(i => i.id === item.id)
        );

        // Делим материалы на покупные и производимые
        setMaterials(product.materials);

        state.avaPath = product.ava_path;
      })()
    ];

    await Promise.all(promise);
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'w');
      return;
    }

    throw error;
  }
};

/**
 * Устанавливает покупные и производимые метериалы
 *
 * Использовать для cbed и product
 * @param materials
 */
const setMaterials = (materials: ModelMaterial[]): void => {
  state.material = [];
  state.materialPok = [];

  for (const material of materials) {
    const pokMaterial = state.initListPokMaterial.find(
      i => i.id === material.id
    );

    if (pokMaterial) state.materialPok.push(material);
    else {
      const listMaterial = state.initListMaterial.find(
        i => i.id === material.id
      );
      if (!listMaterial) continue;
      state.material.push({ ...listMaterial, ...material });
    }
  }
};

/**
 * Инициализирует документы
 */
const initDocuments = async (): Promise<void> => {
  // По assemble
  if (props.assemblyId && state.ass) {
    if (ActionEntityTypes.product === state.ass?.type_izd) {
      const res = await productStore.fetchIncludesProduct({
        id: state.ass.cbed_id,
        includes: ['documents']
      });

      state.documents = res?.documents || [];
    } else if (state.ass?.cbed_id) {
      const res = await cbedStore.fetchIncludesCbed({
        id: state.ass.cbed_id,
        includes: ['documents']
      });

      state.documents = res?.documents || [];
    }

    return;
  }
};

const initFetch = async (isUpdate = false) => {
  if (
    !props.typeOpen ||
    (!props.assemblyId && !props.cbedId && !props.productId)
  ) {
    showMessage('', 'Произошла проблема при передачи данных', 'i');
    return closeModal();
  }

  state.allKolvo = 0;
  state.allKolvoLeftToDo = 0;
  state.stockOrders = [];
  state.shipmentsList = [];
  state.documents = [];

  state.loader = true;

  if (props.assemblyId) {
    await initByAssembleId();
  } else if (props.productId) {
    await initByProductId();
  } else if (props.cbedId) {
    await initByCbedId();
  }

  await initDocuments();

  // Нужно получить все сборки которые только есть у объекта.

  let working;
  if (props.assemblyId) {
    working = await stockOrderStore.fetchStockOrderByObject({
      entityId: state.ass.cbed_id,
      typeObject: state.ass.type_izd
    });
  } else if (props.productId) {
    working = await stockOrderStore.fetchStockOrderByObject({
      entityId: props.productId,
      typeObject: IzdType.product
    });
  } else if (props.cbedId) {
    working = await stockOrderStore.fetchStockOrderByObject({
      entityId: props.cbedId,
      typeObject: IzdType.cbed
    });
  }
  state.loader = false;

  const item = state?.ass?.cbed || state.product;
  const type =
    state?.ass?.type_izd || state.product ? IzdType.product : IzdType.cbed;

  const izd = { izd: item, type };
  counAllKolvoIzd(izd);
  sortedShipmentsAndWorkings(izd, working);

  if (props.assemblyId) {
    state.actualScladShips = moreMinusNum(
      state.ass.kolvo_shipments - state.ass.kolvo_create
    );

    state.myCount = moreMinusNum(state.actualScladShips - state.ass.collected);

    if (state.myCount <= 0 && isUpdate) return closeModal();
  } else {
    state.myCount = 1;
  }

  nextTick(() => {
    watchCountsForComplit();
  });
};

const closeModal = () => {
  emits('close');
};
</script>

<style scoped>
#btnelement {
  align-items: center;
}

.header-waybill {
  display: flex;
  gap: 15px;
}
.img_preload {
  --width: 120px;
  --height: 120px;
}
th {
  font-weight: 700;
  font-size: 14px;
  line-height: 17px !important;
  height: 66px;
  color: var(--text-color);
}

h3 {
  font-size: 18px;
  margin: 0 0 15px;
  height: 21px;
}

.row1 {
  gap: 15px;
}

.td-flex {
  display: flex;
  justify-content: center;
  gap: 10px;

  & > div {
    margin: 0;
  }
}

.accordion {
  margin-bottom: 20px;
}

.action-buttons {
  display: flex;
  justify-content: center;
  background: var(--white);
  box-shadow: 0 0 22px 0 #00000012;
  padding: 15px;
  gap: 15px;
  position: sticky;
  bottom: 30px;
  height: 80px;
  border-radius: 10px;
  z-index: 9;

  & > div {
    position: absolute;
    right: 15px;
    top: 15px;
    display: flex;
    gap: 15px;
  }
}

:deep(.button-tooltip) {
  position: fixed !important;
  --hint-width: 289px;
  left: auto !important;
  transform: none !important;
  right: 100px;
}

:deep(.popover-yui-kit__options__item) {
  font-weight: 400;
}

.th-blue {
  height: 40px;
  color: var(--primary-color);
  background-color: var(--white) !important;
}

.th-color-blue {
  color: var(--primary-color);
}

.complectation {
  & > h3 {
    margin-top: 20px;
  }
  th {
    height: 50px !important;
  }
  td {
    font-weight: 400;
  }
  .left {
    text-align: left;
  }
}
.border-left {
  border-left: 0.5px solid var(--border-color) !important;
}

.td-row {
  & td {
    border-top: 0.5px solid var(--border-color) !important;
  }
}

.th-color-blue {
  border-bottom: none !important;
}

.center_block {
  width: fit-content;
  margin: auto;
}

.table-td {
  hyphens: auto;
  overflow-wrap: break-word;
}

:deep(textarea.input-yui-kit__input) {
  min-height: 105px;
}

.modal-add-waybill__table {
  --th-horizontal-padding: 2px;
}

.modal-add-waybill__wrapper {
  display: flex;
  justify-content: center;
}

.deficit {
  color: var(--error-dark-color);
}
</style>
