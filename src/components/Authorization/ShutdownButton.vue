<template>
  <YButton
    background-color="var(--red)"
    color="var(--white)"
    data-testid="Authorization-Shutdown"
    :size="SizesEnum.small"
    :disabled="pending"
    @click="confirmOpen = true"
  >
    <template #left-icon>
      <unicon
        aria-hidden="true"
        name="power"
        fill="currentColor"
        width="18"
        height="18"
      />
    </template>
    {{ pending ? 'Выключение…' : 'Выключить ПК' }}
  </YButton>

  <ModalConfirm
    v-if="confirmOpen"
    cancel-label="Отмена"
    confirm-label="Выключить"
    data-testid="Authorization-ShutdownConfirm"
    :open="confirmOpen"
    width="min(400px, calc(100vw - 32px))"
    @unmount-close="confirmOpen = false"
    @unmount-confirm="emit('confirm')"
  >
    <template #title>Выключить ПК?</template>
    Работа компьютера будет завершена.
  </ModalConfirm>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { Button as YButton, SizesEnum } from '@pksep/yui';
import ModalConfirm from '@/UI/ModalConfirm.vue';

defineProps<{ pending: boolean }>();

const emit = defineEmits<{ confirm: [] }>();

const confirmOpen = ref(false);
</script>
