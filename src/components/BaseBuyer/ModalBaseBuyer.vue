<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      data-testid="ModalBaseBuyer-destroyModalLeft"
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
    ></div>
    <div
      data-testid="ModalBaseBuyer-destroyModalRight"
      :class="destroyModalRight"
    >
      <div data-testid="ModalBaseBuyer-hiddens" :style="hiddens">
        <h3 data-testid="ModalBaseBuyer-add-buyer-title">
          Добавить покупателя
        </h3>
        <h4 data-testid="ModalBaseBuyer-base-buyer-title">База покупателя</h4>
        <TableBuyer
          data-testid="ModalBaseBuyer-TableBuyer"
          :hide_filter_responsibil="true"
          @unmount="unmount_table_buyer"
        />
        <div
          class="container__out-btn-control"
          data-testid="ModalBaseBuyer-container-out-btn-control"
        >
          <div
            v-if="state.hasAcess"
            class="btn-control out-btn-control"
            data-testid="ModalBaseBuyer-btn-control-out-btn-control"
          >
            <button
              class="btn-status"
              data-testid="ModalBaseBuyer-cancel-button"
              @click="destroyModalF('unmount')"
            >
              Отменить
            </button>
            <button
              class="btn-status btn-black"
              data-testid="ModalBaseBuyer-add-button"
              @click="responseBuyer"
            >
              Добавить
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /filebase База Файлов
 * [DiscoveryConditions]:
 * Кликнул на кнопку "присвоить к..." - "Присвоить к покупателям"
 */

import TableBuyer from '@/components/BaseBuyer/TableBuyer';
import { computed, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useModal } from '@/extensions/use-modal';
import type { IModalBaseBuyerProps } from './interfaces/interfaces';

const emits = defineEmits(['unmount']);

const props = withDefaults(defineProps<IModalBaseBuyerProps>(), {
  dataTestid: 'ModalBaseBuyer'
});

const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);
const authStore = useAuthStore();
const state = reactive({
  buyer: null,
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseBuyer', 'changeEverything')
  )
});

const unmount_table_buyer = buyer => {
  state.buyer = buyer;
};

const responseBuyer = () => {
  emits('unmount', state.buyer);
  return destroyModalF();
};
</script>
<style scoped>
.tr-select {
  background-color: #d3d3d3;
}
.inn_td {
  width: 30%;
}
table {
  width: 100%;
}
p {
  display: flex;
  flex-direction: column;
}
p input {
  width: 90%;
}
p textarea {
  width: 90%;
}
.right-menu-p > input {
  width: 70%;
}
.main-fb-modal-block p {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
}
.main-fb-modal-block {
  display: flex;
  flex-wrap: wrap;
  width: 64%;
  justify-content: space-between;
}
.main-fb-modal-block > p * {
  margin-left: 10px;
}
.fb-img-block {
  width: 36%;
  float: left;
  height: 190px;
}
.out-btn-control {
  margin-top: 10px;
}
.span-type-files {
  width: 100%;
  display: flex;
  height: 100%;
  justify-content: center;
  align-items: center;
  font-size: 70px;
  color: #606060;
  background: #a4a4a4;
}
.imgShow-modal {
  height: 100%;
  width: 100%;
}
.imgShow-modal-div {
  display: flex;
  justify-content: center;
  widows: 100%;
  height: 100%;
}
.content-modal-right-menu-hidden {
  animation: width-replace 1s 1 ease;
}
.content-modal-right-menu-hidden > div {
  animation: hidden-content-replace 1s 1 ease;
}
.content-modal-right-menu {
  animation: width 1s 1 ease;
  width: 40vw;
}
.left-block-modal {
  width: 60vw;
  animation: width-right 1s 1 ease;
}
.left-block-modal-hidden {
  animation: width-right-replace 1s 1 ease;
}
.content-modal-right-menu > div {
  animation: hidden-content 1s 1 ease;
}
@keyframes width {
  from {
    width: 1vw;
  }
  to {
    width: 40vw;
  }
}
@keyframes width-right {
  from {
    width: 0vw;
  }
  to {
    width: 60vw;
  }
}
@keyframes hidden-content {
  from {
    opacity: 0;
  }
  80% {
    opacity: 0;
  }
  90% {
    opacity: 0.5;
  }
  to {
    opacity: 1;
  }
}
@keyframes width-replace {
  from {
    width: 60vw;
  }
  to {
    width: 00vw;
  }
}
@keyframes width-right-replace {
  from {
    width: 50vw;
  }
  to {
    width: 0vw;
  }
}
@keyframes hidden-content-replace {
  from {
    opacity: 1;
  }
  20% {
    opacity: 0;
  }
  to {
    opacity: 0;
  }
}
</style>
