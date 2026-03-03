<template>
  <YModal
    class="modal right-menu-modal"
    :data-testid="props.dataTestid"
    :open="state.openModal"
    @close="closeModal"
  >
    <ModalLoader
      v-if="state.loader"
      :data-testid="`${props.dataTestid}-Loader`"
    />
    <div v-else :data-testid="`${props.dataTestid}-Content`">
      <div
        :id="`modal-complect-${props.id}`"
        class="modal-complect"
        :data-testid="`${props.dataTestid}-ModalComplect`"
      >
        <h3
          class="modal-complect__title"
          :data-testid="`${props.dataTestid}-${props.dataTestid}-Title`"
        >
          Полная спецификация
        </h3>

        <div class="head_block" :data-testid="`${props.dataTestid}-HeadBlock`">
          <BaseImage
            class="img_main"
            :alt="state.deepSpetification?.name"
            :src="state.deepSpetification?.ava_path"
          />
          <div
            class="description_main_block"
            :data-testid="`${props.dataTestid}-Description-MainBlock`"
          >
            <div :data-testid="`${props.dataTestid}-MainBlock-Name`">
              <span
                class="short-information__information-title"
                :data-testid="`${props.dataTestid}-MainBlockName-Title`"
                >Наименование:
              </span>
              <h3
                :data-testid="`${props.dataTestid}-MainBlockName-DeepSpetification`"
              >
                <span
                  :data-testid="`${props.dataTestid}-MainBlockName-DeepSpetificationName`"
                  >{{ state.deepSpetification.name }}</span
                >
                <YTooltip
                  hint="Копировать"
                  position="top-right"
                  size="small"
                  type="black"
                  :data-testid="`${props.dataTestid}-Tooltip-Copy`"
                >
                  <YCopyIcon
                    v-if="state.deepSpetification.name"
                    class="no-print"
                    :content="state.deepSpetification.name"
                    :data-testid="`${props.dataTestid}-Tooltip-CopyIcon`"
                  />
                </YTooltip>
              </h3>
            </div>

            <div
              v-if="!!state.deepSpetification.designation"
              :data-testid="`${props.dataTestid}-Tooltip-Designation`"
            >
              <span
                class="short-information__information-title"
                :data-testid="`${props.dataTestid}-Designation-Title`"
              >
                Обозначение:
              </span>
              <h3
                :data-testid="`${props.dataTestid}-Designation-DeepSpetification`"
              >
                <span
                  :data-testid="`${props.dataTestid}-DesignationDeepSpetification-Title`"
                >
                  {{ state.deepSpetification.designation }}</span
                >
                <YTooltip
                  hint="Копировать"
                  position="top-right"
                  size="small"
                  type="black"
                  :data-testid="`${props.dataTestid}-DesignationDeepSpetification-Tooltip`"
                >
                  <YCopyIcon
                    v-if="state.deepSpetification.designation"
                    class="no-print"
                    :content="state.deepSpetification.designation"
                    :data-testid="`${props.dataTestid}-DesignationDeepSpetification-CopyIcon`"
                  />
                </YTooltip>
              </h3>
            </div>

            <YButton
              id="print-button"
              class="no-print print-button"
              type="primary"
              :data-testid="`${props.dataTestid}-HandlePrint`"
              @click="handlePrint"
            >
              <template #left-icon>
                <YIcon height="16" name="printer" width="16" />
              </template>
              Печать
            </YButton>
          </div>
        </div>

        <YAccordion
          open
          :class="{
            modal_complect_accordion: true,
            disabled: !state.cbeds.length
          }"
          :data-testid="`${props.dataTestid}-Accordion-Cbed`"
        >
          <template v-slot:summary>
            <h3 :data-testid="`${props.dataTestid}-AccordionCbed-Title`">
              Сборочная единица ({{ state.cbeds.length }})
            </h3>
          </template>

          <div
            class="modal_complect_accordion__content"
            :data-testid="`${props.dataTestid}-AccordionCbed-Content`"
          >
            <div class="table-yui-kit__border">
              <table
                class="table-yui-kit"
                :data-testid="`${props.dataTestid}-AccordionCbed-Table`"
              >
                <thead
                  class="table-yui-kit__thead"
                  :data-testid="`${props.dataTestid}-TableCbed-Thead`"
                >
                  <tr
                    class="table-yui-kit__tr"
                    :data-testid="`${props.dataTestid}-Thead-TableRow`"
                  >
                    <th
                      class="table-yui-kit__th colored"
                      width="66px"
                      :data-testid="`${props.dataTestid}-Thead-Number`"
                    >
                      №
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="85px"
                      :data-testid="`${props.dataTestid}-Thead-TypeParent`"
                    >
                      Тип родителя
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="170px"
                      :data-testid="`${props.dataTestid}-Thead-ImageParent`"
                    >
                      Изображение родителя
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="140px"
                      :data-testid="`${props.dataTestid}-Thead-DesignationParent`"
                    >
                      Обозначение родителя
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="85px"
                      :data-testid="`${props.dataTestid}-Thead-CountByParent`"
                    >
                      Кол-во по родителю
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="325px"
                      :data-testid="`${props.dataTestid}-Thead-Photo`"
                    >
                      Фото
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="240px"
                      :data-testid="`${props.dataTestid}-Thead-Designation`"
                    >
                      Обозначение
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="475px"
                      :data-testid="`${props.dataTestid}-Thead-Name`"
                    >
                      Наименование СБ
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      :data-testid="`${props.dataTestid}-Thead-Needs`"
                    >
                      Потребность
                    </th>
                  </tr>
                </thead>
                <tbody
                  class="table-yui-kit__tbody"
                  :data-testid="`${props.dataTestid}-CbedsTbody-Needs`"
                >
                  <template v-for="(cbed, inx) of state.cbeds" :key="cbed.id">
                    <tr
                      v-for="(parent, parentIndex) in cbed.parents"
                      :key="parent.id"
                      class="table-yui-kit__tr"
                      :data-testid="`${props.dataTestid}-CbedsTbodyRow${cbed.id}-${parentIndex}`"
                      @click="showInformIzdel(cbed.id, ActionEntityTypes.cbed)"
                    >
                      <td
                        v-if="parentIndex === 0"
                        class="table-yui-kit__td"
                        :data-testid="`${props.dataTestid}-CbedsTbody-Number${parentIndex}-${cbed.id}`"
                        :rowspan="cbed?.rowColumn"
                      >
                        {{ inx + 1 }}
                      </td>

                      <td
                        class="table-yui-kit__td center extra-small-padding"
                        :data-testid="`${props.dataTestid}-CbedsTbody-ParentType${parentIndex}-${cbed.id}`"
                      >
                        {{ $tt(`entityNames.${parent.parent_type}`) }}
                      </td>

                      <td
                        class="table-yui-kit__td center extra-small-padding"
                        :data-testid="`${props.dataTestid}-CbedsTbody-ParentImage${parentIndex}-${cbed.id}`"
                      >
                        <div
                          :data-testid="`${props.dataTestid}-CbedsTbody-ParentImage-Wrapper`"
                        >
                          <BaseImage
                            class="img_preload"
                            :alt="parent.parent_ava"
                            :src="parent.parent_ava"
                          />
                        </div>
                      </td>

                      <td
                        class="table-yui-kit__td left"
                        :data-testid="`${props.dataTestid}-CbedsTbody-ParentDesignation${parentIndex}-${cbed.id}`"
                      >
                        {{ parent?.parent_designation || 'нет' }}
                      </td>

                      <td
                        class="table-yui-kit__td center"
                        :data-testid="`${props.dataTestid}-CbedsTbody-ParentNeeds${parentIndex}-${cbed.id}`"
                      >
                        {{ parent.needsByParent }}
                      </td>

                      <template v-if="parentIndex === 0">
                        <td
                          class="table-yui-kit__td extra-small-padding"
                          :data-testid="`${props.dataTestid}-CbedsTbody-Image${parentIndex}-${cbed.id}`"
                          :rowspan="cbed?.rowColumn"
                        >
                          <div
                            :data-testid="`${props.dataTestid}-CbedsTbody-Image-Wrapper`"
                          >
                            <BaseImage
                              class="img_preload"
                              :alt="cbed.ava_path"
                              :data-testid="`${props.dataTestid}-CbedsTbody-Image`"
                              :src="cbed.ava_path"
                            />
                          </div>
                        </td>

                        <td
                          class="table-yui-kit__td left"
                          :data-testid="`${props.dataTestid}-CbedsTbody-Designation${parentIndex}-${cbed.id}`"
                          :rowspan="cbed?.rowColumn"
                        >
                          {{ cbed.designation }}
                        </td>

                        <td
                          class="table-yui-kit__td left"
                          :data-testid="`${props.dataTestid}-CbedsTbody${parentIndex}-Name${cbed.id}`"
                          :rowspan="cbed?.rowColumn"
                        >
                          {{ cbed.name }}
                          <AlertTriangle
                            v-if="cbed?.attention"
                            :text="cbed?.description"
                          />
                          <DiscontinuedIcon v-if="cbed.discontinued" />
                        </td>

                        <td
                          class="table-yui-kit__td center"
                          :data-testid="`ModalComplect-CbedsTableBody${parentIndex}-commonNeeds${cbed.id}`"
                          :rowspan="cbed?.rowColumn"
                        >
                          {{ cbed.commonNeeds }}
                        </td>
                      </template>

                      <template v-else>
                        <td
                          style="display: none"
                          :data-testid="`${props.dataTestid}-CbedsTbody-1Empty${parentIndex}`"
                        ></td>
                        <td
                          style="display: none"
                          :data-testid="`${props.dataTestid}-CbedsTbody-2Empty${parentIndex}`"
                        ></td>
                        <td
                          style="display: none"
                          :data-testid="`${props.dataTestid}-CbedsTbody-3Empty${parentIndex}`"
                        ></td>
                        <td
                          style="display: none"
                          :data-testid="`${props.dataTestid}-CbedsTbody-4Empty${parentIndex}`"
                        ></td>
                        <td
                          style="display: none"
                          :data-testid="`${props.dataTestid}-CbedsTbody-5Empty${parentIndex}`"
                        ></td>
                      </template>
                    </tr>
                  </template>
                </tbody>
              </table>
            </div>
          </div>
        </YAccordion>

        <YAccordion
          open
          :class="{
            modal_complect_accordion: true,
            disabled: !state.detals.length
          }"
          :data-testid="`${props.dataTestid}-Accordion-Detal`"
        >
          <template v-slot:summary>
            <h3 :data-testid="`${props.dataTestid}-AccordionDetal-Title`">
              Детали ({{ state.detals.length }})
            </h3>
          </template>

          <div
            class="modal_complect_accordion__content"
            :data-testid="`${props.dataTestid}-AccordionDetal-Content`"
          >
            <div class="table-yui-kit__border">
              <table
                class="table-yui-kit"
                :data-testid="`${props.dataTestid}-AccordionDetalContent-Table`"
              >
                <thead
                  class="table-yui-kit__thead"
                  :data-testid="`${props.dataTestid}-AccordionDetalTable-Thead`"
                >
                  <tr
                    :data-testid="`${props.dataTestid}-AccordionThead-TableRow`"
                  >
                    <th
                      class="table-yui-kit__th colored"
                      width="66px"
                      :data-testid="`${props.dataTestid}-AccordionThead-Number`"
                    >
                      №
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="85px"
                      :data-testid="`${props.dataTestid}-AccordionThead-TypeParent`"
                    >
                      Тип родителя
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="170px"
                      :data-testid="`${props.dataTestid}-AccordionThead-ImageParent`"
                    >
                      Изображение родителя
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="140px"
                      :data-testid="`${props.dataTestid}-AccordionThead-DesignationParent`"
                    >
                      Обозначение родителя
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="85px"
                      :data-testid="`${props.dataTestid}-AccordionThead-CountParent`"
                    >
                      Кол-во по родителю
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="170px"
                      :data-testid="`${props.dataTestid}-AccordionThead-Photo`"
                    >
                      Фото
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="120px"
                      :data-testid="`${props.dataTestid}-AccordionThead-Designation`"
                    >
                      Обозначение
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="205px"
                      :data-testid="`${props.dataTestid}-AccordionThead-NameDetal`"
                    >
                      Наименование детали
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="220px"
                      :data-testid="`${props.dataTestid}-AccordionThead-Material`"
                    >
                      Материал заготовки
                    </th>
                    <th
                      class="table-yui-kit__th colored table-in-column"
                      :data-testid="`${props.dataTestid}-AccordionThead-Size`"
                    >
                      Размер заготовки
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="105px"
                      :data-testid="`${props.dataTestid}-AccordionThead-Need`"
                    >
                      Потребность
                    </th>
                  </tr>
                </thead>

                <tbody class="table-yui-kit__tbody">
                  <template
                    v-for="(detal, inx) of state.detals"
                    :key="detal.id"
                  >
                    <tr
                      v-for="(parent, parentIndex) in detal.parents"
                      :key="parent.id"
                      class="table-yui-kit__tr"
                      :data-testid="`${props.dataTestid}-Tbody-DetalsTableRow${detal.id}`"
                      @click="
                        showInformIzdel(detal.id, ActionEntityTypes.detal)
                      "
                    >
                      <td
                        v-if="parentIndex === 0"
                        class="table-yui-kit__td"
                        :data-testid="`${props.dataTestid}-DetalsTableBody-Index${detal.id}`"
                        :rowspan="detal.rowColumn"
                      >
                        {{ inx + 1 }}
                      </td>
                      <td
                        class="table-yui-kit__td center extra-small-padding"
                        :data-testid="`${props.dataTestid}-DetalsTableBody-ParentType${detal.id}`"
                      >
                        {{ $tt(`entityNames.${parent.parent_type}`) }}
                      </td>

                      <td
                        class="table-yui-kit__td center extra-small-padding"
                        :data-testid="`${props.dataTestid}-DetalsTableBody-Image${detal.id}`"
                      >
                        <div
                          :data-testid="`${props.dataTestid}-DetalsTableBody-ImageWrapper${detal.id}`"
                        >
                          <BaseImage
                            class="img_preload"
                            :alt="parent.parent_ava"
                            :data-testid="`${props.dataTestid}-DetalsTableBody-ImageDetal${detal.id}`"
                            :src="parent.parent_ava"
                          />
                        </div>
                      </td>
                      <td
                        class="table-yui-kit__td left"
                        :data-testid="`${props.dataTestid}-DetalsTableBody-ParentDesignation${detal.id}`"
                      >
                        {{ parent?.parent_designation || 'нет' }}
                      </td>
                      <td
                        class="table-yui-kit__td center"
                        :data-testid="`${props.dataTestid}-DetalsTableBody-needsByParent${detal.id}`"
                      >
                        {{ parent.needsByParent }}
                      </td>

                      <template v-if="parentIndex === 0">
                        <td
                          class="table-yui-kit__td extra-small-padding"
                          :data-testid="`${props.dataTestid}-DetalsTableBody-Image${detal.id}`"
                          :rowspan="detal.rowColumn"
                        >
                          <div
                            :data-testid="`${props.dataTestid}-DetalsTableBody-ImagePreload-Wrapper${detal.id}`"
                          >
                            <BaseImage
                              class="img_preload"
                              :alt="detal.ava_path"
                              :data-testid="`${props.dataTestid}-DetalsTableBody-ImagePreload${detal.id}`"
                              :src="detal.ava_path"
                            />
                          </div>
                        </td>
                        <td
                          class="table-yui-kit__td left"
                          :data-testid="`${props.dataTestid}-DetalsTableBody-Designation${detal.id}`"
                          :rowspan="detal.rowColumn"
                        >
                          {{ detal.designation }}
                        </td>
                        <td
                          class="table-yui-kit__td left"
                          :data-testid="`${props.dataTestid}-DetalsTableBody-Name${detal.id}`"
                          :rowspan="detal.rowColumn"
                        >
                          {{ detal.name }}
                          <AlertTriangle
                            v-if="detal?.attention"
                            :text="detal?.description"
                          />
                          <DiscontinuedIcon v-if="detal.discontinued" />
                        </td>
                        <td
                          class="table-yui-kit__td left"
                          :data-testid="`${props.dataTestid}-DetalsTableBody-ZagName${detal.id}`"
                          :rowspan="detal.rowColumn"
                        >
                          {{ detal?.zag?.name }}
                        </td>
                        <td
                          class="table-yui-kit__td center small-padding"
                          :data-testid="`${props.dataTestid}-DetalsTableBody-WorkpieceCharacterization${detal.id}`"
                          :rowspan="detal.rowColumn"
                        >
                          <TableZag
                            :key="detal.id"
                            :characteristics="detal?.workpiece_characterization"
                            :data-testid="`${props.dataTestid}-DetalsTableBody-WorkpieceCharacterizationTable${detal.id}`"
                          />
                        </td>
                        <td
                          class="table-yui-kit__td center"
                          :data-testid="`${props.dataTestid}-DetalsTableBody-CommonNeeds${detal.id}`"
                          :rowspan="detal.rowColumn"
                        >
                          {{ detal.commonNeeds || 1 }}
                        </td>
                      </template>
                      <template v-else>
                        <td style="display: none"></td>
                        <td style="display: none"></td>
                        <td style="display: none"></td>
                        <td style="display: none"></td>
                        <td style="display: none"></td>
                        <td style="display: none"></td>
                      </template>
                    </tr>
                  </template>
                </tbody>
              </table>
            </div>
          </div>
        </YAccordion>

        <YAccordion
          open
          :class="{
            modal_complect_accordion: true,
            disabled: !state.materials.two.length
          }"
          :data-testid="`${props.dataTestid}-Accordion-BuyersMaterial`"
        >
          <template v-slot:summary>
            <h3
              :data-testid="`${props.dataTestid}-AccordionBuyersMaterial-Title`"
            >
              Покупные материалы ({{ state.materials.two.length }})
            </h3>
          </template>

          <div
            class="modal_complect_accordion__content"
            :data-testid="`${props.dataTestid}-AccordionBuyersMaterial-Content`"
          >
            <div class="table-yui-kit__border">
              <table
                class="table-yui-kit"
                :data-testid="`${props.dataTestid}-AccordionBuyersMaterial-Table`"
              >
                <thead
                  class="table-yui-kit__thead"
                  :data-testid="`${props.dataTestid}-Accordion-Thead`"
                >
                  <tr
                    class="table-yui-kit__tr"
                    :data-testid="`${props.dataTestid}-Thead-TableRow`"
                  >
                    <th
                      class="table-yui-kit__th colored"
                      width="66px"
                      :data-testid="`${props.dataTestid}-Thead-Number`"
                    >
                      №
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="1118px"
                      :data-testid="`${props.dataTestid}-Thead-Name`"
                    >
                      Наименование
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="260px"
                      :data-testid="`${props.dataTestid}-Thead-Count`"
                    >
                      Кол-во
                    </th>
                  </tr>
                </thead>

                <tbody
                  class="table-yui-kit__tbody"
                  :data-testid="`${props.dataTestid}-Tbody`"
                >
                  <tr
                    v-for="(material, inx) of state.materials.two"
                    :key="material.id"
                    class="table-yui-kit__tr"
                    :data-testid="`${props.dataTestid}-Tbody-TableRow${material.id}`"
                    @click="openMaterial(material.id)"
                  >
                    <td
                      class="table-yui-kit__td"
                      :data-testid="`${props.dataTestid}-Tbody-Number${material.id}`"
                    >
                      {{ inx + 1 }}
                    </td>
                    <td
                      class="table-yui-kit__td left"
                      :data-testid="`${props.dataTestid}-Tbody-Name${material.id}`"
                    >
                      {{ material?.name }}
                    </td>
                    <td
                      class="table-yui-kit__td"
                      :data-testid="`${props.dataTestid}-Tbody-Count${material.id}`"
                    >
                      {{ material.count_to_obj }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </YAccordion>

        <YAccordion
          open
          :class="{
            modal_complect_accordion: true,
            disabled: !state.materials.one.length
          }"
          :data-testid="`${props.dataTestid}-Accordion-MaterialDetal`"
        >
          <template v-slot:summary>
            <h3 :data-testid="`${props.dataTestid}-MaterialDetal-Title`">
              Материалы для деталей ({{ state.materials.one.length }})
            </h3>
          </template>

          <div
            class="modal_complect_accordion__content"
            :data-testid="`${props.dataTestid}-MaterialDetal-Content`"
          >
            <div class="table-yui-kit__border">
              <table
                class="table-yui-kit"
                :data-testid="`${props.dataTestid}-ModalComplect-MateriaDetalTable`"
              >
                <thead
                  class="table-yui-kit__thead"
                  :data-testid="`${props.dataTestid}-ModalComplect-Thead`"
                >
                  <tr
                    class="table-yui-kit__tr"
                    :data-testid="`${props.dataTestid}-Thead-TableRow`"
                  >
                    <th
                      class="table-yui-kit__th colored"
                      width="66px"
                      :data-testid="`${props.dataTestid}-Thead-Number`"
                    >
                      №
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="1118px"
                      :data-testid="`${props.dataTestid}-Thead-Name`"
                    >
                      Наименование
                    </th>

                    <th
                      class="table-yui-kit__th colored"
                      width="220px"
                      :data-testid="`${props.dataTestid}-Thead-Meters`"
                    >
                      Параметры
                    </th>
                  </tr>
                </thead>

                <tbody class="table-yui-kit__tbody">
                  <tr
                    v-for="(material, inx) of state.materials.one"
                    :key="material.id"
                    class="table-yui-kit__tr"
                    :data-testid="`${props.dataTestid}-Tbody-MaterialsOneTableRow${material.id}`"
                    @click="openMaterial(material.id)"
                  >
                    <td
                      class="table-yui-kit__td"
                      :data-testid="`${props.dataTestid}-Tbody-Number${material.id}`"
                    >
                      {{ inx + 1 }}
                    </td>
                    <td
                      class="table-yui-kit__td left"
                      :data-testid="`${props.dataTestid}-Tbody-Name${material.id}`"
                    >
                      {{ material?.name }}
                    </td>
                    <td
                      class="table-yui-kit__td"
                      :data-testid="`${props.dataTestid}-Tbody-Length${material.id}`"
                    >
                      <TableZagMaterial
                        :key="material.id"
                        :data-testid="`${props.dataTestid}-MaterialTableBody-WorkpieceCharacterizationTable${material.id}`"
                        :len="material?.len || 0"
                        :mass="material?.mass || 0"
                        :square="material.square"
                      />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </YAccordion>

        <YAccordion
          open
          :class="{
            modal_complect_accordion: true,
            disabled: !state.materials.three.length
          }"
          :data-testid="`${props.dataTestid}-Accordion-MaterialRashod`"
        >
          <template v-slot:summary>
            <h3
              :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Title`"
            >
              Расходные материалы ({{ state.materials.three.length }})
            </h3>
          </template>

          <div
            class="modal_complect_accordion__content"
            :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Content`"
          >
            <div class="table-yui-kit__border">
              <table
                class="table-yui-kit"
                :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Table`"
              >
                <thead
                  class="table-yui-kit__thead"
                  :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Thead`"
                >
                  <tr
                    class="table-yui-kit__tr"
                    :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Thead-TableRow`"
                  >
                    <th
                      class="table-yui-kit__th colored"
                      width="66px"
                      :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Thead-Number`"
                    >
                      №
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="1118px"
                      :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Thead-Name`"
                    >
                      Наименование
                    </th>
                    <th
                      class="table-yui-kit__th colored"
                      width="260px"
                      :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Thead-Count`"
                    >
                      Кол-во
                    </th>
                  </tr>
                </thead>

                <tbody
                  class="table-yui-kit__tbody"
                  :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Tbody`"
                >
                  <tr
                    v-for="(material, inx) of state.materials.three"
                    :key="material.id"
                    class="table-yui-kit__tr"
                    :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Tbody-TableRow${material.id}`"
                    @click="openMaterial(material.id)"
                  >
                    <td
                      class="table-yui-kit__td"
                      :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Tbody-Number${material.id}`"
                    >
                      {{ inx + 1 }}
                    </td>
                    <td
                      class="table-yui-kit__td left"
                      :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Tbody-Name${material.id}`"
                    >
                      {{ material?.name }}
                    </td>
                    <td
                      class="table-yui-kit__td"
                      :data-testid="`${props.dataTestid}-Accordion-MaterialRashod-Tbody-Count${material.id}`"
                    >
                      {{ material.count_to_obj }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </YAccordion>
      </div>
    </div>
    <ModalDetal
      :is="ModalDetal"
      v-if="state.parametrsDetal"
      :id="state.parametrsDetal"
      :key="state.detalModalKey"
      :data-testid="`${props.dataTestid}-ModalDetal${state.parametrsDetal}`"
    />
    <ModalCbed
      :is="ModalCbed"
      :id="state.parametrsCbed"
      :data-testid="`${props.dataTestid}-ModalCbed${state.parametrsCbed}`"
      :open="state.isShowCbedModal"
      @unmount="unmountCloseModal"
    />
    <ModalMaterialInformation
      :id="state.materialId"
      :data-testid="`${props.dataTestid}-ModalMaterialInformation${state.materialId}`"
      :open="Boolean(state.materialId)"
      @unmount-close="unmountCloseModal"
    />
    <Loader v-if="state.loader" />
  </YModal>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /cbed База сборочных единиц
 * [DiscoveryConditions]:
 * Кликнул на ячейку со сборочной единицей в модальном окне на кнопку -> "Полная спецификация"
 */

import { showMessage } from '@/utils';
import { random } from 'lodash';
import TableZag from '@/components/Metalloworking/TableZag';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import { reactive, onMounted } from 'vue';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import { IModalComplectProps } from '@/components/BaseProduct/interfaces/interfaces';
import { ActionEntityTypes, IzdType, copyObject } from '@pksep/zod-shared';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalLoader from '@/UI/ModalLoader.vue';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import print from 'print-js';
import { $tt } from '@/utils/translate';
import TableZagMaterial from '../Metalloworking/TableZagMaterial.vue';
import BaseImage from '@/UI/Files/BaseImage.vue';

const productStore = useProductStore();
const cbedStore = useCbedStore();
const emit = defineEmits(['unmount']);

const props = withDefaults(defineProps<IModalComplectProps>(), {});

const state = reactive({
  openModal: false,
  loader: false,
  parametrsCbed: null,
  isShowCbedModal: false,
  parametrsDetal: null,
  detalModalKey: random(1, 999),
  materialKey: random(1, 999),
  materialId: null,
  deepSpetification: null,

  materials: {
    one: [],
    two: [],
    three: []
  },
  cbeds: [],
  detals: [],

  entity: null
});

const unmountCloseModal = (): void => {
  state.materialId = null;
  state.isShowCbedModal = false;
};

const handlePrint = (): void => {
  print({
    printable: `modal-complect-${props.id}`,
    type: 'html',
    targetStyles: ['*'],
    scanStyles: true,
    documentTitle: 'Полная спецификация',
    ignoreElements: ['print-button'],
    font_size: '10pt',
    maxWidth: '100%',
    style: `
      @media print {
        * {
          overflow: visible !important;
          height: auto !important;
        }
        body {
          zoom: 0.8;
        }
      }
    `
  });
};

const closeModal = (): void => {
  state.openModal = false;

  emit('unmount');
};

const showInformIzdel = (id: number, type: ActionEntityTypes): void => {
  if (!id) return;
  if (type === ActionEntityTypes.cbed) {
    state.parametrsCbed = id;
    state.isShowCbedModal = true;
  }

  if (type === ActionEntityTypes.detal) {
    state.parametrsDetal = id;
    state.detalModalKey = random(1, 999);
  }
};

const openMaterial = (id: number): void => {
  state.materialKey = random(1, 999);
  state.materialId = id;
};

const appendNeeds = (targetArray: any[]): any[] => {
  const resultArray = [];
  const alreadyInIdsArray = new Set<number[]>();

  for (const item of targetArray) {
    if (alreadyInIdsArray.has(item.id)) continue;
    const updatedItem = Object.assign({}, item);
    alreadyInIdsArray.add(updatedItem.id);

    const duplicateItems = targetArray.filter(
      targetArrayItem => targetArrayItem.id === updatedItem.id
    );

    const relativesIds = new Set();
    const filteredItems = [];

    for (const duplicateItem of duplicateItems) {
      const compositeKey = `${duplicateItem.parent_id}_${duplicateItem.parent_type}`;

      if (relativesIds.has(compositeKey)) {
        const addedDuplicateItemIndex = filteredItems.findIndex(
          filteredItemsItem =>
            filteredItemsItem.parent_id === duplicateItem.parent_id &&
            filteredItemsItem.parent_type === duplicateItem.parent_type
        );

        filteredItems.splice(addedDuplicateItemIndex, 1, {
          ...filteredItems[addedDuplicateItemIndex],
          needs:
            filteredItems[addedDuplicateItemIndex].needs + duplicateItem.needs
        });
      } else {
        relativesIds.add(compositeKey);
        filteredItems.push(duplicateItem);
      }
    }

    updatedItem.rowColumn = filteredItems.length;
    updatedItem.commonNeeds = filteredItems.reduce((prev, current) => {
      return prev + current.needs;
    }, 0);
    updatedItem.parents = filteredItems.map(currentItem => ({
      parent_ava: currentItem.parent_ava,
      needsByParent: currentItem.needs,
      parent_designation: currentItem.parent_designation,
      parent_name: currentItem.parent_name,
      parent_type: currentItem.parent_type,
      parent_id: currentItem.parent_id
    }));
    resultArray.push(updatedItem);
  }
  return resultArray;
};

const filterMaterials = (
  deepSpetification: any,
  instanceType: number
): any[] => {
  const resultMaterials = [];
  const filteredMaterial = deepSpetification.materialGraph.filter(
    material => material.instance_type == instanceType
  );

  for (const material of filteredMaterial) {
    const materialIndex = resultMaterials.findIndex(
      item => item.id === material.id
    );
    const detalsWithCurrentMaterial = state.detals.filter(
      detal => detal.mat_zag === material.id
    );

    const copyMaterial = copyObject(material);
    copyMaterial.mass = 0;
    copyMaterial.len = 0;
    copyMaterial.square = 0;
    for (const detal of detalsWithCurrentMaterial) {
      const { workpiece_characterization, characteristic } = detal;
      copyMaterial.mass += Number(characteristic[0]?.znach) || 0;

      copyMaterial.square += Number(
        ((workpiece_characterization?.length || 0) *
          (workpiece_characterization?.width || 0)) /
          1000000
      );

      copyMaterial.workpieceCharacterization = workpiece_characterization;

      copyMaterial.len += Number(
        ((workpiece_characterization?.length || 0) / 1000).toFixed(3)
      );
    }

    copyMaterial.square = Number(copyMaterial.square.toFixed(3));
    copyMaterial.mass = Number(copyMaterial.mass.toFixed(3));
    copyMaterial.len = Number(copyMaterial.len.toFixed(3));

    if (materialIndex === -1) {
      resultMaterials.push(copyMaterial);
    } else {
      resultMaterials[materialIndex].needs += copyMaterial.needs;
    }
  }

  return resultMaterials;
};

onMounted(async () => {
  if (!props.id || !props.type) {
    return showMessage('', 'Не правильно переданы параметры', 'w');
  }

  const incldes = {
    isAppendedMaterials: true,
    includesDetals: ['materials'],
    attributes: [
      'id',
      'name',
      'designation',
      'ava_path',
      'discontinued',
      'attention',
      'description'
    ],
    attributesCbeds: [
      'id',
      'name',
      'designation',
      'ava_path',
      'discontinued',
      'attention',
      'description'
    ],
    attributesDetals: [
      'id',
      'name',
      'designation',
      'ava_path',
      'mat_zag',
      'characteristic',
      'workpiece_characterization',
      'discontinued',
      'attention',
      'description'
    ],
    attributesMaterials: ['id', 'name', 'instance_type'],
    isAppendedParentAttr: true
  };

  state.openModal = true;

  state.loader = true;

  state.deepSpetification =
    props.type === ActionEntityTypes.cbed
      ? await cbedStore.getAllChildrensListCbed({
          cbedId: props.id,
          ...incldes
        })
      : await productStore.getAllChildrensListProduct({
          productId: props.id,
          ...incldes
        });

  if (!state.deepSpetification) {
    state.openModal = false;
    state.loader = false;
    return showMessage('', 'Произошла ошибка', 'w');
  }

  state.cbeds = state.deepSpetification.cbedGraph.map(cbed => {
    if (cbed.parent_type === IzdType.product)
      cbed.parent_ava = state.deepSpetification.ava_path;
    else {
      const findParent = state.deepSpetification.cbedGraph.find(
        cbed => cbed.id === cbed.parent_id
      );
      if (findParent) cbed.parent_ava = findParent.ava_path;
    }

    return cbed;
  });
  state.detals = state.deepSpetification.detalsGraph.map(detal => {
    const findMaterial = state.deepSpetification.materialGraph.find(
      material => material.id === detal.mat_zag
    );
    if (findMaterial) {
      detal.zag = findMaterial;
      const { workpiece_characterization, characteristic } = detal;
      findMaterial.mass = Number(characteristic[0]?.znach) || 0;

      findMaterial.len = Number(
        ((workpiece_characterization?.length || 0) / 1000).toFixed(3)
      );
    }

    if (detal.parent_type === IzdType.product)
      detal.parent_ava = state.deepSpetification.ava_path;
    else {
      const findParent = state.deepSpetification.cbedGraph.find(
        cbed => cbed.id === detal.parent_id
      );
      if (findParent) detal.parent_ava = findParent.ava_path;
    }

    return detal;
  });

  state.detals = appendNeeds(state.detals);
  state.cbeds = appendNeeds(state.cbeds);

  state.materials.one = filterMaterials(state.deepSpetification, 1);
  state.materials.two = filterMaterials(state.deepSpetification, 2);
  state.materials.three = filterMaterials(state.deepSpetification, 3);

  state.loader = false;
});
</script>

<style scoped>
.modal {
  width: 100%;
  height: 100%;
  max-width: 80%;
}

.modal-complect {
  width: 100%;
  padding: 30px;
}

.modal-complect__title {
  font-size: 20px;
  font-weight: bold;
  margin: 0;
}

.head_block {
  margin-top: 20px;
  display: flex;
  gap: 30px;

  & .print-button {
    height: 40px;
  }
}

.description_main_block {
  & > div {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 10px;

    & > span {
      color: var(--primary-color);
    }

    & h3 {
      margin: 0;

      & svg {
        vertical-align: middle;
        margin-left: 10px;
      }
    }

    & span {
      font-size: 18px;
    }
  }

  & :deep(.button-yui-kit) {
    gap: 10px;
  }
}

.modal_complect_accordion {
  background-color: var(--background-light-color) !important;
  margin-top: 20px;

  &.disabled {
    pointer-events: none;
    padding-bottom: 0 !important;

    & .modal_complect_accordion__content {
      display: none;
    }
  }

  & :deep(.accordion-yui-kit__summary) {
    grid-template-columns: auto;

    & svg {
      position: absolute;
    }
  }

  & :deep(.accordion-yui-kit__summary, .modal_complect_accordion__content) {
    background-color: var(--background-light-color);
  }

  h3 {
    margin: 0;
    text-align: center;
    font-size: 16px;
    font-weight: 700;
    line-height: 19.36px;
  }

  .modal_complect_accordion__content {
    width: 100%;
    padding: 0 15px;

    & table {
      width: 100%;
      overflow: hidden;

      & thead {
        position: static;

        & th {
          font-size: 14px;
          height: 66px;
        }
      }

      & tr {
        background: var(--white);

        td {
          &.small-padding {
            padding: 8px;
          }

          &.extra-small-padding {
            padding: 3.9px;
          }

          & > div {
            display: flex;
            justify-content: center;
            align-items: center;
          }
        }

        & > td.left {
          text-align: left;
        }

        & :deep(.table-yui-kit__th) {
          border-radius: 0;
        }

        &:hover {
          background: var(--primary-hover-light-color);

          & :deep(.table-yui-kit__tr),
          & :deep(.table-yui-kit__tr),
          & :deep(.table-yui-kit__tr td) {
            background-color: var(--white);
          }
        }
      }
    }
  }
}

.img_main {
  width: 266px;
  height: 220px;
  border-radius: 15px;
  object-fit: contain;
}

.img_preload {
  width: 100px;
  height: 100px;
  border-radius: 2px;
}

.table-in-column {
  max-width: auto;
  min-width: 250px;
}

@media print {
  .no-print {
    display: none !important;
  }
}
</style>
