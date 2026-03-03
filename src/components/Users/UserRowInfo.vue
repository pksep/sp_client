<template>
  <tr
    class="user-row-info"
    :class="state.classRow"
    :data-testid="`UserInfoRow-${state.id}`"
  >
    <td
      ref="title"
      class="user-row-info__title"
      :data-testid="`UserInfoRow-${state.id}-title`"
    >
      <slot name="title" />
    </td>

    <td
      class="user-row-info__main"
      :data-testid="`UserInfoRow-${state.id}-main`"
    >
      <slot></slot>
    </td>

    <td
      v-if="canEdit && isShowDelete"
      class="user-row-info__del"
      :class="state.classDelete"
      :data-testid="`UserInfoRow-${state.id}-del`"
    >
      <div class="user-row-info__wrapper">
        <YTooltip
          class="user-row-info__tooltip"
          hint="Обязательное поле, удаление невозможно"
          position="top-right"
          type="white"
          :is-can-show="canEdit && !canDelete"
        >
          <YIcon
            class="user-row-info__icon"
            name="trashSmall"
            :height="24"
            :width="24"
            @click="unmountsDelete"
          />
        </YTooltip>
      </div>
    </td>
  </tr>
</template>

<script setup lang="ts">
import {
  IUserRowInfoEmit,
  IUserRowInfoProps
} from '@/components/Users/interfaces/interfaces';
import { computed, ComputedRef, reactive, useId, useTemplateRef } from 'vue';

defineOptions({
  name: 'UserRowInfo'
});

const props = withDefaults(defineProps<IUserRowInfoProps>(), {
  canDelete: false,
  canEdit: false,
  isShowDelete: true,
  type: 'default'
});
const emit = defineEmits<IUserRowInfoEmit>();

const state = reactive<{
  id: string;
  classDelete: ComputedRef<Record<string, boolean>[]>;
  classRow: ComputedRef<Record<string, boolean>[]>;
}>({
  id: useId(),
  classDelete: computed(() => [
    {
      'user-row-info__del_can': props.canDelete && props.canEdit
    }
  ]),
  classRow: computed(() => [
    {
      'user-row-info_additional': props.type === 'additional' && props.canEdit
    }
  ])
});

const titleRef = useTemplateRef('title');

const unmountsDelete = (): void => {
  if (props.canDelete) emit('unmount-delete');
};

defineExpose({
  titleRef
});
</script>

<style scoped>
.user-row-info {
  height: 40px;
  background-color: var(--white);
}

.user-row-info td {
  padding: 3.5px 10.5px;
}

.user-row-info__wrapper {
  display: flex;
  justify-content: center;
}

.user-row-info__title {
  background-color: var(--primary-hover-light-color);
  min-width: 190px;
  width: 37.8%;
  font-weight: 700;
}

.user-row-info__main {
  width: 51.7%;
}

.user-row-info__del {
  color: var(--border-color);
  width: 10.3%;
}

.user-row-info::not(:has(.user-row-info__del)) .user-row-info__title {
  width: 48.2%;
}

.user-row-info__del_can {
  color: var(--error-color);
}
.user-row-info__icon {
  fill: none;
  cursor: initial;
}

.user-row-info__del_can .user-row-info__icon {
  cursor: pointer;
}
.user-row-info_additional .user-row-info__title {
  padding: 3.5px 5px;
}

:deep(.tooltip-yui-kit__hint) {
  width: 187px;
  white-space: normal;
}

:deep(.tooltip-yui-kit__hint_top-right) {
  transform: translate(9%);
}
.user-row-info__tooltip {
  display: inline-flex;
}
</style>
