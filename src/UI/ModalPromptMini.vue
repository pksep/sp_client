<template>
  <div class="mini_modal_background"></div>
  <div class="mini-modal" :data-testid="props.dataTestid">
    <div
      class="cross"
      data-testid="ModalPromptMini-Cross-Container"
      @click="emits('unmount', false)"
    >
      <span data-testid="ModalPromptMini-Span-Text">{{ props.text }}</span>
      <unicon
        data-testid="ModalPromptMini-Unicon-Close"
        fill="gray"
        name="times"
      />
    </div>
    <div class="btn-control" data-testid="ModalPromptMini-BtnControl-Container">
      <button
        class="btn-small btn-del"
        data-testid="ModalPromptMini-Button-Cancel"
        @click="emits('unmount', false)"
      >
        Отмена
      </button>
      <button
        class="btn-small btn-add"
        data-testid="ModalPromptMini-Button-Confirm"
        @click="emits('unmount', true)"
      >
        Подтвердить
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { IModalPromptMiniProps } from '@/UI/interfaces/interfaces';

/**
 * [TemplateDiscovery]:
 * /filebase База файлов
 * [DiscoveryConditions]:
 * Кликнул на "В архив"
 */

const props = withDefaults(defineProps<IModalPromptMiniProps>(), {});
const emits = defineEmits(['unmount']);
</script>

<style scoped>
button {
  width: 47%;
  height: 30px;
}
</style>
