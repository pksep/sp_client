<template>
  <div class="attach-company-component">
    <YTableSimple
      v-if="state.entity.companies?.length"
      class="attach-company-component"
    >
      <template #head>
        <YHeadTableRow class="attach-company-component__head-row">
          <YTableTh
            class="attach-company-component__th attach-company-component__th__number"
            >№</YTableTh
          >

          <YTableTh
            class="attach-company-component__th attach-company-component__th__name"
            >Наименование</YTableTh
          >

          <YTableTh
            v-if="state.isEdit"
            class="attach-company-component__th"
            width="50"
          />
        </YHeadTableRow>
      </template>

      <template #body>
        <YTableRow
          v-for="(company, i) in state.entity.companies"
          :key="i"
          class="attach-company-component__row"
          @dblclick="openCompanyInfo(company.id)"
        >
          <YTableTd class="attach-company-component__td center">
            {{ i + 1 }}
          </YTableTd>

          <YTableTd class="attach-company-component__td">
            {{ company.name }}
          </YTableTd>

          <YTableTd
            v-if="state.isEdit"
            class="attach-company-component__td center"
          >
            <YButton
              class="table-yui-kit__td__delete-button"
              size="small"
              type="ghost"
              @click="deleteCompany(i)"
            >
              <YIcon name="delete-small" />
            </YButton>
          </YTableTd>
        </YTableRow>
      </template>
    </YTableSimple>

    <YButton
      v-if="state.isEdit"
      size="small"
      :class="{
        'attach-company-component__btn': true,
        'no-empty': state.entity.companies?.length
      }"
      @click="state.showSelectCompanyModal = true"
    >
      <template v-slot:left-icon>
        <YIcon height="16" name="plus16" width="16" />
      </template>
      Добавить из базы
    </YButton>

    <ModalCompany
      :id="state.selectedCompanyId"
      :open="state.showModal"
      @close="closeModal"
    />

    <ModalListCompany
      :default-companies="state.entity.companies"
      :open="state.showSelectCompanyModal"
      @change="unmountCompaniesModal"
      @unmount="state.showSelectCompanyModal = false"
    />
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, watch } from 'vue';
import { IAttachCompanyComponent } from '@/components/Company/interfaces/interface';
import ModalCompany from '@/components/Company/ModalCompany.vue';
import ModalListCompany from '@/components/Company/ModalListCompany.vue';

const props = withDefaults(defineProps<IAttachCompanyComponent>(), {
  editable: false
});

const state = reactive({
  isEdit: props.editable,
  selectedCompanyId: null,
  showModal: false,
  showSelectCompanyModal: false,
  entity: {
    companies: []
  }
});

const entity = defineModel();

onMounted(async () => {
  state.entity = { companies: entity };
});

watch(
  () => props.editable,
  () => {
    state.isEdit = props.editable;
  }
);

const openCompanyInfo = (id: number) => {
  state.selectedCompanyId = id;
  state.showModal = true;
};

const unmountCompaniesModal = (res): void => {
  state.entity.companies = res;
};

const deleteCompany = (index: number): void => {
  state.entity.companies = state.entity.companies.filter((_, i) => i !== index);
};

const closeModal = () => {
  state.selectedCompanyId = null;
  state.showModal = false;
};
</script>

<style scoped>
.attach-company-component {
  width: 100%;
  margin-top: 15px;

  & table {
    overflow: hidden;
    table-layout: auto;

    & tr {
      --cursor: default;
      color: #1d2433;

      & .table-yui-kit__td {
        height: 40px;
        padding: 3px 8px;
      }

      & .table-yui-kit__td__delete-button {
        padding: 0 4px;
        min-height: 24px;
        background-color: transparent;

        & .icon-yui-kit {
          color: var(--text-light-color);
        }

        & .icon-yui-kit {
          color: var(--error-dark-color);
        }

        &.disabled-yui-kit {
          &:hover .icon-yui-kit,
          & .icon-yui-kit {
            color: var(--border-color);
          }
        }
      }

      & .table-yui-kit__td__add-button {
        border: none;
        text-align: center;
        vertical-align: middle;

        & > div {
          display: grid;
          justify-items: center;

          & > button {
            width: 241px;
            justify-content: center;
          }
        }
      }

      & th {
        font-size: 14px;
        font-weight: 700;
        line-height: 16.94px;
        text-align: center;
      }

      & td {
        font-size: 14px;
        font-weight: 400;
        line-height: 19.36px;
        text-align: left;

        &.center {
          text-align: center;
        }
      }
    }
  }
}

.attach-company-component__btn {
  justify-self: flex-end;
  & svg {
    display: flex;
  }
  &.no-empty {
    margin-top: 15px;
  }
}

:deep(button.medium.outline-you-kit) {
  height: 50px;
}

:deep(table fieldset.input-yui-kit) {
  height: 32px;
  --background: var(--background-light-color);
}

:deep(table fieldset.input-yui-kit .input-yui-kit__input) {
  padding: 6.5px 30px 6.5px 15px;
}

:deep(.table-yui-kit__tbody .select-list-yui-kit__list) {
  width: 158px;
  max-height: max-content;
}

:deep(.table-yui-kit__tbody .select-list-yui-kit__current) {
  height: 30px;
}

th.attach-company-component__th {
  --th-vertical-padding: 12px;
}

th.attach-company-component__th__number {
  width: 68px;
}

th.attach-company-component__th__name {
  /* width: 500px; */
}
</style>
