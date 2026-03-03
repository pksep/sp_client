<template>
  <div class="filters_by_company">
    <div>
      <p v-if="props.label">{{ props.label }}</p>
      <YButton
        class="filters_by_company__button"
        size="small"
        type="outline"
        pill
        @click="() => (state.showSelectCompanyModal = true)"
      >
        Выбрать
      </YButton>
    </div>
    <YAccordion
      v-if="state.entity.companies.length"
      class="filters_by_company__accordion"
      open
    >
      <template v-slot:summary>
        <p>Компании:</p>
      </template>
      <div class="filters_by_company__accordion__content">
        <div v-for="(item, i) in state.entity.companies" :key="item.id">
          <YIcon name="exit-small" @click="deleteCompany(i)" />
          <p>{{ item.name }}</p>
        </div>
      </div>
    </YAccordion>
  </div>
  <ModalCompany
    :id="state.selectedCompanyId"
    :open="state.showModal"
    @close="closeModal"
  />

  <ModalListCompany
    :default-companies="state.entity.companies"
    :open="state.showSelectCompanyModal"
    @change="unmountCompaniesModal"
    @unmount="handleUnmount"
  />
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import { IFilterProps } from '@/UI/interfaces/interfaces';
import ModalListCompany from '@/components/Company/ModalListCompany.vue';
import ModalCompany from '@/components/Company/ModalCompany.vue';

const emits = defineEmits(['unmount']);

const state = reactive({
  selectedCompanyId: null,
  showModal: false,
  showSelectCompanyModal: false,
  entity: {
    companies: []
  }
});

const unmountCompaniesModal = (res): void => {
  state.entity.companies = res;
};

const deleteCompany = (index: number): void => {
  state.entity.companies = state.entity.companies.filter((_, i) => i !== index);
  emits('unmount', state.entity.companies);
};

const closeModal = () => {
  state.selectedCompanyId = null;
  state.showModal = false;
};

const handleUnmount = () => {
  emits('unmount', state.entity.companies);
  state.showSelectCompanyModal = false;
};

const props = withDefaults(defineProps<IFilterProps>(), {});
</script>

<style scoped>
p {
  margin: 0;
}

.filters_by_company {
  & > div {
    display: flex;
    align-items: center;
    gap: 15px;
  }

  & .filters_by_company__button {
    height: 40px;
  }

  & .filters_by_company__accordion {
    --background: transparent;
    --padding: 0;
    margin-top: 10px;

    &:deep(summary.accordion-yui-kit__summary) {
      display: flex;
      align-items: center;
      justify-content: start;
      flex-direction: row-reverse;
      gap: 4px;

      &:hover {
        background-color: transparent;

        > svg {
          padding: 4px;
          color: inherit;
        }
      }

      & p {
        font-weight: 700;
      }

      & > svg {
        padding: 4px;
        color: black;
      }
    }

    & .filters_by_company__accordion__content {
      margin-top: 7px;
      display: grid;
      gap: 5px;

      & > div {
        border-radius: 3px;
        display: flex;
        align-items: center;
        gap: 5px;
        padding: 3px;

        font-size: 14px;

        & svg {
          color: var(--text-light-color);
          flex-shrink: 0;

          opacity: 0;

          transition: all 0.2s ease-in-out;

          &:hover {
            cursor: pointer;
            color: var(--primary-color);
          }
        }

        &:hover {
          background-color: var(--background-light-color);

          & svg {
            opacity: 1;
          }
        }
      }
    }
  }
}
</style>
