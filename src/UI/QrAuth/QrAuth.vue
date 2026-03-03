<template>
  <YModal
    v-bind="props"
    position="center"
    @close="$emit('unmount-close')"
    @end-animation="$emit('unmount-end-animation')"
    @unmounted="$emit('unmount-unmounted')"
  >
    <div class="qr-auth__container">
      <QrcodeVue
        background="transparent"
        class="qr-auth__qr"
        foreground="#000"
        :data-testid="`${props.dataTestid}-QR`"
        :size="218"
        :value="props.value"
      />
    </div>
    <h3 class="qr-auth__title" :data-testid="`${props.dataTestid}-Title`">
      Вход по QR-коду
    </h3>
    <p
      class="qr-auth__description"
      :data-testid="`${props.dataTestid}-Description`"
    >
      Отсканируйте QR-код камерой телефона — чат откроется автоматически!
    </p>
  </YModal>
</template>

<script setup lang="ts">
import QrcodeVue from 'qrcode.vue';
import type { IYModalEmit } from '../interfaces/interfaces';
import type { IQrAuthProps } from './interfaces/interfaces';

const props = withDefaults(defineProps<IQrAuthProps>(), {
  value: 'https://pksep.ru'
});

defineEmits<IYModalEmit>();
</script>

<style scoped>
h3.qr-auth__title {
  color: var(--text-black);
  font-size: 20px;
  font-weight: bold;
  margin-top: 24px;
  margin-bottom: 10px;
}

p.qr-auth__description {
  font-size: 18px;
  color: var(--text-neutral-color);
  text-align: center;
  margin: 0;
  margin-bottom: 8px;
  padding: 0;
}

.modal-yui-kit {
  max-width: 320px;
}

:deep(.modal-yui-kit__modal-content) {
  padding: 16px;
  display: grid;
  place-content: center;
  place-items: center;
}

.qr-auth__container {
  border-radius: 10px;
  padding: 30px;
}
</style>
