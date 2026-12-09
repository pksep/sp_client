<template>
  <BasePage
    class="manual-mode-configurations-page"
    data-testid="ManualModeConfigurationsPage"
  >
    <template #title>Конструктор ручного режима</template>

    <template #default>
      <div class="manual-mode-configurations-page__content">
        <div class="manual-mode-configurations-page__column">
          <div class="manual-mode-configurations-page__list-wrapper">
            <YTableNew
              class="manual-mode-configurations-page__table"
              is-show-vertical-scroll
              @unmount-scroll="() => {}"
            >
              <template #head>
                <YHeadTableRowNew>
                  <YTableTh
                    class="manual-mode-configurations-page__th manual-mode-configurations-page__cell"
                  >
                    №
                  </YTableTh>
                  <YTableTh
                    class="manual-mode-configurations-page__th manual-mode-configurations-page__cell"
                  >
                    Название
                  </YTableTh>
                  <YTableTh
                    class="manual-mode-configurations-page__th manual-mode-configurations-page__cell"
                  >
                    Описание
                  </YTableTh>
                </YHeadTableRowNew>
              </template>

              <template #search>
                <YSearch
                  v-model="searchQuery"
                  class="manual-mode-configurations-page__search"
                  placeholder="Поиск по названию"
                  show-history
                  @enter="onSearch"
                />
              </template>

              <template #body>
                <YTableRowNew
                  v-for="(configuration, index) in filteredConfigurations"
                  :key="configuration.id"
                  class="manual-mode-configurations-page__row settings-record-row"
                  :class="{
                    'manual-mode-configurations-page__row_active':
                      selectedConfigurationId === configuration.id
                  }"
                  :data-testid="`ManualModeConfigurationsPage-Row-${configuration.id}`"
                  @click="selectConfiguration(configuration.id)"
                >
                  <YTableTd
                    class="manual-mode-configurations-page__td manual-mode-configurations-page__cell manual-mode-configurations-page__td_center"
                  >
                    {{ index + 1 }}
                  </YTableTd>
                  <YTableTd
                    class="manual-mode-configurations-page__td manual-mode-configurations-page__cell"
                  >
                    {{ configuration.name }}
                  </YTableTd>
                  <YTableTd
                    class="manual-mode-configurations-page__td manual-mode-configurations-page__cell"
                  >
                    {{ configuration.description }}
                  </YTableTd>
                </YTableRowNew>
              </template>
            </YTableNew>
          </div>

          <div class="manual-mode-configurations-page__buttons">
            <YButton
              class="manual-mode-configurations-page__button"
              data-testid="ManualModeConfigurationsPage-CreateBtn"
              size="small"
              @click="openCreateModal"
            >
              <template #left-icon>
                <YIcon
                  class="manual-mode-configurations-page__button-icon"
                  height="16"
                  name="plus16"
                  width="16"
                />
              </template>
              Создать
            </YButton>

            <YButton
              class="manual-mode-configurations-page__button"
              data-testid="ManualModeConfigurationsPage-EditBtn"
              size="small"
              :disabled="selectedConfigurationId === null"
              @click="openSelectedConfiguration"
            >
              <template #left-icon>
                <YIcon height="16" name="editing" width="16" />
              </template>
              Редактировать
            </YButton>

            <YButton
              class="manual-mode-configurations-page__button"
              data-testid="ManualModeConfigurationsPage-DeleteBtn"
              size="small"
              :disabled="!canDeleteConfiguration"
              @click="showDeleteConfirmation"
            >
              <template #left-icon>
                <YIcon height="16" name="archive" width="16" />
              </template>
              Удалить
            </YButton>
          </div>
        </div>
      </div>

      <ModalRight
        v-if="createModal.isVisible"
        class="manual-mode-configurations-page__modal"
        data-testid="ManualModeConfigurationCreateModal"
        width="587px"
        :open="createModal.isOpen"
        @unmount-close="closeCreateModal"
      >
        <template #title>Создание конфигурации</template>

        <template #default>
          <div class="manual-mode-configurations-page__modal-form">
            <div class="manual-mode-configurations-page__field">
              <div class="manual-mode-configurations-page__label">Название</div>
              <YInput
                v-model="createModal.name"
                class="minor"
                data-testid="ManualModeConfigurationCreateModal-Name"
                placeholder="Введите название"
                @keydown.enter="createConfiguration"
              />
            </div>

            <div class="manual-mode-configurations-page__field">
              <div class="manual-mode-configurations-page__label">Описание</div>
              <YTextarea
                v-model="createModal.description"
                data-testid="ManualModeConfigurationCreateModal-Description"
                placeholder="Введите описание"
                type="minor"
              />
            </div>
          </div>
        </template>

        <template #bottom>
          <div class="manual-mode-configurations-page__modal-buttons">
            <YButton :type="ButtonTypeEnum.outline" @click="closeCreateModal">
              Отменить
            </YButton>
            <YButton
              :disabled="isSaving"
              :type="ButtonTypeEnum.primary"
              @click="createConfiguration"
            >
              Создать
            </YButton>
          </div>
        </template>
      </ModalRight>

      <ModalConfirm
        :open="isDeleteConfirmationVisible"
        @unmount-close="hideDeleteConfirmation"
        @unmount-confirm="deleteSelectedConfiguration"
      >
        <template #title>Удалить конфигурацию</template>
        Конфигурация и все её блоки будут удалены. Продолжить?
      </ModalConfirm>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import {
  Button as YButton,
  ButtonTypeEnum,
  HeadTableRowNew as YHeadTableRowNew,
  Icon as YIcon,
  Input as YInput,
  Search as YSearch,
  TableNew as YTableNew,
  TableRowNew as YTableRowNew,
  TableTd as YTableTd,
  TableTh as YTableTh,
  Textarea as YTextarea
} from '@pksep/yui';
import BasePage from '@/components/BasePage/BasePage.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import ModalRight from '@/UI/ModalRight.vue';
import { useManualModeBlocksStore } from '@/stores/manual-mode-blocks';
import { showMessage } from '@/utils';

defineOptions({ name: 'ManualModeConfigurationsPage' });

const router = useRouter();
const blocksStore = useManualModeBlocksStore();

const searchQuery = ref('');
const searchValue = ref('');
const selectedConfigurationId = ref<number | null>(null);
const isLoading = ref(false);
const isSaving = ref(false);
const isDeleteConfirmationVisible = ref(false);
const createModal = reactive({
  isVisible: false,
  isOpen: false,
  name: '',
  description: ''
});

const filteredConfigurations = computed(() => {
  const normalizedSearchValue = searchValue.value.trim().toLowerCase();

  if (!normalizedSearchValue) return blocksStore.configurations;

  return blocksStore.configurations.filter(configuration =>
    configuration.name.toLowerCase().includes(normalizedSearchValue)
  );
});

const canDeleteConfiguration = computed<boolean>(
  () =>
    selectedConfigurationId.value !== null &&
    blocksStore.configurations.length > 1
);

const getErrorMessage = (error: unknown, fallback: string): string => {
  if (error instanceof Error && error.message) return error.message;

  return fallback;
};

const onSearch = (value: string): void => {
  searchValue.value = value;
};

const selectConfiguration = (id: number): void => {
  selectedConfigurationId.value =
    selectedConfigurationId.value === id ? null : id;
};

const openSelectedConfiguration = async (): Promise<void> => {
  if (selectedConfigurationId.value === null) return;

  blocksStore.selectConfiguration(selectedConfigurationId.value);
  await router.push({
    name: 'manual-mode-editor',
    params: { configurationId: selectedConfigurationId.value }
  });
};

const openCreateModal = (): void => {
  createModal.name = '';
  createModal.description = '';
  createModal.isVisible = true;
  createModal.isOpen = true;
};

const closeCreateModal = (): void => {
  if (isSaving.value) return;

  createModal.isOpen = false;
  createModal.isVisible = false;
};

const createConfiguration = async (): Promise<void> => {
  const name = createModal.name.trim();

  if (!name) {
    showMessage('', 'Укажите название конфигурации', 'w');
    return;
  }

  if (isSaving.value) return;

  isSaving.value = true;

  try {
    const configuration = await blocksStore.createConfiguration({
      name,
      description: createModal.description.trim()
    });

    selectedConfigurationId.value = configuration.id;
    isSaving.value = false;
    closeCreateModal();
    showMessage('', 'Конфигурация создана', 's');
  } catch (error) {
    showMessage(
      '',
      getErrorMessage(error, 'Не удалось создать конфигурацию'),
      'e'
    );
  } finally {
    isSaving.value = false;
  }
};

const showDeleteConfirmation = (): void => {
  if (!canDeleteConfiguration.value) return;

  isDeleteConfirmationVisible.value = true;
};

const hideDeleteConfirmation = (): void => {
  isDeleteConfirmationVisible.value = false;
};

const deleteSelectedConfiguration = async (): Promise<void> => {
  if (!canDeleteConfiguration.value || isSaving.value) return;

  const configurationId = selectedConfigurationId.value;
  if (configurationId === null) return;

  isSaving.value = true;

  try {
    await blocksStore.deleteConfiguration(configurationId);
    selectedConfigurationId.value = null;
    isDeleteConfirmationVisible.value = false;
    showMessage('', 'Конфигурация удалена', 's');
  } catch (error) {
    showMessage(
      '',
      getErrorMessage(error, 'Не удалось удалить конфигурацию'),
      'e'
    );
  } finally {
    isSaving.value = false;
  }
};

const loadConfigurations = async (): Promise<void> => {
  if (isLoading.value) return;

  isLoading.value = true;

  try {
    const configurations = await blocksStore.fetchConfigurations();

    if (
      selectedConfigurationId.value !== null &&
      !configurations.some(
        configuration => configuration.id === selectedConfigurationId.value
      )
    ) {
      selectedConfigurationId.value = null;
    }
  } catch (error) {
    showMessage(
      '',
      getErrorMessage(
        error,
        'Не удалось загрузить конфигурации ручного режима'
      ),
      'e'
    );
  } finally {
    isLoading.value = false;
  }
};

onMounted(() => {
  void loadConfigurations();
});
</script>

<style scoped>
.manual-mode-configurations-page__content {
  position: relative;
  display: flex;
  gap: 20px;
}

.manual-mode-configurations-page__column {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px;
  border-radius: 5px;
  max-width: 600px;
}

.manual-mode-configurations-page__list-wrapper {
  padding: 15px 3px 12px 12px;
  display: flex;
  flex-direction: column;
  gap: 15px;
  border-radius: 5px;
  background-color: var(--white);
}

.manual-mode-configurations-page__table {
  height: calc(100vh - 331px);
}

.manual-mode-configurations-page__th {
  line-height: 100%;
  word-wrap: break-word;
  hyphens: auto;
  --th-vertical-padding: 26px;
  --th-horizontal-padding: 2px;
}

.manual-mode-configurations-page__cell:first-child {
  width: 64px;
  text-align: center;
}

.manual-mode-configurations-page__cell:nth-child(2) {
  width: 160px;
}

.manual-mode-configurations-page__cell:nth-child(3) {
  width: auto;
}

.manual-mode-configurations-page__search {
  max-height: 40px;
}

:deep(.table__search-th) {
  --th-vertical-padding: 4.5px;
}

.manual-mode-configurations-page__row {
  cursor: pointer;
}

.manual-mode-configurations-page__row_active {
  background-color: var(--primary-hover-light-color);
}

.manual-mode-configurations-page__td {
  hyphens: auto;
}

.manual-mode-configurations-page__td_center {
  text-align: center;
}

.manual-mode-configurations-page__buttons {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  height: 40px;
}

.manual-mode-configurations-page__button {
  padding: 10.5px 13px;
  gap: 10px;
}

.manual-mode-configurations-page__button-icon {
  display: flex;
}

.manual-mode-configurations-page__modal-form,
.manual-mode-configurations-page__field {
  display: flex;
  flex-direction: column;
}

.manual-mode-configurations-page__modal-form {
  gap: 20px;
}

.manual-mode-configurations-page__field {
  gap: 8px;
}

.manual-mode-configurations-page__label {
  font-size: 14px;
  font-weight: 700;
  color: var(--text-color, #181818);
}

.manual-mode-configurations-page__modal-buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
}
</style>
