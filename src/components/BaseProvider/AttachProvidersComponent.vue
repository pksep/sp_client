<template>
  <div class="attach-provider-component" :data-testid>
    <YTableSimple
      v-if="state.entity.providers.length > 0"
      class="table-yui-kit"
      :data-testid="`${dataTestid}-Table`"
    >
      <thead
        class="table-yui-kit__thead"
        :data-testid="`${dataTestid}-Element-Table-Thead`"
      >
        <tr
          class="table-yui-kit__tr"
          :data-testid="`${dataTestid}-Element-Thead-TableRow`"
        >
          <th
            class="table-yui-kit__th colored"
            width="192"
            :data-testid="`${dataTestid}-Element-Thead-ThInn`"
          >
            ИНН
          </th>

          <th
            class="table-yui-kit__th colored"
            width="272"
            :data-testid="`${dataTestid}-Element-Thead-ThName`"
          >
            Наименование
          </th>

          <th
            class="table-yui-kit__th colored"
            width="50"
            :data-testid="`${dataTestid}-Element-Thead-ThDelete`"
          ></th>
        </tr>
      </thead>

      <tbody class="table-yui-kit__tbody" :data-testid="`${dataTestid}-Tbody`">
        <tr
          v-for="(provider, i) of state.entity.providers"
          :key="provider.id"
          class="table-yui-kit__tr"
          :data-testid="`${dataTestid}-Element-Table-Tbody-TableRow${provider.id}`"
        >
          <td
            class="table-yui-kit__td"
            :data-testid="`${dataTestid}-Element-Table-Tbody-TableRow${provider.id}-TdInn`"
          >
            {{ provider.inn }}
          </td>

          <td
            class="table-yui-kit__td"
            :data-testid="`${dataTestid}-Element-Table-Tbody-TableRow${provider.id}-TdName`"
          >
            {{ provider.name }}
          </td>

          <td
            class="table-yui-kit__td small center"
            :data-testid="`${dataTestid}-Element-Table-Tbody-TableRow${provider.id}-TdDelete`"
          >
            <YButton
              class="table-yui-kit__td__delete-button"
              size="small"
              type="ghost"
              :data-testid="`${dataTestid}-Element-Table-Tbody-TableRow${provider.id}-TdDelete-Button`"
              @click="deleteProvider(i)"
            >
              <YIcon name="delete-small" />
            </YButton>
          </td>
        </tr>
      </tbody>
    </YTableSimple>

    <YButton
      v-if="state.isEdit"
      size="small"
      :class="{
        'attach-provider-component__btn': true,
        'no-empty': state.entity.providers?.length
      }"
      :data-testid="`${dataTestid}-Button`"
      @click="state.showSelectProviderModal = true"
    >
      <template v-slot:left-icon>
        <YIcon height="16" name="plus" width="16" />
      </template>
      Добавить из базы
    </YButton>

    <ModalListProvider
      v-if="state.showSelectProviderModal"
      :data-testid="`${dataTestid}-ModalListProvider`"
      :default-providers="state.entity.providers"
      @change="unmountProvidersModal"
      @unmount="state.showSelectProviderModal = false"
    />
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, watch } from 'vue';
import { IAttachProviderComponent } from '@/components/BaseProvider/interfaces/interfaces';
import ModalListProvider from '@/components/BaseProvider/ModalListProvider.vue';

const props = withDefaults(defineProps<IAttachProviderComponent>(), {
  editable: false,
  dataTestid: 'AttachProvidersComponent'
});

const state = reactive({
  isEdit: props.editable,
  showSelectProviderModal: false,
  entity: {
    providers: []
  }
});

const entity = defineModel();

onMounted(async () => {
  state.entity = { providers: entity };
});

watch(
  () => props.editable,
  () => {
    state.isEdit = props.editable;
  }
);

const unmountProvidersModal = (res): void => {
  state.entity.providers = res;
};

const deleteProvider = (index: number): void => {
  state.entity.providers = state.entity.providers.filter((_, i) => i !== index);
};
</script>

<style scoped>
.attach-provider-component {
  width: 100%;
  margin-top: 10px;

  & table {
    overflow: hidden;

    & tr {
      --cursor: default;

      & .table-yui-kit__td {
        height: 40px;
        padding: 3px 8px;
      }

      & .table-yui-kit__td__delete-button {
        padding: 0 4px;
        min-height: 24px;
        background-color: transparent;

        & .icon-yui-kit {
          color: var(--error-dark-color);
        }

        &.disabled-yui-kit {
          &:hover .icon-yui-kit,
          & .icon-yui-kit {
            color: var(--border-color);
          }
        }
      }

      & .table-yui-kit__td__add-button {
        border: none;
        text-align: center;
        vertical-align: middle;

        & > div {
          display: grid;
          justify-items: center;

          & > button {
            width: 241px;
            justify-content: center;
          }
        }
      }

      & th {
        font-size: 14px;
        font-weight: 700;
        line-height: 16.94px;
        color: #1d2433;
        text-align: center;
      }

      & td {
        font-size: 16px;
        font-weight: 400;
        line-height: 19.36px;
        text-align: left;
        color: #181818;

        &.center {
          text-align: center;
        }
      }
    }
  }
}

.attach-provider-component__btn {
  &.no-empty {
    justify-self: end;
    margin-top: 10px;
  }
}

:deep(
    table.table-yui-kit tr.table-yui-kit__tr:hover,
    table.table-yui-kit tr.table-yui-kit__tr.active
  ) {
  background-color: transparent;
}

:deep(button.medium.outline-you-kit) {
  height: 50px;
}

:deep(table fieldset.input-yui-kit) {
  height: 32px;
  --background: var(--background-light-color);
}

:deep(table fieldset.input-yui-kit .input-yui-kit__input) {
  padding: 6.5px 30px 6.5px 15px;
}

:deep(.table-yui-kit__tbody .select-list-yui-kit__list) {
  width: 158px;
  max-height: max-content;
}

:deep(.table-yui-kit__tbody .select-list-yui-kit__current) {
  height: 30px;
}
</style>
