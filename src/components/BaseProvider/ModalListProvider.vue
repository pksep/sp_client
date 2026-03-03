<template>
  <YModal class="modal-providers" :open="state.openModal" @close="closeModal">
    <div class="modal-providers-content">
      <h3>Добавить поставщика</h3>
      <h4>База поставщиков</h4>
      <SelectProviderTable
        :selected-providers="state.selectedProviders"
        @select="selectProvider"
      />

      <YTableSimple
        v-if="state.selectedProviders.length > 0"
        class="table-yui-kit"
      >
        <thead class="table-yui-kit__thead">
          <tr class="table-yui-kit__tr">
            <th class="table-yui-kit__th colored" width="65">№</th>
            <th class="table-yui-kit__th colored" width="150">ИНН</th>
            <th class="table-yui-kit__th colored" width="433">Выбранное</th>
            <th class="table-yui-kit__th colored" width="50"></th>
          </tr>
        </thead>
        <tbody class="table-yui-kit__tbody">
          <tr
            v-for="(provider, i) of state.selectedProviders"
            :key="provider.id"
            class="table-yui-kit__tr"
          >
            <td class="table-yui-kit__td">{{ i + 1 }}</td>
            <td class="table-yui-kit__td table-yui-kit__td-left">
              {{ provider.inn }}
            </td>
            <td class="table-yui-kit__td table-yui-kit__td-left">
              {{ provider.name }}
            </td>
            <td class="table-yui-kit__td center" @click="unselect(provider.id)">
              <YButton size="small" type="ghost">
                <YIcon name="delete-small" />
              </YButton>
            </td>
          </tr>
        </tbody>
      </YTableSimple>
    </div>
    <div class="base-modal__footer">
      <div class="base-modal__section-button-return">
        <YButton type="outline" @click="closeModal"> Отменить </YButton>
        <YButton
          :disabled="
            JSON.stringify(state.selectedProviders) ===
            JSON.stringify(props.defaultProviders)
          "
          @click="unmountProviders"
        >
          Добавить
        </YButton>
      </div>
    </div>
  </YModal>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /filebase
 * [DiscoveryConditions]:
 * Кликнул на 'Присвоить к...' -> Присвоить к Поставщику
 */

import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import SelectProviderTable from '@/components/BaseProvider/SelectProviderTable.vue';
import { ModelProviders } from '@pksep/zod-shared';

type ModalListProvider = {
  defaultProviders: ModelProviders[];
};

const props = withDefaults(defineProps<ModalListProvider>(), {
  defaultProviders: () => []
});

const emits = defineEmits(['unmount', 'change']);
const authStore = useAuthStore();

const state = reactive({
  openModal: false,
  selectedProviders: [],
  hasAccess: computed(() =>
    authStore.hasRoleAccess('baseProvider', 'changeEverything')
  )
});

const selectProvider = (providers: ModelProviders[]) => {
  state.selectedProviders = [...providers];
};

const unselect = (id: number) => {
  state.selectedProviders = state.selectedProviders.filter(p => p.id !== id);
};

const unmountProviders = () => {
  emits('change', state.selectedProviders);
  closeModal();
};

const closeModal = () => {
  state.openModal = false;
  emits('unmount');
};

onMounted(async () => {
  state.selectedProviders = props.defaultProviders;
  state.openModal = true;
});
</script>

<style scoped>
.modal-providers {
  width: 765px;
  height: 100%;
  overflow-y: scroll;

  & .modal-providers-content {
    display: grid;
    gap: 15px;

    & > h3 {
      margin: 0;
      font-size: 20px;
      font-weight: 700;
      line-height: 24.2px;
    }

    & > h4 {
      margin: 0;
      font-size: 18px;
      font-weight: 400;
      line-height: 21.78px;
    }
  }
}
:deep(.modal-yui-kit__modal-content) {
  padding: 30px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 30px;
}

table.table-yui-kit {
  margin-top: 20px;
  overflow: hidden;
}

table.table-yui-kit th.table-yui-kit__th {
  padding-block: 10px;
}

table.table-yui-kit td.table-yui-kit__td {
  padding: 0px 13px;

  &.table-yui-kit__td-left {
    text-align: left;
  }
}

table.table-yui-kit tr.table-yui-kit__tr:last-child td.table-yui-kit__td {
  border-bottom: 0 !important;
}

table.table-yui-kit td.table-yui-kit__td {
  & button.button-yui-kit {
    padding: 2px;

    & .icon-yui-kit {
      color: var(--color, var(--error-color));
    }
  }
}

.base-modal__footer {
  position: sticky;
  bottom: 30px;
  background-color: var(--white);

  & button.button-yui-kit {
    padding-block: 15.5px;
  }
}

.base-modal__section-button-return {
  display: grid;
  place-content: center;
  grid-auto-flow: column;
  background: var(--white);
  box-shadow: 0 0 22px 0 #00000012;
  padding: 15px;
  gap: 20px;
  width: 100%;
  border-radius: 10px;
}

.center {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}
</style>
