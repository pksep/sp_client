<template>
  <ModalRight
    class="short-information__modal"
    :data-testid="props.dataTestid"
    :open="props.open"
    @unmount-close="closeModal"
  >
    <template #default>
      <ModalLoader v-if="state.loader" data-testid="ModalCbed-Loader" />
      <section
        v-else-if="state.selectedCbEd"
        class="short-information"
        :data-testid="`${props.dataTestid}-Section`"
      >
        <h3
          class="short-information__headings"
          :data-testid="`${props.dataTestid}-Section-Title`"
        >
          Краткая информация о Cборочной единице
        </h3>
        <div
          class="short-information__information"
          :data-testid="`${props.dataTestid}-Section-Information`"
        >
          <span
            class="short-information__information-title"
            :data-testid="`${props.dataTestid}-Information-Title`"
            >Наименование:
          </span>
          <div
            class="short-information__information-text"
            :data-testid="`${props.dataTestid}-Information-Name`"
          >
            <span :data-testid="`${props.dataTestid}-Name-Title`">{{
              state.selectedCbEd.name
            }}</span>
            <YTooltip
              hint="Копировать"
              position="top-right"
              size="small"
              type="black"
              :data-testid="`${props.dataTestid}-Name-CopyIconTooltip`"
            >
              <YCopyIcon
                :content="state.selectedCbEd.name"
                :data-testid="`${props.dataTestid}-Name-CopyIcon`"
              />
            </YTooltip>
          </div>
        </div>

        <div
          class="short-information__information"
          :data-testid="`${props.dataTestid}-Information-Designation`"
        >
          <span
            class="short-information__information-title"
            :data-testid="`${props.dataTestid}-Designation-Title`"
          >
            Обозначение:
          </span>

          <div
            class="short-information__information-text"
            :data-testid="`${props.dataTestid}-Designation-Text`"
          >
            <span> {{ state.selectedCbEd.designation }}</span>

            <YTooltip
              hint="Копировать"
              position="top-right"
              size="small"
              type="black"
              :data-testid="`${props.dataTestid}-Designation-CopyIconTooltip`"
            >
              <YCopyIcon
                :content="state.selectedCbEd.designation"
                :data-testid="`${props.dataTestid}-Designation-CopyIcon`"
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
              v-model="state.selectedCbEd.discontinued"
              color="red"
              disabled
            />
          </div>
        </div>

        <h4
          class="short-information__category-title short-information__media"
          :data-testid="`${props.dataTestid}-MediaTitle`"
        >
          Медиа файлы
        </h4>

        <div class="short-information__btns">
          <YButton
            v-if="state.selectedCbEd"
            type="outline"
            :data-testid="`${props.dataTestid}-FullInfoButton`"
            @click="openInNewTabHandle"
          >
            Полная информация
          </YButton>

          <YButton
            v-if="state.selectedCbEd?.techProcesses"
            type="outline"
            :data-testid="`${props.dataTestid}-TechProcessButton`"
            @click="showTechProcess"
          >
            Технологический процесс ({{ countOperation }})
          </YButton>

          <YButton
            v-else
            type="outline"
            :data-testid="`${props.dataTestid}-AddTechProcessButton`"
            @click="createTechProcess"
          >
            Технологический процесс
          </YButton>

          <YButton
            class="short-information__btns-icon"
            type="outline"
            disabled
            @click="openDrafts"
          >
            <YIcon name="external-link" />
          </YButton>
        </div>

        <MediaSlider
          ref="mediaSliderRef"
          class="short-information__slider"
          :data="state.selectedCbEd.documents || []"
          :data-testid="`${props.dataTestid}-MediaSlider`"
        />

        <TableDocument
          :key="state.selectedCbEd.id"
          class="short-information__document"
          :change-slide="changeSlide"
          :data-testid="`${props.dataTestid}-TableDocument`"
          :documents="state.selectedCbEd.documents"
        />

        <Specification
          :key="state.selectedCbEd.id"
          class="short-information__specification"
          title="Спецификация"
          disabled
          :data-testid="`${props.dataTestid}-Specification`"
          :is-short-information="true"
          :izd="state.selectedCbEd"
          :table-specification="state.tableSpecification"
          :type="ActionEntityTypes.cbed"
        />

        <div
          class="short-information__category"
          :data-testid="`${props.dataTestid}-Category`"
        >
          <h4
            class="short-information__category-title"
            :data-testid="`${props.dataTestid}-CategoryCharactestic-Title`"
          >
            Характеристики
          </h4>
          <div
            class="short-information__characteristic-border"
            :data-testid="`${props.dataTestid}-CategoryCharactestic-Border`"
          >
            <div
              class="short-information__characteristic-scoped short-information__characteristic_har"
              :data-testid="`${props.dataTestid}-Characteristic-Table`"
            >
              <span
                class="short-information__characteristic-title short-information__characteristic-title__blue"
                :data-testid="`${props.dataTestid}-CharacteristicTable-Title`"
              >
              </span>
              <span
                class="short-information__characteristic-title short-information__characteristic-title__blue"
                :data-testid="`${props.dataTestid}-CharacteristicTable-Title`"
              >
                ЕИ
              </span>
              <span
                class="short-information__characteristic-title short-information__characteristic-title__blue"
                :data-testid="`${props.dataTestid}-CharacteristicTable-Items`"
                >Значение
              </span>
            </div>
            <div
              v-for="har in state.selectedCbEd.characteristic"
              :key="har"
              class="short-information__characteristic-scoped short-information__characteristic_har"
              :data-testid="`${props.dataTestid}-Characteristic-Table`"
            >
              <span
                class="short-information__characteristic-title short-information__characteristic-title__blue"
                :data-testid="`${props.dataTestid}-CharacteristicTable-Title`"
              >
                {{ har?.name }}
              </span>
              <span
                class="short-information__characteristic-title"
                :data-testid="`${props.dataTestid}-CharacteristicTable-Title`"
              >
                {{ har.ez }}
              </span>
              <span
                class="short-information__characteristic-items short-information__characteristic-title"
                :data-testid="`${props.dataTestid}-CharacteristicTable-Items`"
                >{{ har?.znach }}
              </span>
            </div>
            <div
              class="short-information__characteristic-scoped short-information__characteristic_har"
              :data-testid="`${props.dataTestid}-Characteristic-Table`"
            >
              <span
                class="short-information__characteristic-title short-information__characteristic-title__blue"
                :data-testid="`${props.dataTestid}-CharacteristicTable-Title`"
              >
                Общее время на металлообработку
              </span>
              <span
                class="short-information__characteristic-title"
                :data-testid="`${props.dataTestid}-CharacteristicTable-Title`"
              >
                ч
              </span>
              <span
                class="short-information__characteristic-items short-information__characteristic-title"
                :data-testid="`${props.dataTestid}-CharacteristicTable-Items`"
                >{{
                  calculateProducitonTime(
                    state.selectedCbEd.production_time_metalloworking
                  )
                }}
              </span>
            </div>
            <div
              class="short-information__characteristic-scoped short-information__characteristic_har"
              :data-testid="`${props.dataTestid}-Characteristic-Table`"
            >
              <span
                class="short-information__characteristic-title short-information__characteristic-title__blue"
                :data-testid="`${props.dataTestid}-CharacteristicTable-Title`"
              >
                Общее время на сборку
              </span>
              <span
                class="short-information__characteristic-title"
                :data-testid="`${props.dataTestid}-CharacteristicTable-Title`"
              >
                ч
              </span>
              <span
                class="short-information__characteristic-items short-information__characteristic-title"
                :data-testid="`${props.dataTestid}-CharacteristicTable-Items`"
              >
                {{
                  calculateProducitonTime(
                    state.selectedCbEd.production_time_assemble
                  )
                }}
              </span>
            </div>
            <div
              class="short-information__characteristic-scoped short-information__characteristic_har"
              :data-testid="`${props.dataTestid}-Characteristic-Table`"
            >
              <span
                class="short-information__characteristic-title short-information__characteristic-title__blue"
                :data-testid="`${props.dataTestid}-CharacteristicTable-Title`"
              >
                Общая трудоемкость
              </span>
              <span
                class="short-information__characteristic-title"
                :data-testid="`${props.dataTestid}-CharacteristicTable-Title`"
              >
                ч
              </span>
              <span
                class="short-information__characteristic-items short-information__characteristic-title"
                :data-testid="`${props.dataTestid}-CharacteristicTable-Items`"
                >{{
                  Number(
                    calculateProducitonTime(
                      state.selectedCbEd.production_time_metalloworking
                    ) +
                      calculateProducitonTime(
                        state.selectedCbEd.production_time_assemble
                      )
                  ).toFixed(2)
                }}
              </span>
            </div>
          </div>
        </div>
        <div
          v-if="state.selectedCbEd.parametrs"
          class="short-information__category"
          :data-testid="`${props.dataTestid}-Parameters-Category`"
        >
          <h4
            class="short-information__category-title"
            :data-testid="`${props.dataTestid}-Parameters-Title`"
          >
            Параметры
          </h4>
          <div
            class="short-information__characteristic-border"
            :data-testid="`${props.dataTestid}-Parameters-Border`"
          >
            <div
              v-for="par in state.selectedCbEd.parametrs"
              :key="par"
              class="short-information__characteristic"
              :data-testid="`${props.dataTestid}-Parameters-Table`"
            >
              <span
                class="short-information__characteristic-title"
                :data-testid="`${props.dataTestid}-ParametersTable-Title`"
                >{{ par?.name }} ({{ par?.ez }})
              </span>
              <span
                class="short-information__characteristic-items"
                :data-testid="`${props.dataTestid}-ParametersTable-Items`"
                >{{ par?.znach }}
              </span>
            </div>
          </div>
        </div>
        <div
          class="short-information__category"
          :data-testid="`${props.dataTestid}-Description-Category`"
        >
          <h4
            class="short-information__category-title"
            :data-testid="`${props.dataTestid}-DescriptionCategory-Title`"
          >
            Описание / Примечание
          </h4>
          <YTextarea
            v-model="state.selectedCbEd.description"
            maxlength="250"
            placeholder="Отсутствует"
            title="Описание"
            readonly
            :data-testid="`${props.dataTestid}-DescriptionTextarea`"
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
            :data-testid="`${props.dataTestid}-CostButton`"
          >
            Себестоимость
          </YButton>

          <YButton
            class="short-information__btn-last w-full"
            size="small"
            type="outline"
            :data-testid="`${props.dataTestid}-HistoryButton`"
            @click="state.historyShow = true"
          >
            История изменений
          </YButton>

          <YButton
            class="short-information__btn-last w-full"
            size="small"
            type="outline"
            :data-testid="`${props.dataTestid}-HistoryButton`"
            @click="handleClickOnComplectation"
          >
            Комплектация
          </YButton>
        </div>
      </section>

      <ModalTechProcess
        data-testid="`ModalCbed-ModalTechProcess${state.selectedCbEd?.id}`"
        :documents="state.selectedCbEd?.documents"
        :entity-id="state.selectedCbEd?.id"
        :entity-type="IzdType.cbed"
        :open="state.isShowTechProcessModal"
        :tech-process-id="state.selectedCbEd?.techProcesses?.id"
        @close="unmountCloseModal"
        @unmount="unmountTechProcess"
      />

      <ModalHistoryAction
        v-if="!!state.selectedCbEd"
        :data-testid="`${props.dataTestid}-ModalHistoryAction`"
        :entity-id="state.selectedCbEd.id"
        :name="state.historyActionName"
        :open="state.historyShow"
        :type="ActionEntityTypes.cbed"
        @close="state.historyShow = false"
      />

      <ModalAddWaybill
        type-open="change"
        :cbed-id="props.id"
        :open="state.isShowWaybillModal"
        @close="unmountCloseModal"
      />
    </template>

    <template #bottom>
      <div class="short-information__buttons">
        <YButton
          class="short-information__button"
          type="outline"
          @click="closeModal"
        >
          Закрыть
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /product/edit/false/17 Обновление Изделия
 * [DiscoveryConditions]:
 * Кликнул на столбец "Наименование на ячейку с именем сборочной единицы"
 */

import { isEmpty, random } from 'lodash';
import MediaSlider from '@/components/FileBase/MediaSlider';
import TableDocument from '@/components/FileBase/TableDocument';
import ModalTechProcess from '@/components/BaseDetal/ModalTechProcess.vue';
import Specification from '@/components/Specification/Specification.vue';
import { useSpecificationItems } from '@/extensions/items/table-specification-items';
import { reactive, ref, watchEffect, watch, computed } from 'vue';
import { useCbedStore } from '@/stores/cbed';
import {
  ActionEntityTypes,
  IzdType,
  ModuleInclude,
  openInNewTab,
  ProductionTimeType,
  OperationTime
} from '@pksep/zod-shared';
import { IModalCbedProps } from '@/components/CbEd/interfaces/interfaces';
import Accessory from '@/components/Accessory/Accessory';
import { checkIsArrayExist } from '@/utils';
import ModalLoader from '@/UI/ModalLoader.vue';
import { useRouter } from 'vue-router';
import ModalHistoryAction from '../Editor/ModalHistoryAction.vue';
import ModalRight from '@/UI/ModalRight.vue';
import ModalAddWaybill from '@/components/Sclad/Complect/ModalAddWaybill.vue';

const cbedStore = useCbedStore();
const router = useRouter();

const emits = defineEmits(['unmount']);
const props = withDefaults(defineProps<IModalCbedProps>(), {});

const state = reactive({
  loader: false,
  inputs: '',
  showProviders: false,
  keyProvidersModal: random(1, 999),
  selectedCbEd: null,
  getAccessoryFields: null,
  isShowWaybillModal: false,

  materialList: [],
  listPokDet: [],
  listDetal: [],
  listCbed: [],

  isShowTechProcessModal: false,
  tableSpecification: [],
  historyShow: false,
  historyActionName: computed(() => [
    {
      key: 'Тип обьекта:',
      value: 'Сборочная единица'
    }
  ])
});

const countOperation = computed(
  () => state.selectedCbEd?.techProcesses?.operations?.length || 0
);

const mediaSliderRef = ref(null);

/**
 * Закрывает вложенные модальные окна
 */
const unmountCloseModal = (): void => {
  state.isShowWaybillModal = false;
  state.isShowTechProcessModal = false;
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      if (!props.id) closeModal();
      await updateCbedForModal();
    }
  }
);

watchEffect(() => {
  if (!state.selectedCbEd) return;
  const { cbed, products } = state.selectedCbEd;
  state.getAccessoryFields = { cbeds: cbed, products };
});

watchEffect(() => {
  state.tableSpecification = useSpecificationItems({
    entity: {
      cbed: state.listCbed,
      detal: state.listDetal,
      pokDet: state.listPokDet,
      material: state.materialList
    }
  });
});

const handleClickOnComplectation = (): void => {
  state.isShowWaybillModal = true;
};

const openInNewTabHandle = () => {
  const route = router.resolve({
    name: 'cbed-edit',
    params: {
      copy: 'false',
      id: state.selectedCbEd.id
    }
  });
  openInNewTab(route.fullPath);
};
const unmountTechProcess = tp => {
  if (!tp?.id) return false;

  state.selectedCbEd.techProcesses = tp;
  state.selectedCbEd.techProcesses.operations = tp.opers;
};

const createTechProcess = () => {
  state.isShowTechProcessModal = true;
  state.techProcessKey = random(1, 999);
};

const showTechProcess = () => {
  state.isShowTechProcessModal = true;
  state.techProcessKey = random(1, 999);
};

const calculateProducitonTime = (operationTime: ProductionTimeType): number => {
  if (!operationTime) return 0;
  const productionTime = new OperationTime(operationTime);
  return Number((productionTime.count / 60).toFixed(2));
};

const openDrafts = async () => {
  state.loader = true;
  const result = await cbedStore.openDraftsCbed(state.selectedCbEd.id);
  if (result) {
    window.open(`http://localhost:8082/draft/${result}`);
  }
  state.loader = false;
};

const closeModal = (): void => {
  emits('unmount');
};

const updateCbedForModal = async (): Promise<void> => {
  state.loader = true;
  state.selectedCbEd = await cbedStore.getOneCbEdById({
    id: props.id,
    modelsInclude: [
      ModuleInclude.detal,
      ModuleInclude.product,
      ModuleInclude.document
    ]
  });
  const { techProcesses } = await cbedStore.getOneCbedTechProcess(props.id);
  if (techProcesses) state.selectedCbEd.techProcesses = techProcesses;

  state.loader = false;
  if (isEmpty(state.selectedCbEd)) return closeModal();

  if (state.selectedCbEd.materialList)
    state.materialList = state.selectedCbEd.materialList;
  if (state.selectedCbEd.listPokDet)
    state.listPokDet = state.selectedCbEd.listPokDet;
  if (state.selectedCbEd.listDetal)
    state.listDetal = state.selectedCbEd.listDetal;
  if (state.selectedCbEd.listCbed) state.listCbed = state.selectedCbEd.listCbed;
};

const changeSlide = (id: number): void => {
  mediaSliderRef.value.changeSlide(id);
};
</script>

<style scoped>
@import url('@/assets/style/short-information.css');

.short-information__characteristic_har:last-child {
  border-bottom: 0;
}

.short-information__characteristic-scoped {
  display: flex;
  align-items: center;
  height: 40px;
}

.short-information__characteristic-title__blue {
  background: var(--primary-hover-light-color);
  width: 100%;
  height: 100%;
  display: flex;
  font-weight: bold;
  align-items: center;
  justify-content: center;
}

.short-information__characteristic-title {
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 14px;
  height: 100%;
  color: #1d2433;
  text-align: center;
  border-left: 0.5px solid var(--border-color);
  border-bottom: 0.5px solid var(--border-color);
}

.short-information__characteristic-title:first-child {
  border-left: 0.5px solid transparent;
}

.short-information__characteristic-scoped > *:first-child {
  flex: 1 1 40%;
}

.short-information__characteristic-scoped > *:nth-child(2) {
  flex: 1 1 40%;
}

.short-information__characteristic-scoped > *:last-child {
  flex: 1 1 40%;
}

.short-information__characteristic-scoped:last-child > * {
  border-bottom: 0.5px solid transparent;
}

.center_block {
  gap: 15px;
}
</style>
