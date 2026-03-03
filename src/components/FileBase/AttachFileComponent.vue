<template>
  <section
    class="attach-file-component"
    :class="{ 'attach-file-component--horizontal': props.horizontal }"
    :data-testid="props.dataTestid"
  >
    <MediaSlider
      v-if="state.entity?.documents?.length"
      ref="mediaSliderRef"
      class="attach-file-component__slider"
      :data="filteringDocuments"
      :data-testid="`${props.dataTestid}-MediaSlider`"
    />

    <div class="attach-file-component__functional">
      <div
        v-if="state.entity?.documents?.length"
        class="editor__table-document"
        :data-testid="`${props.dataTestid}-Document`"
      >
        <TableDocument
          show-all
          :change-slide="changeSlide"
          :data-testid="`${props.dataTestid}-DocumentTable`"
          :documents="filteringDocuments"
          :enable-change="state.isEdit"
          @unmount="unmountFileModal"
        />
      </div>

      <div
        v-if="state.isEdit"
        class="attach-file-component__dnd"
        :data-testid="`${props.dataTestid}-DragAndDrop-Wrapper`"
      >
        <FileLoader
          title="Прикрепить документ"
          :data-testid="`${props.dataTestid}-DragAndDrop`"
          @unmount="fileUnmount"
        />
      </div>
      <YButton
        v-if="state.isEdit"
        class="attach-file-component__btn"
        size="small"
        :data-testid="`${props.dataTestid}-AddFileButton`"
        @click="addFileModal"
      >
        <YIcon height="16" name="plus16" width="16" />
        Добавить из базы
      </YButton>
    </div>
    <ModalBaseFiles
      v-if="state.fileModal"
      :data-testid="`${props.dataTestid}-ModalBaseFiles`"
      :fileArrModal="state.entity.documents"
      @close="state.fileModal = false"
      @unmount="unmountFileModal"
    />
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue';

import TableDocument from '@/components/FileBase/TableDocument.vue';
import FileLoader from '@/UI/FileLoader.vue';
import MediaSlider from '@/components/FileBase/MediaSlider.vue';
import ModalBaseFiles from '@/components/FileBase/ModalBaseFiles.vue';
import { ModelDocuments } from '@pksep/zod-shared';
import type { IAttachFileComponent } from '@/components/Contact/interfaces/interface';

const props = withDefaults(defineProps<IAttachFileComponent>(), {
  editable: false,
  horizontal: false,
  dataTestid: 'AttachFileComponent'
});

const entity = defineModel<ModelDocuments[]>();
const state = reactive({
  isEdit: props.editable,
  fileModal: false,
  entity: {
    documents: []
  }
});

const filteringDocuments = computed(() => {
  return state.entity.documents
    .filter(d => !d.ban)
    .sort((a, b) => Number(b.ava) - Number(a.ava));
});

const mediaSliderRef = ref(null);

const changeSlide = (id: number): void => {
  mediaSliderRef.value.changeSlide(id);
};

const fileUnmount = (res: { files: ModelDocuments[] }): void =>
  res?.files.forEach(file => state.entity.documents.push(file));

const unmountFileModal = (res): void => {
  if (res)
    state.entity.documents = res.map(file => ({
      ...file,
      path: file.path
    }));

  entity.value = state.entity.documents;
};

const addFileModal = (): void => {
  state.fileModal = true;
};

watch(
  () => props.editable,
  () => {
    state.isEdit = props.editable;
  }
);

watch(
  entity,
  () => {
    state.entity.documents = entity.value || [];
  },
  { immediate: true }
);

onMounted(() => {
  state.entity.documents = entity.value || [];
});

onUnmounted(() => {
  state.entity.documents = [];
});
</script>

<style scoped>
.attach-file-component {
  margin-top: 10px;
  display: grid;
  align-content: start;
  gap: 10px;
}

.attach-file-component__functional {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.attach-file-component__btn {
  align-self: flex-end;
  justify-self: right;
}

.attach-file-component__dnd {
  height: 64px;
  background: var(
    --background-attachment,
    var(--background-light-color)
  ) !important;
  border-radius: 5px;
}

.attach-file-component--horizontal {
  display: flex;
  gap: 10px;
}

.attach-file-component--horizontal .attach-file-component__slider {
  width: 480px;
}

.attach-file-component--horizontal .attach-file-component__functional {
  width: 480px;
  display: grid;
  gap: 10px;
  flex: none;
}

:deep(:is(label.dnd-yui-kit__label, div.dnd-yui-kit)) {
  background: inherit;
}

:deep(.table-yui-kit__tr) {
  --background: var(--white);
}
</style>
