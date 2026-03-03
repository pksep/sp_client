<template>
  <YModal
    class="modal-buyers"
    :data-testid="props.dataTestid"
    :open="state.openModal"
    @close="closeModal"
  >
    <div
      class="modal-buyers-content"
      :data-testid="`${props.dataTestid}-Content`"
    >
      <h3 :data-testid="`${props.dataTestid}-Content-Title`">Компании</h3>
      <FilterType
        is="companyType"
        label="По типу:"
        placeholder="Тип:"
        show-clear-button
        :data-testid="`${props.dataTestid}-FilterType`"
        :selected-values="[props.typeCompany]"
        @change="unmountFilterTypes"
      />

      <FilterByFeatures
        class="base_company__content__filter_component"
        label="По особенностям:"
        disable-sort-by-own
        :data-testid="`${props.dataTestid}-FilterByFeatures`"
        @unmount="unmountFilterParams"
      />

      <div
        class="table-content"
        :data-testid="`${props.dataTestid}-TableContent`"
      >
        <div
          class="table-yui-kit__border table-yui-kit-with-scroll"
          :data-testid="`${props.dataTestid}-Table-Border`"
        >
          <table
            class="table-yui-kit"
            :data-testid="`${props.dataTestid}-Table`"
          >
            <thead
              class="table-yui-kit__thead table-file-head"
              :data-testid="`${props.dataTestid}-Table-Thead`"
            >
              <tr
                class="table-yui-kit__tr"
                :data-testid="`${props.dataTestid}-Thead-TableRow`"
              >
                <th
                  class="table-yui-kit__th colored center"
                  width="52"
                  :data-testid="`${props.dataTestid}-Thead-Checkbox`"
                >
                  <YCheckbox
                    size="small"
                    disabled
                    :data-testid="`${props.dataTestid}-Checkbox`"
                  />
                </th>
                <th
                  class="table-yui-kit__th colored"
                  width="677"
                  :data-testid="`${props.dataTestid}-Thead-Name`"
                >
                  Наименование
                </th>
                <th
                  class="table-yui-kit__th colored"
                  width="302"
                  :data-testid="`${props.dataTestid}-Thead-Type`"
                >
                  Тип компании
                </th>
              </tr>
              <tr
                class="table-yui-kit__tr"
                :data-testid="`${props.dataTestid}-Thead-TableRowSearch`"
              >
                <td
                  class="table-yui-kit__td table-yui-kit__td-search"
                  colspan="3"
                  :data-testid="`${props.dataTestid}-TableRowSearch-Search`"
                >
                  <YSearch
                    v-model="state.searchData"
                    placeholder="Поиск по наименованию"
                    show-history
                    :data-testid="`${props.dataTestid}-TableRowSearch-SearchInput`"
                    @enter="keySearch"
                  />
                </td>
              </tr>
            </thead>

            <tbody
              ref="tbodyRef"
              class="table-yui-kit__tbody table-yui-kit__tbody-with-scroll table-file-body"
              :data-testid="`${props.dataTestid}-Tbody`"
              @scroll="e => nextTick(() => callPagination(e))"
            >
              <tr
                v-for="buyer in state.allBuyers"
                :key="buyer.id"
                class="table-yui-kit__tr"
                :data-testid="`${props.dataTestid}-Tbody-TableRow`"
                @click="
                  () =>
                    (state.selectedBuyer =
                      state.selectedBuyer?.id !== buyer.id ? buyer : null)
                "
              >
                <td
                  class="table-yui-kit__td center"
                  width="52"
                  :data-testid="`${props.dataTestid}-Tbody-Checkbox`"
                  @click.stop
                >
                  <YCheckbox
                    size="small"
                    :data-testid="`${props.dataTestid}-Checkbox`"
                    :model-value="state.selectedBuyer?.id === buyer.id"
                    @update:model-value="
                      () =>
                        (state.selectedBuyer =
                          state.selectedBuyer?.id !== buyer.id ? buyer : null)
                    "
                  />
                </td>
                <td
                  class="table-yui-kit__td"
                  width="677"
                  :data-testid="`${props.dataTestid}-Tbody-Name`"
                >
                  {{ buyer.name }}
                  <AlertTriangle
                    v-if="buyer?.attention"
                    :text="buyer?.description"
                  />
                </td>
                <td
                  class="table-yui-kit__td"
                  width="302"
                  :data-testid="`${props.dataTestid}-Tbody-Type`"
                >
                  <div
                    class="badges"
                    :data-testid="`${props.dataTestid}-TbodyType-Badges`"
                  >
                    <YBadges
                      v-if="buyer.type.includes(EnumCompanyType.buyer)"
                      text="Покупатель"
                      type="green"
                      disabled
                      readonly
                      :data-testid="`${props.dataTestid}-TbodyTypeBadges-Buyer`"
                    />
                    <YBadges
                      v-if="buyer.type.includes(EnumCompanyType.provider)"
                      text="Поставщик"
                      type="blue"
                      disabled
                      readonly
                      :data-testid="`${props.dataTestid}-TbodyTypeBadges-Provider`"
                    />
                    <YBadges
                      v-if="buyer.type.includes(EnumCompanyType.dealer)"
                      text="Дилер"
                      type="violet"
                      disabled
                      readonly
                      :data-testid="`${props.dataTestid}-TbodyTypeBadges-Dealer`"
                    />
                    <YBadges
                      v-if="buyer.type.length === 0"
                      text="Не выбрано"
                      type="orange"
                      readonly
                      :data-testid="`${props.dataTestid}-TbodyTypeBadges-NotSelected`"
                    />
                  </div>
                </td>
              </tr>
              <tr
                class="table-yui-kit__empty"
                :data-testid="`${props.dataTestid}-Tbody-Empty`"
              ></tr>
            </tbody>
          </table>
        </div>

        <div
          class="base-modal__footer"
          :data-testid="`${props.dataTestid}-Footer`"
        >
          <div
            class="base-modal__section-button-return"
            :data-testid="`${props.dataTestid}-ButtonsReturn`"
          >
            <YButton
              type="outline"
              :data-testid="`${props.dataTestid}-ButtonsReturn-Cancel`"
              @click="closeModal"
            >
              Отменить
            </YButton>
            <YButton
              :data-testid="`${props.dataTestid}-ButtonsReturn-Add`"
              :disabled="!state.selectedBuyer"
              @click="selectBuyer"
            >
              Добавить
            </YButton>
          </div>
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

import { ref, computed, nextTick, onMounted, reactive } from 'vue';
import { useCompanyStore } from '@/stores/company';
import { handleScroll } from '@/utils/pagination';

import FilterType from '@/UI/FilterType.vue';
import FilterByFeatures from '@/components/Company/FilterByFeatures.vue';

import type { IModalListBuyerProps } from './interfaces/interfaces';
import { EnumCompanyType } from '@pksep/zod-shared';
import AlertTriangle from '@/UI/AlertTriangle.vue';

const props = withDefaults(defineProps<IModalListBuyerProps>(), {
  defaultBuyer: null,
  dataTestid: 'ModalListBuyer',
  typeCompany: EnumCompanyType.buyer
});

const emits = defineEmits(['unmount', 'change']);

const companyStore = useCompanyStore();

const tbodyRef = ref<HTMLTableSectionElement | null>(null);

const state = reactive({
  openModal: false,
  selectedBuyer: null,
  allBuyers: computed(() => companyStore.allCompanies),
  allBuyersCount: computed(() => companyStore.allCompaniesCount),
  searchData: '',
  currentPage: 0,
  searchString: '',
  loader: false,
  isScrolling: false,
  params: {
    isSortedByAttention: false,
    isSortedByDate: false,
    isSortedByOwn: false,
    filterByTypes: [props.typeCompany]
  }
});

const selectBuyer = () => {
  emits('change', state.selectedBuyer);
  closeModal();
};

const closeModal = () => {
  state.openModal = false;
  emits('unmount');
};

const unmountFilterTypes = async (types: EnumCompanyType[]): Promise<void> => {
  state.currentPage = 0;
  state.params = {
    ...state.params,
    filterByTypes: types
  };
  await updateData();
};

const unmountFilterParams = async (params): Promise<void> => {
  state.currentPage = 0;
  state.params = { ...state.params, ...params };
  await updateData();
};

const keySearch = async (key: string): Promise<void> => {
  state.currentPage = 0;
  state.searchString = key;
  companyStore.clearCompanyPagination();
  await updateData();
};

const updateData = async () => {
  await companyStore.fetchAllCompaniesPagination({
    ...state.params,
    page: state.currentPage,
    searchString: state.searchString
  });

  if (state.currentPage === 0) {
    if (tbodyRef.value) tbodyRef.value.scrollTop = 1;
  }
};
const paginationFetch = async () => {
  state.loader = true;
  state.currentPage += 1;
  const res = await updateData();
  state.loader = false;
  return res;
};
const callPagination = event => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.allBuyersCount,
    itemsLength: state.allBuyers.length,
    state: state,
    scrollElement: '.table-yui-kit__tbody-with-scroll'
  });
};

onMounted(async () => {
  await updateData();
  state.selectedBuyer = props.defaultBuyer;
  state.openModal = true;
});
</script>

<style scoped>
@import url('@/assets/style/base-pagination-table-globals.css');

.modal-buyers {
  width: 1124px;
  height: 100%;
  overflow-y: scroll;

  & .modal-buyers-content {
    display: grid;
    gap: 15px;
    padding: 30px;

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

.table-content {
  padding: 12px;
  background-color: var(--background-light-color);
  border-radius: 5px;
}

table.table-yui-kit {
  overflow: visible;
  background-color: var(--white);

  & td.table-yui-kit__td {
    padding: 3px 8px;

    &.table-yui-kit__td-left {
      text-align: left;
    }

    & button.button-yui-kit {
      padding: 2px;

      & .icon-yui-kit {
        color: var(--color, var(--error-color));
      }
    }
  }
}

.base-modal__footer {
  position: fixed;
  bottom: 0;
  background-color: var(--white);
  padding-bottom: 30px;
}

.base-modal__section-button-return {
  display: grid;
  place-content: center;
  grid-auto-flow: column;
  background: var(--white);
  box-shadow: 0 0 22px 0 #00000012;
  padding: 15px;
  gap: 20px;
  width: 1058px;
  transform: translateX(-10px);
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

.table-yui-kit__border {
  overflow: visible;
}

table.table-yui-kit {
  border-radius: 15px;
}

table.table-yui-kit tr.table-yui-kit__tr {
  cursor: pointer;
}

table.table-yui-kit thead.table-yui-kit__thead {
  border-radius: 15px;
  overflow: hidden;
  display: contents;
}

table.table-yui-kit tbody.table-yui-kit__tbody.table-file-body {
  height: calc(100vh - 489px);
}

table.table-yui-kit tr.table-yui-kit__tr {
  height: 40px;
}

table.table-yui-kit td.table-yui-kit__td {
  padding: 10px 5px 10px 8px;
  height: 100%;

  & .badges {
    display: flex;
    margin: 0;
    gap: 8px;
    flex-wrap: wrap;

    & > div {
      margin: 0;
    }
  }
}

.center {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}

:deep(.table-yui-kit tbody.table-yui-kit__tbody) {
  --width: 1032px;
}

:deep(.checkbox-yui-kit_small) {
  margin: 0;
  padding: 0;
}

:deep(
    table.table-yui-kit thead.table-yui-kit__thead tr.table-yui-kit__tr:hover
  ) {
  background-color: transparent;
}
</style>
