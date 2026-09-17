<template>
  <ModalRight
    v-if="show"
    class="plc-edit-modal"
    :open="show"
    @unmount-close="$emit('close')"
  >
    <template #title>
      {{ mode === 'create' ? 'Создание ПЛК' : 'Редактирование ПЛК' }}
    </template>

    <template #default>
      <div class="plc-edit-modal__field">
        <div class="plc-edit-modal__label">Название</div>
        <YInput
          v-model="localForm.name"
          class="minor"
          placeholder="Введите название"
          :data-testid="`${dataTestidPrefix}-Name`"
        />
      </div>

      <div class="plc-edit-modal__fields-row">
        <div class="plc-edit-modal__field">
          <div class="plc-edit-modal__label">IP-адрес</div>
          <YInput
            v-model="localForm.ip"
            class="minor"
            placeholder="Введите IP-адрес"
            :data-testid="`${dataTestidPrefix}-Ip`"
          />
        </div>

        <div class="plc-edit-modal__field">
          <div class="plc-edit-modal__label">Порт</div>
          <YInputNumber
            v-model="localForm.port"
            class="plc-edit-modal__input minor"
            input-message=""
            :data-testid="`${dataTestidPrefix}-Port`"
            :max="65535"
            :min="1"
          />
        </div>
      </div>

      <div class="plc-edit-modal__field">
        <div class="plc-edit-modal__label">Модель</div>
        <YBaseFilter
          v-model="localForm.inputProfile"
          class="plc-edit-modal__filter"
          :data-testid="`${dataTestidPrefix}-InputProfile`"
          default-option="ОВЕН ПР225-24.1210.02"
          :options="plcProfileOptions"
          title="Модель ПЛК"
        />
      </div>
    </template>

    <template #bottom>
      <div class="plc-edit-modal__buttons">
        <YButton
          :data-testid="`${dataTestidPrefix}-Cancel`"
          :type="ButtonTypeEnum.outline"
          @click="$emit('close')"
        >
          Отменить
        </YButton>

        <YButton
          v-if="isConnectionTestRequired"
          :data-testid="`${dataTestidPrefix}-TestConnection`"
          :disabled="isConnectionTestDisabled"
          @click="testConnection"
        >
          {{ isTestingConnection ? 'Проверка...' : 'Проверить подключение' }}
        </YButton>

        <YButton
          v-else
          :data-testid="`${dataTestidPrefix}-Save`"
          :disabled="isSaveDisabled"
          @click="emitSave"
        >
          Сохранить
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import {
  BaseFilter as YBaseFilter,
  Button as YButton,
  ButtonTypeEnum,
  Input as YInput,
  InputNumber as YInputNumber
} from '@pksep/yui';
import usePlcApi from '@/api/plc';
import ModalRight from '@/UI/ModalRight.vue';
import type { IPlcPayload } from '@/stores/interfaces/plc';
import { showMessage } from '@/utils';

const props = withDefaults(
  defineProps<{
    show: boolean;
    form: IPlcPayload;
    mode?: 'create' | 'edit';
    dataTestidPrefix?: string;
    isSaving?: boolean;
  }>(),
  {
    mode: 'edit',
    dataTestidPrefix: 'PlcModal',
    isSaving: false
  }
);

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'save', payload: IPlcPayload): void;
}>();

const plcApi = usePlcApi();

const localForm = reactive<IPlcPayload>({
  name: '',
  ip: '',
  port: 502,
  inputProfile: 'pr225-24.1210.02.x.0'
});

const plcProfileOptions = [
  { key: 'pr225-24.1210.02.x.0', value: 'ОВЕН ПР225-24.1210.02' },
  { key: 'pr103-24.1610.03.x.0', value: 'ОВЕН ПР103-24.1610.03' }
];

const isTestingConnection = ref(false);
const initialConnectionKey = ref('');
const verifiedConnectionKey = ref('');

const dataTestidPrefix = computed(() => props.dataTestidPrefix);
const connectionPayload = computed(() => ({
  ip: localForm.ip.trim(),
  port: Number(localForm.port)
}));
const currentConnectionKey = computed(
  () => `${connectionPayload.value.ip}:${connectionPayload.value.port}`
);
const hasConnectionChanged = computed(
  () => currentConnectionKey.value !== initialConnectionKey.value
);
const isConnectionDataValid = computed(
  () =>
    Boolean(connectionPayload.value.ip) &&
    Number.isInteger(connectionPayload.value.port) &&
    connectionPayload.value.port >= 1 &&
    connectionPayload.value.port <= 65535
);
const isConnectionTestRequired = computed(
  () =>
    hasConnectionChanged.value &&
    currentConnectionKey.value !== verifiedConnectionKey.value
);
const isConnectionTestDisabled = computed(
  () =>
    props.isSaving || isTestingConnection.value || !isConnectionDataValid.value
);
const isSaveDisabled = computed(
  () =>
    props.isSaving ||
    isTestingConnection.value ||
    isConnectionTestRequired.value ||
    !localForm.name.trim() ||
    !isConnectionDataValid.value
);

const setLocalForm = (form: IPlcPayload) => {
  localForm.name = form.name;
  localForm.ip = form.ip;
  localForm.port = form.port;
  localForm.inputProfile = form.inputProfile;
  initialConnectionKey.value = `${form.ip.trim()}:${Number(form.port)}`;
  verifiedConnectionKey.value = '';
};

const emitSave = () => {
  if (isSaveDisabled.value) return;

  emit('save', {
    name: localForm.name.trim(),
    ip: localForm.ip.trim(),
    port: localForm.port,
    inputProfile: localForm.inputProfile
  });
};

const getErrorMessage = (error: unknown, fallback: string): string => {
  if (error instanceof Error && error.message) return error.message;
  return fallback;
};

const testConnection = async () => {
  if (isConnectionTestDisabled.value) return;

  isTestingConnection.value = true;

  try {
    const result = await plcApi.testConnection(connectionPayload.value);

    if (!result.connected) {
      const message = result.error || 'ПЛК недоступен по указанному IP и порту';
      showMessage('', message, 'e');
      return;
    }

    verifiedConnectionKey.value = currentConnectionKey.value;
    showMessage('', 'Подключение к ПЛК успешно проверено', 's');
  } catch (error) {
    showMessage(
      '',
      getErrorMessage(error, 'Не удалось проверить подключение к ПЛК'),
      'e'
    );
  } finally {
    isTestingConnection.value = false;
  }
};

watch(
  () => props.form,
  form => setLocalForm(form),
  { immediate: true, deep: true }
);
</script>

<style scoped>
.plc-edit-modal {
  width: 666px;

  & :deep(.modal-yui-kit__modal-content) {
    width: 666px;
  }
}

.plc-edit-modal__field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.plc-edit-modal__label {
  font-size: 14px;
  font-weight: 700;
  color: var(--text-color, #181818);
}

.plc-edit-modal__fields-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 160px;
  gap: 16px;
}

.plc-edit-modal__input {
  --background: #eef4ff;
  width: 100%;
  max-width: 160px;
}

.plc-edit-modal__filter {
  width: 100%;
}

.plc-edit-modal__buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
}
</style>
