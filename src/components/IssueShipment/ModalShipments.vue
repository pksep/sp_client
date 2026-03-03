<template>
  <YModal class="right-menu-modal" :open @close="handleCloseModal">
    <div
      v-if="state.getOneShipments"
      id="print-content"
      class="modal-shipments-component"
    >
      <h3>
        Заказ {{ state.pretterNumberOrder }}
        <span
          v-if="!!state.selectProduct?.attention"
          class="warning-block"
          :data-testid="`${props.dataTestid}-Warning-Block`"
        >
          <YIcon height="24" name="alert-triangle" width="24" />
        </span>
      </h3>
      <div
        class="modal-shipments-component__info"
        :data-testid="`${props.dataTestid}-Shipments-Info`"
      >
        <div
          class="modal-shipments-component__info__left"
          :data-testid="`${props.dataTestid}-ShipmentsInfo-Left`"
        >
          <ShipmentsHeader
            :data-testid="`${props.dataTestid}-ShipmentsHeader`"
          />

          <div
            class="modal-shipments-component__info__left__content"
            :data-testid="`${props.dataTestid}-ShipmentsInfoLeft-Content`"
          >
            <div
              class="complectaion_block"
              :data-testid="`${props.dataTestid}-Content-ComplectationKit`"
            >
              <ShipmentComplect
                in-editor
                :data-testid="`${props.dataTestid}-ShipmentCompect`"
                :kol="state.getOneShipments.kol"
                :select-product="state.selectProduct"
              />
            </div>
            <div
              class="file_content"
              :data-testid="`${props.dataTestid}-FileContent`"
            >
              <h3 :data-testid="`${props.dataTestid}-AttachFile-Title`">
                Медиа файлы
              </h3>
              <AttachFileComponent
                v-model="state.getOneShipments.documents"
                :data-testid="`${props.dataTestid}-AttachFile-Title`"
              />
            </div>
          </div>
          <ModalHistoryAction
            :data-testid="`${props.dataTestid}-ModalHistoryAction`"
            :entity-id="state.getOneShipments?.id"
            :name="state.historyActionName"
            :open="state.actionModal"
            :type="ActionEntityTypes.shipment"
            @unmount-close="state.actionModal = false"
          />
          <Loader
            v-if="state.loader"
            :data-testid="`${props.dataTestid}-Loader`"
            :description="'Загрузка Заказов'"
            @close="state.actionModal = false"
          />
        </div>

        <div
          class="modal-shipments-component__info__right"
          :data-testid="`${props.dataTestid}-ComponentInfo-Right`"
        >
          <div
            class="attachments-section"
            :data-testid="`${props.dataTestid}-Attachments-Section`"
          >
            <div>
              <span
                class="title"
                :data-testid="`${props.dataTestid}-Attachments-Product`"
                >Изделие:</span
              >
              <YTooltip
                v-if="state.selectProduct?.is_custom"
                hint="Кастомное изделие"
                position="top-center"
                :data-testid="`${props.dataTestid}-Attachments-Tooltip`"
              >
                <div
                  class="custom-icon"
                  :data-testid="`${props.dataTestid}-Attachments-Icon`"
                >
                  КИ
                </div>
              </YTooltip>
              <span
                class="link break-all"
                :data-testid="`${props.dataTestid}-Product-Name`"
                @click="state.openModalProduct = true"
                >{{ state.getOneShipments.product?.name }}
              </span>
            </div>
            <div :data-testid="`${props.dataTestid}-Company`">
              <span
                class="title"
                :data-testid="`${props.dataTestid}-Company-Title`"
                >Покупатель:</span
              >
              <span
                class="link break-all"
                :data-testid="`${props.dataTestid}-Company-Name`"
                @click="state.openModalBuyer = true"
                >{{ state.getOneShipments.company?.name }}</span
              >
            </div>
            <div :data-testid="`${props.dataTestid}-Base`">
              <span
                class="title"
                :data-testid="`${props.dataTestid}-Base-Title`"
                >Основание:</span
              >
              <span
                class="link break-all"
                :data-testid="`${props.dataTestid}-Base-Link`"
                @click="handleOpenModalDocument"
                >{{ toShortText(state.getOneShipments.base) }}</span
              >
            </div>
            <div :data-testid="`${props.dataTestid}-Manager`">
              <span
                class="title"
                :data-testid="`${props.dataTestid}-Manager-Title`"
                >Менеджер:</span
              >
              <span :data-testid="`${props.dataTestid}-Manager-Link`">{{
                state.getOneShipments.managers?.login
              }}</span>
            </div>
          </div>
          <div
            class="description-section"
            :data-testid="`${props.dataTestid}-Description`"
          >
            <h3 :data-testid="`${props.dataTestid}-Description-Title`">
              Примечание
            </h3>
            <YTextarea
              v-model="state.getOneShipments.description"
              class="description-section__textearea"
              maxlength="250"
              placeholder="Отсутсвует"
              readonly
              :data-testid="`${props.dataTestid}-Description-Textarea`"
            />
          </div>
          <YButton
            class="history-btn"
            type="outline"
            :data-testid="`${props.dataTestid}-HistoryAction`"
            @click="historyAction"
            >История изменений</YButton
          >
        </div>
      </div>

      <div
        class="table-section"
        :data-testid="`${props.dataTestid}-TableSection`"
      >
        <div
          v-if="
            state.childrens &&
            state.childrens.length &&
            state.getOneShipments?.id
          "
          :data-testid="`${props.dataTestid}-Childrens`"
        >
          <h4 :data-testid="`${props.dataTestid}-Childrens-Title`">
            {{
              !props.shipmentSclad
                ? 'Позиции по Счету:'
                : 'Остальные позиции по заказу'
            }}
          </h4>
          <ShipmentsTable
            in-modal
            :enable-selecting="props.shipmentSclad"
            :parent-id="
              state.getOneShipments?.parent_id ||
              state.getOneShipments?.id ||
              null
            "
            :shipments="state.childrens"
            @select="shipments => (state.selectedShipments = shipments)"
          />
        </div>
      </div>

      <YButton
        v-if="props.shipmentSclad && state.childrens.length"
        class="add-button"
        size="small"
        :data-testid="`${props.dataTestid}-AddButton`"
        :disabled="!state.selectedShipments.length"
        @click="handleAddShipment"
      >
        <template v-slot:left-icon>
          <YIcon height="16" name="plus" width="16" />
        </template>
        Добавить
      </YButton>

      <div
        v-if="state.addedShipments.length"
        id="selected-print-content"
        class="table-section selected"
        :data-testid="`${props.dataTestid}-SelectFromOrder`"
      >
        <div :data-testid="`${props.dataTestid}-SelectFromOrder-Wrapper`">
          <h4 :data-testid="`${props.dataTestid}-SelectFromOrder-Title`">
            Выбранные на отгрузку
          </h4>

          <ShipmentsTable
            delete-icon
            enable-selecting
            in-modal
            :data-testid="`${props.dataTestid}-ShipmentsTable`"
            :parent-id="
              state.getOneShipments?.parent_id ||
              state.getOneShipments?.id ||
              null
            "
            :shipments="state.addedShipments"
            @delete="handleDeleteShipment"
          />
        </div>
      </div>

      <ModalProduct
        :id="state.getOneShipments.product?.id"
        :data-testid="`${props.dataTestid}-ModalProduct`"
        :open="state.openModalProduct"
        @unmount="state.openModalProduct = false"
      />

      <ModalCompany
        :id="state.getOneShipments.company?.id"
        view-only
        :data-testid="`${props.dataTestid}-ModalCompany`"
        :open="state.openModalBuyer"
        @close="state.openModalBuyer = false"
      />

      <ModalOpenFile
        :data-testid="`${props.dataTestid}-ModalOpenFile`"
        :open="state.openModalBase"
        :parametrs="state.baseFile"
        @unmount-close="handleCloseModalDocument"
      />

      <ModalShComlit
        :data-testid="`IssueToPull-ShipmentDetails-ModalShComlit${state.getOneShipments.id}`"
        :open="state.showShipModal"
        :selected-shipments="state.addedShipments"
        :shipments-id="state.getOneShipments.id"
        @close="handleCloseShComlit"
      />
    </div>
    <div v-if="props.shipmentSclad" class="base-modal__section-button-return">
      <YButton
        type="outline"
        :data-testid="`${props.dataTestid}-CancelButton`"
        @click="handleCloseModal"
      >
        Отменить
      </YButton>
      <YButton
        :data-testid="`${props.dataTestid}-ReturnButton-AddedShipment`"
        :disabled="!state.addedShipments.length"
        @click="handleShip"
        >Отгрузить</YButton
      >

      <div v-if="props.shipmentSclad" class="print-buttons">
        <YButton
          class="no-print print-button"
          size="small"
          type="outline"
          :data-testid="`${props.dataTestid}-HandlePrint`"
          :disabled="!state.addedShipments.length"
          @click="printSelectedShipments"
        >
          <template #left-icon>
            <YIcon height="16" name="printer" width="16" />
          </template>
          Печать с выбранными
        </YButton>
        <YButton
          class="no-print print-button"
          size="small"
          type="outline"
          :data-testid="`${props.dataTestid}-HandlePrint`"
          @click="printShipments"
        >
          <template #left-icon>
            <YIcon height="16" name="printer" width="16" />
          </template>
          Печать
        </YButton>
      </div>
    </div>
  </YModal>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /assembly Сборка
 * [DiscoveryConditions]:
 * Кликнул на номер заказа в левой колонке "Заказ покупателя на задач на отгрузку"
 */

import ModalOpenFile from '@/components/FileBase/ModalOpenFile.vue';
import ModalHistoryAction from '@/components/Editor/ModalHistoryAction.vue';
import ShipmentsHeader from '@/components/IssueShipment/ShipmentsHeader.vue';
import { computed, reactive, watch } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useShipmentStore } from '@/stores/shipments';
import { IModalShipmentsProps } from '@/components/IssueShipment/interfaces/interfaces';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCompany from '@/components/Company/ModalCompany.vue';
import ShipmentComplect from '@/components/IssueShipment/ShipmentComplect.vue';
import AttachFileComponent from '@/components/FileBase/AttachFileComponent.vue';
import ShipmentsTable from '@/components/IssueShipment/ShipmentsTable.vue';
import { ActionEntityTypes, ModelShipments } from '@pksep/zod-shared';
import { toShortText } from '@/utils';
import { IModalShipmentsEmit } from '@/components/IssueShipment/interfaces/interfaces';
import ModalShComlit from '@/components/Sclad/IssueToPull/ModalShComlit.vue';
import print from 'print-js';

const shipmentsStore = useShipmentStore();
const authStore = useAuthStore();
const props = withDefaults(defineProps<IModalShipmentsProps>(), {});
const emit = defineEmits<IModalShipmentsEmit>();
const state = reactive({
  shComplits: [],
  formData: new FormData(),
  baseFormData: new FormData(),
  itemFiles: null,
  openModalProduct: false,
  openModalBuyer: false,
  openModalBase: false,
  baseFile: null,
  historyActionName: computed(() => [
    {
      key: 'Номер заказа:',
      value: state.getOneShipments?.number_order
    }
  ]),
  documentsData: [],
  listCbed: [],
  listDetal: [],
  materialList: [],
  listPokDet: [],
  selectProduct: null,
  loader: false,
  childrens: [],
  buyer: null,
  actionModal: false,
  hasAcess: computed(() =>
    authStore.hasRoleAccess('issueShipments', 'changeEverything')
  ),
  getOneShipments: computed(() => shipmentsStore.getOneShipments),
  showShipModal: false,
  selectedShipments: [],
  addedShipments: [],
  pretterNumberOrder: computed(() => {
    if (!state.getOneShipments || !state.getOneShipments?.number_order)
      return '';

    return state.getOneShipments.number_order;
  })
});

const handleCloseModal = (): void => {
  emit('unmount-close');
};

const handleOpenModalDocument = (): void => {
  state.baseFile = state.getOneShipments.documents.find(
    sh => sh.name === state.getOneShipments.base
  );
  if (state.baseFile) {
    state.openModalBase = true;
  }
};

const handleCloseModalDocument = (): void => {
  state.baseFile = null;
  state.openModalBase = false;
};

const historyAction = (): void => {
  state.actionModal = true;
};

const handleAddShipment = (): void => {
  state.addedShipments = [...state.addedShipments, ...state.selectedShipments];
  state.childrens = state.childrens.filter(
    sh => !state.addedShipments.some(a => a.id === sh.id)
  );
  state.selectedShipments = [];
};

const handleDeleteShipment = (shipment: ModelShipments): void => {
  state.addedShipments = state.addedShipments.filter(a => a.id !== shipment.id);
  state.childrens.push(shipment);
};

const handleShip = (): void => {
  state.showShipModal = true;
};

const handleCloseShComlit = (changed: boolean): void => {
  state.showShipModal = false;
  if (changed) {
    loadData();
  }
};

const childrenSord = async (id): Promise<void> => {
  try {
    state.specificationList = [];

    state.loader = true;
    const result: any = await shipmentsStore.fetchAllShipmentsById(id);
    state.loader = false;

    if (!result) {
      state.openModal = false;
      return;
    }
    shipmentsStore.setOneShipment(result);

    state.selectProduct = result.product;
    state.listCbed = state.selectProduct?.listCbed || [];
    state.listDetal = state.selectProduct?.listDetal || [];
    state.listPokDet = state.selectProduct?.listPokDet || [];
    state.materialList = state.selectProduct?.materialList || [];

    state.specificationList = state.listCbed
      .map(cbed => {
        return {
          ...cbed,
          quantity: cbed.quantity * result.kol,
          type: ActionEntityTypes.cbed
        };
      })
      .concat(
        state.listDetal.map(detal => {
          return {
            ...detal,
            quantity: detal.quantity * result.kol,
            type: ActionEntityTypes.detal
          };
        })
      );

    const ship_id_for_children = result.parent_id || result.id;

    const childrens = await shipmentsStore.fetchIncludesFolderSh({
      id: ship_id_for_children,
      includes: ['childrens']
    });

    if (childrens) {
      state.shComplits = childrens?.sh_complits || [];
      state.childrens = [childrens, ...childrens.childrens];
    } else {
      state.childrens = [result];
    }
  } catch (err) {
    console.error(err, 'shipments modal beforeCreateF');
  }
};

const loadData = async (): Promise<void> => {
  state.loader = true;
  state.addedShipments = [];
  try {
    if (!props.idShipments) {
      state.openModal = false;
      return;
    }
    await childrenSord(props.idShipments);
  } catch (err) {
    console.error(err, 'shipments modal mounted');
  }

  state.loader = false;
};

const printShipments = (): void => {
  print({
    printable: 'print-content',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Остальные позиции по заказу',
    font_size: '10pt',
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

const printSelectedShipments = (): void => {
  print({
    printable: 'selected-print-content',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Выбранные на отгрузку',
    font_size: '10pt',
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

/**
 * Сбрасывает состояние модального окна
 */
const reset = (): void => {
  state.shComplits = [];
  state.formData = new FormData();
  state.baseFormData = new FormData();
  state.itemFiles = null;
  state.openModalProduct = false;
  state.openModalBuyer = false;
  state.openModalBase = false;
  state.baseFile = null;
  state.documentsData = [];
  state.listCbed = [];
  state.listDetal = [];
  state.materialList = [];
  state.listPokDet = [];
  state.selectProduct = null;
  state.loader = false;
  state.childrens = [];
  state.buyer = null;
  state.actionModal = false;
  state.showShipModal = false;
  state.selectedShipments = [];
  state.addedShipments = [];
};

watch(
  () => props.open,
  async () => {
    if (!props.idShipments) {
      handleCloseModal();
      return;
    }
    if (props.open) {
      await loadData();
    } else {
      reset();
    }
    state.openModal = props.open;
  },
  { immediate: true }
);
</script>

<style scoped>
.right-menu-modal {
  width: max-content;
}

.modal-shipments-component {
  padding: 30px;
  min-height: 100vh;
  width: 1728px;
  margin-bottom: 30px;

  & h3 {
    margin: 0;
    font-weight: 700;
    font-size: 20px;
    line-height: 24.2px;

    & .warning-block {
      float: none;
      margin: 0;
    }
  }

  & .modal-shipments-component__info {
    display: flex;
    gap: 20px;
    margin-top: 15px;

    & .modal-shipments-component__info__left {
      width: 1124px;

      & .modal-shipments-component__info__left__content {
        display: flex;
        margin-top: 20px;
        gap: 20px;

        & .complectaion_block {
          width: 586px;
          padding: 15px;
          background-color: var(--background-light-color);
          border-radius: 10px;
        }

        & .file_content {
          width: 518px;
          padding: 15px;
          background-color: var(--background-light-color);
          border-radius: 10px;

          & .attach-file-component {
            background-color: transparent;
          }

          & h3 {
            margin: 0 0 10px;
            font-weight: 400;
            font-size: 18px;
            line-height: 21.78px;
            letter-spacing: 0;
          }
        }
      }
    }

    & .modal-shipments-component__info__right {
      width: 519px;

      & .attachments-section {
        padding: 20px;
        border-radius: 5px;
        background-color: var(--background-light-color);
        display: grid;
        gap: 20px;

        & > div {
          display: flex;
          gap: 10px;

          & .title {
            font-weight: 400;
            font-size: 16px;
            line-height: 19.36px;
          }

          & .custom-icon {
            font-weight: 700;
            font-size: 12px;
            line-height: 0;
            color: var(--text-neutral-color);
            background-color: var(--border-color);
            width: 24px;
            height: 22px;
            border-radius: 5px;
            display: flex;
            justify-content: center;
            align-items: center;
            flex-shrink: 0;
            margin-left: -5px;
          }

          & .link {
            font-weight: 400;
            font-size: 14px;
            line-height: 16.94px;
            text-decoration: underline;

            & .vertical_middle {
              margin-left: 10px;
            }
          }
        }
      }

      & .description-section {
        margin-top: 20px;

        & h3 {
          font-weight: 400;
          font-size: 18px;
          line-height: 21.78px;
          margin-bottom: 10px;
        }
      }

      & .history-btn {
        margin-top: 20px;
        height: 40px;
      }
    }
  }

  & .table-section {
    margin-top: 20px;
    background-color: var(--background-light-color);
    border-radius: 5px;
    padding: 15px;

    &.selected {
      margin-top: 15px;
    }

    & h4 {
      margin: 0 0 10px;
      font-weight: 400;
      font-size: 18px;
      line-height: 21.78px;
      color: #181818;
    }

    & .shipments-content {
      background: transparent;
      padding: 0;
    }
  }

  & .add-button {
    margin-top: 10px;
    margin-left: auto;
  }

  :deep(.description-section .input-yui-kit) {
    --white: var(--background-light-color);
  }
}

.base-modal__section-button-return {
  display: grid;
  place-content: center;
  grid-auto-flow: column;
  background: var(--white);
  box-shadow: 0 0 22px 0 #00000012;
  padding: 15px;
  gap: 20px;
  position: sticky;
  bottom: 30px;
  height: 80px;
  margin-inline: 30px;
  border-radius: 10px;
  z-index: 9;
}

.description-section__textearea {
  color: #09101d;
}

.print-buttons {
  position: absolute;
  right: 15px;
  top: 15px;
  display: flex;
  gap: 15px;
  height: 50px;
}

:deep(
    fieldset.input-yui-kit.description-section__textearea .input-yui-kit__input
  ) {
  height: 137px;
}
</style>
