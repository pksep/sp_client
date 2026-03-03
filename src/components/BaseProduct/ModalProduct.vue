<template>
  <ModalRight
    class="short-information__modal"
    :data-testid="props.dataTestid"
    :open="props.open"
    @unmount-close="closeModal"
  >
    <template #default>
      <div class="short-information__content">
        <ModalLoader
          v-if="state.loader"
          class="short-information__loader"
          data-testid="ModalProduct-Loader"
        />
        <section
          v-else-if="state.selectedProduct"
          class="short-information"
          :data-testid="`${props.dataTestid}-Section`"
        >
          <h3
            class="short-information__headings"
            :data-testid="`${props.dataTestid}-Section-Title`"
          >
            Краткая информация об изделии
          </h3>
          <div
            class="short-information__information"
            :data-testid="`${props.dataTestid}-Information-Title`"
          >
            <span
              class="short-information__information-title"
              :data-testid="`${props.dataTestid}-Information-Name`"
              >Наименование:
            </span>
            <div
              class="short-information__information-text"
              :data-testid="`${props.dataTestid}-Information-Copy`"
            >
              <span
                :data-testid="`${props.dataTestid}-Information-CopyTitle`"
                >{{ state.selectedProduct.name }}</span
              >
              <YTooltip
                hint="Копировать"
                position="top-right"
                size="small"
                type="black"
                :data-testid="`${props.dataTestid}-Name-CopyIconTooltip`"
              >
                <YCopyIcon
                  :content="state.selectedProduct.name"
                  :data-testid="`${props.dataTestid}-Name-CopyIcon`"
                />
              </YTooltip>
            </div>
          </div>
          <div
            class="short-information__information"
            :data-testid="`${props.dataTestid}-Information-Articl`"
          >
            <span
              class="short-information__information-title"
              :data-testid="`${props.dataTestid}-Articl-Title`"
              >Артикул:
            </span>
            <div
              class="short-information__information-text"
              :data-testid="`${props.dataTestid}-ArticlInformationText-Title`"
            >
              <span :data-testid="`${props.dataTestid}-Articl-Title`">{{
                state.selectedProduct.articl
              }}</span>
              <YTooltip
                hint="Копировать"
                position="top-right"
                size="small"
                type="black"
                :data-testid="`${props.dataTestid}-Articl-CopyIconTooltip`"
              >
                <YCopyIcon
                  :content="state.selectedProduct.articl"
                  :data-testid="`${props.dataTestid}-Articl-CopyIcon`"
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
                v-model="state.selectedProduct.discontinued"
                color="red"
                disabled
              />
            </div>
          </div>

          <h4
            class="short-information__category-title short-information__media"
            :data-testid="`${props.dataTestid}-MediaSlider-Information`"
          >
            Медиа файлы
          </h4>

          <div
            class="short-information__btns"
            :data-testid="`${props.dataTestid}-FullInfoButton`"
          >
            <YButton
              v-if="state.selectedProduct"
              type="outline"
              :data-testid="`${props.dataTestid}-FullInfoButton-OpenInNewTableHandle`"
              @click="openInNewTabHandle"
            >
              Полная информация
            </YButton>

            <YButton
              v-if="state.selectedProduct?.techProcesses"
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
              :data-testid="`${props.dataTestid}-ExternalLinkButton`"
            >
              <YIcon name="external-link" />
            </YButton>
          </div>

          <MediaSlider
            ref="mediaSliderRef"
            class="short-information__slider"
            :data="state.selectedProduct.documents || []"
            :data-testid="`${props.dataTestid}-MediaSlider`"
          />

          <TableDocument
            class="short-information__document"
            :change-slide="changeSlide"
            :data-testid="`${props.dataTestid}-TableDocument`"
            :documents="state.selectedProduct.documents"
          />

          <Specification
            :key="state.selectedProduct.id"
            class="short-information__specification"
            title="Спецификация"
            disabled
            :data-testid="`${props.dataTestid}-Specification`"
            :is-short-information="true"
            :izd="state.selectedProduct"
            :table-specification="state.tableSpecification"
            :type="ActionEntityTypes.product"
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
                  class="short-information__characteristic-items short-information__characteristic-title__blue"
                  :data-testid="`${props.dataTestid}-CharacteristicTable-Items`"
                  >Значение
                </span>
              </div>
              <div
                v-for="har in state.selectedProduct.characteristic"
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
                      state.selectedProduct.production_time_metalloworking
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
                      state.selectedProduct.production_time_assemble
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
                        state.selectedProduct.production_time_metalloworking
                      ) +
                        calculateProducitonTime(
                          state.selectedProduct.production_time_assemble
                        )
                    ).toFixed(2)
                  }}
                </span>
              </div>
            </div>
          </div>
          <div
            v-if="state.selectedProduct.parametrs"
            class="short-information__category"
            :data-testid="`${props.dataTestid}-Category-Parameters`"
          >
            <h4
              class="short-information__category-title"
              :data-testid="`${props.dataTestid}-CategoryParameters-Title`"
            >
              Параметры
            </h4>
            <div
              class="short-information__characteristic-border"
              :data-testid="`${props.dataTestid}-CategoryParameters-Title`"
            >
              <div
                v-for="par in state.selectedProduct.parametrs"
                :key="par"
                class="short-information__characteristic"
                :data-testid="`${props.dataTestid}-CategoryParameters-Table`"
              >
                <span
                  class="short-information__characteristic-title"
                  :data-testid="`${props.dataTestid}-CategoryTable-Title`"
                  >{{ par?.name }}
                </span>
                <span
                  class="short-information__characteristic-items"
                  :data-testid="`${props.dataTestid}-CategoryTable-Items`"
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
              :data-testid="`${props.dataTestid}-Description-Title`"
            >
              Описание / Примечание
            </h4>
            <YTextarea
              v-model="state.selectedProduct.description"
              maxlength="250"
              placeholder="Отсутствует"
              title="Описание"
              readonly
              :data-testid="`${props.dataTestid}-DescriptionTextarea`"
            />
          </div>

          <div class="center_block">
            <YButton
              class="short-information__btn-last w-full"
              size="small"
              type="outline"
              disabled
              :data-testid="`${props.dataTestid}-CostButton`"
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
      </div>

      <ModalTechProcess
        :data-testid="`ModalProduct-ModalTechProcess${state.selectedProduct?.id}`"
        :documents="state.selectedProduct?.documents"
        :entity-id="state.selectedProduct?.id"
        :entity-type="IzdType.product"
        :open="state.isShowTechProcessModal"
        :tech-process-id="state.selectedProduct?.techProcesses?.id"
        @close="unmountCloseModal"
        @unmount="unmountTechProcess"
      />
      <ModalHistoryAction
        v-if="!!state.selectedProduct"
        :data-testid="`${props.dataTestid}-ModalHistoryAction`"
        :entity-id="state.selectedProduct.id"
        :name="state.historyActionName"
        :open="state.historyShow"
        :type="ActionEntityTypes.product"
        @close="state.historyShow = false"
      />

      <ModalAddWaybill
        type-open="change"
        :open="state.isShowWaybillModal"
        :product-id="props.id"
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
 * /assembly Сборка
 * [DiscoveryConditions]:
 * Кликнул на ячейку с товаром в колонке сборок с типом Изд.
 */

import { random } from 'lodash';
import MediaSlider from '@/components/FileBase/MediaSlider';
import TableDocument from '@/components/FileBase/TableDocument';
import ModalTechProcess from '@/components/BaseDetal/ModalTechProcess.vue';
import Specification from '@/components/Specification/Specification.vue';
import ModalLoader from '@/UI/ModalLoader.vue';
import { useSpecificationItems } from '@/extensions/items/table-specification-items';
import { reactive, ref, watchEffect, watch, computed } from 'vue';
import { useProductStore } from '@/stores/product';
import {
  ActionEntityTypes,
  IzdType,
  ModuleInclude,
  openInNewTab,
  OperationTime,
  ProductionTimeType
} from '@pksep/zod-shared';

import { IModalProductProps } from '@/components/BaseProduct/interfaces/interfaces';
import { useRouter } from 'vue-router';
import ModalHistoryAction from '../Editor/ModalHistoryAction.vue';
import ModalRight from '@/UI/ModalRight.vue';
import ModalAddWaybill from '@/components/Sclad/Complect/ModalAddWaybill.vue';

const productStore = useProductStore();
const router = useRouter();

const emits = defineEmits(['unmount']);
const props = withDefaults(defineProps<IModalProductProps>(), {
  dataTestid: 'ModalProduct'
});

const state = reactive({
  inputs: '',
  loader: false,
  showProviders: false,
  keyProvidersModal: random(1, 999),
  selectedProduct: null,
  nodeModalActive: false,
  keyNodeModal: random(1, 999),
  isShowWaybillModal: false,

  materialList: [],
  listPokDet: [],
  listDetal: [],
  listCbed: [],
  tableSpecification: [],

  isShowTechProcessModal: false,
  techProcessID: null,
  historyShow: false,
  historyActionName: computed(() => [
    {
      key: 'Тип обьекта:',
      value: 'Продукт'
    }
  ])
});

const countOperation = computed(() => {
  return state.selectedProduct?.techProcesses?.operations?.length || 0;
});

const mediaSliderRef = ref(null);

/**
 * Закрывает вложенные модальные окна
 */
const unmountCloseModal = (): void => {
  state.isShowWaybillModal = false;
  state.isShowTechProcessModal = false;
};

const unmountTechProcess = tp => {
  if (!tp?.id) return false;

  state.selectedProduct.techProcesses = tp;
  state.selectedProduct.techProcesses.operations = tp.opers;
};

const handleClickOnComplectation = (): void => {
  state.isShowWaybillModal = true;
};

const openInNewTabHandle = () => {
  const route = router.resolve({
    name: 'product-edit',
    params: {
      copy: 'false',
      id: state.selectedProduct.id
    }
  });
  openInNewTab(route.fullPath);
};

const calculateProducitonTime = (operationTime: ProductionTimeType): number => {
  if (!operationTime) return 0;

  const productionTime = new OperationTime(operationTime);

  return Number((productionTime.count / 60).toFixed(2));
};

const createTechProcess = () => {
  state.isShowTechProcessModal = true;
};

const showTechProcess = () => {
  state.isShowTechProcessModal = true;
};

const closeModal = (): void => {
  emits('unmount');
};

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

const updateProductForModal = async (): Promise<void> => {
  state.loader = true;
  state.selectedProduct = await productStore.getAllProductById({
    id: props.id,
    modelsInclude: [ModuleInclude.document]
  });

  const { techProcesses } = await productStore.getOneProductTechProcess(
    props.id
  );
  if (techProcesses) {
    state.selectedProduct.techProcesses = techProcesses;
  }

  if (state.selectedProduct.materialList)
    state.materialList = state.selectedProduct.materialList;
  if (state.selectedProduct.listPokDet)
    state.listPokDet = state.selectedProduct.listPokDet;
  if (state.selectedProduct.listDetal)
    state.listDetal = state.selectedProduct.listDetal;
  if (state.selectedProduct.listCbed)
    state.listCbed = state.selectedProduct.listCbed;
  state.loader = false;
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      if (!props.id) {
        closeModal();
      }

      await updateProductForModal();
    }
  }
);

const changeSlide = (id: number): void => {
  mediaSliderRef.value.changeSlide(id);
};
</script>

<style scoped>
@import url('@/assets/style/short-information.css');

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
  hyphens: auto;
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

.short-information__content:has(.short-information__loader) {
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}

:deep(.modal-right__main) {
  height: 100%;
}
</style>
