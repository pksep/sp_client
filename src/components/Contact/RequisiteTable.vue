<template>
  <div
    class="contact-modal-content__requisites table-yui-kit__border"
    :data-testid="props.dataTestid"
  >
    <table class="table-yui-kit" :data-testid="`${props.dataTestid}-Table`">
      <tbody
        class="table-yui-kit__tbody"
        :data-testid="`${props.dataTestid}-Tbody`"
      >
        <template
          v-for="(requisite, i) in state.requisitesWithDisabled"
          :key="i"
        >
          <tr
            class="table-yui-kit__tr"
            :data-testid="`${props.dataTestid}-Thead-TableRow${i}`"
          >
            <th
              class="table-yui-kit__th colored"
              width="175"
              :data-testid="`${props.dataTestid}-Thead-Dropdown${i}`"
            >
              <YDropdown
                v-if="!requisite.disabled && editable"
                :data-testid="`${props.dataTestid}-TypeDropdown`"
                :default-option="requisiteLabel[requisite.title.type]"
                :options="Object.values(requisiteLabel)"
                @change="item => selectTypeRequisite(item, i)"
              />
              <span v-else :data-testid="`${props.dataTestid}-TitleType${i}`">{{
                requisiteLabel[requisite.title.type]
              }}</span>
            </th>
            <td
              class="table-yui-kit__td"
              :data-testid="`${props.dataTestid}-Thead-Value${i}`"
            >
              <YInput
                v-if="state.isEdit"
                v-model="state.entity.requisites[i].value"
                class="initial"
                :data-testid="`${props.dataTestid}-ValueInput${i}`"
                :placeholder="requisitePlaceholders[requisite.title.type]"
              />
              <span v-else>{{ state.entity.requisites[i].value }}</span>
            </td>
            <td
              v-if="state.isEdit"
              class="table-yui-kit__td"
              width="50"
              :data-testid="`${props.dataTestid}-Thead-Delete${i}`"
            >
              <YTooltip
                class="contact-modal-content__tooltip"
                hint="Обязательное поле, удаление невозможно"
                position="top-right"
                type="white"
                :data-testid="`${props.dataTestid}-Tooltip-DeleteNo`"
                :is-can-show="requisite.disabled"
              >
                <YButton
                  class="table-yui-kit__td__delete-button"
                  size="small"
                  type="ghost"
                  :data-testid="`${props.dataTestid}-DeleteButton`"
                  :disabled="requisite.disabled"
                  @click="deleteRequisite(i)"
                >
                  <YIcon name="delete-small" />
                </YButton>
              </YTooltip>
            </td>
          </tr>
        </template>
        <tr
          v-if="state.isEdit"
          class="table-yui-kit__tr"
          :data-testid="`${props.dataTestid}-TableRow-Add`"
        >
          <td
            class="table-yui-kit__td__add-button"
            colspan="3"
            :data-testid="`${props.dataTestid}-TableCell-AddButton`"
          >
            <div :data-testid="`${props.dataTestid}-AddButton-Wrapper`">
              <YButton
                class="table-yui-kit__button"
                size="small"
                type="ghost"
                :data-testid="`${props.dataTestid}-AddButton`"
                @click="addRequisite"
              >
                <template v-slot:left-icon>
                  <YIcon height="16" name="plus16" width="16" />
                </template>
                Добавить
              </YButton>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref, shallowReactive, watch } from 'vue';
import { IRequisiteTable } from '@/components/Contact/interfaces/interface';

const props = withDefaults(defineProps<IRequisiteTable>(), {
  editable: false,
  requiredCountRequisites: 4,
  dataTestid: 'RequistTable'
});

const requisiteLabel = ref({
  address: 'Юр. адрес',
  phone: 'Телефон',
  website: 'Сайт',
  email: 'Эл. почта',
  telegram: 'Telegram'
});

const requisitePlaceholders = ref({
  address: 'Введите юр. адрес',
  phone: 'Введите номер',
  website: 'Введите сайт',
  email: 'Введите адрес эл. почты',
  telegram: 'Введите ник телеграма'
});

const state = reactive({
  isEdit: props.editable,
  entity: {
    requisites: shallowReactive([])
  },
  requisitesWithDisabled: []
});

const entity = defineModel();

watch(
  () => props.editable,
  () => {
    state.isEdit = props.editable;
  }
);

watch(
  () => state.entity.requisites,
  () => {
    const requiredRequisites = ['address', 'phone', 'website', 'email'];
    const existingRequisitesType = [];

    state.requisitesWithDisabled = state.entity.requisites.map(requisite => {
      let disabled: boolean = true;

      if (!existingRequisitesType.includes(requisite.title.type)) {
        existingRequisitesType.push(requisite.title.type);

        if (!requiredRequisites.includes(requisite.title.type)) {
          disabled = false;
        }
      } else {
        disabled = false;
      }

      return {
        ...requisite,
        disabled
      };
    });
  },
  { deep: true }
);

const addRequisite = (): void => {
  state.entity.requisites.push({
    title: {
      type: 'address'
    },
    value: ''
  });
};

const deleteRequisite = (index: number): void => {
  state.entity.requisites.splice(index, 1);
};

const selectTypeRequisite = (item: string, index: number): void => {
  const newValue = Object.keys(requisiteLabel.value).find(
    r => requisiteLabel.value[r] === item
  );

  state.entity.requisites[index].title.type = newValue;
};

watch(
  () => entity.value,
  () => {
    state.entity = Object.assign(state.entity, { requisites: entity.value });
  }
);

onMounted(async () => {
  state.entity = Object.assign(state.entity, { requisites: entity.value });
});
</script>

<style scoped>
.contact-modal-content__requisites {
  margin-top: 15px;
  width: 100%;
  overflow: visible;

  & table.table-yui-kit {
    overflow: visible;
    border: 0;
    font-size: 14px;

    & tr {
      --cursor: default;

      & .table-yui-kit__td {
        height: 40px;
        padding: 3px 8px;
        overflow: visible;
      }

      & .table-yui-kit__td__delete-button {
        padding: 0 4px;
        min-height: 24px;
        background-color: transparent;

        & .icon-yui-kit {
          color: var(--text-light-color);
        }

        & .icon-yui-kit {
          color: var(--error-dark-color);
        }

        &.disabled-yui-kit {
          background-color: transparent;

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
        text-align: left;
        color: #1d2433;
        padding: 4px 8px;
      }

      & td {
        font-size: 16px;
        font-weight: 400;
        line-height: 19.36px;
        text-align: left;
        color: #181818;
      }
    }
  }
}

table.table-yui-kit th.table-yui-kit__th:first-child {
  border-radius: 0;
}

table.table-yui-kit
  tbody.table-yui-kit__tbody
  > tr.table-yui-kit__tr:last-child {
  & th.table-yui-kit__th,
  td.table-yui-kit__td {
    border-bottom: 0;
  }
}

:deep(
    table.table-yui-kit tr.table-yui-kit__tr:hover,
    table.table-yui-kit tr.table-yui-kit__tr.active
  ) {
  background-color: transparent;
  --background: var(--white);
}

:deep(tr.table-yui-kit__tr .dropdown-yui-kit) {
  font-weight: 400;
}

:deep(tr.table-yui-kit__tr .dropdown-yui-kit .select-list-yui-kit__current) {
  padding: 0 8px;
}

:deep(.table-yui-kit__td .input-yui-kit__input) {
  line-height: 100%;
}

:deep(table.table-yui-kit tr.table-yui-kit__tr .dropdown-yui-kit svg) {
  flex-shrink: 0;
  stroke-width: 1.8px;
  width: 16px;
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

:deep(.table-yui-kit__button span:first-child) {
  display: flex;
  align-items: center;
}

:deep(.contact-modal-content__tooltip .tooltip-yui-kit__hint) {
  width: 187px;
  white-space: normal;
}

:deep(.contact-modal-content__tooltip .tooltip-yui-kit__hint_top-right) {
  transform: translate(9%);
}

.contact-modal-content__tooltip {
  display: inline-flex;
}

.contact-modal-content__requisites
  table.table-yui-kit
  .table-yui-kit__tr:first-child
  .table-yui-kit__th:first-child {
  overflow: hidden;
  border-top-left-radius: 15px;
}

.contact-modal-content__requisites
  table.table-yui-kit
  .table-yui-kit__tr:last-child
  .table-yui-kit__th:first-child {
  overflow: hidden;
  border-bottom-left-radius: 15px;
}
</style>
