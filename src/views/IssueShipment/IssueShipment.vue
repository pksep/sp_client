<template>
  <BasePage id="issue-shipment" data-testid="IssueShipment">
    <template #title> Задачи на отгрузку </template>
    <ShipmentsTableBlock
      data-testid="IssueShipment-ShipmentsTableBlock-Main"
      is-show-kit-remnants
      :is-sclad="false"
      :is-show-plus="false"
      @unmount-select-shipment="unmountSelectShipment"
    />

    <div
      v-if="state.hasAcess"
      class="action-btns"
      data-testid="IssueShipment-ActionsButtons"
    >
      <YButton
        class="action-btns__btn"
        data-testid="IssueShipment-ActionsButtons-AddOrder"
        size="small"
        type="primary"
        @click="
          router.push({
            name: 'issueshipment-add-order',
            params: { edit: 'false', parent: 'null', id: 'null' }
          })
        "
      >
        <template v-slot:left-icon>
          <YIcon name="plus" :height="16" :width="16" />
        </template>
        Создать заказ
      </YButton>

      <YButton
        data-testid="IssueShipment-ActionsButtons-EditOrder"
        size="small"
        type="primary"
        :disabled="!state.selectShipments"
        @click="
          router.push({
            name: 'issueshipment-edit-order',
            params: {
              edit: 'true',
              parent: 'false',
              id: state.selectShipments.id
            }
          })
        "
      >
        <template v-slot:left-icon>
          <YIcon name="editing" :height="16" :width="16" />
        </template>
        Редактировать
      </YButton>

      <YButton
        data-testid="IssueShipment-ActionsButtons-Print"
        size="small"
        type="primary"
        @click="printPage"
      >
        <template v-slot:left-icon>
          <YIcon name="printer" :height="16" :width="16" />
        </template>
        Печать
      </YButton>

      <YButton
        data-testid="IssueShipment-ActionsButtons-Archive"
        size="small"
        type="primary"
        :disabled="!state.selectShipments"
        @click="state.banDialog = true"
      >
        <template v-slot:left-icon>
          <YIcon name="archive" :height="16" :width="16" />
        </template>
        Архив
      </YButton>
    </div>
    <ModalPromptMini
      v-if="state.promtKeys"
      :key="state.promtKeys"
      :data-testid="`IssueShipment-ModalPromptMini-Archive${state.selectShipments.id}`"
      :text="'Перенести в архив?'"
      @unmount="unmount_promt"
    />

    <ModalConfirm
      :open="state.banDialog"
      @unmount-close="state.banDialog = false"
      @unmount-confirm="archive"
    >
      <template #title>Архив</template>

      <template #default>
        Вы уверены, что хотите перенести в архив “{{
          state.selectShipments?.number_order
        }}”?
      </template>
    </ModalConfirm>

    <Loader
      v-if="state.loader"
      data-testid="IssueShipment-ActionsButtons-Loader"
    />
  </BasePage>
</template>
<script setup lang="ts">
import { computed, reactive } from 'vue';
import ShipmentsTableBlock from '@/components/IssueShipment/ShipmentsTableBlock.vue';
import { useAuthStore } from '@/stores/auth';
import { useShipmentStore } from '@/stores/shipments';
import ModalPromptMini from '@/UI/ModalPromptMini';
import { useRouter } from 'vue-router';
import { showMessage } from '@/utils';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import { ModelShipments } from '@pksep/zod-shared';
import print from 'print-js';

const router = useRouter();
const shipmentsStore = useShipmentStore();
const authStore = useAuthStore();
const state = reactive({
  selectShipments: null,
  tr: null,
  sort_buyer_key: 0,
  status_sort_key: 0,

  promtKeys: null,
  count_pagination: 0,
  new_request_for_table: 0,
  key_data_pickter: 0,
  range: null,
  val_sort_status: 'Просрочено,Заказано',
  val_change_offset: 0,
  val_sort_buyer_id: 0,
  searchStr: null,

  loader: false,
  banDialog: false,
  getShipments: computed(() => shipmentsStore.getShipments),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('issueShipments', 'changeEverything')
  )
});

const unmountSelectShipment = (shipment: ModelShipments): void => {
  state.selectShipments = shipment;
};

const archive = async () => {
  if (!state.selectShipments) return showMessage('', 'Выберите задачу', 'w');
  state.loader = true;
  await shipmentsStore.fetchDeleteShipments(state.selectShipments.id);
  state.loader = false;
};

const unmount_promt = async result => {
  state.promtKeys = null;
  state.loader = true;
  if (result) await archive();
  state.loader = false;
};

const printPage = () => {
  print({
    printable: 'issue-shipment',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Задачи на отгрузку',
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
</script>

<style scoped>
h3 {
  margin: 10px 0 0;
  font-weight: 400;
  font-size: 16px;
  line-height: 19.36px;
  color: #181818;
}

.osob * {
  margin: 0;
}

.action-btns {
  margin-top: 10px;
  display: flex;
  justify-content: end;
  gap: 10px;
  height: 40px;
}

:deep(.action-btns__btn svg) {
  display: flex;
}
</style>
