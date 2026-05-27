<template>
  <UserContactInfo
    class="stable-contact-info"
    :data-testid="`StableContactInfo-${state.id}`"
  >
    <UserRowInfo
      :can-edit="!isShow && hasAccess"
      :data-testid="`StableContactInfo-${state.id}-RowInfo`"
      :is-show-delete="false"
    >
      <template #title>Должность</template>

      <template #default>
        <template v-if="isShow || !hasAccess">
          {{ currentRole?.value }}
        </template>

        <template v-else>
          <div
            ref="roleDropdownWrapperRef"
            class="stable-contact-info__row-dropdown-wrapper"
            :style="roleDropdownStyle"
          >
            <YDropdown
              class="minor stable-contact-info__row-dropdown"
              :class="errorClass.role"
              :data-testid="`StableContactInfo-${state.id}-RowInfo-dropdown`"
              :default-option="currentRole?.value"
              :options="optionsRole"
              @change="unmountsChangeRole"
            />
          </div>
        </template>
      </template>
    </UserRowInfo>

    <UserRowInfo
      :can-edit="!isShow && hasAccess"
      :data-testid="`StableContactInfo-${state.id}-RowInfo-2`"
      :is-show-delete="false"
    >
      <template #title>Табельный номер</template>

      <template #default>
        <template v-if="isShow || !hasAccess">
          {{ user.serviceNumber }}
        </template>

        <template v-else>
          <YInput
            v-model="user.serviceNumber"
            class="stable-contact-info__row-input minor"
            placeholder="Введите ТН"
            :class="errorClass.serviceNumber"
            :data-testid="`StableContactInfo-${state.id}-RowInfo-2-Input`"
          />
        </template>
      </template>
    </UserRowInfo>

    <UserRowInfo
      :can-edit="!isShow && hasAccess"
      :data-testid="`StableContactInfo-${state.id}-RowInfo-3`"
      :is-show-delete="false"
    >
      <template #title>Логин</template>

      <template #default>
        <template v-if="isShow || !hasAccess">
          {{ user.login }}
        </template>

        <template v-else>
          <YInput
            v-model="user.login"
            class="stable-contact-info__row-input minor"
            placeholder="Введите логин"
            :class="errorClass.login"
            :data-testid="`StableContactInfo-${state.id}-RowInfo-3-input`"
          />
        </template>
      </template>
    </UserRowInfo>

    <UserRowInfo
      v-if="!isShow"
      :can-edit="!isShow && hasAccess"
      :data-testid="`StableContactInfo-${state.id}-RowInfo-6`"
      :is-show-delete="false"
    >
      <template #title>{{ passwordName }}</template>

      <template #default>
        <template v-if="isShow || !hasAccess">
          {{ user.newPassword }}
        </template>

        <template v-else>
          <YInput
            v-model="user.newPassword"
            class="stable-contact-info__row-input minor"
            placeholder="Введите пароль"
            :class="errorClass.newPassword"
            :data-testid="`StableContactInfo-${state.id}-RowInfo-6-input`"
          />
        </template>
      </template>
    </UserRowInfo>

    <UserRowInfo
      v-if="!isShow"
      :can-edit="!isShow && hasAccess"
      :data-testid="`StableContactInfo-${state.id}-RowInfo-7`"
      :is-show-delete="false"
    >
      <template #title>Подтвердите пароль</template>

      <template #default>
        <template v-if="isShow || !hasAccess">
          {{ user.passwordConfirm }}
        </template>

        <template v-else>
          <YInput
            v-model="user.passwordConfirm"
            class="stable-contact-info__row-input minor"
            placeholder="Подтвердите пароль"
            :class="errorClass.passwordConfirm"
            :data-testid="`StableContactInfo-${state.id}-RowInfo-7-input`"
          />
        </template>
      </template>
    </UserRowInfo>
  </UserContactInfo>
</template>

<script setup lang="ts">
import {
  IStableContactInfoEmit,
  IStableContactInfoProps
} from '@/components/Users/interfaces/interfaces';
import UserContactInfo from '@/components/Users/UserContactInfo.vue';
import UserRowInfo from '@/components/Users/UserRowInfo.vue';
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  useId
} from 'vue';

defineOptions({
  name: 'StableContactInfo'
});

withDefaults(defineProps<IStableContactInfoProps>(), {
  isShow: true,
  isCreated: false,
  isEdit: false,
  hasAccess: false
});

const emit = defineEmits<IStableContactInfoEmit>();

const state = reactive<{
  id: string;
}>({
  id: useId()
});

const roleDropdownWrapperRef = ref<HTMLElement | null>(null);
const roleDropdownWidth = ref('100%');
let roleDropdownResizeObserver: ResizeObserver | null = null;

const roleDropdownStyle = computed<Record<string, string>>(() => ({
  '--role-dropdown-list-width': roleDropdownWidth.value
}));

const updateRoleDropdownWidth = (): void => {
  const element = roleDropdownWrapperRef.value;
  if (!element) return;

  const width = element.getBoundingClientRect().width;
  if (width > 0) {
    roleDropdownWidth.value = `${Math.round(width)}px`;
  }
};

const unmountsChangeRole = (id: string): void => {
  emit('unmount-change-role', id);
};

onMounted(async () => {
  await nextTick();
  updateRoleDropdownWidth();

  if (roleDropdownWrapperRef.value) {
    roleDropdownResizeObserver = new ResizeObserver(updateRoleDropdownWidth);
    roleDropdownResizeObserver.observe(roleDropdownWrapperRef.value);
  }
});

onBeforeUnmount(() => {
  roleDropdownResizeObserver?.disconnect();
});
</script>

<style scoped>
.stable-contact-info {
  color: #181818;
}
:deep(fieldset.input-yui-kit.stable-contact-info__row-input) {
  height: auto;
}

.stable-contact-info__row-dropdown-wrapper {
  width: 100%;
  min-width: 0;
}

.stable-contact-info__row-dropdown {
  position: relative;
  width: 100%;
  --width: 100%;
  color: #000000;
}

.stable-contact-info__row-dropdown :deep(.icon-yui-kit) {
  flex-shrink: 0;
}
.stable-contact-info__row-dropdown.stable-contact-info__row-dropdown_small {
  --width: 100%;
}

.stable-contact-info__row-dropdown.stable-contact-info__row-dropdown_small
  :deep(.select-list-yui-kit__list) {
  width: 100%;
  max-width: var(--dropdown-width, 100%);
}

.stable-contact-info__row-dropdown.stable-contact-info__row-dropdown_small
  :deep(.select-list-yui-kit__current) {
  padding: 0 5px;
}

.stable-contact-info__row-dropdown :deep(.select-list-yui-kit__list) {
  width: var(--role-dropdown-list-width, 100%) !important;
  max-width: var(--role-dropdown-list-width, 100%);
  max-height: 160px;
}
.stable-contact-info__row-dropdown :deep(.dropdown-yui-kit__text) {
  padding: 6.5px 0;
}

.stable-contact-info__row-dropdown.select-list-yui-kit.error
  :deep(.select-list-yui-kit__current) {
  border: 1px solid var(--error-dark-color);
}

:deep(.stable-contact-info__calendar_small .date-picker-yui-kit__header-btn) {
  padding: 3px 10px;
}

:deep(
    .stable-contact-info__calendar_small
      .date-picker-yui-kit__header-btn
      .button-yui-kit
  ) {
  min-height: auto;
  padding: 0;
}

:deep(
    .stable-contact-info__calendar_small
      .date-picker-yui-kit__header-btn
      .button-yui-kit
      > svg
  ) {
  width: 24px;
  height: 24px;
  color: var(--text-color);
}
</style>
