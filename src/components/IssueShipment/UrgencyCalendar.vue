<template>
  <YCalendar
    is-small
    :set-date="state.date ? new Date(state.date) : null"
    @change="openModalUrgency"
  />

  <YDialog
    class="dialog-change-urgency"
    width="492px"
    :open="state.showModal"
    @close="cancel"
  >
    <h3 class="dialog-change-urgency__title">
      {{ state.changedValue ? 'Изменение даты' : 'Удаление даты' }}
    </h3>
    <span v-if="state.changedValue" class="dialog-change-urgency__text">
      Вы уверены, что хотите изменить дату по срочности заказа на "{{
        getLocalDate(state.changedValue)
      }}"?
    </span>
    <span v-else class="dialog-change-urgency__text">
      Вы уверены, что хотите удалить дату по срочности?</span
    >
    <div class="dialog-change-urgency__buttons">
      <YButton size="small" type="secondary" @click="cancel"> Нет </YButton>
      <YButton size="small" type="primary" @click="change"> Да </YButton>
    </div>
  </YDialog>
</template>
<script setup lang="ts">
import { IUrgencyCalendar } from '@/components/IssueShipment/interfaces/interfaces';
import { reactive } from 'vue';
import { showMessage } from '@/utils';
import { useShipmentStore } from '@/stores/shipments';
import { getLocalDate } from '@/utils/date/date-to-locale';

const props = withDefaults(defineProps<IUrgencyCalendar>(), {});

const state = reactive({
  date: props.date,
  prevDate: props.date,
  changedValue: null,
  showModal: false
});

const shipmentsStore = useShipmentStore();

const openModalUrgency = (newVal: string): void => {
  state.changedValue = newVal;
  state.prevDate = state.date;
  state.showModal = true;
  setTimeout(() => {
    state.date = state.prevDate ? new Date(state.prevDate) : null;
  }, 100);
};

const closeModal = (): void => {
  state.showModal = false;
};

const cancel = (): void => {
  closeModal();
};

const change = async (): Promise<void> => {
  const result = await shipmentsStore.fetchUpdateDateUrgency({
    shipmentId: props.shipmentId,
    newDateUrgency: getLocalDate(state.changedValue)
  });
  if (result) {
    if (state.changedValue) {
      state.date = state.changedValue;
    } else {
      state.date = null;
    }
    showMessage('Успешно', 'Заказ успешно изменен', 's');
    closeModal();
  } else {
    showMessage('', 'Произошла ошибка при обновлении заказа', 'e');
    cancel();
  }
};
</script>
<style scoped>
.dialog-change-urgency {
  background: var(--white) !important;

  & .dialog-change-urgency__buttons {
    display: grid;
    grid-auto-flow: column;
    margin-top: 5px;
    gap: 10px;
  }

  & .dialog-change-urgency__buttons .button-yui-kit {
    display: grid;
    justify-items: center;
    width: 170px;
    height: 35px;
    padding: 9px 13px;
    &:first-child {
      --primary-color: #181818;
    }
  }

  & .dialog-change-urgency__title {
    font-weight: bold;
    font-size: 20px;
    margin: 0;
  }

  & .dialog-change-urgency__text {
    color: var(--text-neutral-color);
    text-align: center;
    font-weight: bold;
    font-size: 14px;
  }
}

:global(.dialog-change-urgency > .dialog-yui-kit__dialog-content) {
  flex-direction: column;
  gap: 20px;
  padding: 20px !important;
}

:deep(.date-picker-yui-kit__header-btn_table-view) {
  --background: var(--white);
}
</style>
