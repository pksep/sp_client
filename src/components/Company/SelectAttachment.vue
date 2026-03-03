<template>
  <div class="select_attachment">
    <template v-for="attachment in state.attachmentDialogElements">
      <div v-for="item in state.entity[attachment.is]" :key="item.id">
        <p>{{ item.name }}</p>
      </div>
    </template>

    <div class="select_attachment__accordion">
      <div class="accordion_summary">
        <YButton
          class="accordion_summary_button"
          type="ghost"
          @click.prevent="state.openedAccordion = !state.openedAccordion"
        >
          <YIcon
            height="24"
            width="24"
            :name="state.openedAccordion ? 'chevron-down' : 'chevron-right'"
          />
        </YButton>
        <span>Поставляемые позиции</span>
      </div>

      <div v-if="state.openedAccordion" class="selsect-attachment__wrapper">
        <div class="divider" />

        <YSwitch
          class="switch__block"
          :defaultValue="
            state.attachmentDialogElements.find(a => a.is === state.is).title
          "
          :items="state.attachmentDialogElements.map(a => a.title)"
          @change="handleSwitch"
        />

        <YTable class="select-attachment__table">
          <template #head>
            <YHeadTableRow class="select-attachment__head-row">
              <YTableTh class="select-attachment__th" width="70px">
                №
              </YTableTh>

              <YTableTh class="select-attachment__th"> Наименование </YTableTh>
            </YHeadTableRow>
          </template>

          <template #search>
            <YSearch
              v-model="state.searchData"
              placeholder="Поиск"
              show-history
            />
          </template>

          <template #body>
            <YTableRow
              v-for="(attachment, idx) in providedPostions"
              :key="idx"
              class="select-attachment__row"
            >
              <!-- № -->
              <YTableTd class="select-attachment__td center">
                {{ idx + 1 }}
              </YTableTd>

              <!-- Наименование -->
              <YTableTd class="select-attachment__td">
                {{ attachment.name }}
              </YTableTd>
            </YTableRow>
          </template>
        </YTable>

        <YButton
          v-if="state.isEdit"
          class="attach-contact-component__btn"
          size="small"
          @click="state.showDialog = true"
        >
          <template v-slot:left-icon>
            <YIcon height="16" name="plus" width="16" />
          </template>
          Добавить из базы
        </YButton>
      </div>
    </div>

    <YDialog
      class="attachment-dialog"
      height="420px"
      width="540px"
      :open="state.showDialog"
      @close="state.showDialog = false"
    >
      <div class="attachment-dialog__wrapper">
        <template
          v-for="element in state.attachmentDialogElements"
          :key="element.title"
        >
          <YCard
            class="attachment-dialog__card"
            @click="() => handleClickCard(element)"
          >
            <YIcon
              class="attachment-dialog__icon"
              color="var(--primary-color)"
              :name="element.icon"
            />
            <span class="attachment-dialog__span">
              {{ element.title }}
            </span>
          </YCard>
        </template>
      </div>
    </YDialog>
  </div>

  <SelectAttachmentModal
    :list="tableData"
    :open="state.showAttachmentModal"
    :type-recource="state.is"
    @response="setAttachment"
    @unmount="state.showAttachmentModal = false"
  />
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, watch } from 'vue';
import SelectAttachmentModal from '@/components/Company/SelectAttachmentModal.vue';
import {
  ModelEquipment,
  ModelInstrument,
  ModelInventary,
  ModelMaterial
} from '@pksep/zod-shared';
import { IAttachmentList } from '@/components/Company/interfaces/interface';
import { ISelectAttachmentComponent } from '@/components/Contact/interfaces/interface';
import { RecourcesEntityEnum } from '@/utils/enums';

const emits = defineEmits(['unmount']);

const props = withDefaults(defineProps<ISelectAttachmentComponent>(), {
  editable: false
});

const state = reactive({
  openedAccordion: false,
  showDialog: false,
  showAttachmentModal: false,
  is: RecourcesEntityEnum.material,
  isEdit: props.editable,
  entity: {
    materials: [] as ModelMaterial[],
    equipments: [] as ModelEquipment[],
    instruments: [] as ModelInstrument[],
    inventary: [] as ModelInventary[]
  },
  attachmentDialogElements: [
    {
      title: 'Материалы',
      icon: 'theDatabaseOfMaterials',
      is: RecourcesEntityEnum.material
    },
    {
      title: 'Инструменты и оснастка',
      icon: 'theBaseOfTheTool',
      is: RecourcesEntityEnum.instrument
    },
    {
      title: 'Оборудование',
      icon: 'equipmentBase',
      is: RecourcesEntityEnum.equipment
    },
    {
      title: 'Техника и инвентарь',
      icon: 'baseOfEquipmentAndInventory',
      is: RecourcesEntityEnum.inventary
    }
  ],
  searchData: ''
});

const tableData = computed(() => {
  switch (state.is) {
    case RecourcesEntityEnum.material:
      return state.entity.materials;
    case RecourcesEntityEnum.equipment:
      return state.entity.equipments;
    case RecourcesEntityEnum.instrument:
      return state.entity.instruments;
    case RecourcesEntityEnum.inventary:
      return state.entity.inventary;
    default:
      return [];
  }
});

const providedPostions = computed(() =>
  tableData.value.filter(a =>
    a.name.toLowerCase().includes(state.searchData.toLowerCase())
  )
);

const entity = defineModel<IAttachmentList>();

onMounted(async () => {
  state.entity = entity.value;
});

watch(
  () => props.editable,
  () => {
    state.isEdit = props.editable;
  }
);

watch(
  () => entity.value,
  () => {
    state.entity = entity.value;
  }
);

const handleClickCard = (element: any) => {
  state.showAttachmentModal = true;
  state.is = element.is;
};

const setAttachment = (res: any): void => {
  switch (state.is) {
    case RecourcesEntityEnum.material:
      state.entity.materials = res;
      break;
    case RecourcesEntityEnum.equipment:
      state.entity.equipments = res;
      break;
    case RecourcesEntityEnum.instrument:
      state.entity.instruments = res;
      break;
    case RecourcesEntityEnum.inventary:
      state.entity.inventary = res;
      break;
    default:
      break;
  }

  emits('unmount', state.entity);
  state.showDialog = false;
};

const handleSwitch = ({ index }): void => {
  state.is = state.attachmentDialogElements[index].is;
};
</script>

<style scoped>
p {
  margin: 0;
}

.select_attachment {
  & .select_attachment__accordion {
    --padding: 0;
    padding: 15px;
    margin-top: 30px;
    --background: var(--background-light-color);
    background: var(--background-light-color);

    & :deep(summary.accordion-yui-kit__summary):hover {
      background: var(--background-light-color);
      opacity: 1;
    }

    & .accordion_summary {
      display: flex;
      align-items: center;
      gap: 15px;

      & .accordion_summary_button {
        width: 45px;
        height: 45px;
        border-radius: 50%;
        background-color: white;
        padding: 0;
        justify-content: center;

        &:hover {
          background-color: var(--primary-pressed-light-color);
        }
      }
    }

    & .attach-contact-component__btn {
      margin-left: auto;
    }
  }

  & .attachment-dialog {
    padding: 0;
    .attachment-dialog__wrapper {
      display: grid;
      grid-template-areas:
        '. .'
        '. .';
      gap: 20px;
    }

    .attachment-dialog__card {
      width: 220px;
      height: 140px;
      padding: 20px;
    }

    .attachment-dialog__icon {
      width: 40px;
      height: 40px;
      margin-right: 5px;
    }

    .attachment-dialog__span {
      width: min-content;
    }
  }

  & .divider {
    width: 100%;
    height: 1px;
    background-color: var(--border-color);
    margin-block: 20px;
  }

  .table-yui-kit {
    margin-top: 10px;
    overflow: hidden;
    width: 100%;
    max-height: 516px;
    --background: var(--white);

    & tr.table-yui-kit__tr {
      height: 40px;
      &:hover {
        background-color: var(--white);
        cursor: default;
      }

      & th.table-yui-kit__th {
        height: 66px;
      }

      & td.table-yui-kit__td {
        padding: 5px 8px;

        &.left {
          text-align: left;
        }
      }
    }
  }

  .switch-yui-kit-list {
    width: max-content;
  }
}

.selsect-attachment__wrapper {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.select-attachment__table {
  color: #1d2433;
}

th.select-attachment__th {
  height: 66px;
}
</style>
