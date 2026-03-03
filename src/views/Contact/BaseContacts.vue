<template>
  <BasePage class="base_contact">
    <template #title>База контактов</template>

    <template #default>
      <section class="base_contact__content">
        <div class="base_contact__content__filter">
          <h3>Фильтрация</h3>
          <div>
            <FilterType
              is="companyType"
              label="По типу:"
              placeholder="Тип:"
              @change="unmountFilterTypes"
            />
            <FilterByFeatures
              class="base_contact__content__filter_component"
              label="По особенностям:"
              disable-sort-by-own
              @unmount="unmountFilterParams"
            />
            <div class="divider" />
            <FilterByCompany
              label="По компании:"
              @unmount="unmountFilterByCompany"
            />
          </div>
        </div>
        <div>
          <div class="base_contact__content__table">
            <TableContacts
              class="base_contact__table"
              :params="state.params"
              @select="handleSelectContacts"
            />
          </div>
          <div class="base_contact__content__buttons">
            <YButton
              class="base_contact__content__button"
              size="small"
              type="primary"
              @click="state.showModal = true"
            >
              <template v-slot:left-icon>
                <YIcon height="16" name="plus16" width="16" />
              </template>
              Создать
            </YButton>
            <YButton
              size="small"
              type="primary"
              :disabled="!state.selectedIds.length"
              @click="state.banDialogOpen = true"
            >
              <template v-slot:left-icon>
                <YIcon height="16" name="archive" width="16" />
              </template>
              Архив
            </YButton>
          </div>
        </div>

        <ModalContact
          :open="state.showModal"
          @close="state.showModal = false"
        />

        <ModalConfirm
          v-if="state.banDialogOpen"
          :open="state.banDialogOpen"
          @unmount-close="() => (state.banDialogOpen = false)"
          @unmount-confirm="banContact"
        >
          <template #title>Архив</template>

          <template #default>
            Вы уверены, что хотите перенести выбранное в архив?
          </template>
        </ModalConfirm>
      </section>
    </template>
  </BasePage>

  <Loader v-if="state.loader" />
</template>

<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import TableContacts from '@/views/Contact/TableContacts.vue';
import ModalContact from '@/components/Contact/ModalContact.vue';
import { useContactsStore } from '@/stores/contacts';
import FilterType from '@/UI/FilterType.vue';
import FilterByCompany from '@/components/Company/FilterByCompany.vue';
import FilterByFeatures from '@/components/Company/FilterByFeatures.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import { ModelCompany } from '@pksep/zod-shared';

const authStore = useAuthStore();
const state = reactive({
  hasAccess: computed(() =>
    authStore.hasRoleAccess('contactBase', 'changeEverything')
  ),
  showModal: false,
  banDialogOpen: false,
  loader: false,
  selectedIds: [],
  params: {
    isSortedByAttention: false,
    isSortedByDate: false,
    isSortedByOwn: false,
    filterByTypes: [],
    companyIds: []
  }
});

const contactStore = useContactsStore();

const unmountFilterTypes = async (types: string[]): Promise<void> => {
  state.params = {
    ...state.params,
    filterByTypes: types
  };
};

const unmountFilterParams = async (params: any): Promise<void> => {
  state.params = {
    ...state.params,
    ...params
  };
};

const unmountFilterByCompany = async (
  companies: ModelCompany[]
): Promise<void> => {
  state.params.companyIds = companies.map(c => c.id);
};

const handleSelectContacts = (ids: number[]): void => {
  state.selectedIds = ids;
};

const banContact = async (): Promise<void> => {
  await contactStore.bulkDeleteContactsById(state.selectedIds);
  state.selectedIds = [];
  state.banDialogOpen = false;
};
</script>

<style scoped>
h3 {
  font-size: 18px;
  margin-top: 10px;
  margin-bottom: 15px;
}

.base_contact__content {
  display: flex;
  gap: 13px;

  & .base_contact__content__filter {
    flex-shrink: 0;
    width: 467px;
    height: min-content;
    border-radius: 5px;
    background-color: var(--white);
    padding: 20px;

    & > h3 {
      margin-top: 0;
    }

    & > div {
      display: grid;
      gap: 15px;
    }

    & .base_contact__content__filter_component {
      flex-wrap: wrap;
      gap: 5px;
    }

    & .divider {
      width: 100%;
      height: 1px;
      background-color: var(--border-color);
    }
  }

  & .base_contact__content__table {
    border-radius: 5px;
    width: calc(100vw - 767px);
    background-color: var(--white);
    padding: 12px;
  }

  & .base_contact__content__buttons {
    display: flex;
    justify-content: end;
    gap: 10px;
    margin-top: 15px;
    height: 40px;
  }

  & .base_contact__content__button svg {
    display: flex;
  }
}

:deep(.button-yui-kit) {
  gap: 10px !important;
}

.base_contact__table {
  height: calc(100vh - 241px);
}

@media screen and (width <= 1000px) {
  .base_contact__content {
    display: grid;
    & .base_contact__content__filter {
      width: 100%;
    }
    & .base_contact__content__table {
      width: calc(100vw - 265px);
    }
  }
}
</style>
