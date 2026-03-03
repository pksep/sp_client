<template>
  <YLoader />
</template>

<script setup lang="ts">
import { showMessage } from '@/utils/';
import { checlMinusTd } from '@/workers';
import { onBeforeUnmount, onMounted, onUnmounted, reactive, watch } from 'vue';

const state = reactive({
  time: 0,
  id_interval: null
});

onBeforeUnmount(() => {
  if (state.id_interval) clearInterval(state.id_interval);
});

onUnmounted(() => setTimeout(() => checlMinusTd(), 1000));

onMounted(() => {
  state.id_interval = setInterval(() => state.time++, 1000);
});

watch(
  () => state.time,
  newVal => {
    if (newVal > 15) {
      showMessage(
        '',
        `
          Загрузка данных превысило: <strong>${newVal} сек</strong>.
          Вы можете подождать либо уйти со страницы
        `,
        'w',
        'mini-loader'
      );
    }
  }
);
</script>
