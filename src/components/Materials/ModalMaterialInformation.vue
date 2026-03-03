<template>
  <ModalRight
    v-bind="props"
    class="short-information__modal"
    @unmount-close="closeModal"
  >
    <ModalLoader v-if="state.loader" />
    <section
      v-else-if="state.getOneMaterial && state.getOneMaterial?.name"
      class="short-information"
    >
      <h3 class="short-information__headings">
        Краткая информация о материале
      </h3>
      <div class="short-information__information">
        <span class="short-information__information-title">
          Наименование:
        </span>
        <div class="short-information__information-text">
          <span>
            {{ state.getOneMaterial.name }}
          </span>
          <YTooltip
            hint="Копировать"
            position="top-right"
            size="small"
            type="black"
          >
            <YCopyIcon :content="state.getOneMaterial.name" />
          </YTooltip>
        </div>
      </div>

      <div class="short-information__information">
        <span class="short-information__information-title"> Тип: </span>
        <div class="short-information__information-text">
          <span>
            {{ state.getOneMaterial.typeMaterial.name }}
          </span>
          <YTooltip
            hint="Копировать"
            position="top-right"
            size="small"
            type="black"
          >
            <YCopyIcon :content="state.getOneMaterial.typeMaterial.name" />
          </YTooltip>
        </div>
      </div>
      <div class="short-information__information">
        <span class="short-information__information-title"> Подтип: </span>
        <div class="short-information__information-text">
          <span>
            {{ state.getOneMaterial.subtypeMaterial.name }}
          </span>
          <YTooltip
            hint="Копировать"
            position="top-right"
            size="small"
            type="black"
          >
            <YCopyIcon :content="state.getOneMaterial.subtypeMaterial.name" />
          </YTooltip>
        </div>
      </div>
      <h4 class="short-information__category-title short-information__media">
        Медиа файлы
      </h4>
      <div v-if="state.getOneMaterial" class="short-information__btns">
        <YButton
          type="outline"
          @click="
            router.push({
              name: 'material-edit',
              params: { copy: 'false', id: state.getOneMaterial.id }
            })
          "
        >
          Полная информация
        </YButton>
      </div>
      <MediaSlider
        ref="mediaSliderRef"
        class="short-information__slider"
        :data="state.getOneMaterial.documents || []"
      />
      <TableDocument
        v-if="state.getOneMaterial.documents?.length"
        class="short-information__document"
        :change-slide="changeSlide"
        :documents="state.getOneMaterial.documents"
      />
      <div
        v-if="state.getOneMaterial.companies?.length"
        class="short-information__category"
      >
        <h4 class="short-information__category-title">Поставщики</h4>
        <GeneralTableProvider :all-provider="state.getOneMaterial.companies" />
      </div>
      <div class="short-information__category">
        <h4 class="short-information__category-title">Описание / Примечание</h4>
        <YTextarea
          v-model="state.getOneMaterial.description"
          class="short-information__textarea"
          maxlength="250"
          placeholder="Отсутствует"
          title="Описание"
          readonly
        />
      </div>
      <Accessory
        v-if="checkIsArrayExist(Object.values(state.getAccessoryFields))"
        :items="state.getAccessoryFields"
      />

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
      v-if="!!state.getOneMaterial"
      :data-testid="`${props.dataTestid}-ModalHistoryAction`"
      :entity-id="state.getOneMaterial.id"
      :name="state.historyActionName"
      :open="state.historyShow"
      :type="ActionEntityTypes.material"
      @close="state.historyShow = false"
    />
  </ModalRight>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /cbed База сборочных единиц
 * [DiscoveryConditions]:
 * Кликнул на ячейку со сборочной единицей в модальном окне на кнопку -> "Полная спецификация" - "Наименование в Материалы для деталей"
 */

import { random } from 'lodash';
import MediaSlider from '@/components/FileBase/MediaSlider.vue';
import GeneralTableProvider from '@/components/BaseProvider/GeneralTableProvider.vue';
import TableDocument from '@/components/FileBase/TableDocument.vue';
import { computed, reactive, ref, watch, watchEffect } from 'vue';
import { useRouter } from 'vue-router';
import { useMaterialStore } from '@/stores/material';
import Accessory from '@/components/Accessory/Accessory.vue';
import type {
  IModalMaterialInformationProps,
  IModalMaterialInformationEmits
} from '@/components/Materials/interfaces/interfaces';
import { checkIsArrayExist } from '@/utils';
import ModalLoader from '@/UI/ModalLoader.vue';
import { ActionEntityTypes } from '@pksep/zod-shared';
import ModalHistoryAction from '../Editor/ModalHistoryAction.vue';
import ModalRight from '@/UI/ModalRight.vue';

const materialStore = useMaterialStore();
const router = useRouter();

const emits = defineEmits<IModalMaterialInformationEmits>();

const props = withDefaults(defineProps<IModalMaterialInformationProps>(), {});

const state = reactive({
  showFile: false,
  showProvidersEq: false,
  keyProvidersModalEq: random(1, 999),
  getOneMaterial: null,
  getAccessoryFields: null,
  loader: false,
  historyShow: false,
  historyActionName: computed(() => [
    {
      key: 'Тип обьекта:',
      value: 'Материал'
    }
  ])
});

const mediaSliderRef = ref(null);

watchEffect(() => {
  if (!state.getOneMaterial) return;
  const { cbeds, detals, products } = state.getOneMaterial;
  state.getAccessoryFields = { cbeds, detals, products };
});

const changeSlide = (id: number): void => {
  mediaSliderRef.value.changeSlide(id);
};

const closeModal = (): void => {
  emits('unmount-close');
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      if (!props.id) return closeModal();

      state.loader = true;

      const material = await materialStore.fetchGetOneMaterial({
        id: props.id,
        light: false
      });

      if (material) {
        const { documents } = await materialStore.getIncludeForMaterial({
          id: props.id,
          includes: ['documents']
        });

        state.getOneMaterial = material;
        state.getOneMaterial.documents = documents ? documents : [];
      } else {
        closeModal();
      }
      state.loader = false;
    }
  },
  {
    immediate: true
  }
);
</script>

<style scoped>
@import url('@/assets/style/short-information.css');
</style>
