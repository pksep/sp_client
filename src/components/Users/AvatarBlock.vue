<template>
  <div class="avatar-block" data-testid="AvatarBlock">
    <div class="avatar-block__content" data-testid="AvatarBlock-Content">
      <Avatar
        ref="avatarRef"
        class="avatar-block__content-image"
        editable
        :src="state.formatedUrl"
      />
    </div>

    <div
      v-if="isEdit"
      class="avatar-block__edit"
      data-testid="AvatarBlock-Edit"
    >
      <input
        accept=".jpg, .png, .webp, .jpeg"
        class="avatar-block__input"
        type="file"
        @change="handleEdit"
      />
      <YIcon
        class="avatar-block__edit-icon"
        data-testid="AvatarBlock-Edit-Icon"
        name="paint"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  IAvatarBlockEmit,
  IAvatarBlockProps
} from '@/components/Users/interfaces/interfaces';
import useFile from '@/extensions/file/use-file';
import Avatar from '@/UI/Avatar/Avatar.vue';
import changeStyleProperties from '@/utils/changeStyleProperties';
import { onMounted, reactive, useTemplateRef, watch } from 'vue';

defineOptions({
  name: 'AvatarBlock'
});

const { getLoadFile } = useFile();

const props = withDefaults(defineProps<IAvatarBlockProps>(), {
  width: 200
});
const emit = defineEmits<IAvatarBlockEmit>();

const avatarRef = useTemplateRef('avatarRef');

const state = reactive<{
  formatedUrl: string | null;
}>({
  formatedUrl: props.url
});

const getAvailableImg = async (): Promise<void> => {
  if (
    state.formatedUrl.startsWith('blob:') ||
    state.formatedUrl.startsWith('http')
  )
    return;

  const response = await getLoadFile(state.formatedUrl);

  if (response) {
    state.formatedUrl = response;
  }
};

watch(
  () => props.url,
  () => {
    state.formatedUrl = props.url;

    if (props.url) {
      getAvailableImg();
    }
  },
  { immediate: true }
);

const handleEdit = (event: Event) => {
  const input = event.target as HTMLInputElement;
  const fileList = input.files;

  if (fileList.length > 0) {
    emit('unmount-edit', fileList[0]);
  }
  input.value = '';
};

watch(
  () => props.width,
  () => {
    changeStyleProperties(
      {
        '--size-avatar': `${props.width / 2}px`
      },
      avatarRef.value.$el
    );
  }
);

onMounted(() => {
  changeStyleProperties(
    {
      '--size-avatar': `${props.width / 2}px`
    },
    avatarRef.value.$el
  );
});
</script>

<style scoped>
.avatar-block__content,
.avatar-block__edit {
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-block {
  position: relative;
}

.avatar-block__content {
  height: var(--width);
  width: var(--width);
  border-radius: 50%;
  overflow: hidden;
  border: 3px solid var(--primary-color);
  background-color: var(--button-neutral-color);
}
.avatar-block__picture {
  margin: 0;
  width: 100%;
  height: 100%;
}

.avatar-block__icon {
  color: var(--text-neutral-color);
}

.avatar-block__edit {
  --width: 45.35px;
  position: absolute;
  top: 0;
  right: 12.65px;
  z-index: 1;
  width: var(--width);
  height: var(--width);

  border-radius: 50%;
  background-color: var(--background-light-color);
  color: var(--text-neutral-color);

  cursor: pointer;
  overflow: hidden;
}

.avatar-block__edit-icon {
  transition: all 0.2s ease;
}

.avatar-block__edit:hover {
  color: var(--primary-color);
}

.avatar-block__input {
  position: absolute;
  z-index: 1;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  appearance: none;
  opacity: 0;
  cursor: pointer;
}
</style>
