<template>
  <BaseModal class="modal-coming" v-bind="props" @unmount-close="unmountClose">
    <Transition name="modal-coming-main">
      <div
        v-if="state.isShowSelection"
        class="modal-coming__main"
        :data-testid="`${dataTestid}-Main`"
      >
        <YCard
          class="modal-coming__card"
          :data-testid="`${dataTestid}-Main-Metalloworking`"
          @click="handleChooseMetalloworking"
        >
          Металлообработка
        </YCard>

        <YCard
          class="modal-coming__card"
          :data-testid="`${dataTestid}-Main-Assembly`"
          @click="handleChooseAssembly"
        >
          Сборка
        </YCard>

        <YCard
          class="modal-coming__card"
          :data-testid="`${dataTestid}-Main-Provider`"
          @click="handleChooseProvider"
        >
          Поставщик
        </YCard>
      </div>
    </Transition>

    <ModalAddNewWaybill
      :data-testid="`${dataTestid}-ModalAddNewWaybill`"
      :kol-need
      :open="state.isShowWaybill"
      :parent-data
      :type="state.typeOpenedModal"
      @unmount-close="unmountCloseWaybill"
      @unmount-create="unmountCreate"
      @unmount-end-animation="unmountEndAnimationModal"
    />
  </BaseModal>
</template>

<script setup lang="ts">
import {
  IModalComingEmit,
  IModalComingProps
} from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import ModalAddNewWaybill from '@/components/Sclad/ComingToSclad/ModalAddNewWaybill.vue';
import BaseModal from '@/UI/Modal/BaseModal.vue';
import { WaybilTypeComingEnums } from '@pksep/zod-shared';
import { reactive, watch } from 'vue';

defineOptions({
  name: 'ModalComing'
});

const props = withDefaults(defineProps<IModalComingProps>(), {
  dataTestid: 'ModalComing'
});
const emit = defineEmits<IModalComingEmit>();

const state = reactive<{
  isShowWaybill: boolean;
  isShowSelection: boolean;
  typeOpenedModal: WaybilTypeComingEnums;
  isCreated: boolean;
}>({
  isShowWaybill: false,
  isShowSelection: true,
  typeOpenedModal: WaybilTypeComingEnums.metal,
  isCreated: false
});

const unmountClose = (): void => {
  emit('unmount-close');
};

const unmountCreate = (): void => {
  state.isCreated = true;
  state.isShowWaybill = false;
};

const unmountCloseWaybill = (): void => {
  state.isShowWaybill = false;
};

const unmountEndAnimationModal = (): void => {
  state.isShowSelection = true;

  if (state.isCreated) {
    emit('unmount-close');
  }
};

/**
 * Декоратор для функции открывающих модальные окна создания прихода
 */
const handleChoose = <T extends () => void>(calle: T): (() => void) => {
  return () => {
    state.isShowSelection = false;
    state.isShowWaybill = true;
    calle();
  };
};

const handleChooseMetalloworking = handleChoose(() => {
  state.typeOpenedModal = WaybilTypeComingEnums.metal;
});

const handleChooseAssembly = handleChoose(() => {
  state.typeOpenedModal = WaybilTypeComingEnums.cbed;
});

const handleChooseProvider = handleChoose(() => {
  state.typeOpenedModal = WaybilTypeComingEnums.provider;
});

const init = (): void => {
  state.isShowSelection = true;
  state.isShowWaybill = false;
  state.isCreated = false;
  state.typeOpenedModal = WaybilTypeComingEnums.metal;
};

const closeModals = (): void => {
  state.isShowSelection = false;
  state.isShowWaybill = false;
};

watch(
  () => props.open,
  () => {
    if (props.open) {
      init();
    } else {
      closeModals();
    }
  },
  {
    immediate: true
  }
);
</script>

<style scoped>
.modal-coming__main {
  padding: 60px 40px;

  display: flex;
  gap: 20px;

  background-color: var(--primary-hover-light-color);
  border-radius: 15px;
}
.modal-coming__card {
  width: 162px;
  height: 140px;
  color: var(--text-color);
}

.modal-coming-main-enter-active,
.modal-coming-main-leave-active {
  transition: all 0.2s ease;
}

.modal-coming-main-enter-from,
.modal-coming-main-leave-to {
  opacity: 0;
}

.modal-coming-main-enter-to,
.modal-coming-main-leave-from {
  opacity: 1;
}
</style>
