<template>
  <div class="table-user-cell" :data-testid>
    <template v-if="login">
      <div
        class="table-user-cell__label link"
        :data-testid="`${dataTestid}-Label`"
        @click="$emit('unmount-click-label')"
      >
        {{ login }}
      </div>

      <YButton
        class="table-user-cell__button table-user-cell__button_reset"
        size="little"
        type="secondary"
        :data-testid="`${dataTestid}-Reset`"
        @click="$emit('unmount-reset')"
      >
        <YIcon class="table-user-cell__reset" name="reset" />
      </YButton>
    </template>

    <template v-else>
      <YButton
        class="table-user-cell__button"
        size="little"
        type="secondary"
        :data-testid="`${dataTestid}-Choose`"
        @click="$emit('unmount-choose')"
      >
        Выбрать
      </YButton>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ITableUserCellEmit, ITableUserCellProps } from '@/UI/Table/interface';

withDefaults(defineProps<ITableUserCellProps>(), {
  dataTestid: 'TableUserCell'
});
defineEmits<ITableUserCellEmit>();

defineOptions({
  name: 'TableUserCell'
});
</script>

<style scoped>
.table-user-cell {
  display: flex;
  align-items: center;
  gap: 5px;
}

.table-user-cell__label {
}

.table-user-cell__button.table-user-cell__button_reset {
  display: flex;
  padding: 0 4px;
}

.table-user-cell__reset {
}
</style>
