<template>
  <YDragAndDrop
    class="drag-and-drop"
    :data-testid="props.dataTestid"
    :title="props.title || undefined"
    @file-dropped="fileDropped"
  />

  <ModalAddFile
    v-if="state.openAddFile"
    :data-testid="`${props.dataTestid}-ModalAddFile`"
    :open="state.openAddFile"
    :parametrs="state.docFiles"
    @close="closeModal"
    @unmount="unmount"
  />

  <DropZone
    :drop-position="props.dropPosition"
    :drop-title="props.dropTitle"
    @files-dropped="fileDropped"
  />
</template>

<script setup lang="ts">
import ModalAddFile from '@/components/FileBase/ModalAddFile.vue';
import { reactive, watch } from 'vue';
import { IFileLoaderProps } from '@/UI/interfaces/interfaces';
import DropZone from '@/UI/DropZone.vue';

const props = withDefaults(defineProps<IFileLoaderProps>(), {
  dropTitle: 'Загрузить файл'
});
const emits = defineEmits(['unmount']);

const state = reactive({
  docFiles: [] as File[],
  openAddFile: false
});

const unmount = (res: any) => emits('unmount', res);

const fileDropped = (data: File[]) => {
  state.docFiles = [...data];
};

watch(
  () => state.docFiles,
  () => {
    if (state.docFiles.length) state.openAddFile = true;
  }
);

const closeModal = (): void => {
  state.openAddFile = false;
};
</script>

<style scoped>
.drag-and-drop {
  height: 64px !important;
}

:global(.dnd-yui-kit__label) {
  cursor: pointer;
}

:global(.drag-and-drop svg.icon-yui-kit) {
  width: 20.13px;
}
</style>
