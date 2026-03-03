<template>
  <YTable ref="table" class="table-contacts" @unmount-scroll="callPagination">
    <template #colspan>
      <col class="table-contacts__th_checkbox" />
      <col class="table-contacts__initials" />
      <col class="table-contacts__company" />
      <col class="table-contacts__mail" />
      <col class="table-contacts__type" />
      <col class="table-contacts__date" />
    </template>
    <template #head>
      <YHeadTableRow>
        <YTableTh class="table-contacts__th">
          <div class="table-contacts__wrapper">
            <YCheckbox
              size="small"
              :model-value="isCheckedAll()"
              @update:model-value="checked => checkContactsAll(checked)"
            />
          </div>
        </YTableTh>

        <YTableTh class="table-contacts__th">ФИО</YTableTh>

        <YTableTh class="table-contacts__th">Компания</YTableTh>

        <YTableTh class="table-contacts__th">E-mail</YTableTh>

        <YTableTh class="table-contacts__th">Тип</YTableTh>

        <YTableTh class="table-contacts__th">Дата создания</YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        v-model="state.searchString"
        class="table-contacts__search"
        show-history
        :placeholder="`Поиск по ФИО`"
        @enter="keySearch"
      />
    </template>

    <template #body>
      <YTableRow
        v-for="contact in state.allContacts"
        :key="contact.id"
        class="table-contacts__tr"
        @click="checkContact(contact.id)"
      >
        <YTableTd class="table-contacts__td">
          <div class="table-contacts__wrapper">
            <YCheckbox
              class="table-contacts__checkbox"
              size="small"
              :model-value="isChecked(contact.id)"
              @click.stop
              @update:model-value="checkContact(contact.id)"
            />
          </div>
        </YTableTd>

        <YTableTd
          class="table-contacts__td link"
          @click.stop="openContactInfo(contact.id)"
        >
          <span>
            {{ contact.initial }}
          </span>

          <AlertTriangle
            v-if="contact?.attention"
            :text="contact?.description"
          />
        </YTableTd>

        <YTableTd
          class="table-contacts__td"
          @click.stop="viewCompany(contact.companies[0].id)"
        >
          <ol v-if="contact.companies.length > 1">
            <li
              v-for="company in contact.companies"
              :key="company.id"
              class="link"
              @click.stop="viewCompany(company.id)"
            >
              <div class="company">
                {{ company.name }}

                <AlertTriangle
                  v-if="company?.attention"
                  :text="company?.description"
                />
              </div>
            </li>
          </ol>

          <p v-else-if="contact.companies.length" class="company link">
            {{ contact.companies[0].name }}

            <AlertTriangle
              v-if="contact.companies[0]?.attention"
              :text="contact.companies[0]?.description"
            />
          </p>
        </YTableTd>

        <YTableTd class="table-contacts__td">
          {{ getEmails(contact.requisites) }}
        </YTableTd>

        <YTableTd class="table-contacts__td">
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

        <YTableTd class="table-contacts__td">
          {{ getLocalDate(contact.createdAt, '-') }}
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalContact
          :id="state.selectedContactId"
          :open="state.showModal"
          @close="closeModal"
          @update="unmountUpdateContact"
        />

        <ModalCompany
          :id="state.selectedCompanyId"
          :open="state.showCompanyModal"
          @close="closeCompanyModal"
        />
        <Loader v-if="state.loader" />
      </Teleport>
    </template>
  </YTable>
</template>
<script setup lang="ts">
import { handleScroll } from '@/utils/pagination';
import { computed, onMounted, reactive, useTemplateRef, watch } from 'vue';
import { useContactsStore } from '@/stores/contacts';
import ModalContact from '@/components/Contact/ModalContact.vue';
import { ITableContactProps } from '@/views/Contact/interfaces/interface';
import { getEmails } from '@/utils/requisites';
import ModalCompany from '@/components/Company/ModalCompany.vue';
import { EnumCompanyType } from '@pksep/zod-shared';
import { IContactWithCompany } from '@/stores/interfaces/contacts';
import { TableNew } from '@pksep/yui';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import { getLocalDate } from '@/utils/date/date-to-locale';

const contactStore = useContactsStore();

const emit = defineEmits(['select']);

const props = withDefaults(defineProps<ITableContactProps>(), {
  params: () => ({
    isSortedByAttention: false,
    isSortedByDate: false
  })
});

const state = reactive({
  currentPage: 0,
  searchString: '',
  loader: false,
  isSortedByAttention: false,
  isSortedByDate: false,
  isScrolling: false,
  allContacts: computed(() => contactStore.allContacts),
  allContactsCount: computed(() => contactStore.allContactsCount),
  selectedContactId: null,
  selectedCompanyId: null,
  showModal: false,
  showCompanyModal: false,
  checkedIds: [],
  params: null
});

const tableRef = useTemplateRef<InstanceType<typeof TableNew> | null>('table');

const isChecked = (id: number) => state.checkedIds.includes(id);

const checkContact = (id: number) => {
  if (!isChecked(id)) {
    state.checkedIds = [...state.checkedIds, id];
  } else {
    state.checkedIds = [...state.checkedIds.filter(c => c !== id)];
  }

  emit('select', state.checkedIds);
};

const unmountUpdateContact = async (
  contact: IContactWithCompany
): Promise<void> => {
  const id = contact.id;
  await contactStore.updateContactInList(id);
};

const isCheckedAll = () => {
  return (
    state.allContacts.length === state.checkedIds.length &&
    state.allContacts.length > 0
  );
};

const checkContactsAll = (checked: boolean) => {
  if (checked) {
    state.checkedIds = state.allContacts.map(c => c.id);
  } else {
    state.checkedIds = [];
  }

  emit('select', state.checkedIds);
};

const closeModal = () => {
  state.selectedContactId = null;
  state.showModal = false;
};

const viewCompany = id => {
  state.selectedCompanyId = id;
  state.showCompanyModal = true;
};

const closeCompanyModal = () => {
  state.selectedCompanyId = null;
  state.showCompanyModal = false;
};

const keySearch = async (key: string): Promise<void> => {
  state.currentPage = 0;
  state.searchString = key;
  await updateData();
  await checkFirstOpenTable();
};

const updateData = async (): Promise<void> => {
  await contactStore.fetchAllContactsPagination({
    page: state.currentPage,
    searchString: state.searchString,
    ...state.params
  });
};

const paginationFetch = async () => {
  state.currentPage += 1;
  const res = await updateData();
  return res;
};

const paginationWithLoad = async (): Promise<any> => {
  state.loader = true;
  const res = await paginationFetch();
  state.loader = false;
  return res;
};

const callPagination = event => {
  handleScroll({
    event,
    fetchFunction: paginationWithLoad,
    itemsCount: state.allContactsCount,
    itemsLength: state.allContacts.length,
    state: state,
    scrollElement: '.scroll-wrapper__slot'
  });
};

const openContactInfo = (id: number) => {
  state.selectedContactId = id;
  state.showModal = true;
};

const checkFirstOpenTable = async (): Promise<void> => {
  if (tableRef.value) {
    const clientHeight = tableRef.value.$el.clientHeight;

    const children = tableRef.value.$el.querySelectorAll('.table-contacts__tr');

    const tr = children[0];
    if (tr) {
      const rect = tr.getBoundingClientRect();

      const totalHeight = rect.height * children.length;
      if (totalHeight < clientHeight) {
        await paginationFetch();
      }
    }
  }
};

onMounted(async () => {
  state.loader = true;
  await updateData();
  await checkFirstOpenTable();
  state.loader = false;
  state.params = JSON.parse(JSON.stringify(props.params));
});

watch(
  () => props.params,
  async () => {
    state.params = JSON.parse(JSON.stringify(props.params));
    state.currentPage = 0;
    state.checkedIds = [];
    await updateData();
    await checkFirstOpenTable();
  },
  { deep: true }
);
</script>
<style scoped>
@import url('@/assets/style/base-pagination-table-globals.css');

.table-yui-kit__td ol {
  padding-left: 16px;
}

.company {
  margin: 0;

  display: flex;
  justify-content: space-between;
  gap: 10px;
  align-items: center;
  word-break: break-all;
}

.link {
  text-decoration: underline;
  text-decoration-skip-ink: none;
}

.badges {
  display: flex;
  margin: 0;
  gap: 8px;
  flex-wrap: wrap;
}

.table-contacts {
  color: #1d2433;
}

.table-contacts__wrapper {
  display: flex;
  justify-content: center;
}

.table-contacts__tr:nth-child(2n) {
  background-color: var(--background-light-color);
}

.table-contacts__tr:hover {
  background-color: var(--primary-hover-light-color);
}

.table-contacts:not(:has(.table-contacts__checkbox:active))
  .table-contacts__tr:active {
  background-color: var(--background-primary-color);
}

.table-contacts__th {
  --th-vertical-padding: 19px;
  overflow-wrap: anywhere;
  hyphens: auto;
}

.table-contacts__td {
  --td-vertical-padding: 10px;
}

.table-contacts__th_checkbox {
  width: 52px;
}

.table-contacts__initials {
  width: 250px;
}

.table-contacts__company {
  width: 285px;
}

.table-contacts__mail {
  width: 158px;
}

.table-contacts__type {
  width: 93px;
}

.table-contacts__date {
  width: 130px;
}
</style>
