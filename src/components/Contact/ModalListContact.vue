<template>
  <YModal
    class="modal-contacts right-menu-modal"
    :data-testid="`${props.dataTestid}`"
    :open="state.openModal"
    @close="closeModal"
  >
    <div
      class="modal-contacts-content"
      :data-testid="`${props.dataTestid}-Content`"
    >
      <h3 :data-testid="`${props.dataTestid}-Content-Title`">Контакты</h3>

      <SelectContactTable
        :data-testid="`${props.dataTestid}-SelectContactTable`"
        :selected-contacts="state.selectedContacts"
        @select="selectContact"
      />

      <div style="width: 820px">
        <YTable
          v-if="state.selectedContacts.length > 0"
          :data-testid="`${props.dataTestid}-Table`"
        >
          <template #colspan>
            <col style="width: 765px" />
            <col style="width: 50px" />
          </template>
          <template #head>
            <YHeadTableRow :data-testid="`${props.dataTestid}-Thead-TableRow`">
              <YTableTh
                class="colored"
                style="height: 40px"
                :data-testid="`${props.dataTestid}-Thead-Name`"
              >
                Наименование
              </YTableTh>
              <YTableTh
                class="colored"
                :data-testid="`${props.dataTestid}-Thead-Remove`"
              />
            </YHeadTableRow>
          </template>
          <template #body>
            <YTableRow
              v-for="contact of state.selectedContacts"
              :key="contact.id"
              class="table-yui-kit__tr"
              :data-testid="`${props.dataTestid}-TableRow`"
            >
              <YTableTd
                class="table-yui-kit__td table-yui-kit__td-left"
                :data-testid="`${props.dataTestid}-TableCell-Initial`"
              >
                {{ contact.initial }}
                <AlertTriangle
                  v-if="contact?.attention"
                  :text="contact?.description"
                />
              </YTableTd>
              <YTableTd
                class="table-yui-kit__td center"
                :data-testid="`${props.dataTestid}-TableCell-Delete${contact.id}`"
                @click="unselect(contact.id)"
              >
                <YButton
                  size="small"
                  type="ghost"
                  :data-testid="`${props.dataTestid}-Button-Delete${contact.id}`"
                >
                  <YIcon name="delete-small" style="color: red" />
                </YButton>
              </YTableTd>
            </YTableRow>
          </template>
        </YTable>
      </div>
      <div
        class="base-modal__footer"
        :data-testid="`${props.dataTestid}-Footer`"
      >
        <div
          class="base-modal__section-button-return"
          :data-testid="`${props.dataTestid}-Button-Section`"
        >
          <YButton
            type="outline"
            :data-testid="`${props.dataTestid}-Button-Cancel`"
            @click="closeModal"
          >
            Отменить
          </YButton>
          <YButton
            :data-testid="`${props.dataTestid}-Button-Add`"
            :disabled="!state.selectedContacts.length"
            @click="unmountContacts"
          >
            Добавить
          </YButton>
        </div>
      </div>
    </div>
  </YModal>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /filebase
 * [DiscoveryConditions]:
 * Кликнул на 'Присвоить к...' -> Присвоить к Поставщику
 */

import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import SelectContactTable from '@/components/Contact/SelectContactTable.vue';
import { ModelContact } from '@pksep/zod-shared';
import AlertTriangle from '@/UI/AlertTriangle.vue';

type ModalListContact = {
  defaultContacts: ModelContact[];
  dataTestid: string;
};

const props = withDefaults(defineProps<ModalListContact>(), {
  defaultContacts: () => [],
  dataTestid: 'ModalListContact'
});

const emits = defineEmits(['unmount', 'change']);
const authStore = useAuthStore();

const state = reactive({
  openModal: false,
  selectedContacts: [],
  hasAccess: computed(() =>
    authStore.hasRoleAccess('contactBase', 'changeEverything')
  )
});

const selectContact = (contacts: ModelContact[]) => {
  state.selectedContacts = [...contacts];
};

const unselect = (id: number) => {
  state.selectedContacts = state.selectedContacts.filter(p => p.id !== id);
};

const unmountContacts = () => {
  emits('change', state.selectedContacts);
  closeModal();
};

const closeModal = () => {
  state.openModal = false;

  emits('unmount');
};

onMounted(async () => {
  state.selectedContacts = props.defaultContacts;
  state.openModal = true;
});
</script>

<style scoped>
.modal-contacts {
  width: 1123px;
  height: 100%;
  overflow-y: scroll;

  & .modal-contacts-content {
    display: grid;
    justify-items: left;
    gap: 15px;

    & > h3 {
      margin: 0;
      font-size: 20px;
      font-weight: 700;
      line-height: 24.2px;
    }

    & > h4 {
      margin: 0;
      font-size: 18px;
      font-weight: 400;
      line-height: 21.78px;
    }
  }
}

:deep(.modal-yui-kit__modal-content) {
  padding: 30px;
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.base-modal__footer {
  position: sticky;
  bottom: 30px;
  background-color: var(--white);
  width: 100%;
  z-index: 9;
}

.base-modal__section-button-return {
  display: grid;
  place-content: center;
  grid-auto-flow: column;
  background: var(--white);
  box-shadow: 0 0 22px 0 #00000012;
  padding: 15px;
  gap: 20px;
  width: 100%;
  border-radius: 10px;
}

.center {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}

.badges {
  display: flex;
  margin: 0;
  gap: 8px;
  flex-wrap: wrap;
}

table.table-yui-kit td.table-yui-kit__td div.badges > div {
  margin: 0;
}
</style>
