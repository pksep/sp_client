<template>
  <div>
    <div class="select_contact_filters">
      <FilterType
        is="companyType"
        label="По типу:"
        placeholder="Тип:"
        @change="unmountFilterTypes"
      />
      <Filter
        class="base_contact__content__filter_component"
        label="По особенностям:"
        disable-sort-by-own
        @unmount="unmountFilterParams"
      />
    </div>

    <div class="select_contact_table">
      <YTable
        ref="tableRef"
        class="select_contact_table__table"
        @unmount-scroll="
          (event: Event) => nextTick(() => callPagination(event))
        "
      >
        <template #head>
          <YHeadTableRow>
            <YTableTh
              class="select_contact_table__th select_contact_table__th-checkbox center"
            >
              <YCheckbox
                size="small"
                :model-value="isCheckedAll()"
                @update:model-value="checked => checkFileAll(checked)"
              />
            </YTableTh>
            <YTableTh
              class="select_contact_table__th select_contact_table__th-name"
            >
              Наименование
            </YTableTh>
            <YTableTh
              class="select_contact_table__th-type select_contact_table__th"
            >
              Тип компании
            </YTableTh>
          </YHeadTableRow>
        </template>
        <template #search>
          <YSearch
            v-model="state.searchString"
            placeholder="Поиск по наименованию"
            show-history
            @enter="keySearch"
          />
        </template>
        <template #body>
          <YTableRow
            v-for="contact in filteredContacts"
            :key="contact.id"
            @click="checkContact(contact)"
          >
            <YTableTd class="center" @click.stop>
              <YCheckbox
                size="small"
                :model-value="isChecked(contact.id)"
                @update:model-value="checkContact(contact)"
              />
            </YTableTd>
            <YTableTd>
              {{ contact.initial }}
              <AlertTriangle
                v-if="contact?.attention"
                :text="contact?.description"
              />
            </YTableTd>
            <YTableTd>
              <div class="badges">
                <YBadges
                  v-if="contact.type?.includes(EnumCompanyType.buyer)"
                  text="Покупатель"
                  type="green"
                  disabled
                  readonly
                />
                <YBadges
                  v-if="contact.type?.includes(EnumCompanyType.provider)"
                  text="Поставщик"
                  type="blue"
                  disabled
                  readonly
                />
                <YBadges
                  v-if="contact.type?.includes(EnumCompanyType.dealer)"
                  text="Дилер"
                  type="violet"
                  disabled
                  readonly
                />
                <YBadges
                  v-if="!contact.type || contact.type?.length === 0"
                  text="Не выбрано"
                  type="orange"
                  readonly
                />
              </div>
            </YTableTd>
          </YTableRow>
        </template>
      </YTable>
    </div>

    <YButton
      class="add_button"
      size="small"
      :disabled="!state.checkedContacts.length"
      @click="setSelected"
    >
      <template v-slot:left-icon>
        <YIcon height="16" name="plus" width="16" />
      </template>
      Добавить
    </YButton>
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
import { handleScroll } from '@/utils/pagination';
import { useContactsStore } from '@/stores/contacts';
import { computed, nextTick, onMounted, reactive, watch } from 'vue';
import { ISelectContactTableProps } from '@/components/Contact/interfaces/interface';
import { EnumCompanyType, ModelContact } from '@pksep/zod-shared';
import FilterType from '@/UI/FilterType.vue';
import Filter from '@/UI/Filter.vue';
import { Table } from '@pksep/yui';
import { useTemplateRef } from 'vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';

const contactStore = useContactsStore();

const emit = defineEmits(['select']);
const props = withDefaults(defineProps<ISelectContactTableProps>(), {
  selectedContacts: () => []
});

const state = reactive({
  currentPage: 0,
  searchString: '',
  loader: false,
  allContacts: computed(() => contactStore.allContacts),
  allContactsCount: computed(() => contactStore.allContactsCount),
  checkedContacts: [],
  selectedContacts: [],
  params: null
});

const tableRef = useTemplateRef<InstanceType<typeof Table>>('tableRef');

const filteredContacts = computed(() =>
  state.allContacts.filter(
    p => !state.selectedContacts.some(s => s.id === p.id)
  )
);

const scrollToTop = (): void => {
  if (tableRef.value) {
    (tableRef.value as unknown as { scrollToTop: () => void })?.scrollToTop();
  }
};

const clearData = (): void => {
  state.currentPage = 0;
  state.checkedContacts = [];
  scrollToTop();
};

const unmountFilterParams = async (params): Promise<void> => {
  state.params = {
    ...state.params,
    ...params
  };

  clearData();
  await updateData();
};

const unmountFilterTypes = async (types: string[]): Promise<void> => {
  state.params = {
    ...state.params,
    filterByTypes: types
  };
  clearData();
  await updateData();
};

const isChecked = (id: number) => state.checkedContacts.some(p => p.id === id);

const checkContact = (contact: ModelContact) => {
  if (!isChecked(contact.id)) {
    state.checkedContacts = [...state.checkedContacts, contact];
  } else {
    state.checkedContacts = [
      ...state.checkedContacts.filter(p => p.id !== contact.id)
    ];
  }
};

const isCheckedAll = () => {
  return (
    state.checkedContacts.length === filteredContacts.value.length &&
    filteredContacts.value.length > 0
  );
};

const checkFileAll = (checked: boolean) => {
  if (checked) {
    state.checkedContacts = [...filteredContacts.value];
  } else {
    state.checkedContacts = [];
  }
};

const setSelected = () => {
  state.selectedContacts = [
    ...state.selectedContacts,
    ...state.checkedContacts
  ];
  emit('select', state.selectedContacts);
  state.checkedContacts = [];
};

const keySearch = async (key: string): Promise<void> => {
  state.currentPage = 0;
  state.searchString = key;
  await updateData();
};

const updateData = async () => {
  await contactStore.fetchAllContactsPagination({
    page: state.currentPage,
    searchString: state.searchString,
    ...state.params
  });
  scrollToTop();
};

const paginationFetch = async () => {
  state.loader = true;
  state.currentPage += 1;
  const res = await updateData();
  state.loader = false;
  return res;
};
const callPagination = (event: Event): void => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.allContactsCount,
    itemsLength: state.allContacts.length,
    state: state,
    scrollElement: '.scroll-wrapper__slot'
  });
};

onMounted(async () => {
  state.loader = true;
  clearData();
  state.selectedContacts = props.selectedContacts;
  await updateData();
  state.loader = false;
});

watch(
  () => props.selectedContacts,
  () => {
    state.selectedContacts = props.selectedContacts;
  }
);
</script>
<style scoped>
.select_contact_filters {
  display: grid;
  gap: 15px;
}

.select_contact_table {
  margin-top: 15px;
  background-color: var(--background-light-color);
  border-radius: 5px;
  padding: 12px;
}

.select_contact_table__table {
  --th-vertical-padding: 11.25px;
  --td-vertical-padding: 10px;
  --td-horizontal-padding: 8px;
  & th.table-th,
  td.table-td {
    line-height: 100%;
  }
  & th.select_contact_table__th-checkbox {
    width: 52px;
  }
  & .select_contact_table__th-name {
    width: 677px;
  }
  & .select_contact_table__th-type {
    width: 302px;
  }
}

:deep(.checkbox-yui-kit_small) {
  margin: 0;
  padding: 0;
}

:deep(table tr.table-row:hover, table tr.active) {
  background-color: transparent;
}

.add_button {
  margin-top: 10px;
  margin-left: auto;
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
