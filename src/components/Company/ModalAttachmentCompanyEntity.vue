<template>
  <BaseModal
    v-bind="props"
    class="modal-attachment-company-entity"
    @unmount-close="unmountClose"
  >
    <DefaultTransition>
      <div
        v-if="state.isShowModal"
        class="modal-attachment-company-entity__wrapper"
        data-testid="AttachmentDialog-Wrapper"
      >
        <template
          v-for="element in state.attachmentDialogElements"
          :key="element.title"
        >
          <YCard
            class="modal-attachment-company-entity__card"
            data-testid="AttachmentDialog-Card"
            @click="() => handleClickCard(element)"
          >
            <YIcon
              class="modal-attachment-company-entity__icon"
              color="var(--primary-color)"
              data-testid="AttachmentDialog-Icon"
              :name="element.icon"
            />
            <span
              class="modal-attachment-company-entity__span"
              data-testid="AttachmentDialog-Span"
            >
              {{ element.title }}
            </span>
          </YCard>
        </template>
      </div>
    </DefaultTransition>

    <SelectAttachmentModal
      data-testid="FilterByAttachment-SelectAttachmentModal"
      :list="state.list[state.typeRecource]"
      :open="state.isShowAttachmentModal"
      :type-recource="state.typeRecource"
      @response="unmountSetAttachment"
      @unmount="unmountCloseSelectModal"
      @unmount-end-animation="unmountAnimationEnd"
    />
  </BaseModal>
</template>

<script setup lang="ts">
import {
  IFilterAttachmentList,
  IModalAttachmentCompanyEntityEmit,
  IModalAttachmentCompanyEntityProps
} from '@/components/Company/interfaces/interface';
import SelectAttachmentModal from '@/components/Company/SelectAttachmentModal.vue';
import BaseModal from '@/UI/Modal/BaseModal.vue';
import DefaultTransition from '@/UI/Transitions/DefaultTransition.vue';
import { RecourcesEntityEnum } from '@/utils/enums';
import { TResource } from '@/utils/interface';
import { reactive, watch } from 'vue';

defineOptions({
  name: 'ModalAttachmentCompanyEntity'
});

const props = defineProps<IModalAttachmentCompanyEntityProps>();
const emit = defineEmits<IModalAttachmentCompanyEntityEmit>();

const state = reactive<{
  isShowModal: boolean;
  isShowAttachmentModal: boolean;
  isClosed: boolean;
  typeRecource: RecourcesEntityEnum;
  list: IFilterAttachmentList;
  attachmentDialogElements: {
    title: string;
    icon: string;
    typeRecource: RecourcesEntityEnum;
  }[];
}>({
  isShowModal: true,
  isShowAttachmentModal: false,
  isClosed: false,
  typeRecource: RecourcesEntityEnum.material,
  attachmentDialogElements: [
    {
      title: 'Материалы',
      icon: 'theDatabaseOfMaterials',
      typeRecource: RecourcesEntityEnum.material
    },
    {
      title: 'Оборудование',
      icon: 'equipmentBase',
      typeRecource: RecourcesEntityEnum.equipment
    },
    {
      title: 'Инструменты и оснастка',
      icon: 'theBaseOfTheTool',
      typeRecource: RecourcesEntityEnum.instrument
    },
    {
      title: 'Техника и инвентарь',
      icon: 'baseOfEquipmentAndInventory',
      typeRecource: RecourcesEntityEnum.inventary
    }
  ],
  list: props.list
});

/**
 * Обрабатывает закрытие модального окна
 */
const unmountClose = (): void => emit('unmount-close');

/**
 * Обрабатывает закрытие модального окна выбора ресурса
 */
const unmountCloseSelectModal = (): void => {
  state.isShowAttachmentModal = false;
};

const unmountAnimationEnd = (): void => {
  // если были получены новые значение из модалки, то дожидаемся конца анимации и закрываем подмалку
  if (state.isClosed) {
    unmountClose();
    return;
  }

  state.isShowModal = true;
};

const unmountSetAttachment = (res: TResource): void => {
  state.list[state.typeRecource] = res;

  emit('unmount-select', state.list);
  state.isClosed = true;
};

watch(
  () => props.list,
  () => {
    // обновляем значения, если изменились вне компонента
    state.list = props.list;
  },
  {
    deep: true
  }
);

const handleClickCard = (element: any) => {
  state.isShowModal = false;
  state.isShowAttachmentModal = true;
  state.typeRecource = element.typeRecource;
};

watch(
  () => props.open,
  () => {
    if (props.open) {
      state.isShowModal = true;
    } else {
      state.isShowAttachmentModal = false;
      state.isClosed = false;
    }
  },
  {
    immediate: true
  }
);
</script>

<style scoped>
.modal-attachment-company-entity__wrapper {
  padding: 60px 40px;
  display: grid;
  grid-template-areas:
    '. .'
    '. .';
  gap: 20px;

  background-color: var(--primary-hover-light-color);

  border-radius: 15px;
}
.modal-attachment-company-entity__card {
  width: 220px;
  height: 140px;
  padding: 20px;
}
.modal-attachment-company-entity__icon {
  width: 40px;
  height: 40px;
  margin-right: 5px;
}
.modal-attachment-company-entity__span {
  width: min-content;
}
</style>
