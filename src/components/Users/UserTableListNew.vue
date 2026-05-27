<template>
  <YTableNew
    class="user-table-list-new"
    is-show-vertical-scroll
    :class="$attrs.class"
    @unmount-scroll="unmountsScroll"
  >
    <template #head>
      <YHeadTableRowNew class="user-table-list-new__head-row">
        <YTableTh class="user-table-list-new__th user-table-list-new__cell">
          {{ $t('staff.table.headers.tabel') }}
        </YTableTh>

        <YTableTh class="user-table-list-new__th user-table-list-new__cell">
          {{ $t('staff.table.headers.jobTitle') }}
        </YTableTh>

        <YTableTh class="user-table-list-new__th user-table-list-new__cell">
          {{ $t('staff.table.headers.fullName') }}
        </YTableTh>
      </YHeadTableRowNew>
    </template>

    <template #search>
      <YSearch
        v-model="state.searchStr"
        class="user-table-list-new__search"
        placeholder="Поиск по табельному номеру или ФИО"
        show-history
        @enter="handleSearch"
      />
    </template>

    <template #body>
      <YTableRowNew
        v-for="user in users"
        :key="user.id"
        class="user-table-list-new__row"
        :class="{
          'user-table-list-new__row_active': user.id === state.selectId
        }"
        @click="unmountsChooseUser(user.id)"
      >
        <YTableTd class="user-table-list-new__td user-table-list-new__cell">
          {{ user.serviceNumber }}
        </YTableTd>

        <YTableTd class="user-table-list-new__td user-table-list-new__cell">
          {{ getUserRoleLabel(user.role) }}
        </YTableTd>

        <YTableTd class="user-table-list-new__td user-table-list-new__cell">
          {{ user.initial }}
        </YTableTd>
      </YTableRowNew>
    </template>
  </YTableNew>
</template>

<script setup lang="ts">
import {
  IUserTableListEmit,
  IUserTableListNewProps
} from '@/components/Users/interfaces/interfaces';
import { reactive, watch, watchEffect } from 'vue';
import { getUserRoleLabel } from '@/components/Users/constants/roles';

defineOptions({
  name: 'UserTableListNew'
});

const props = withDefaults(defineProps<IUserTableListNewProps>(), {
  isLight: false,
  dataTestid: 'UserTableList'
});

const emit = defineEmits<IUserTableListEmit>();
const state = reactive<{
  searchStr: string;
  selectId: number | null;
}>({
  searchStr: props.searchStr,
  selectId: null
});

const unmountsScroll = (e: Event): void => {
  emit('unmount-scroll', e);
};

const unmountsChooseUser = (id: number): void => {
  if (state.selectId === id) {
    state.selectId = null;
    emit('unmount-choose', null);
    return;
  }

  state.selectId = id;
  emit('unmount-choose', id);
};

const handleSearch = (newValue: string) => {
  emit('unmount-search', newValue);
};

watch(
  () => props.selectId,
  () => {
    if (!props.selectId) {
      state.selectId = null;
    } else {
      state.selectId = props.selectId;
    }
  }
);

watchEffect(() => (state.searchStr = props.searchStr));
</script>

<style scoped>
.user-table-list-new {
  color: #181818;
}

.user-table-list-new .user-table-list-new__th {
  line-height: 100%;
  word-wrap: break-word;
  hyphens: auto;
  --th-vertical-padding: 26px;
  --th-horizontal-padding: 2px;
}

.user-table-list-new__cell:first-child {
  width: 80px;
}

.user-table-list-new__cell:nth-child(2) {
  width: 135px;
}

.user-table-list-new__cell:nth-child(3) {
  width: 186px;
}

.user-table-list-new__search {
  max-height: 40px;
}

:deep(.table__search-th) {
  --th-vertical-padding: 4.5px;
}

.user-table-list-new__row {
  cursor: pointer;
}

.user-table-list-new__row_active {
  background-color: var(--primary-hover-light-color);
}

.user-table-list-new__td {
  hyphens: auto;
}
</style>
