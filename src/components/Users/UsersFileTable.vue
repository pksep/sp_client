<template>
  <YTable class="users-file-table">
    <template #head>
      <YHeadTableRow class="users-file-table__head-row">
        <YTableTh class="users-file-table__th users-file-table__cell">
          <div class="users-file-table__cell-wrapper">№</div>
        </YTableTh>

        <YTableTh class="users-file-table__th users-file-table__cell">
          <div class="users-file-table__cell-wrapper">Файлы</div>
        </YTableTh>

        <YTableTh class="users-file-table__th users-file-table__cell">
          <div class="users-file-table__cell-wrapper">
            <YCheckbox
              v-model="state.totalChoose"
              class="users-file-table__checkbox"
              size="small"
              @change="unmountsTotalChange"
            />
          </div>
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow
        v-for="(file, idx) in state.files"
        :key="file.id"
        class="users-file-table__row"
        @click="unmountsClickFileName(idx)"
      >
        <YTableTd class="users-file-table__td users-file-table__cell">
          <div class="users-file-table__cell-wrapper">
            {{ idx + 1 }}
          </div>
        </YTableTd>

        <YTableTd
          class="users-file-table__td users-file-table__td_name users-file-table__cell"
        >
          {{ file.name }}
        </YTableTd>

        <YTableTd class="users-file-table__td users-file-table__cell">
          <div class="users-file-table__cell-wrapper">
            <YCheckbox
              v-model="file.choose"
              class="users-file-table__checkbox"
              size="small"
              @change="status => unmountsChange(status, file)"
              @click.stop
            />
          </div>
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import {
  IUsersFileTableEmit,
  IUsersFileTableProps,
  IUsersFileWithChoose
} from '@/components/Users/interfaces/interfaces';
import { computed, reactive, watchEffect } from 'vue';

defineOptions({
  name: 'UsersFileTable'
});

const props = defineProps<IUsersFileTableProps>();
const emit = defineEmits<IUsersFileTableEmit>();

const choosenFileIds = computed<number[]>(() =>
  state.files.filter(file => file.choose).map(file => file.id)
);

const state = reactive<{
  files: IUsersFileWithChoose[];
  totalChoose: boolean;
}>({
  files: [],
  totalChoose: false
});

const unmountsChange = (status: boolean, file: IUsersFileWithChoose): void => {
  file.choose = status;

  setTotalChoose();

  emit('unmount-change', choosenFileIds.value);
};

const unmountsTotalChange = (status: boolean): void => {
  state.files.forEach(file => (file.choose = status));
  emit('unmount-change', choosenFileIds.value);
};

const unmountsClickFileName = (id: number): void => {
  emit('unmount-click-name', id);
};

const setTotalChoose = (): void => {
  let allStatus: boolean = true;
  state.files.forEach(file => {
    if (allStatus) allStatus = file.choose;
  });

  state.totalChoose = allStatus;
};

watchEffect(() => {
  state.files = props.files.map(file => ({
    choose: props.choosedIds?.includes(file.id),
    ...file
  }));

  setTotalChoose();
});
</script>

<style scoped>
.users-file-table {
  color: #181818;
}

.users-file-table__head-row {
  width: 100%;
  min-height: 40px;
  --th-vertical-padding: 11.5px;
  --th-horizontal-padding: 0px;

  background-color: var(--primary-hover-light-color);
}

.users-file-table__th {
  line-height: 100%;
}

.users-file-table__cell:first-child {
  width: 68px;
}

.users-file-table__cell:nth-child(2) {
  width: 200px;
}

.users-file-table__cell:nth-child(3) {
  width: 52px;
}

:deep(.head-table-row) {
  border: 0;
}
.users-file-table__row {
  transition: all 0.2s ease;
}

.users-file-table__cell-wrapper {
  display: flex;
  justify-content: center;
}

.users-file-table__td {
  --td-vertical-padding: 10.5px;
}

.users-file-table__td:nth-last-child(2) {
  color: var(--primary-color);
}
</style>
