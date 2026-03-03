<template>
  <ModalRight
    v-bind="props"
    class="short-information__modal"
    @unmount-close="closeModal"
  >
    <section
      v-if="state.getOneNameInstrument && state.getOneNameInstrument.name"
      class="short-information"
    >
      <h3 class="short-information__headings">
        Краткая информация об инструменте или оснастке
      </h3>
      <div class="short-information__information">
        <span class="short-information__information-title">
          Наименование:
        </span>
        <div class="short-information__information-text">
          <span>{{ state.getOneNameInstrument.name }}</span>
          <YTooltip
            hint="Копировать"
            position="top-right"
            size="small"
            type="black"
          >
            <YCopyIcon :content="state.getOneNameInstrument.name" />
          </YTooltip>
        </div>
      </div>
      <div class="short-information__information">
        <span class="short-information__information-title"> Тип: </span>
        <div class="short-information__information-text">
          <span>
            {{ state.getOneNameInstrument.instrumentType?.name }}
          </span>
          <YTooltip
            hint="Копировать"
            position="top-right"
            size="small"
            type="black"
          >
            <YCopyIcon
              :content="state.getOneNameInstrument.instrumentType?.name"
            />
          </YTooltip>
        </div>
      </div>
      <div class="short-information__information">
        <span class="short-information__information-title"> Подтип: </span>
        <div class="short-information__information-text">
          <span>
            {{ state.getOneNameInstrument.parent?.name }}
          </span>
          <YTooltip
            hint="Копировать"
            position="top-right"
            size="small"
            type="black"
          >
            <YCopyIcon :content="state.getOneNameInstrument.parent?.name" />
          </YTooltip>
        </div>
      </div>
      <h4 class="short-information__category-title short-information__media">
        Медиа файлы
      </h4>
      <div class="short-information__btns">
        <YButton
          v-if="state.getOneNameInstrument"
          type="outline"
          @click="
            $router.push({
              name: 'instrument-edit',
              params: { copy: 'false', id: state.getOneNameInstrument.id }
            })
          "
        >
          Полная информация
        </YButton>
      </div>
      <MediaSlider
        ref="mediaSliderRef"
        class="short-information__slider"
        :data="state.getOneNameInstrument.documents || []"
      />
      <TableDocument
        v-if="state.getOneNameInstrument?.documents?.length"
        class="short-information__document"
        :change-slide="changeSlide"
        :documents="state.getOneNameInstrument.documents"
      />
      <div
        v-if="state.getOneNameInstrument?.companies?.length"
        class="short-information__category"
      >
        <h4 class="short-information__category-title">Поставщики</h4>
        <GeneralTableProvider
          :all-provider="state.getOneNameInstrument.companies"
        />
      </div>

      <div class="short-information__category">
        <h4 class="short-information__category-title">Описание / Примечание</h4>
        <YTextarea
          class="short-information__textarea"
          maxlength="250"
          placeholder="Отсутствует"
          title="Описание"
          readonly
          :value="state.getOneNameInstrument.description"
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
      v-if="!!state.getOneNameInstrument"
      :data-testid="`${props.dataTestid}-ModalHistoryAction`"
      :entity-id="state.getOneNameInstrument.id"
      :name="state.historyActionName"
      :open="state.historyShow"
      :type="ActionEntityTypes.detal"
      @close="state.historyShow = false"
    />
  </ModalRight>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import MediaSlider from '@/components/FileBase/MediaSlider.vue';
import TableDocument from '@/components/FileBase/TableDocument.vue';
import GeneralTableProvider from '@/components/BaseProvider/GeneralTableProvider.vue';

import { computed, reactive, ref, watch } from 'vue';
import { useInstrumentStore } from '@/stores/instrument';
import { IModalInformationProps } from '@/components/Instrument/interfaces/interfaces';
import { IYModalEmit } from '@/UI/interfaces/interfaces';
import ModalRight from '@/UI/ModalRight.vue';
import { ActionEntityTypes } from '@pksep/zod-shared';
import ModalHistoryAction from '../Editor/ModalHistoryAction.vue';

const emits = defineEmits<IYModalEmit>();

const props = withDefaults(defineProps<IModalInformationProps>(), {});
const instrumentStore = useInstrumentStore();

const state = reactive({
  inputs: '',
  itemFiles: null,
  showFile: false,
  keyProvidersModal: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),
  getOneNameInstrument: computed(() => instrumentStore.getOneNameInstrument),
  historyShow: false,
  historyActionName: computed(() => [
    {
      key: 'Тип обьекта:',
      value: 'Интрумент'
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
    await instrumentStore.fetchOneNameInstrument(props.id);
    state.getOneNameInstrument.documents = state.getOneNameInstrument?.documents
      ?.length
      ? state.getOneNameInstrument.documents
      : [];
  },
  {
    immediate: true
  }
);
</script>
<style scoped>
@import url('@/assets/style/short-information.css');
.short-information {
  padding: 0;
}
</style>
