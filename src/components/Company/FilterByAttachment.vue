<template>
  <div class="filters_by_company" :data-testid="props.dataTestid">
    <div data-testid="FiltersByCompany-Wrapper">
      <p v-if="props.label" data-testid="FiltersByCompany-Label">
        {{ props.label }}
      </p>
      <YButton
        class="filters_by_company__button"
        data-testid="FiltersByCompany-Button"
        size="small"
        type="outline"
        pill
        @click="() => (state.showDialog = true)"
      >
        Выбрать
      </YButton>
    </div>
    <template v-for="attachment in state.attachmentDialogElements">
      <YAccordion
        v-if="state.obj[attachment.is].length"
        :key="attachment.is"
        class="filters_by_company__accordion"
        data-testid="FiltersByCompany-Accordion"
        open
      >
        <template v-slot:summary>
          <p data-testid="FiltersByCompany-Accordion-Title">
            {{ attachment.title }}:
          </p>
        </template>
        <div
          class="filters_by_company__accordion__content"
          data-testid="FiltersByCompany-Accordion-Content"
        >
          <div
            v-for="(item, i) in state.obj[attachment.is]"
            :key="item.id"
            :data-testid="`FiltersByCompany-Accordion-Attachments${item.id}`"
          >
            <YIcon
              class="filters-by-company__exit"
              data-testid="`FiltersByCompany-Accordion-Icon${item.id}`"
              height="22"
              name="exit-small"
              width="22"
              @click="deleteAttachment(i, attachment.is)"
            />
            <p
              class="filters_by_company__accordion__content__paragraph"
              data-testid="FiltersByCompany-Accordion-Name"
            >
              {{ item.name }}
            </p>
          </div>
        </div>
      </YAccordion>
    </template>
  </div>

  <ModalAttachmentCompanyEntity
    :list="state.obj"
    :open="state.showDialog"
    @unmount-close="state.showDialog = false"
    @unmount-select="setAttachment"
  />
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import { IFilterProps } from '@/UI/interfaces/interfaces';
import { RecourcesEntityEnum } from '@/utils/enums';
import ModalAttachmentCompanyEntity from '@/components/Company/ModalAttachmentCompanyEntity.vue';

const emits = defineEmits(['unmount']);

const state = reactive({
  showDialog: false,
  showAttachmentModal: false,
  typeRecource: null as RecourcesEntityEnum | null,
  obj: {
    [RecourcesEntityEnum.material]: [],
    [RecourcesEntityEnum.equipment]: [],
    [RecourcesEntityEnum.instrument]: [],
    [RecourcesEntityEnum.inventary]: []
  },
  attachmentDialogElements: [
    {
      title: 'Материалы',
      icon: 'theDatabaseOfMaterials',
      is: RecourcesEntityEnum.material
    },
    {
      title: 'Оборудование',
      icon: 'equipmentBase',
      is: RecourcesEntityEnum.equipment
    },
    {
      title: 'Инструменты и оснастка',
      icon: 'theBaseOfTheTool',
      is: RecourcesEntityEnum.instrument
    },
    {
      title: 'Техника и инвентарь',
      icon: 'baseOfEquipmentAndInventory',
      is: RecourcesEntityEnum.inventary
    }
  ]
});

const deleteAttachment = (index: number, is: RecourcesEntityEnum) => {
  state.obj[is] = state.obj[is].filter((_, i) => i !== index);
  emits('unmount', state.obj);
};

const setAttachment = (res: any): void => {
  state.obj = res;
  emits('unmount', state.obj);
  state.showDialog = false;
};

const props = withDefaults(defineProps<IFilterProps>(), {});
</script>

<style scoped>
p {
  margin: 0;
}

.filters-by-company__exit {
  opacity: 0;
  transition: all 0.2s ease;
}

.filters_by_company {
  & > div {
    display: flex;
    align-items: center;
    gap: 15px;
  }

  & .filters_by_company__button {
    height: 40px;
  }

  & .filters_by_company__accordion {
    --background: transparent;
    --padding: 0;
    margin-top: 10px;

    &:deep(summary.accordion-yui-kit__summary) {
      display: flex;
      align-items: center;
      justify-content: start;
      flex-direction: row-reverse;
      gap: 4px;

      &:hover {
        background-color: transparent;

        > svg {
          padding: 4px;
          color: inherit;
        }
      }

      & p {
        font-weight: 700;
        font-size: 18px;
      }

      & > svg {
        padding: 4px;
        color: black;
      }
    }

    & .filters_by_company__accordion__content {
      margin-top: 7px;
      display: grid;
      gap: 5px;

      & > div {
        border-radius: 3px;
        font-size: 14px;
        display: flex;
        align-items: center;
        gap: 5px;
        padding: 3px;

        &:hover {
          background-color: var(--background-light-color);

          .filters-by-company__exit {
            opacity: 1;
          }
        }

        & svg {
          color: var(--text-light-color);
          flex-shrink: 0;

          &:hover {
            cursor: pointer;
            color: var(--primary-color);
          }
        }
      }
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
}
</style>
