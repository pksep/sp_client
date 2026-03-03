<template>
  <YTableNew class="table-dolzn">
    <template #head>
      <YHeadTableRowNew class="table-dolzn__head-row">
        <YTableTh class="table-dolzn__th table-dolzn__cell">№</YTableTh>

        <YTableTh class="table-dolzn__th table-dolzn__cell"
          >Название должности</YTableTh
        >
      </YHeadTableRowNew>
    </template>

    <template #body>
      <YTableRowNew
        v-for="(role, idx) in roles"
        :key="role.id"
        class="table-dolzn__row"
        :class="{ 'table-dolzn__row_active': role === choosedRole }"
        @click="handleChoosed(role)"
      >
        <YTableTd class="table-dolzn__td table-dolzn__cell">{{
          idx + 1
        }}</YTableTd>

        <YTableTd class="table-dolzn__td table-dolzn__cell">
          {{ role.name }}
        </YTableTd>
      </YTableRowNew>
    </template>
  </YTableNew>
</template>

<script setup lang="ts">
import {
  ITableDolznEmit,
  ITableDolznProps
} from '@/components/DolznUser/interfaces/interfaces';
import { IRole } from '@/stores/interfaces/roles/interface';
import { ref, watch } from 'vue';

defineOptions({
  name: 'TableDolzn'
});

const props = withDefaults(defineProps<ITableDolznProps>(), {
  choosedRole: null
});

const emit = defineEmits<ITableDolznEmit>();

const choosedRole = ref<IRole | null>(null);

const handleChoosed = (role: IRole): void => {
  if (role === choosedRole.value) {
    choosedRole.value = null;
  } else {
    choosedRole.value = role;
  }

  emit('unmount-choose', choosedRole.value);
};

const setChoosedRole = (): void => {
  choosedRole.value = props.choosedRole;
};

watch(props, () => setChoosedRole(), {
  immediate: true
});
</script>

<style scoped>
.table-dolzn {
  background-color: transparent;
}

.table-dolzn__th {
  --th-vertical-padding: 12px;
  line-height: 100%;
  color: #1d2433;
}

.table-dolzn__row {
  background-color: var(--white);

  transition: background-color 0.2s esas;
  cursor: pointer;
}

.table-dolzn__row:hover,
.table-dolzn__row_active {
  background-color: var(--primary-hover-light-color);
}
.table-dolzn__td {
  --td-vertical-padding: 11.5px;
  color: #181818;
}

.table-dolzn__td:first-child {
  text-align: center;
}

.table-dolzn__cell:first-child {
  width: 70px;
}

.table-dolzn__cell:last-child {
  width: 698px;
}
</style>
