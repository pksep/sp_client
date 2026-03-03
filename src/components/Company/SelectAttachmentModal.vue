<template>
  <YModal
    class="base-modal"
    :open
    @close="closeModal"
    @end-animation="unmountEndAnimation"
  >
    <section class="base-modal__section">
      <h3 class="base-modal__section-heading">
        {{ titles[props.typeRecource] }}
      </h3>
      <div
        :class="[
          'base-modal__section__tables',
          {
            instrument: props.typeRecource === RecourcesEntityEnum.instrument
          }
        ]"
      >
        <MaterialTableList
          v-if="props.typeRecource === RecourcesEntityEnum.material"
          :hidden-ids="state.list.map(item => item.id)"
          @unmount-set="unmountSetAttachment"
        />
        <TableEquipmentList
          v-if="props.typeRecource === RecourcesEntityEnum.equipment"
          :hidden-ids="state.list.map(item => item.id)"
          @unmount-set="unmountSetAttachment"
        />
        <TableInstrumentList
          v-if="props.typeRecource === RecourcesEntityEnum.instrument"
          no-filter
          :hidden-ids="state.list.map(item => item.id)"
          :instance-type-index="props.filterInstanceTypeIndex"
          @unmount-set="unmountSetAttachment"
        />
        <TableInventaryList
          v-if="props.typeRecource === RecourcesEntityEnum.inventary"
          :hidden-ids="state.list.map(item => item.id)"
          @unmount-set="unmountSetAttachment"
        />
      </div>
      <YButton
        class="base-modal__section-select__button"
        size="small"
        :disabled="!state.selectedItem"
        @click="addItem"
      >
        Выбрать
      </YButton>
      <div v-if="state.list.length > 0" class="table-yui-kit__border">
        <table class="table-yui-kit">
          <thead class="table-yui-kit__thead">
            <tr class="table-yui-kit__tr">
              <th class="table-yui-kit__th colored" colspan="2">
                Выбранный инструмент
              </th>
            </tr>
          </thead>
          <tbody class="table-yui-kit__tbody">
            <tr
              v-for="item of state.list"
              :key="item.id"
              class="table-yui-kit__tr"
            >
              <td class="table-yui-kit__td" width="765">{{ item.name }}</td>
              <td class="table-yui-kit__td" width="50">
                <YButton
                  class="delete-button"
                  size="small"
                  type="ghost"
                  @click="deleteItem(item.id)"
                >
                  <YIcon name="delete-small" />
                </YButton>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
    <div class="base-modal__section-button-return">
      <YButton type="outline" @click="closeModal"> Отменить </YButton>
      <YButton @click="returnList"> Добавить </YButton>
    </div>
  </YModal>
</template>
<script setup lang="ts">
import { reactive, ref, toRaw, watch } from 'vue';
import { ISelectAttachmentModal } from '@/components/Company/interfaces/interface';
import MaterialTableList from '@/components/Materials/MaterialTableList.vue';
import TableInstrumentList from '@/components/Instrument/TableInstrumentList.vue';
import TableEquipmentList from '@/components/Equipment/TableEquipmentList.vue';
import TableInventaryList from '@/components/Inventary/TableInventaryList.vue';
import { RecourcesEntityEnum } from '@/utils/enums';

const emits = defineEmits(['unmount', 'response', 'unmount-end-animation']);

const props = withDefaults(defineProps<ISelectAttachmentModal>(), {
  list: () => [],
  filterInstanceTypeIndex: 0,
  typeRecource: RecourcesEntityEnum.material
});

interface IStateType {
  isDisabled: boolean;
  isDelete: boolean;
  list: any[];
  selectedItem: any;
}

const state = reactive<IStateType>({
  isDisabled: true,
  isDelete: false,
  list: [],
  selectedItem: null
});

const titles = ref({
  [RecourcesEntityEnum.material]: 'Фильтр по материалу',
  [RecourcesEntityEnum.equipment]: 'Фильтр по оборудованию',
  [RecourcesEntityEnum.instrument]: 'Добавление инструмента',
  [RecourcesEntityEnum.inventary]: 'Фильтр по технике и инвентарю'
});

const addItem = () => {
  if (!state.list.some(attachment => attachment.id === state.selectedItem.id)) {
    state.list.push(state.selectedItem);
    state.selectedItem = false;
  }
};

const returnList = () => {
  emits('response', state.list);
  closeModal();
};

const deleteItem = (id: number): void => {
  state.list = state.list.filter(cb => cb.id != id);
  state.isDelete = true;
};

const closeModal = () => emits('unmount');

const unmountEndAnimation = () => emits('unmount-end-animation');

const unmountSetAttachment = (res: any) => {
  if (res?.id) {
    state.selectedItem = res;
  }
};

watch(
  [() => props.list, () => props.open],
  () => {
    state.list = structuredClone(toRaw(props.list));
  },
  { immediate: true }
);
</script>

<style scoped>
.base-modal {
  height: 100vh;
  width: min-content;
  overflow-y: scroll;
  & > :deep(.modal-yui-kit__modal-content) {
    padding: 30px 24px 30px 30px;
  }
}

.base-modal__section {
  display: grid;
  gap: 10px;
  overflow-y: scroll;
  align-content: start;
}

.base-modal__section-heading {
  font-size: 20px;
  font-weight: bold;
  margin-top: 0;
  margin-bottom: 5px;
}

.base-modal__section__tables {
  & :deep(.data-items) {
    --primary: var(--background-light-color);
  }
  & :deep(div.table-yui-kit__border) {
    --width: inherit;
  }
  & :deep(.base-pagination-table) {
    --background: var(--background-light-color);
  }
  & :deep(.table-yui-kit__tr) {
    --background: var(--white);
  }

  & :deep(table.table-yui-kit > tbody) {
    --offset-height: -37px;
  }

  & :deep(table.table-yui-kit) {
    background-color: var(--white);
  }
}

.base-modal__section-select__button {
  justify-self: end;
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
}

.table-yui-kit__border {
  justify-self: start;

  & table.table-yui-kit {
    & th.table-yui-kit__th {
      padding: 10px;
    }

    & td.table-yui-kit__td {
      padding: 6px 8px;
      text-align: start;

      & .delete-button {
        min-height: min-content;
        margin-left: 2px;
      }
    }
  }
}

:global(input) {
  border-radius: 0;
  padding: 0;
  border: none;
}

table.table-yui-kit {
  font-size: 14px;
  border: none;
  width: 100%;
}

table.table-yui-kit td.table-yui-kit__td {
  & button.button-yui-kit {
    padding: 2px;
    & .icon-yui-kit {
      color: var(--color, var(--error-color));
    }
  }
}

.base-modal__section__tables.instrument :deep(.switch) {
  margin-top: 0;
}

:deep(ul.switch-yui-kit-list.switch__block) {
  background-color: var(--background-light-color);
}

:deep(.modal-yui-kit__modal-content) {
  display: flex;
  justify-content: space-between;
  flex-direction: column;

  gap: 30px;
}

:deep(.base-pagination-table__table) {
  height: calc(100vh - 335px) !important;
}

:deep(.material-table-list .base-pagination-table__table) {
  height: calc(100vh - 385px) !important;
}
</style>
