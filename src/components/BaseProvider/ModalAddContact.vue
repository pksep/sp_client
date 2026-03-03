<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      data-testid="ModalAddContact-LeftBlockModal-Background"
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
    ></div>
    <div
      data-testid="ModalAddContact-ContentModalRight-Container"
      :class="destroyModalRight"
    >
      <div :style="hiddens">
        <h3 data-testid="ModalAddContact-Title-CreateContact">
          Создать контакт
        </h3>
        <div class="block">
          <p>
            <span>Инициалы ФИО</span>
            <input
              v-model="state.initial"
              data-testid="ModalAddContact-Input-Initials"
              type="text"
            />
          </p>
          <p>
            <span>Описаниее, информация для связи: </span>
            <textarea
              v-model="state.description"
              cols="30"
              data-testid="ModalAddContact-Textarea-Description"
              maxlength="250"
              rows="10"
            ></textarea>
          </p>
        </div>
        <div v-if="state.hasAcess" class="container__out-btn-control">
          <div class="btn-control out-btn-control">
            <button
              class="btn-status"
              data-testid="ModalAddContact-Button-Cancel"
              @click="destroyModalF('unmount')"
            >
              Отменить
            </button>
            <button
              class="btn-status btn-black"
              data-testid="ModalAddContact-Button-AddContact"
              @click="addContact"
            >
              Добавить контакт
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
 * /baseprovider/addedit/add
 * [DiscoveryConditions]:
 * кликнул на "Добавить" в графе контакты
 */

import { computed, onMounted, reactive } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useAuthStore } from '@/stores/auth';
import { IModalAddContactProps } from '@/components/BaseProvider/interfaces/interfaces';

const authStore = useAuthStore();

const emit = defineEmits(['unmount']);
const props = withDefaults(defineProps<IModalAddContactProps>(), {});

const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);

const state = reactive({
  destroyModalLeft: 'left-block-modal',
  destroyModalRight: 'content-modal-right-menu',
  hiddens: 'opacity: 1;',
  typeDocs: ['МД', 'КД', 'ЧЖ', 'СД'],
  initial: '',
  description: '',
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseProvider', 'changeEverything')
  )
});

const addContact = () => {
  if (state.initial.length < 1) return 0;
  emit('unmount', {
    initial: state.initial,
    description: state.description
  });
  destroyModalF();
};

onMounted(async () => {
  if (props.parametrs) {
    state.initial = props.parametrs.cont.initial;
    state.description = props.parametrs.cont.description;
  }
});
</script>

<style scoped>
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
.scroll-table {
  width: 98%;
  height: 78vh;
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
