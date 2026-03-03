<template>
  <img
    v-if="state.src"
    :key="imageKey"
    class="base-image"
    :alt="alt"
    :data-testid="`${props.dataTestid}`"
    :src="state.src"
  />

  <img
    v-else
    key="empty"
    class="base-image"
    src="@/assets/img/not_fount_img.jpg"
    :alt="alt"
    :data-testid="`${props.dataTestid}`"
  />
</template>

<script setup lang="ts">
import useFile from '@/extensions/file/use-file';
import { IBaseImageProps } from '@/UI/Files/interface';
import { isImage } from '@pksep/zod-shared';
import { computed, onMounted, onUnmounted, reactive, useId, watch } from 'vue';

const { getLoadFile } = useFile();

const props = withDefaults(defineProps<IBaseImageProps>(), {
  alt: 'image',
  dataTestid: 'baseImage'
});

const state = reactive<{ src: string; key: string }>({
  src: '',
  key: useId()
});

// файл передан через blob ссылку или взят из input:file
const isLocalFile = computed(
  () =>
    props.src &&
    (props.src.split(':')[0] === 'blob' || props.src.split(':')[0] === 'data')
);

const imageKey = computed(() => {
  if (props.src) return props.src;

  return state.key;
});

const init = (): void => {
  // если файл передан локально
  if (isLocalFile.value) {
    state.src = props.src;
  } else {
    // Грузим файл
    loadFile();
  }
};

/**
 * Подгружает файл
 *
 * TODO когда будут скелетоны, можно добавить loader
 */
const loadFile = async (): Promise<void> => {
  if (!isImage(props.src)) return;

  // Получаем файл
  const response = await getLoadFile(props.src);

  // если нет, то ставим пустой путь
  if (!response) {
    state.src = '';
    return;
  }

  state.src = response;
};

// Отслеживаем изменения путя файла
watch(
  () => props.src,
  () => {
    // очищаем ссылку из памяти, если поменялся путь
    URL.revokeObjectURL(state.src);
    // перезапускаем инициализацию файла
    init();
  }
);

onMounted(() => init());

onUnmounted(() => {
  // Очищаем из памяти ссылку
  URL.revokeObjectURL(state.src);
});
</script>

<style scoped>
.base-image {
  width: var(--width, auto);
  height: var(--height, auto);
}
</style>
