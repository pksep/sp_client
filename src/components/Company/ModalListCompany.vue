<template>
  <ModalRight
    class="modal-companies right-menu-modal"
    width="1150px"
    :data-testid="props.dataTestid"
    :open="state.openModal"
    @unmount-close="closeModal"
  >
    <template #title>Компании</template>

    <template #default>
      <div
        class="modal-companies-content"
        :data-testid="`${props.dataTestid}-Content`"
      >
        <SelectCompanyTable
          :data-testid="`${props.dataTestid}-SelectCompanyTable`"
          :selected-companies="state.selectedCompanies"
          @select="selectCompany"
        />

        <YTable
          v-if="state.selectedCompanies.length > 0"
          class="modal-companies__table"
          :data-testid="`${props.dataTestid}-Table`"
        >
          <template #head>
            <YHeadTableRow :data-testid="`${props.dataTestid}-Thead-TableRow`">
              <YTableTh
                class="table-yui-kit__th modal-companies__th colored"
                width="760"
                :data-testid="`${props.dataTestid}-Thead-Name`"
              >
                Наименование
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th modal-companies__th colored"
                width="50"
                :data-testid="`${props.dataTestid}-Thead-CompanyId`"
              />
            </YHeadTableRow>
          </template>

          <template #body>
            <YTableRow
              v-for="company of state.selectedCompanies"
              :key="company.id"
              :data-testid="`${props.dataTestid}-Tbody-TableRow${company.id}`"
            >
              <YTableTd
                class="modal-companies__td"
                :data-testid="`${props.dataTestid}-Tbody-Name${company.id}`"
              >
                {{ company.name }}

                <AlertTriangle
                  v-if="company?.attention"
                  :text="company?.description"
                />
              </YTableTd>

              <YTableTd
                class="modal-companies__td"
                :data-testid="`${props.dataTestid}-Tbody-Company${company.id}`"
                @click="unselect(company.id)"
              >
                <div class="modal-companies__wrapper center">
                  <YIcon
                    class="modal-companies__trash"
                    height="24"
                    name="trash-small"
                    width="24"
                  />
                </div>
              </YTableTd>
            </YTableRow>
          </template>
        </YTable>
      </div>
    </template>

    <template #bottom>
      <div
        class="base-modal__section-button-return"
        :data-testid="`${props.dataTestid}-Footer-ButtonReturn`"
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
          @click="unmountCompanies"
        >
          Добавить
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /filebase
 * [DiscoveryConditions]:
 * Кликнул на 'Присвоить к...' -> Присвоить к Поставщику
 */

import { computed, onMounted, reactive, watch } from 'vue';
import { useAuthStore } from '@/stores/auth';
import SelectCompanyTable from '@/components/Company/SelectCompanyTable.vue';
import type { IModalListCompanyProps } from './interfaces/interface.ts';
import ModalRight from '@/UI/ModalRight.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import { ModelCompany } from '@pksep/zod-shared';

const props = withDefaults(defineProps<IModalListCompanyProps>(), {
  defaultCompanies: () => [],
  dataTestid: 'ModalListCompany'
});

const emits = defineEmits(['unmount', 'change']);
const authStore = useAuthStore();

const state = reactive({
  openModal: false,
  selectedCompanies: [],
  hasAccess: computed(() =>
    authStore.hasRoleAccess('companyBase', 'changeEverything')
  )
});

const selectCompany = (companies: ModelCompany[]) => {
  state.selectedCompanies = [...companies];
};

watch(
  () => props.defaultCompanies,
  () => {
    state.selectedCompanies = props.defaultCompanies;
  }
);

const unselect = (id: number) => {
  state.selectedCompanies = state.selectedCompanies.filter(p => p.id !== id);
};

const unmountCompanies = () => {
  emits('change', state.selectedCompanies);
  closeModal();
};

const closeModal = () => {
  state.openModal = false;

  emits('unmount');
};

onMounted(async () => {
  state.selectedCompanies = props.defaultCompanies;
  state.openModal = true;
});
</script>

<style scoped>
.modal-companies {
  & .modal-companies-content {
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

.modal-companies__content {
  position: relative;

  display: flex;
  flex-direction: column;
  gap: 30px;
}

.base-modal__footer {
  position: fixed;
  bottom: 0;
  background-color: var(--white);
  margin-bottom: 30px;
}

.base-modal__section-button-return {
  position: sticky;
  bottom: 30px;
  display: flex;
  justify-content: center;
  gap: 20px;
}

.center {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}

.table-yui-kit {
  overflow: hidden;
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

:deep(.select-company-table__table) {
  height: calc(100vh - 395px);
}

.modal-companies__table {
  max-width: 815px;
}
.modal-companies__th {
  height: 40px;
}

.modal-companies__trash {
  color: var(--error-color);
}

.modal-companies__td {
  --td-vertical-padding: 7px;
}
</style>
