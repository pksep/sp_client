<template>
  <div class="users-block" data-testid="UsersBlock" :class="blockClass">
    <div class="users-block__block" data-testid="UsersBlock-Block-1">
      <AvatarBlock
        :alt="user.initial"
        :is-edit="isCreated || isEdit"
        :url="state.imageSrc"
        @unmount-edit="unmountsEditAvatar"
      />

      <div class="users-block__header" data-testid="UsersBlock-Block-1-Header">
        <div
          class="users-block__head"
          data-testid="UsersBlock-Block-1-Header-Head"
        >
          <div
            v-if="isShow"
            class="users-block__name"
            data-testid="UsersBlock-Block-1-Header-Head-Name"
          >
            {{ user.initial }}
          </div>

          <YInput
            v-if="(isCreated || isEdit)"
            v-model="user.initial"
            class="users-block__input minor"
            data-testid="UsersBlock-Block-1-Header-Head-input"
            placeholder="Введите ФИО"
            required
            :class="errorClass.initial"
            :inputMessage="state.inputMessage"
            @update:model-value="unmountsInputName"
          />
        </div>
      </div>
    </div>

    <div class="users-block__block" data-testid="UsersBlock-Block-2">
      <StableContactInfo
        :has-access="true"
        :current-role="currentRole"
        :error-class
        :is-created
        :is-edit
        :is-show
        :options-role
        :password-name
        :user
        @unmount-change-birthday="handleChangeBirthday"
        @unmount-change-date-work-up="handleChangedateWorkUp"
        @unmount-change-role="unmountsChangeRole"
      />

      <RequisitsContactInfo
        :has-access="true"
        :is-created
        :is-edit
        :is-show
        :user
        @unmount-change-requisit-type="unmountsChangeRequisitType"
        @unmount-create-additional-info="unmountsCreateAdditionalInfo"
        @unmount-delete-additional-info="unmountsDeleteAdditionalInfo"
      />
    </div>

    <div
      class="users-block__block users-block__block_textarea"
      data-testid="UsersBlock-Block-3"
    >
      <div class="users-block__info" data-testid="UsersBlock-Block-3-Info">
        <div
          class="users-block__info-title"
          data-testid="UsersBlock-Block-3-Info-Title"
        >
          Примечание
        </div>

        <YTextarea
          v-model="user.note"
          class="users-block__textarea"
          data-testid="UsersBlock-Block-3-Info-Textarea"
          placeholder="Введите примечание"
          type="minor"
          :class="errorClass.note"
          :readonly="isShow"
        />
      </div>
    </div>

    <div
      v-if="isCreated || isEdit"
      class="users-block__bottom"
      data-testid="UsersBlock-Bottom"
    >
      <YButton
        data-testid="UsersBlock-Bottom-Cancel"
        type="outline"
        @click="rejectSave"
      >
        Отменить
      </YButton>

      <YButton data-testid="UsersBlock-Bottom-Save" @click="saveData">
        Сохранить
      </YButton>
    </div>

    <ModalCroppedAvatar
      :image="state.imageFile"
      :open="state.isShowCroppedAvatarModal"
      @unmount-close="unmountsModal"
      @unmount-save="unmountsCroppedImage"
    />

    <ModalHistoryAction
      v-if="!isCreated"
      :entity-id="props?.user?.id || 0"
      :name="[{ key: 'Сотрудник:', value: user.initial }]"
      :open="state.isShowHistoryModal"
      :type="ActionEntityTypes.user"
      @close="unmountsModal"
    />

    <Loader v-if="state.loader" />
  </div>
</template>

<script setup lang="ts">
import AvatarBlock from '@/components/Users/AvatarBlock.vue';
import {
  IUsersBlockEmit,
  IUsersBlockProps,
  IUsersFile
} from '@/components/Users/interfaces/interfaces';
import ModalCroppedAvatar from '@/components/Users/ModalCroppedAvatar.vue';
import ModalHistoryAction from '@/components/Editor/ModalHistoryAction.vue';
import useCalendar from '@/extensions/use-calendar';
import useUsersForm from '@/components/Users/extensions/use-users-form';
import Loader from '@/UI/Loader';
import { showMessage } from '@/utils';
import getDateFromNormal from '@/utils/date/get-date-from-normal';
import { getUTCDate } from '@/utils/date/get-utc-date';
import {
  ActionEntityTypes,
  EnumRequisitesUserType,
  ModelDocuments,
  ModelRole,
  RequisiteUserZodType
} from '@pksep/zod-shared';
import { debounce, isEqual } from 'lodash';
import { IRangeForDatePicker, OptionsObject } from '@pksep/yui';
import { reactive } from 'vue';
import { computed, onMounted, toRaw, watch } from 'vue';
import StableContactInfo from '@/components/Users/StableContactInfo.vue';
import RequisitsContactInfo from '@/components/Users/RequisitsContactInfo.vue';
import { useAuthStore } from '@/stores/auth';

defineOptions({
  name: 'UsersBlock'
});
const authStore = useAuthStore();
const {
  user,
  errorClass,
  getResetForm,
  userErrors,
  getIsCorrectForm,
  resetErrors,
  checkName
} = useUsersForm();

const defaultDate: IRangeForDatePicker = {
  start: new Date(2021, 0, 1),
  end: new Date()
};

const { range: rangeDateJobs, handleChange: handleChangeRange } = useCalendar({
  defaultRange: defaultDate
});

const { date: birthday, handleChange: handleChangeBirthday } = useCalendar();

const { date: dateWorkUp, handleChange: handleChangedateWorkUp } =
  useCalendar();

const props = withDefaults(defineProps<IUsersBlockProps>(), {
  type: 'show'
});
const emit = defineEmits<IUsersBlockEmit>();

const authUser = authStore.getAuth;


const currentRole = computed<OptionsObject | null>(() => {
  const role = optionsRole.value.find(
    roleOption => String(user.value.role) === roleOption.key
  );

  return role || null;
});

const isCreated = computed(() => props.type === 'create');
const isEdit = computed(() => props.type === 'edit');
const isShow = computed(() => props.type === 'show');

const optionsRole = computed<OptionsObject[]>(() => {
  const result: OptionsObject[] = [];
  result.push({
    key: 'admin',
    value: 'Администратор'
  });

  return result;
});
const passwordName = computed(() => {
  if (isEdit.value) return 'Новый пароль';
  return 'Пароль';
});
const blockClass = computed(() => [
  {
    'users-block_show': isShow.value,
    'users-block_create': isCreated.value,
    'users-block_edit': isEdit.value
  }
]);

const state = reactive<{
  loader: boolean;
  files: ModelDocuments[];
  imageFile: File | null;
  imageSrc: string;
  unstagesFiles: {
    avatar: File | null;
    existing: ModelDocuments[];
    delete: ModelDocuments[];
  };
  inputMessage: string;
  choosenFiles: IUsersFile[];
  isShowFileBaseModal: boolean;
  isShowCroppedAvatarModal: boolean;
  isShowHistoryModal: boolean;
}>({
  loader: false,
  files: [],
  imageFile: null,
  imageSrc: props.user?.image || '',
  unstagesFiles: {
    avatar: null,
    existing: [],
    delete: []
  },
  inputMessage: 'Введите ФИО',
  choosenFiles: [],
  isShowCroppedAvatarModal: false,
  isShowFileBaseModal: false,
  isShowHistoryModal: false
});

const unmountsModal = (): void => {
  state.isShowFileBaseModal = false;
  state.isShowCroppedAvatarModal = false;
  state.isShowHistoryModal = false;
};

const unmountsShowHistoryModal = (): void => {
  state.isShowHistoryModal = true;
};

const unmountsEditAvatar = (file: File): void => {
  state.imageFile = file;
  state.isShowCroppedAvatarModal = true;
};


const unmountsInputName = (value: string): void => {
  checkName();

  if (value.length) {
    state.inputMessage = 'ФИО';
    return;
  }

  if (userErrors.value.initial) {
    state.inputMessage = 'Обязательное поле';
    return;
  }

  state.inputMessage = 'Введите Фио';
};

const unmountsCreateAdditionalInfo = (): void => {
  user.value.requisites.push({
    title: {
      type: EnumRequisitesUserType.phone
    },
    value: ''
  });
};

const unmountsDeleteAdditionalInfo = (info: RequisiteUserZodType): void => {
  user.value.requisites = user.value.requisites.filter(value => value !== info);
};

const unmountsChangeRole = (id: string): void => {
  if (id !== 'null') {
    user.value.role = id;
  } else {
    user.value.role = null;
  }
};

const unmountsChangeRequisitType = (
  requisiteObj: RequisiteUserZodType,
  type: EnumRequisitesUserType
): void => {
  requisiteObj.title.type = EnumRequisitesUserType[type];
};

const unmountsCroppedImage = (file: File): void => {
  state.unstagesFiles.avatar = file;

  const url = URL.createObjectURL(file);
  state.imageSrc = url;
};

watch(rangeDateJobs, async () => {
});

watch([() => props.type, () => props.user], async () => {
  if (props.user) {
    if (props.type !== 'create') {
      user.value = {
        initial: props.user.initial,
        login: props.user.login,
        note: props.user.note,
        role: props.user.role || null,
        serviceNumber: props.user.serviceNumber,
        image: null,
        requisites: structuredClone(toRaw(props.user.requisites)),
        newPassword: null
      };
      state.files = [];

      state.imageSrc = props.user.image;
      state.imageFile = null;

      rangeDateJobs.value = defaultDate;
    } else {
      setResetData();
    }
  } else {
    setResetData();
  }
  state.choosenFiles.length = 0;

  resetUnstageFile();
});


const setStageData = (): void => {
  if (props.user) {
    user.value = {
      initial: props.user.initial,
      login: props.user.login,
      note: props.user.note,
      serviceNumber: props.user.serviceNumber,
      role: props.user.role || null,
      image: null,
      requisites: structuredClone(toRaw(props.user.requisites)),

      newPassword: null
    };

    state.imageSrc = props.user.image;
    state.imageFile = null;
  }
  state.choosenFiles.length = 0;
};

const setResetData = (): void => {
  user.value = getResetForm();
  state.files = [];
  state.imageSrc = '';
  state.imageFile = null;
  state.choosenFiles.length = 0;
};

const resetUnstageFile = (): void => {
  state.unstagesFiles = {
    avatar: null,
    existing: [],
    delete: []
  };
};

const saveData = async () => {
  if (!(await getIsCorrectForm(props.type === 'create'))) {
    const errors = Object.values(userErrors.value).filter(error => error);

    const message = errors.join(',\n');

    showMessage('Данные заполнены не верно', message, 'w');
    return;
  }

  state.loader = true;

  const choosenIds = state.choosenFiles.map(file => file.id);
  const choosenDeleteFiles = state.files.filter(file =>
    choosenIds.includes(file.id)
  );

  const deletedIds = state.unstagesFiles.delete.map(file => file.id);
  const filebaseIds = state.files
    .map(file => file.id)
    .filter(id => !deletedIds.includes(id));

  emit('unmount-save', user.value, {
    filebase: filebaseIds,
    deleteFiles: choosenDeleteFiles,
    avatar: state.unstagesFiles.avatar
  });

  state.unstagesFiles = {
    delete: [],
    existing: [],
    avatar: null
  };
  state.loader = false;
};

const rejectSave = () => {
  state.unstagesFiles = {
    delete: [],
    existing: [],
    avatar: null
  };

  resetErrors();

  if (props.user && props.type !== 'create') {
    setStageData();
  } else {
    setResetData();
  }

  emit('unmount-cancel');
};

onMounted(async () => {
  setStageData();
});
</script>

<style scoped>
.users-block,
.users-block__info,
.users-block__header,
.users-block__head,
.users-block__column {
  display: flex;
  flex-direction: column;
}

.users-block {
  gap: 20px;

  padding: 30px;

  background-color: var(--white);
}

.users-block__block {
  display: flex;
  gap: 20px;
  width: 987px;
}

.users-block__block:nth-child(2) {
  align-items: flex-start;
}

.users-block__block:nth-child(4),
.users-block__block:nth-child(5) {
  flex-direction: column;
  gap: 10px;
}

.users-block__block:nth-child(5) {
  gap: 15px;
}

.users-block__block_textarea {
  flex-wrap: wrap;
}

.users-block__info {
  flex: 1 1 0;

  gap: 10px;
}

.users-block__info-title {
  font-size: 18px;
}

:deep(fieldset.users-block__textarea textarea.input-yui-kit__input) {
  height: 127px;
  color: #181818;
}

:deep(
    fieldset.users-block__textarea
      textarea.input-yui-kit__input:read-only::placeholder
  ) {
  opacity: 0;
}

.users-block__bottom {
  position: sticky;
  bottom: 30px;
  margin-top: 10px;
  padding: 15px;
  z-index: 10;
  display: flex;
  justify-content: center;
  gap: 20px;

  background-color: var(--white);

  border-radius: 10px;

  box-shadow: 0 0 22px 0 rgba(0, 0, 0, 0.07);
}

.users-block__header {
  gap: 30px;
}
.users-block_create .users-block__header {
  gap: 20px;
}
.users-block__head {
  gap: 10px;
}

.users-block__name {
  color: var(--primary-color);
  font-size: 20px;
  font-weight: 700;
}

.users-block__online {
  color: var(--text-neutral-color);
}

.users-block__input {
  width: 423px;
  margin: 0;
}

.users-block__flex {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.users-block__flex > * {
  max-width: 50%;
  flex: 1 1 45%;
}

@media (max-width: 1700px) {
  .users-block__flex {
    flex-direction: column;
  }

  .users-block__flex > * {
    max-width: none;
    flex: auto;
  }
}

.users-block__file-table {
  max-height: 260px;
}
.users-block__column {
  gap: 10px;
}

.users-block__label {
  display: flex;
  align-items: center;
  cursor: pointer;
  gap: 10px;
}

.users-block__label:has(.users-block__checkbox:disabled) {
  cursor: default;
}

.users-block .users-block__checkbox {
  margin: 0;
  --size: 20px;
}

.users-block__buttons {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.users-block__attr {
  display: flex;
  gap: 20px;
}

.users-block__button {
  padding: 10.5px 13px;
  gap: 10px;
  height: 40px;
}

.users-block__attr .users-block__button {
  padding: 10.5px 31px;
}

.users-block__button_end {
  align-self: flex-end;
}

.users-block__icon {
  display: flex;
}

:deep(.users-block__calendar_small .date-picker-yui-kit__header-btn) {
  padding: 3px 10px;
}

:deep(
    .users-block__calendar_small
      .date-picker-yui-kit__header-btn
      .button-yui-kit
  ) {
  min-height: auto;
  padding: 0;
}

:deep(
    .users-block__calendar_small
      .date-picker-yui-kit__header-btn
      .button-yui-kit
      > svg
  ) {
  width: 24px;
  height: 24px;
  color: var(--text-color);
}
:deep(.users-block__calendar_results .button-yui-kit) {
  padding: 0;
  min-height: auto;
}

:deep(fieldset.input-yui-kit.users-block__row-input) {
  height: auto;
}

.users-block__block
  .user-contact-info
  :deep(fieldset.input-yui-kit input.input-yui-kit__input) {
  padding: 4.5px 30px 4.5px 14px;
}

.users-block__row-dropdown {
  position: relative;
  --width: 13.90750499vw;
}

.users-block__row-dropdown :deep(.icon-yui-kit) {
  flex-shrink: 0;
}

@media (min-width: 1921px) {
  .users-block__row-dropdown {
    --width: 15.75750499vw;
  }
}

.users-block__row-dropdown :deep(.select-list-yui-kit__list) {
  max-height: 160px;
}
.users-block__row-dropdown :deep(.dropdown-yui-kit__text) {
  padding: 7px 0;
}

.users-block__row-dropdown.select-list-yui-kit.error
  :deep(.select-list-yui-kit__current) {
  border: 1px solid var(--error-dark-color);
}
</style>
