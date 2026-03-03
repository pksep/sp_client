<template>
  <BasePage class="editor">
    <template #title>{{ props.title }}</template>

    <template #default>
      <div class="editor__layout">
        <div class="editor__left">
          <section class="editor__information">
            <div class="editor__information-top">
              <div class="editor__information-inputs">
                <span>Наименование: </span>
                <YInput
                  v-model="state.entity.name"
                  class="initial editor__information-input"
                  placeholder="Введите наименование"
                />
              </div>
              <YButton
                type="outline"
                :disabled="props.action !== ActionsEnum.update"
                @click="state.modals.accessoryModal = true"
              >
                Принадлежность
              </YButton>
              <YButton
                type="outline"
                :disabled="props.action !== ActionsEnum.update"
                @click="state.modals.historyModal = true"
              >
                История изменений
              </YButton>
              <div class="editor__information-attention">
                <label
                  class="editor__information-attention__label"
                  for="attention"
                  >Выделить в поиске
                </label>
                <YCheckbox
                  id="attention"
                  v-model="state.entity.attention"
                  size="big"
                />
              </div>
            </div>
          </section>
          <section class="editor__specification">
            <div class="editor__specification__header">
              <h3 class="editor__headings">Выбор типа и подтипа</h3>
              <YButton
                size="small"
                type="ghost"
                :disabled="!state.entity.parentId && !state.editedParent"
                @click="handleChangeParent"
              >
                {{ !state.editedParent ? 'Изменить' : 'Сбросить' }}
              </YButton>
            </div>
            <div>
              <DynamicComponentTableNew
                :items="getRootParentItems"
                :selected-item-id="state.entity.rootParentId"
                :title="'Тип (инструмента или оснастки)'"
                @clickMat="clickTInstrument"
                @search="serhType"
              />
              <DynamicComponentTableNew
                :items="getParentItems"
                :selected-item-id="state.entity.parentId"
                :title="'Подтип'"
                @clickMat="clickPTInstrument"
                @search="serhPType"
              />
            </div>
          </section>
          <section class="editor__additional">
            <div class="editor__parameters">
              <h3 class="editor__headings">Параметры</h3>
              <div>
                <span>Ответственный:</span>
                <YBaseFilter
                  v-model="defaultOptionResponsible"
                  class="editor__information-responsible"
                  default-option="Не выбран"
                  title="Ответственный:"
                  is-search
                  :options="unwrapTitle(state.getUsers)"
                  @change="filterUsers"
                />
              </div>
              <div>
                <span>Срок поставки в днях:</span>
                <YInputNumber
                  v-model="state.entity.deliveryTime"
                  class="editor__parameters__input initial"
                  :min="0"
                />
              </div>
              <div>
                <span>Среднестатистическое мес. потребление: </span>
                <YInputNumber
                  v-model="state.entity.mountUsed"
                  class="editor__parameters__input initial"
                  :min="0"
                />
              </div>
              <div>
                <span>Минимальный остаток на складе: </span>
                <YInputNumber
                  v-model="state.entity.min_remaining"
                  class="editor__parameters__input initial"
                  :min="0"
                />
              </div>
            </div>

            <div class="editor__providers">
              <h3 class="editor__headings">Поставщики</h3>
              <YTableSimple
                v-if="state.entity.providers.length > 0"
                class="table-yui-kit"
              >
                <thead class="table-yui-kit__thead">
                  <tr class="table-yui-kit__tr">
                    <th class="table-yui-kit__th colored" width="193">ИНН</th>
                    <th class="table-yui-kit__th colored" width="275">
                      Наименование
                    </th>
                    <th class="table-yui-kit__th colored" width="50"></th>
                  </tr>
                </thead>
                <tbody class="table-yui-kit__tbody">
                  <tr
                    v-for="provider of state.entity.providers"
                    :key="provider.id"
                    class="table-yui-kit__tr"
                  >
                    <td class="table-yui-kit__td">{{ provider.inn }}</td>
                    <td class="table-yui-kit__td">{{ provider.name }}</td>
                    <td class="table-yui-kit__td small center">
                      <YButton
                        size="small"
                        type="ghost"
                        @click="unselectProvider(provider.id)"
                      >
                        <YIcon name="delete-small" />
                      </YButton>
                    </td>
                  </tr>
                </tbody>
              </YTableSimple>
              <div
                v-if="state.hasAccess"
                :class="{ 'justify-end': state.entity.providers.length > 0 }"
              >
                <YButton size="small" @click="addProvider">
                  <template v-slot:left-icon>
                    <YIcon height="16" name="plus" width="16" />
                  </template>
                  Добавить из базы
                </YButton>
              </div>
            </div>
          </section>
        </div>

        <div class="editor__right">
          <section class="editor__description">
            <h3 class="editor__description-headings">Описание / Примечание</h3>
            <YTextarea
              v-model.trim="state.entity.description"
              class="initial editor__description-textarea"
              maxlength="250"
              placeholder="Введите описание / примечание"
            />
          </section>
          <section class="editor__media">
            <h3 class="editor__description-headings">Медиа файлы</h3>
            <AttachFileComponent v-model="state.entity.documents" editable />
          </section>
        </div>
      </div>
      <ButtonSaveAndCancel
        exit-path="basetools"
        route-name="instrument-edit"
        :action="props.action"
        :name="state.entity.name"
        :type="props.is"
        @save="save"
      />
      <ModalBaseFiles
        v-if="state.modals.fileModal"
        :fileArrModal="state.entity.documents"
        :search="state.entity.designation"
        @close="closeFileModal"
        @unmount="unmountFileModal"
      />

      <ModalListProvider
        v-if="state.modals.showProvider"
        :default-providers="state.entity.providers"
        @change="unmountProviderModal"
        @unmount="state.modals.showProvider = false"
      />
      <Loader v-if="state.loader" />
      <ModalHistoryAction
        :entity-id="state.entity.id"
        :name="state.historyActionName"
        :open="state.modals.historyModal"
        :type="props.is"
        @unmount-close="state.modals.historyModal = false"
      />
      <YModal
        animate-type="fade"
        class="editor__information-accessory"
        height="649px"
        width="655px"
        :open="state.modals.accessoryModal"
        @close="state.modals.accessoryModal = false"
      >
        <NodeTable :file="state.entity" />
      </YModal>
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { showMessage } from '@/utils';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { sha256 } from 'js-sha256';
import { useAuthStore } from '@/stores/auth';
import { useUsersStore } from '@/stores/users';
import { useInstrumentStore } from '@/stores/instrument';

import ButtonSaveAndCancel from '@/components/Editor/ButtonSaveAndCancel.vue';
import ModalBaseFiles from '@/components/FileBase/ModalBaseFiles';
import ModalListProvider from '@/components/BaseProvider/ModalListProvider.vue';
import DynamicComponentTableNew from '@/UI/DynamicComponentTableNew.vue';
import ModalHistoryAction from '@/components/Editor/ModalHistoryAction.vue';
import NodeTable from '@/components/FileBase/NodeTable.vue';
import AttachFileComponent from '@/components/FileBase/AttachFileComponent.vue';

import { ActionsEnum } from '@/layouts/enums/enums';
import type { ModelInstrument, ModelUser } from '@pksep/zod-shared';
import type { ICreatorProps } from '@/layouts/interfaces/interfaces';
import type { OptionsObject } from '@pksep/yui';
import BasePage from '@/components/BasePage/BasePage.vue';

const usersStore = useUsersStore();
const authStore = useAuthStore();

const props = withDefaults(defineProps<ICreatorProps>(), {});
const instrumentStore = useInstrumentStore();

const state = reactive({
  formData: null,
  entity: {
    id: 0,
    name: '',
    parentId: 0,
    rootParentId: 0,
    deliveryTime: 0,
    mountUsed: '',
    min_remaining: '',
    description: '',
    attention: false,
    documents: [],
    designation: '',
    responsible: 0,
    providers: [],
    parent: null,
    rootParent: null,
    equipments: []
  },
  hashObjet: {},
  loader: false,
  idWithThisName: -1,
  allTypeInstrument: computed(() => instrumentStore.allTypeInstrument),
  allSubtypeInstrument: computed(() => instrumentStore.allSubtypeInstrument),
  getLinkIdInstrument: computed(() => instrumentStore.getLinkIdInstrument),
  modals: {
    fileModal: false,
    showProvider: false,
    historyModal: false,
    accessoryModal: false
  },
  editedParent: false,
  getUsers: computed(() => usersStore.getUsers),
  hasAccess: computed(() =>
    authStore.hasRoleAccess('baseTools', 'changeEverything')
  ),
  historyActionName: computed(() => [
    {
      key: 'Тип обьекта:',
      value: 'Интрумент'
    }
  ])
});

const emits = defineEmits(['save']);

const defaultOptionResponsible = ref(null);

const entity = defineModel();

const unmountFileModal = (res): void => {
  if (res)
    state.entity.documents = res.map(file => ({
      ...file,
      path: file.path.includes(PATH_TO_FILE_CDN)
        ? file.path
        : PATH_TO_FILE_CDN + file.path
    }));

  closeFileModal();
};

const closeFileModal = () => {
  state.modals.fileModal = false;
};

const unselectProvider = (id: number) => {
  state.entity.providers = state.entity.providers.filter(p => p.id !== id);
};

const unmountProviderModal = (res): void => {
  state.entity.providers = res;
};

const serhType = inst => {
  instrumentStore.searchTypeInst(inst);
};
const serhPType = inst => {
  instrumentStore.searchPTInst(inst);
};

const filterUsers = (val: string): void => {
  state.entity.responsible =
    state.getUsers.find(item => item.login === val)?.id || 0;
};

const unwrapTitle = (objectItems: ModelUser[]): OptionsObject[] =>
  objectItems.map(item => ({ key: item.login, value: item.initial }));

const clickTInstrument = (instrument: ModelInstrument) => {
  if (!state.editedParent && props.action !== ActionsEnum.create) return;
  state.entity.parentId = 0;
  if (state.entity.rootParentId === instrument.id) {
    state.entity.rootParentId = 0;
    instrumentStore.fetchAllInstrumentsSubtype();
  } else {
    state.entity.rootParentId = instrument.id;
    instrumentStore.filterAllpInstrument(instrument);
  }
};
const clickPTInstrument = PTInstrument => {
  state.entity.parentId = PTInstrument.id;
  if (PTInstrument.NodePtTInstrument) {
    state.entity.rootParentId = PTInstrument.NodePtTInstrument.instrumentId;
  } else {
    state.entity.rootParentId =
      PTInstrument.instruments?.[0].NodePtTInstrument.instrumentId;
  }
};

const getParentItems = computed(() => {
  if (state.entity.parentId) {
    return state.allSubtypeInstrument.filter(
      s => s.id === state.entity.parentId
    );
  }

  return !state.editedParent && props.action !== ActionsEnum.create
    ? [state.entity.parent]
    : state.allSubtypeInstrument;
});

const getRootParentItems = computed(() => {
  if (state.entity.parentId) {
    return state.allTypeInstrument.filter(
      s => s.id === state.entity.rootParentId
    );
  }

  return !state.editedParent && props.action !== ActionsEnum.create
    ? [state.entity.rootParent]
    : state.allTypeInstrument;
});

const handleChangeParent = () => {
  state.entity.parentId = !state.editedParent ? 0 : state.entity.parent.id;

  state.entity.rootParentId = !state.editedParent
    ? 0
    : state.entity.rootParent.id;

  if (props.action !== ActionsEnum.create) {
    state.editedParent = !state.editedParent;
  }
  if (!state.editedParent) {
    instrumentStore.fetchAllInstrumentsSubtype();
  }
};
const checkNameUniq = async () => {
  const hash = sha256(state.entity.name);
  if (
    state.hashObjet[hash] &&
    Object.prototype.hasOwnProperty.call(state.hashObjet, hash)
  ) {
    state.idWithThisName = state.hashObjet[hash];
  } else {
    const result = await instrumentStore.checkNameUniq(state.entity.name);
    state.idWithThisName = Number(result);
    state.hashObjet[hash] = Number(result);
  }
};
const save = async (): Promise<void> => {
  if (!state.entity.parentId) return showMessage('', 'Выберите Подтип', 'w');
  if (state.entity.name.length < 3)
    return showMessage('', 'Наименование должно быть длинее 3-символов', 'w');
  await checkNameUniq();
  if (
    state.idWithThisName &&
    (Number(state.entity.id) !== state.idWithThisName ||
      props.action !== ActionsEnum.update)
  )
    return showMessage('', 'Объект с таким наименованием уже существует', 'w');
  if (!state.formData) state.formData = new FormData();

  if (props.action === ActionsEnum.update) {
    state.formData.append('id', state.entity.id);
  }
  state.formData.append('name', state.entity.name);
  state.formData.append('deliveryTime', state.entity.deliveryTime);
  state.formData.append('mountUsed', state.entity.mountUsed);
  state.formData.append('minRemaining', state.entity.min_remaining);
  state.formData.append('description', state.entity.description);
  state.formData.append('attention', state.entity.attention);
  state.formData.append('parentId', state.entity.parentId);
  state.formData.append('rootParentId', state.entity.rootParentId);
  state.formData.append(
    'companyIds',
    JSON.stringify(state.entity.providers.map(p => p.id))
  );

  state.formData.append('responsibleUserId', state.entity.responsible || null);

  const files = state.entity.documents.map(file => file.id);
  state.formData.append('documentsBase', JSON.stringify(files));

  showMessage(
    '',
    `Инструмент успешно ${props.action === ActionsEnum.update ? 'Обновлен' : 'Создан'}.`,
    's'
  );
  emits('save', state.formData);

  state.formData = null;
};

const addProvider = () => {
  state.modals.showProvider = true;
};

watch(
  () => entity.value,
  () => {
    state.entity = entity.value;
  }
);

onMounted(async () => {
  if (props.action !== ActionsEnum.create) {
    state.entity = entity.value;
  }

  state.loader = true;
  await usersStore.getAllUsers({ light: true, checkedCache: false });
  defaultOptionResponsible.value = state.getUsers.find(
    val => val.id === state.entity.responsible
  )?.login;

  await instrumentStore.fetchAllInstrumentsType();
  instrumentStore.getInstansTools(state.getLinkIdInstrument || 0);
  if (!state.getLinkIdInstrument) {
    await instrumentStore.fetchAllInstrumentsType();
    await instrumentStore.fetchAllInstrumentsSubtype();
  }

  state.loader = false;
});
</script>

<style scoped>
:global(.container) {
  margin-bottom: 0;
  padding-right: 0;
  margin-right: 24px;
}

.editor {
  display: grid;
  align-content: start;
  gap: 10px;
}

.editor__additional {
  background: var(--white);
  padding: 15px;
  min-height: calc(60vh + 54px);

  & h3 {
    margin: 0;
  }

  & .editor__parameters {
    display: grid;
    align-content: start;
    gap: 15px;

    & > div {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;

      & > span {
        font-size: 16px;
        font-weight: 400;
        line-height: 19.36px;
        color: var(--text-neutral-color);
      }

      & .editor__parameters__input {
        --background: var(--primary-hover-light-color);
        width: 132px;
      }
    }
  }

  & .editor__providers {
    margin-top: 15px;
    display: grid;
    gap: 10px;

    & > table.table-yui-kit {
      overflow: hidden;
      & .table-yui-kit__tr {
        height: 40px;

        & .table-yui-kit__th {
          padding-block: 10px;
        }

        & td.table-yui-kit__td {
          padding: 3px 8px;
          text-align: left;

          &.small {
            padding-block: 0;
          }

          &.center {
            display: flex;
            justify-content: center;
          }

          & button.button-yui-kit {
            padding: 2px;
            margin: 0;

            & .icon-yui-kit {
              color: var(--color, var(--error-color));
            }
          }
        }
      }
    }

    & > div {
      display: flex;
    }
  }
}

.justify-end {
  justify-content: end;
}

.editor__table-document {
  margin-block: 5px;
}

.editor__specification {
  & .editor__specification__header {
    display: flex;
    align-items: center;
    margin-bottom: 10px;
  }

  h3 {
    margin: 0;
  }

  background: var(--white);
  padding: 15px;
  min-height: calc(60vh + 54px);

  & > div {
    display: flex;
    justify-content: space-between;
    gap: 6px;
  }
}

:deep(.editor__specification__header button.button-yui-kit) {
  min-height: 30px;
  padding: 6.5px 13px;
  line-height: 16.94px;
}

.editor__description-headings {
  margin: 0;
  font-size: 18px;
}

.editor__media__btn {
  justify-self: end;
}

.editor__media__dnd {
  height: 64px;
  background: var(--background-light-color) !important;
  border-radius: 5px;
}

.editor__layout {
  display: grid;
  align-items: start;
  grid-template-columns: 2fr 0.9fr;
  gap: 20px;
  margin-bottom: 100px;

  & .editor__left {
    display: grid;
    gap: 20px;
    grid-template-columns: 1fr 1fr;

    & .editor__information-inputs {
      display: grid;
      gap: 15px;
      margin-right: 5px;

      & span {
        height: 18px;
      }
    }
  }

  & .editor__right {
    .editor__description {
      .editor__description-textarea {
        height: 137px;
        margin-top: 10px;
        & :deep(.input-yui-kit__input) {
          border: inherit;
          border-radius: 0;
          height: 100%;
        }
      }
    }

    .editor__media {
      margin-top: 20px;
      display: grid;
      align-content: start;
      padding: 15px;
      gap: 10px;
      background: var(--white);
      min-height: 60vh;
    }
  }
}

.editor__information {
  grid-column: 1 / span 2;
  display: grid;
  row-gap: 15px;
  padding: 20px;
  background: var(--white);
}

.editor__information-top {
  display: flex;
  align-items: end;
  flex-wrap: wrap;
  gap: 15px;

  & button {
    min-height: 40px;
  }
}

.editor__information-attention {
  display: grid;
  grid-auto-flow: column;
  align-items: center;
  align-self: center;
  gap: 10px;
  height: 40px;
  margin: auto 5px 2px;
}

.editor__information-attention__label {
  font-size: 16px;
  color: var(--text-black);
  margin: 0;
  font-weight: normal;
}

:deep(.specification-dialog__card) {
  width: 220px;
  margin-right: 0;
}

.editor__information-responsible {
  display: flex;
  justify-content: right;

  & :deep(.filter__header) {
    max-height: 44px;
  }

  & :deep(.filter__options) {
    width: initial;
  }
}

.editor__information-input {
  margin: 0;
  --background: var(--background-light-color) !important;
  width: 520px;
}

.editor__headings {
  margin: 10px 0 0 0;
  font-size: 18px;
}

&:deep(.dialog-yui-kit__dialog-content) {
  display: block !important;
  padding: 0 !important;
}

:deep(.editor__information-top button.button-yui-kit) {
  height: 40px;
  padding: 11.5px 13px;
  text-align: center;
  justify-content: center;
  letter-spacing: 0.08px;
  margin-bottom: 2px;
}

:global(.dnd-yui-kit__label) {
  margin: 0;
}

:global(.dnd-yui-kit) {
  --background: var(--background-light-color) !important;
}

.editor__information-accessory {
  --background: var(--white);

  &:deep(.dialog-yui-kit__dialog-content) {
    display: block !important;
    padding: 0 !important;
  }
}

:deep(.modal-yui-kit.editor__information-accessory) {
  margin-right: auto;
  min-height: auto;
  border-radius: 10px;
}

@media (width <= 1898px) {
  .editor__information-attention {
    padding-top: 0;
  }
}
</style>
