<template>
  <ModalRight
    class="short-information__modal"
    :data-testid="props.dataTestid"
    :open="state.openModal"
    @unmount-close="closeModal"
  >
    <ModalLoader v-if="state.loader" data-testid="ModalDetal-Loader" />
    <section
      v-else-if="!isEmptyF(state.getOneSelectDetal)"
      class="short-information"
      :data-testid="`${props.dataTestid}-SectionInformation`"
    >
      <h3
        class="short-information__headings"
        :data-testid="`${props.dataTestid}-SectionInformation-Heading`"
      >
        Краткая информация о детали
      </h3>
      <div
        class="short-information__information"
        :data-testid="`${props.dataTestid}-SectionInformation-Name`"
      >
        <span
          class="short-information__information-title"
          :data-testid="`${props.dataTestid}-InformationName-Title`"
          >Наименование:
        </span>
        <div
          class="short-information__information-text"
          :data-testid="`${props.dataTestid}-InformationName-Text`"
        >
          <span :data-testid="`${props.dataTestid}-InformationName-Name`">{{
            state.getOneSelectDetal.name
          }}</span>
          <YTooltip
            hint="Копировать"
            position="top-right"
            size="small"
            type="black"
            :data-testid="`${props.dataTestid}-InformationName-CopyTooltip`"
          >
            <YCopyIcon
              :content="state.getOneSelectDetal.name"
              :data-testid="`${props.dataTestid}-InformationName-Copy`"
            />
          </YTooltip>
        </div>
      </div>
      <div
        class="short-information__information"
        :data-testid="`${props.dataTestid}-SectionInformation-Designation`"
      >
        <span
          class="short-information__information-title"
          :data-testid="`${props.dataTestid}-Designation-Title`"
        >
          Обозначение:
        </span>
        <div
          class="short-information__information-text"
          :data-testid="`${props.dataTestid}-DesignationInformation-Text`"
        >
          <span
            :data-testid="`${props.dataTestid}-DesignationInformation-Title`"
          >
            {{ state.getOneSelectDetal.designation }}</span
          >
          <YTooltip
            hint="Копировать"
            position="top-right"
            size="small"
            type="black"
            :data-testid="`${props.dataTestid}-DesignationInformation-CopyIconTooltip`"
          >
            <YCopyIcon
              :content="state.getOneSelectDetal.designation"
              :data-testid="`${props.dataTestid}-DesignationInformation-CopyIcon`"
            />
          </YTooltip>
        </div>
      </div>
      <div
        class="short-information__information"
        :data-testid="`${props.dataTestid}-SectionInformation-Designation`"
      >
        <span
          class="short-information__information-title"
          :data-testid="`${props.dataTestid}-discontinued-Title`"
        >
          Снято с производства:
        </span>
        <div
          class="short-information__information-text"
          :data-testid="`${props.dataTestid}-DiscontinuedInformation-Text`"
        >
          <YCheckbox
            v-model="state.getOneSelectDetal.discontinued"
            color="red"
            disabled
          />
        </div>
      </div>
      <h4
        class="short-information__category-title short-information__media"
        :data-testid="`${props.dataTestid}-Media`"
      >
        Медиа файлы
      </h4>

      <div
        class="short-information__btns"
        :data-testid="`${props.dataTestid}-Buttons`"
      >
        <YButton
          v-if="state.getOneSelectDetal"
          type="outline"
          :data-testid="`${props.dataTestid}-Buttons-ShowFullInformationButton`"
          @click="openInNewTabHandle"
        >
          Полная информация
        </YButton>

        <YButton
          v-if="state.getOneSelectDetal?.techProcesses"
          type="outline"
          :data-testid="`${props.dataTestid}-Buttons-ShowTechProcessButton`"
          @click="showTechProcess"
        >
          Технологический процесс
        </YButton>

        <YButton
          v-else
          type="outline"
          :data-testid="`${props.dataTestid}-Buttons-createTechProcessButton`"
          @click="createTechProcess"
        >
          Технологический процесс ({{ countOperation }})
        </YButton>

        <YButton
          class="short-information__btns-icon"
          type="outline"
          disabled
          :data-testid="`${props.dataTestid}-Buttons-Icon`"
          @click="open3dGNodes"
        >
          <YIcon name="external-link" />
        </YButton>
      </div>

      <MediaSlider
        v-if="state.selectedDetal"
        ref="mediaSliderRef"
        class="short-information__slider"
        :data="state.selectedDetal.documents || []"
        :data-testid="`${props.dataTestid}-MediaSlider`"
      />
      <TableDocument
        class="short-information__document"
        :change-slide="changeSlide"
        :data-testid="`${props.dataTestid}-TableDocument`"
        :documents="state.getOneSelectDetal.documents"
      />
      <div
        class="short-information__category"
        :data-testid="`${props.dataTestid}-Category-Characteristics`"
      >
        <h4
          class="short-information__category-title"
          :data-testid="`${props.dataTestid}-Characteristics-Title`"
        >
          Характеристики
        </h4>
        <div
          class="short-information__characteristic-border"
          :data-testid="`${props.dataTestid}-Characteristics-Border`"
        >
          <div
            class="short-information__characteristic short-information__characteristic_har"
            :data-testid="`${props.dataTestid}-Characteristics-MassHar`"
          >
            <span
              class="short-information__characteristic-title"
              :data-testid="`${props.dataTestid}-CharacteristicsMass-Title`"
            >
              Масса (кг)
            </span>
            <span
              class="short-information__characteristic-items"
              :data-testid="`${props.dataTestid}-CharacteristicsMass-Items`"
            >
              {{ state.getOneSelectDetal.characteristic[0].znach }}
            </span>
          </div>
          <div
            class="short-information__characteristic short-information__characteristic_har"
            :data-testid="`${props.dataTestid}-Characteristics-MaterialHar`"
          >
            <span
              class="short-information__characteristic-title"
              :data-testid="`${props.dataTestid}-CharacteristicsMaterial-Title`"
            >
              Материал
            </span>
            <span
              class="short-information__characteristic-items"
              :data-testid="`${props.dataTestid}-CharacteristicsMaterial-Items`"
            >
              {{ state.mat_zag ? state.mat_zag.name : '' }}
            </span>
          </div>
          <div
            class="short-information__characteristic short-information__characteristic_har"
            :data-testid="`${props.dataTestid}-CharacteristicsMassZag-Har`"
          >
            <span
              class="short-information__characteristic-title"
              :data-testid="`${props.dataTestid}-CharacteristicsMassZag-Title`"
            >
              Масса заготовки (кг)
            </span>
            <span
              class="short-information__characteristic-items"
              :data-testid="`${props.dataTestid}-CharacteristicsMassZag-Items`"
            >
              {{ state.getCharacteristics?.mass }}
            </span>
          </div>
          <div
            v-if="state.getCharacteristics"
            class="short-information__characteristic short-information__characteristic_har"
            :data-testid="`${props.dataTestid}-Characteristics-Zag`"
          >
            <div
              class="short-information__characteristic-title short-information__characteristic-title_table"
              :data-testid="`${props.dataTestid}-CharacteristicsZag-Title`"
            >
              Характеристики заготовки
            </div>
            <div
              class="short-information__characteristic-table"
              :data-testid="`${props.dataTestid}-CharacteristicsZag-TableWrapper`"
            >
              <TableZag
                :characteristics="state.getCharacteristics"
                :data-testid="`${props.dataTestid}-CharacteristicsZag-Table`"
              />
            </div>
          </div>
        </div>
      </div>
      <div
        class="short-information__category"
        :data-testid="`${props.dataTestid}-Category-Description`"
      >
        <h4
          class="short-information__category-title"
          :data-testid="`${props.dataTestid}-Description-Title`"
        >
          Описание / Примечание
        </h4>
        <YTextarea
          v-model="state.getOneSelectDetal.description"
          maxlength="250"
          placeholder="Отсутствует"
          title="Описание"
          readonly
          :data-testid="`${props.dataTestid}-Description-Textarea`"
        />
      </div>
      <Accessory
        v-if="checkIsArrayExist(Object.values(state.getAccessoryFields))"
        :data-testid="`${props.dataTestid}-Accessory`"
        :items="state.getAccessoryFields"
      />
      <div class="center_block">
        <YButton
          class="short-information__btn-last w-full"
          size="small"
          type="outline"
          disabled
          :data-testid="`${props.dataTestid}-CostPrice`"
          >Себестоимость</YButton
        >
        <YButton
          class="short-information__btn-last w-full"
          size="small"
          type="outline"
          :data-testid="`${props.dataTestid}-HistoryButton`"
          @click="state.historyShow = true"
          >История изменений</YButton
        >
      </div>
    </section>
  </ModalRight>
  <ModalTechProcess
    :documents="state.getOneSelectDetal?.documents"
    :entity-id="state.getOneSelectDetal?.id"
    :entity-type="IzdType.detal"
    :open="state.techProcessIsShow"
    :tech-process-id="state.techProcess?.id"
    @close="unmountCloseModal"
    @unmount="unmountTechProcess"
  />

  <ModalHistoryAction
    v-if="!!state.getOneSelectDetal"
    :data-testid="`${props.dataTestid}-ModalHistoryAction`"
    :entity-id="state.getOneSelectDetal.id"
    :name="state.historyActionName"
    :open="state.historyShow"
    :type="ActionEntityTypes.detal"
    @close="state.historyShow = false"
  />
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /addorder/false/false/0 Создать заказ
 * [DiscoveryConditions]:
 * Кликнул на "Выбрать" выбрал изделие и далее дважды кликнул на ячейку с типом "Д" в столбце "Наименование СБ или детали"
 */

import { isEmpty, random } from 'lodash';
import ModalTechProcess from '@/components/BaseDetal/ModalTechProcess.vue';
import TableZag from '@/components/Metalloworking/TableZag.vue';
import MediaSlider from '@/components/FileBase/MediaSlider.vue';
import TableDocument from '@/components/FileBase/TableDocument.vue';
import { computed, onMounted, reactive, ref, watchEffect, watch } from 'vue';
import {
  ActionEntityTypes,
  IzdType,
  ModuleInclude,
  openInNewTab
} from '@pksep/zod-shared';
import { useDetalStore } from '@/stores/detal';
import { IModalDetalProps } from '@/components/BaseDetal/interfaces/interfaces';
import Accessory from '@/components/Accessory/Accessory.vue';
import { checkIsArrayExist } from '@/utils';
import ModalLoader from '@/UI/ModalLoader.vue';
import { useRouter } from 'vue-router';
import ModalHistoryAction from '../Editor/ModalHistoryAction.vue';
import ModalRight from '@/UI/ModalRight.vue';

const detalStore = useDetalStore();
const router = useRouter();

const emits = defineEmits(['unmount']);
const props = withDefaults(defineProps<IModalDetalProps>(), {});

const state = reactive({
  inputs: '',
  itemFiles: null,
  showProviders: false,
  openModal: false,
  keyProvidersModal: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),
  mat_zag: null,
  getAccessoryFields: null,
  generateTime: null,

  show_node_modal: false,
  key_node_modal: random(1, 999),

  techProcessIsShow: false,
  techProcess: null,
  loader: false,
  materialList: [],
  listDetal: [],
  listCbed: [],

  d3_key: null,
  getOneSelectDetal: null,
  getCharacteristics: computed(
    () => detalStore.getOneSelectDetal?.workpiece_characterization || null
  ),
  selectedDetal: null,
  historyShow: false,
  historyActionName: computed(() => [
    {
      key: 'Тип обьекта:',
      value: 'Деталь'
    }
  ])
});

const countOperation = computed(
  () => state.techProcess?.operations?.length || 0
);

const mediaSliderRef = ref(null);

/**
 * Закрывает вложенные модальные окна
 */
const unmountCloseModal = (): void => {
  state.techProcessIsShow = false;
};

const unmountTechProcess = async tp => {
  if (!tp?.id) return false;

  await setDetal(props.id);
  if (tp && tp.id) {
    state.techProcess = tp;
    state.techProcess.operations = tp.opers;
  }

  if (!tp.id || !tp.opers.length) return false;
  tp.opers.forEach(op => {
    state.generateTime = (
      Number(op.preTime) +
      Number(op.helperTime) +
      Number(op.mainTime)
    ).toPrecision(4);
  });
};

const openInNewTabHandle = () => {
  const route = router.resolve({
    name: 'detal-edit',
    params: {
      copy: 'false',
      id: state.getOneSelectDetal?.id
    }
  });
  openInNewTab(route.fullPath);
};

const createTechProcess = () => {
  state.techProcessIsShow = true;
};

const isEmptyF = entity => {
  return isEmpty(entity);
};

const open3dGNodes = () => {
  state.d3_key = random(1, 999);
};

const setDetal = async _id => {
  const getDetal = await detalStore.getOneDetal({
    id: _id,
    modelsInclude: [
      ModuleInclude.material,
      ModuleInclude.document,
      ModuleInclude.cbed,
      ModuleInclude.product
    ]
  });
  if (isEmpty(getDetal)) return (state.openModal = false);
  state.getOneSelectDetal = getDetal;

  state.selectedDetal = getDetal;
  state.loader = false;
};

const showTechProcess = () => {
  state.techProcessIsShow = true;
};

const closeModal = (): void => {
  state.openModal = false;
  setTimeout(() => emits('unmount'), 10);
};

watchEffect(() => {
  if (!state.getOneSelectDetal) return;
  const { cbed, products } = state.getOneSelectDetal;
  state.getAccessoryFields = { cbeds: cbed, products };
});

const updateDetalForModal = async (): Promise<void> => {
  state.loader = true;
  detalStore.addOneSelectDetal(null);
  await setDetal(props.id);

  state.getOneSelectDetal.materials.forEach(element => {
    if (element.id == state.getOneSelectDetal.mat_zag) state.mat_zag = element;
  });
  const prs = state.getOneSelectDetal.parametrs;
  state.generateTime = (
    Number(prs.preTime.znach) +
    Number(prs.helperTime.znach) +
    Number(prs.mainTime.znach)
  ).toPrecision(4);

  const { techProcesses } = await detalStore.getOneDetalTechProcess(props.id);
  state.techProcess = techProcesses;

  state.loader = false;
};

watch(
  () => props.open,
  async () => {
    state.openModal = props.open;
    if (props.open) {
      await updateDetalForModal();
    }
  }
);

onMounted(async () => {
  if (!props.id) {
    return (state.openModal = false);
  }
  if (!props.open) {
    state.openModal = true;
  }

  await updateDetalForModal();
});

const changeSlide = (id: number): void => {
  mediaSliderRef.value.changeSlide(id);
};
</script>

<style scoped>
@import url('@/assets/style/short-information.css');

.short-information__characteristic_har:not(:last-child) {
  border-bottom: 0.5px solid var(--border-color);
}

.short-information__characteristic-title {
  display: grid;
  align-content: center;
  height: 100%;
}

.short-information__characteristic-items {
  word-break: break-all;
  padding: 8px 11.5px;
}

.short-information__characteristic-table {
  padding: 8px 20px;
}

.center_block {
  gap: 15px;
}
</style>
