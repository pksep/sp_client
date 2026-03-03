<template>
  <ModalRight
    v-bind="props"
    class="short-information__modal"
    @unmount-close="closeModal"
  >
    <section
      v-if="state.inventary && state.inventary.name"
      class="short-information"
    >
      <h3 class="short-information__headings">
        Краткая информация о технике и инвентаре
      </h3>
      <div class="short-information__information">
        <span class="short-information__information-title">
          Наименование:
        </span>
        <div class="short-information__information-text">
          <span>{{ state.inventary.name }}</span>
          <YTooltip
            hint="Копировать"
            position="top-right"
            size="small"
            type="black"
          >
            <YCopyIcon :content="state.inventary.name" />
          </YTooltip>
        </div>
      </div>
      <div class="short-information__information">
        <span class="short-information__information-title"> Тип: </span>
        <div class="short-information__information-text">
          <span>
            {{ state.inventary.parent_type.name }}
          </span>
          <YTooltip
            hint="Копировать"
            position="top-right"
            size="small"
            type="black"
          >
            <YCopyIcon :content="state.inventary.parent_type.name" />
          </YTooltip>
        </div>
      </div>
      <div class="short-information__information">
        <span class="short-information__information-title"> Подтип: </span>
        <div class="short-information__information-text">
          <span>
            {{ state.inventary.parent_pt.name }}
          </span>
          <YTooltip
            hint="Копировать"
            position="top-right"
            size="small"
            type="black"
          >
            <YCopyIcon :content="state.inventary.parent_pt.name" />
          </YTooltip>
        </div>
      </div>

      <h4 class="short-information__category-title short-information__media">
        Медиа файлы
      </h4>
      <div class="short-information__btns">
        <YButton
          v-if="state.inventary"
          type="outline"
          @click="
            $router.push({
              name: 'inventary-edit',
              params: { copy: 'false', id: state.inventary.id }
            })
          "
        >
          Полная информация
        </YButton>
      </div>
      <MediaSlider
        ref="mediaSliderRef"
        class="short-information__slider"
        :data="state.inventary.documents"
      />
      <TableDocument
        class="short-information__document"
        :change-slide="changeSlide"
        :documents="state.inventary.documents"
      />
      <div
        v-if="state.inventary?.companies?.length"
        class="short-information__category"
      >
        <h4 class="short-information__category-title">Поставщики</h4>
        <GeneralTableProvider :all-provider="state.inventary.companies" />
      </div>

      <div class="short-information__category">
        <h4 class="short-information__category-title">Описание / Примечание</h4>
        <YTextarea
          class="short-information__textarea"
          maxlength="250"
          placeholder="Отсутствует"
          title="Описание"
          readonly
          :value="state.inventary.description"
        />
      </div>
      <YButton
        class="w-full center_block"
        size="small"
        type="outline"
        :data-testid="`${props.dataTestid}-HistoryButton`"
        @click="state.historyShow = true"
        >История изменений</YButton
      >
    </section>

    <ModalHistoryAction
      v-if="!!state.inventary"
      :data-testid="`${props.dataTestid}-ModalHistoryAction`"
      :entity-id="state.inventary.id"
      :name="state.historyActionName"
      :open="state.historyShow"
      :type="ActionEntityTypes.inventary"
      @close="state.historyShow = false"
    />
  </ModalRight>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import MediaSlider from '@/components/FileBase/MediaSlider.vue';
import TableDocument from '@/components/FileBase/TableDocument.vue';

import { computed, reactive, ref, watch } from 'vue';
import { useInventaryStore } from '@/stores/inventary';
import { IModalInformationProps } from '@/components/Instrument/interfaces/interfaces';
import GeneralTableProvider from '@/components/BaseProvider/GeneralTableProvider.vue';
import { IYModalEmit } from '@/UI/interfaces/interfaces';
import { ActionEntityTypes } from '@pksep/zod-shared';
import ModalHistoryAction from '../Editor/ModalHistoryAction.vue';
import ModalRight from '@/UI/ModalRight.vue';

const emits = defineEmits<IYModalEmit>();

const props = withDefaults(defineProps<IModalInformationProps>(), {});

const inventaryStore = useInventaryStore();

const state = reactive({
  inputs: '',
  itemFiles: null,
  showFile: false,
  showProviders: false,
  keyProvidersModal: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),
  inventary: computed(() => inventaryStore.getOneInventary),
  historyShow: false,
  historyActionName: computed(() => [
    {
      key: 'Тип обьекта:',
      value: 'Инвентарь'
    }
  ])
});

const mediaSliderRef = ref(null);

const changeSlide = (id: number): void => {
  mediaSliderRef.value.changeSlide(id);
};

const closeModal = (): void => {
  emits('unmount-close');
};

watch(
  () => props.open,
  async () => {
    if (!props.id) return closeModal();

    await inventaryStore.fetchOneInventary(props.id);
  },
  {
    immediate: true
  }
);
</script>
<style scoped>
@import url('@/assets/style/short-information.css');
</style>
