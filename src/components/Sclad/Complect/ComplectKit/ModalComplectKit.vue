<template>
  <ModalRight
    v-bind="props"
    width="758px"
    :data-testid="props.dataTestid"
    @unmount-close="closeModal"
  >
    <template #title>Передача на сборку</template>

    <template #default>
      <h3
        data-testid="ModalComplectKit-FillInfoTitle"
        style="margin-block: 0; font-size: 18px"
      >
        Информация о сущности
      </h3>
      <div data-testid="ModalComplectKit-RightContent">
        <div data-testid="ModalComplectKit-Hiddens">
          <div class="head-block" data-testid="ModalComplectKit-ContentWrapper">
            <div data-testid="ModalComplectKit-AssemblyName">
              <span class="title" data-testid="ModalComplectKit-Cbed-Name-Label"
                >Наименование:
              </span>
              <span data-testid="ModalComplectKit-Cbed-Name">{{
                state.assembly?.cbed?.name
              }}</span>
              <YCopyIcon
                data-testid="ModalComplectKit-Cbed-Name-CopyIcon"
                style="min-width: 24px"
                :content="state.assembly?.cbed?.name"
              />
            </div>
            <div data-testid="ModalComplectKit-AssemblyDesignation">
              <span
                class="title"
                data-testid="ModalComplectKit-Cbed-Designation-Label"
                >Обозначение:
              </span>
              <span data-testid="ModalComplectKit-Cbed-Designation">{{
                state.assembly?.cbed?.designation
              }}</span>
              <YCopyIcon
                data-testid="ModalComplectKit-Cbed-Designation-CopyIcon"
                style="min-width: 24px"
                :content="state.assembly?.cbed?.designation"
              />
            </div>
            <div data-testid="ModalComplectKit-AssemblyRequired">
              <span class="title" data-testid="ModalComplectKit-Collected-Label"
                >Необходимо:
              </span>
              <span data-testid="ModalComplectKit-Collected">{{
                state.assembly?.collected
              }}</span>
            </div>
            <div data-testid="ModalComplectKit-AssemblyTransferred">
              <span class="title" data-testid="ModalComplectKit-Submitted-Label"
                >Передано:
              </span>
              <span data-testid="ModalComplectKit-Submitted">{{
                state.assembly?.submitted
              }}</span>
            </div>
            <div data-testid="ModalComplectKit-AssemblyRemaining">
              <span class="title" data-testid="ModalComplectKit-Remaining-Label"
                >Осталось:
              </span>
              <span data-testid="ModalComplectKit-Remaining">{{
                state.assembly?.collected - state.assembly?.submitted
              }}</span>
            </div>
          </div>
          <p
            data-testid="ModalComplectKit-AssemblyKitQuantityInfo"
            style="width: 610px; font-size: 14px; margin-block: 20px"
          >
            <span
              data-testid="ModalDeepDeficitForObject-DeficitExplanation-RedAsterisk"
              style="color: red; font-size: 18px"
              >*</span
            >Кол-во наборов для передачи (не более, чем скомплектовано, по
            умолчанию кол-во, равное кол-ву наборов)
          </p>

          <div :data-testid="`ModalComplectKit-AssemblyBlock`">
            <YTable :data-testid="`ModalComplectKit-AssemblyTable`">
              <template #colspan>
                <col style="width: 150px" />
                <col style="width: 100px" />
                <col style="width: 108px" />
                <col />
                <col style="width: 90px" />
              </template>
              <template #head>
                <YTableRow
                  :data-testid="`ModalComplectKit-AssemblyTableHeader`"
                >
                  <YTableTh
                    :data-testid="`ModalComplectKit-AssemblyTableHeaderKitNumber`"
                  >
                    № набора
                  </YTableTh>
                  <YTableTh
                    :data-testid="`ModalComplectKit-AssemblyTableHeaderKitQuantity`"
                  >
                    Кол-во <br />
                    в наборе
                  </YTableTh>
                  <YTableTh
                    :data-testid="`ModalComplectKit-AssemblyTableHeaderKitTransferred`"
                  >
                    Передано на сборку
                  </YTableTh>
                  <YTableTh
                    :data-testid="`ModalComplectKit-AssemblyTableHeaderReceiver`"
                  >
                    Получатель
                  </YTableTh>
                  <YTableTh
                    :data-testid="`ModalComplectKit-AssemblyTableHeaderSelect`"
                  >
                    Выделить
                  </YTableTh>
                </YTableRow>
              </template>
              <template #body>
                <YTableRow
                  v-for="kit of state.assemblyKit"
                  :key="kit.id"
                  :data-testid="`ModalComplectKit-AssemblyTableRow${kit.id}`"
                >
                  <YTableTd
                    class="cetner"
                    :data-testid="`ModalComplectKit-AssemblyTableKitOrder${kit.id}`"
                  >
                    {{
                      kit?.number_order ||
                      new Date(kit?.createdAt).toLocaleDateString('ru-RU')
                    }}
                  </YTableTd>
                  <YTableTd
                    class="center"
                    :data-testid="`ModalComplectKit-AssemblyTableKitCollected${kit.id}`"
                  >
                    {{ kit.kolvo_collected }}
                  </YTableTd>
                  <YTableTd
                    class="center"
                    :data-testid="`ModalComplectKit-AssemblyTableKitSubmitted${kit.id}`"
                  >
                    {{ kit.kolvo_submitted }}
                  </YTableTd>
                  <YTableTd
                    class="center"
                    :data-testid="`ModalComplectKit-AssemblyTableKitReceiver${kit.id}`"
                  >
                    <div class="center_block">
                      <span
                        v-if="!!kit?.receiving_user_id"
                        class="link left"
                        @click="handleOpenProfile(kit?.receiving_user_id)"
                      >
                        {{ showReceivingInitial(kit) }}
                      </span>
                      <YButton
                        v-else
                        class="select-button"
                        size="small"
                        type="secondary"
                        :disabled="!Number(kit.setValue)"
                        @click="selectUser(kit)"
                      >
                        Выбрать
                      </YButton>

                      <YButton
                        v-if="
                          !!kit?.receiving_user_id && !!Number(kit.setValue)
                        "
                        class="reset-button"
                        size="small"
                        type="secondary"
                        @click.stop="kit.receiving_user_id = null"
                      >
                        <YIcon height="18" name="reset" width="18" />
                      </YButton>
                    </div>
                  </YTableTd>
                  <YTableTd
                    class="center"
                    :data-testid="`ModalComplectKit-AssemblyTableKitInput${kit.id}`"
                  >
                    <YInputNumber
                      v-model="kit.setValue"
                      class="minor"
                      size="small"
                      style="width: 45px"
                      is-integer
                      :disabled="kit.kolvo_collected - kit.kolvo_submitted <= 0"
                      :max="kit.kolvo_collected - kit.kolvo_submitted"
                      :min="0"
                      @update:model-value="
                        newVal => {
                          if (!Number(newVal)) {
                            kit.receiving_user_id = kit.oldReceivingUserId;
                          }
                        }
                      "
                    />
                  </YTableTd>
                </YTableRow>
              </template>
            </YTable>
          </div>
        </div>
      </div>
    </template>
    <template #bottom>
      <div
        class="template-item-modal__bottom"
        :data-testid="`${props.dataTestid}-Bottom`"
      >
        <div
          class="center_block"
          :data-testid="`${props.dataTestid}-Bottom-ButtonsCenter`"
        >
          <YButton
            class="template-item-modal__button"
            type="outline"
            autofocus
            :data-testid="`${props.dataTestid}-Bottom-ButtonsCenter-Cancel`"
            @click="closeModal"
          >
            Отменить
          </YButton>

          <YButton
            class="template-item-modal__button"
            :data-testid="`${props.dataTestid}-Bottom-ButtonsCenter-Save`"
            :disabled="
              !state.hasAcess ||
              state.assemblyKit.every(ass => !Number(ass.setValue))
            "
            @click="startToWokring()"
          >
            Провести
          </YButton>
        </div>
      </div>
    </template>
  </ModalRight>

  <ModalUsersList
    v-if="state.showModalUser"
    :data-testid="`ModalComplectKit-ModalUsersList${state.keyModalUser}`"
    :get-one="true"
    :open-modal="state.showModalUser"
    :users-list="[state.selectKit?.receiving_user_id]"
    @close="state.showModalUser = false"
    @unmount="unmountUser"
  />

  <Loader v-if="state.loader" data-testid="ModalComplectKit-Loader" />
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Скомплектованные наборы
 * [DiscoveryConditions]:
 *  Кликнул "  Передать на сборку"
 */

import { random } from 'lodash';
import { showMessage } from '@/utils';
import ModalUsersList from '@/components/Users/ModalListUser.vue';
import { computed, reactive, watch } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useAssembleStore } from '@/stores/assemble';
import { useUsersStore } from '@/stores/users';
import { IModalComplectKitProps } from '@/components/Sclad/Complect/interfaces/interfaces';
import { ModelUser, openInNewTab } from '@pksep/zod-shared';
import { ModelAssembleKit } from '@pksep/zod-shared';
import ModalRight from '@/UI/ModalRight.vue';
import { useRouter } from 'vue-router';

const usersStore = useUsersStore();
const assembleStore = useAssembleStore();
const authStore = useAuthStore();
const router = useRouter();

const emit = defineEmits(['unmount']);
const props = withDefaults(defineProps<IModalComplectKitProps>(), {});

const state = reactive({
  loader: false,
  keyModalUser: 0,
  selectUserIndex: 0,
  assembly: null,
  assemblyKit: [],
  docFiles: [],
  showModalUser: false,
  selectKit: null,
  keyWhenModalGenerate: 0,
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'completeSets', true)
  ),
  getUsers: computed(() => usersStore.getUsers)
});

const closeModal = (haveChange = false): void => {
  emit('unmount', haveChange);
};

const unmountUser = (user: ModelUser): void => {
  if (user) state.selectKit.receiving_user_id = user.id;
  else state.selectKit.receiving_user_id = null;

  state.keyModalUser = null;
};

const selectUser = (kit: ModelAssembleKit): void => {
  state.keyModalUser = random(1, 999);
  state.showModalUser = true;
  state.selectKit = kit;
};

const showReceivingInitial = (kit: ModelAssembleKit): string => {
  if (!kit) return 'Не выбран';

  for (const item of state.getUsers) {
    if (item.id === kit?.receiving_user_id) return item.login;
  }

  return 'Не выбран';
};

const startToWokring = async (): Promise<void> => {
  const updatePromises = state.assemblyKit
    .filter(assemblyKit => assemblyKit.setValue)
    .map(async assemblyKit => {
      const formData = new FormData();
      const { description, receiving_user_id, setValue, id } = assemblyKit;

      formData.append('description', description || '');
      formData.append('receivingUserId', receiving_user_id || 0);
      formData.append('idKit', id);
      formData.append('addedQuantity', setValue);

      state.loader = true;
      const res = await assembleStore.fetchUpdateAssembleKit(formData);
      state.loader = false;

      if (res) {
        showMessage('', 'Сборочный набор изменен', 's');
      } else {
        showMessage('', 'Произошла ошибка при обновлении', 'e');
      }

      return res;
    });

  const results = await Promise.all(updatePromises);
  if (results.every(Boolean)) {
    closeModal(true);
  } else {
    closeModal(false);
  }
};

const handleOpenProfile = (id: number): void => {
  const route = router.resolve({
    name: 'profile',
    params: {
      id
    }
  });
  openInNewTab(route.fullPath);
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      state.loader = true;

      state.assembly = {
        ...props.selectKit,
        assembly_kits: props.selectKit.assembly_kits.map(kit => {
          kit.setValue = 0;
          kit.oldReceivingUserId = kit.receiving_user_id;
          return kit;
        })
      };
      state.assemblyKit = state.assembly.assembly_kits;
      await usersStore.getAllUsers({ light: true, checkedCache: false });

      state.loader = false;
    } else {
      closeModal();
    }
  }
);
</script>

<style scoped>
.head-block {
  border-radius: 10px;
  padding: 20px;
  background-color: var(--background-light-color);
  display: grid;
  gap: 15px;

  & > div {
    display: flex;
  }

  & span:not(.title) {
    hyphens: auto;
    word-break: break-word;
    margin-right: 13px;
  }

  & .title {
    color: var(--primary-color);
    margin-right: 10px;
  }

  & .operations {
    display: flex;
    min-height: 28px;

    & .title {
      padding-top: 4px;
    }
  }
}

.template-item-modal__bottom .center_block {
  gap: 20px;
}

.table-th {
  line-height: 18px !important;
  height: 66px;
}

.table-td {
  padding-block: 4px;
}

.select-button,
.reset-button {
  justify-content: center;
  margin: 0 5px;
  min-height: 30px !important;
  padding: 6.5px 13px !important;
}

.reset-button {
  width: 32px !important;
  padding: 0 !important;
}
</style>
