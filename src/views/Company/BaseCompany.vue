<template>
  <BasePage class="base_company">
    <template #title>База компаний</template>

    <template #default>
      <section class="base_company__content">
        <div class="base_company__content__filter">
          <h3>Фильтрация</h3>
          <div>
            <FilterType
              is="companyType"
              label="По типу:"
              placeholder="Тип:"
              @change="unmountFilterTypes"
            />
            <FilterByFeatures
              class="base_company__content__filter_component"
              label="По особенностям:"
              disable-sort-by-own
              @unmount="unmountFilterParams"
            />
            <div class="divider" />
            <FilterByAttachment
              label="По поставке/покупке:"
              @unmount="unmountFilterByAttachment"
            />
          </div>
        </div>
        <div>
          <TableCompany
            class="base_company__content__table"
            :params="state.params"
            @select="handleSelectCompanies"
          />
          <div class="base_company__content__buttons">
            <YButton
              size="small"
              type="primary"
              @click="state.showModal = true"
            >
              <template v-slot:left-icon>
                <YIcon height="16" name="plus" width="16" />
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

        <ModalCompany
          :open="state.showModal"
          @close="state.showModal = false"
        />

        <ModalConfirm
          :open="state.banDialogOpen"
          @unmount-close="state.banDialogOpen = false"
          @unmount-confirm="banCompanies"
        >
          <template #title>Архив</template>

          <template #default>
            Вы уверены, что хотите перенести в архив “компании”?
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
import TableCompany from '@/views/Company/TableCompany.vue';
import ModalCompany from '@/components/Company/ModalCompany.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import { useCompanyStore } from '@/stores/company';
import FilterType from '@/UI/FilterType.vue';
import FilterByAttachment from '@/components/Company/FilterByAttachment.vue';
import { IFilterAttachmentList } from '@/components/Company/interfaces/interface';
import FilterByFeatures from '@/components/Company/FilterByFeatures.vue';
import BasePage from '@/components/BasePage/BasePage.vue';

const authStore = useAuthStore();
const companyStore = useCompanyStore();

const state = reactive({
  hasAccess: computed(() =>
    authStore.hasRoleAccess('companyBase', 'changeEverything')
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
    filterByEntities: {
      equipmentIds: [],
      instrumentIds: [],
      inventaryIds: [],
      materialIds: []
    }
  }
});

const unmountFilterParams = async (params): Promise<void> => {
  state.params = {
    ...state.params,
    ...params
  };
};

const unmountFilterTypes = async (types: string[]): Promise<void> => {
  state.params = {
    ...state.params,
    filterByTypes: types
  };
};

const unmountFilterByAttachment = async (
  entity: IFilterAttachmentList
): Promise<void> => {
  state.params.filterByEntities.materialIds = entity.material.map(m => m.id);
  state.params.filterByEntities.equipmentIds = entity.equipment.map(e => e.id);
  state.params.filterByEntities.instrumentIds = entity.instrument.map(
    i => i.id
  );
  state.params.filterByEntities.inventaryIds = entity.inventary.map(i => i.id);
};

const handleSelectCompanies = (ids: number[]): void => {
  state.selectedIds = ids;
};

const banCompanies = async (): Promise<void> => {
  await companyStore.bulkDeleteCompaniesById(state.selectedIds);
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

.base_company__content {
  display: flex;
  gap: 13px;

  & .base_company__content__filter {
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

    & .base_company__content__filter_component {
      flex-wrap: wrap;
      gap: 5px;
    }

    & .divider {
      width: 100%;
      height: 1px;
      background-color: var(--border-color);
    }
  }

  & .base_company__content__table {
    border-radius: 5px;
    width: calc(100vw - 767px);
    background-color: var(--white);
    padding: 12px;
  }

  & .base_company__content__buttons {
    display: flex;
    justify-content: end;
    gap: 10px;
    margin-top: 15px;
    height: 40px;
  }
}

.base_company__content__table {
  height: calc(100vh - 217px);
}

@media screen and (width <= 1000px) {
  .base_company__content {
    display: grid;
    & .base_company__content__filter {
      width: 100%;
    }
    & .base_company__content__table {
      width: calc(100vw - 265px);
    }
  }
}
</style>
