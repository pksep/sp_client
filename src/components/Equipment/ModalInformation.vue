<template>
  <ModalRight
    v-bind="props"
    class="short-information__modal"
    @unmount-close="closeModal"
  >
    <section
      v-if="state.equipment && state.equipment.name"
      class="short-information"
    >
      <h3 class="short-information__headings">
        Краткая информация об оборудовании
      </h3>
      <div class="short-information__information">
        <span class="short-information__information-title">
          Наименование:
        </span>
        <div class="short-information__information-text">
          <span>{{ state.equipment.name }}</span>
          <YTooltip
            hint="Копировать"
            position="top-right"
            size="small"
            type="black"
          >
            <YCopyIcon :content="state.equipment.name" />
          </YTooltip>
        </div>
      </div>
      <div class="short-information__information">
        <span class="short-information__information-title"> Тип: </span>
        <div class="short-information__information-text">
          <span>
            {{ state.equipment.equipmentType.name }}
          </span>
          <YTooltip
            hint="Копировать"
            position="top-right"
            size="small"
            type="black"
          >
            <YCopyIcon :content="state.equipment.equipmentType.name" />
          </YTooltip>
        </div>
      </div>
      <div class="short-information__information">
        <span class="short-information__information-title"> Подтип: </span>
        <div class="short-information__information-text">
          <span>
            {{ state.equipment.equipmentPType.name }}
          </span>
          <YTooltip
            hint="Копировать"
            position="top-right"
            size="small"
            type="black"
          >
            <YCopyIcon :content="state.equipment.equipmentPType.name" />
          </YTooltip>
        </div>
      </div>
      <h4 class="short-information__category-title short-information__media">
        Медиа файлы
      </h4>
      <div class="short-information__btns">
        <YButton
          v-if="state.equipment"
          type="outline"
          @click="
            $router.push({
              name: 'equipment-edit',
              params: { copy: 'false', id: state.equipment.id }
            })
          "
        >
          Полная информация
        </YButton>
      </div>
      <MediaSlider
        ref="mediaSliderRef"
        class="short-information__slider"
        :data="state.equipment.documents || []"
      />
      <TableDocument
        v-if="state.equipment.documents?.length"
        class="short-information__document"
        :change-slide="changeSlide"
        :documents="state.equipment.documents"
      />
      <div
        v-if="state.equipment?.companies?.length"
        class="short-information__category"
      >
        <h4 class="short-information__category-title">Поставщики</h4>
        <GeneralTableProvider :all-provider="state.equipment.companies" />
      </div>
      <div class="short-information__category">
        <h4 class="short-information__category-title">Описание / Примечание</h4>
        <YTextarea
          class="short-information__textarea"
          maxlength="250"
          placeholder="Отсутсвует"
          title="Описание"
          readonly
          :value="state.equipment.description"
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
      v-if="!!state.equipment"
      :data-testid="`${props.dataTestid}-ModalHistoryAction`"
      :entity-id="state.equipment.id"
      :name="state.historyActionName"
      :open="state.historyShow"
      :type="ActionEntityTypes.equipment"
      @close="state.historyShow = false"
    />
  </ModalRight>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /baseequipment База Оборудования
 * [DiscoveryConditions]:
 * Кликнул на ячейку в колонке Наименование(Марка / типоразмер) "Название оборудование"
 */

import { random } from 'lodash';
import MediaSlider from '@/components/FileBase/MediaSlider.vue';
import TableDocument from '@/components/FileBase/TableDocument.vue';
import { computed, reactive, ref, watch } from 'vue';
import { useEquipmentStore } from '@/stores/equipment';
import GeneralTableProvider from '@/components/BaseProvider/GeneralTableProvider.vue';
import { IModalInformationProps } from '@/components/Equipment/interfaces/interfaces';
import { IYModalEmit } from '@/UI/interfaces/interfaces';
import { ActionEntityTypes } from '@pksep/zod-shared';
import ModalHistoryAction from '../Editor/ModalHistoryAction.vue';
import ModalRight from '@/UI/ModalRight.vue';

const equipmentStore = useEquipmentStore();

const emits = defineEmits<IYModalEmit>();
const props = withDefaults(defineProps<IModalInformationProps>(), {});

const state = reactive({
  inputs: '',
  itemFiles: null,
  showFile: false,
  showProvidersEq: false,
  keyProvidersModalEq: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),
  equipment: computed(() => equipmentStore.equipment),
  historyShow: false,
  historyActionName: computed(() => [
    {
      key: 'Тип обьекта:',
      value: 'Оборудования'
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
    if (!props.id) return closeModal;
    await equipmentStore.fetchOneEquipment(props.id);
  }
);
</script>

<style scoped>
@import url('@/assets/style/short-information.css');
</style>
