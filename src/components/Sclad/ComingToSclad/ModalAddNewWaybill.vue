<template>
  <WaybillTemplateModal
    v-bind="props"
    height="auto"
    width="1255px"
    is-edit
    :description="state.description"
    :documents="state.documents"
    :loader="state.loader"
    @unmount-close="unmountClose"
    @unmount-description="unmountDescription"
    @unmount-documents="unmountDocuments"
    @unmount-end-animation="unmountEndAnimation"
    @unmount-unmounted="unmountUnmounted"
  >
    <template #default>
      <div
        class="modal-add-new-waybill__main"
        :data-testid="`${dataTestid}-Main`"
      >
        <p
          v-if="!isProvider"
          class="modal-add-new-waybill__provider-label"
          :data-testid="`${dataTestid}-Main-ProviderLabel`"
        >
          <span
            class="modal-add-new-waybill__provider-title"
            :data-testid="`${dataTestid}-Main-ProviderLabel-ProviderTitle`"
          >
            Поставщик:
          </span>

          <span
            class="modal-add-new-waybill__provider"
            :data-testid="`${dataTestid}-Main-ProviderLabel-Provider`"
          >
            {{ props.type }}
          </span>
        </p>

        <FilterSelect
          v-else
          class="modal-add-new-waybill__provider-filter"
          default-value="Не выбрано"
          title="Поставщик:"
          :data-testid="`${dataTestid}-Main-ProviderFilter`"
          :is-open-modal="state.isShowProvidersModal"
          :selected-label="stateProvider.selectedProvider?.name"
          @clear="unmountClearProvider"
          @click="state.isShowProvidersModal = true"
        />

        <div
          class="modal-add-new-waybill__table-wrapper"
          :data-testid="`${dataTestid}-Main-TableWrapper`"
        >
          <ContrastBlock
            class="modal-add-new-waybill__block"
            :data-testid="`${dataTestid}-Main-TableWrapper-ContrastBlock`"
          >
            <div
              class="modal-add-new-waybill__block-title"
              :data-testid="`${dataTestid}-Main-TableWrapper-ContrastBlock-BlockTitle`"
            >
              Потенциальные от {{ props.type }}
            </div>

            <div
              v-if="props.type === WaybilTypeComingEnums.metal"
              class="modal-add-new-waybill__available"
              :data-testid="`${dataTestid}-Main-TableWrapper-ContrastBlock-Available`"
            >
              <Chip
                v-model="stateMetalloworking.filters"
                name="available"
                type="radio"
                value="all"
                :data-testid="`${dataTestid}-Main-TableWrapper-ContrastBlock-Available-All`"
              >
                Все
              </Chip>

              <Chip
                v-model="stateMetalloworking.filters"
                name="available"
                type="radio"
                value="available"
                :data-testid="`${dataTestid}-Main-TableWrapper-ContrastBlock-Available-Available`"
              >
                Доступные на приход
              </Chip>
            </div>

            <div
              v-if="props.type === WaybilTypeComingEnums.cbed"
              class="modal-add-new-waybill__available"
              :data-testid="`${dataTestid}-Main-TableWrapper-ContrastBlock-Available`"
            >
              <Chip
                v-model="stateAssemble.filters"
                name="available"
                type="radio"
                value="all"
                :data-testid="`${dataTestid}-Main-TableWrapper-ContrastBlock-Available-All`"
              >
                Все
              </Chip>

              <Chip
                v-model="stateAssemble.filters"
                name="available"
                type="radio"
                value="available"
                :data-testid="`${dataTestid}-Main-TableWrapper-ContrastBlock-Available-Available`"
              >
                Доступные на приход
              </Chip>
            </div>

            <ComingTable
              v-if="props.type !== WaybilTypeComingEnums.provider"
              class="modal-add-new-waybill__table"
              :comings="state.allComing"
              :data-testid="`${dataTestid}-Main-TableWrapper-ContrastBlock-Table`"
              :hide-ids="choosedIdsComing"
              :type="props.type"
              @unmount-scroll="callPagination"
              @unmount-search="unmountSearch"
              @unmount-select="unmountSelectComing"
              @unmount-select-kits="unmountSelecteKits"
            />

            <template v-else>
              <YSwitch
                class="modal-add-new-waybill__switch"
                :data-testid="`${dataTestid}-Main-TableWrapper-ContrastBlock-Switch`"
                :items="switchTypeEntityItems"
                @change="unmountSwitchTypeEntity"
              />

              <YSwitch
                class="modal-add-new-waybill__switch"
                :data-testid="`${dataTestid}-Main-TableWrapper-ContrastBlock-Switch`"
                :items="switchTypeDirectionItems"
                @change="unmountSwitchTypeDirection"
              />

              <ComingProviderTable
                class="modal-add-new-waybill__table"
                :data-testid="`${dataTestid}-Main-TableWrapper-ContrastBlock-Table`"
                :hide-ids="choosedIdsProviderItems"
                :items="state.allProviderItems"
                :provider="stateProvider?.selectedProvider?.id"
                @unmount-scroll="callPagination"
                @unmount-search="unmountSearch"
                @unmount-select="unmountSelectProbiveComing"
              />
            </template>
          </ContrastBlock>

          <div class="modal-add-new-waybill__actions-buttons">
            <YButton
              v-if="isProvider"
              class="modal-add-new-waybill__button"
              size="small"
              :data-testid="`${dataTestid}-Main-TableWrapper-ContrastBlock-Button-AddedFromBase`"
              @click="handleAddedFromBase"
            >
              <template #left-icon>
                <YIcon
                  class="modal-add-new-waybill__icon"
                  height="16"
                  name="plus16"
                  width="16"
                  :data-testid="`${dataTestid}-Main-TableWrapper-ContrastBlock-Button-AddedFromBase-Icon`"
                />
              </template>

              <template #default> Добавить из базы </template>
            </YButton>

            <YButton
              class="modal-add-new-waybill__button"
              size="small"
              :data-testid="`${dataTestid}-Main-TableWrapper-ContrastBlock-Button-Add`"
              :disabled="!isDisabled"
              @click="handleChoseComings"
            >
              <template #left-icon>
                <YIcon
                  class="modal-add-new-waybill__icon"
                  height="16"
                  name="plus16"
                  width="16"
                  :data-testid="`${dataTestid}-Main-TableWrapper-ContrastBlock-Button-Add-Icon`"
                />
              </template>

              <template #default> Добавить </template>
            </YButton>
          </div>
        </div>

        <div
          v-if="isExitsChoosedItems"
          class="modal-add-new-waybill__block"
          :data-testid="`${dataTestid}-Main-TableWrapper-Block`"
        >
          <div
            class="modal-add-new-waybill__block-title"
            :data-testid="`${dataTestid}-Main-TableWrapper-Block-Title`"
          >
            Выбранные позиции
          </div>

          <ComingSelectedTable
            v-if="!isProvider"
            class="modal-add-new-waybill__selected-table"
            :comings="state.choosedComing"
            :data-testid="`${dataTestid}-Main-TableWrapper-Block-SelectedTable`"
            :type="props.type"
            @unmount-delete="unmountDeleteChoosed"
            @unmount-select-kits="unmountSelecteKits"
          />

          <ComingProviderSelectedTable
            v-else
            :comings="state.choosedProviderComing"
            :data-testid="`${dataTestid}-Main-TableWrapper-Block-SelectedTable`"
            @unmount-delete="unmountDeleteChoosed"
          />
        </div>
      </div>
    </template>

    <template #bottom>
      <div
        class="modal-add-new-waybill__buttons"
        :data-testid="`${dataTestid}-Buttons`"
      >
        <YButton
          class="modal-add-new-waybill__button"
          type="outline"
          autofocus
          :data-testid="`${dataTestid}-Buttons-Cancel`"
          @click="unmountClose"
        >
          Отменить
        </YButton>

        <YButton
          class="modal-add-new-waybill__button"
          :data-testid="`${dataTestid}-Buttons-Create`"
          :disabled="!hasAccess || !isExitsChoosedItems"
          @click="handleCreateWaybill"
        >
          Создать
        </YButton>
      </div>

      <ModalKitsList
        :assembly-id="state.selectedAssembleId"
        :data-testid="`${dataTestid}-KitsList`"
        :kits="state.assembleKits[state.selectedAssembleId]"
        :max-create-quantity="state.selectedMaxCreateKol"
        :open="state.isShowKitsAssembled"
        @unmount-close="unmountCloseModal"
        @unmount-save="unmountSaveKits"
      />

      <ModalListBuyer
        v-if="state.isShowProvidersModal"
        :data-testid="`${dataTestid}-ModalListBuyer`"
        :default-buyer="stateProvider.selectedProvider"
        :type-company="EnumCompanyType.provider"
        @change="unmountChangeProvider"
        @unmount="unmountCloseModal"
      />

      <ModalAttachmentCompanyEntity
        :list="state.providersList"
        :open="state.isShowAttachmentCompanyEntity"
        @unmount-close="unmountCloseModal"
        @unmount-select="unmountSelectFromBase"
      />
    </template>
  </WaybillTemplateModal>
</template>

<script setup lang="ts">
import ModalListBuyer from '@/components/BaseBuyer/ModalListBuyer.vue';
import { IFilterAttachmentList } from '@/components/Company/interfaces/interface';
import ModalAttachmentCompanyEntity from '@/components/Company/ModalAttachmentCompanyEntity.vue';
import ComingProviderSelectedTable from '@/components/Sclad/ComingToSclad/comingProviderSelectedTable.vue';
import ComingProviderTable from '@/components/Sclad/ComingToSclad/ComingProviderTable.vue';
import ComingSelectedTable from '@/components/Sclad/ComingToSclad/ComingSelectedTable.vue';
import ComingTable from '@/components/Sclad/ComingToSclad/ComingTable.vue';
import useComingAssembleTable from '@/components/Sclad/ComingToSclad/extensions/use-coming-assemble-table';
import useComingMetalloworkingTable from '@/components/Sclad/ComingToSclad/extensions/use-coming-metalloworking-table';
import useComingProviderTable from '@/components/Sclad/ComingToSclad/extensions/use-coming-provider-table';
import {
  IComing,
  IKitAssemble,
  IModalAddNewWaybillEmit,
  IModalAddNewWaybillProps,
  IProviderItem
} from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import ModalKitsList from '@/components/Sclad/ComingToSclad/ModalKitsList.vue';
import WaybillTemplateModal from '@/components/Sclad/ComingToSclad/WaybillTemplateModal.vue';
import { useAuthStore } from '@/stores/auth';
import { useWaybillsStore } from '@/stores/waybills';
import ContrastBlock from '@/UI/Block/ContrastBlock.vue';
import Chip from '@/UI/Chips/Chip.vue';
import FilterSelect from '@/UI/FilterSelect.vue';
import { showMessage } from '@/utils';
import {
  CreateWaybillProductDto,
  EnumCompanyType,
  ModelCompany,
  ModelDocuments,
  PositionItemType,
  WaybilTypeComingEnums
} from '@pksep/zod-shared';
import { computed, reactive, watch } from 'vue';
defineOptions({
  name: 'ModalAddNewWaybill'
});

// Тут потому что ограничена видимость
/**
 * Оборачивает основную функцию в лоадер
 * и назначет элементы в зависимости от типа модального окна
 */
const fetchDecorator = <T extends (...args: any[]) => Promise<any>>(
  calle: T
): ((...args: Parameters<T>) => Promise<ReturnType<T>>) => {
  return async (...args: Parameters<T>) => {
    try {
      state.loader = true;

      // подгружаем данные
      const result = await calle(...args);
      return result;
    } finally {
      switch (props.type) {
        case WaybilTypeComingEnums.metal:
          // получаем форматированные данные
          state.allComing = getMetalloworkingComing(getMetaloworkings.value);
          break;

        case WaybilTypeComingEnums.cbed:
          // получаем форматированные данные
          state.allComing = getAssembleComing(getAssembles.value);

          // если есть старые данные
          if (state.oldComing.length) {
            // заменяем у сборок кол-во на приход, если запрашиваются старые данные, которые были изменены
            state.allComing = state.allComing.map(coming => {
              const oldComing = state.oldComing.find(
                oldComing => oldComing.id === coming.id
              );

              if (oldComing) {
                return {
                  ...coming,
                  countParish: oldComing.countParish
                };
              }

              return coming;
            });
          }
          break;

        /**
         * TODO при реализации бэка заменить моковые данные
         */
        case WaybilTypeComingEnums.provider:
          state.allProviderItems = getMockProvider();
          break;

        default:
          break;
      }
      state.loader = false;
    }
  };
};

/**
 *  Оборачивает функцию очистики данных
 */
const clearDecorator = <T extends () => any>(calle: T) => {
  return () => {
    // если модальное окно сборок, то сохраняем старые данные
    if (props.type === WaybilTypeComingEnums.cbed) {
      state.oldComing = JSON.parse(JSON.stringify(state.allComing));
    }

    return calle();
  };
};

const {
  fetchMetaloworkingComing,
  getMetaloworkings,
  getMetalloworkingComing,
  clearPagination: clearPaginationMetalloworking,
  callPagination: callPaginationMetalloworking,
  state: stateMetalloworking,
  resetFilter: resetMetalloworkinFilter
} = useComingMetalloworkingTable({
  decorators: {
    fetch: fetchDecorator
  },
  isCanWatch: () => props.open
});

const {
  fetchAssembleComing,
  getAssembleComing,
  clearPagination: clearPaginationAssemble,
  callPagination: callPaginationAssemble,
  getAssembles,
  state: stateAssemble,
  resetFilter: resetAssembleFilter,
  getKitsByAssembleId
} = useComingAssembleTable({
  decorators: {
    fetch: fetchDecorator,
    clearPagination: clearDecorator
  },
  isCanWach: () => props.open
});

const {
  state: stateProvider,
  callPagination: callPaginationProvider,
  fetchProviderItemsComing,
  clearPagination: clearPaginationProvider,
  getMockProvider,
  unmountSwitchTypeDirection,
  unmountSwitchTypeEntity,
  switchTypeDirectionItems,
  switchTypeEntityItems,
  resetFilters: resetProviderFilters
} = useComingProviderTable({
  decorators: {
    fetch: fetchDecorator
  }
});

const authStore = useAuthStore();
const waybillStore = useWaybillsStore();

const props = withDefaults(defineProps<IModalAddNewWaybillProps>(), {
  dataTestid: 'ModalAddNewWaybill'
});
const emit = defineEmits<IModalAddNewWaybillEmit>();

// блокировка кнопки добавления, прие отсутствие выбранных значений
const isDisabled = computed<boolean>(
  () =>
    Boolean(state.selectedComing.length) ||
    Boolean(state.selectedProviderComing.length)
);

const isExitsChoosedItems = computed<boolean>(
  () =>
    Boolean(state.choosedComing.length) ||
    Boolean(state.choosedProviderComing.length)
);

const choosedIdsComing = computed<number[]>(() =>
  state.choosedComing.map(coming => coming.id)
);
const choosedIdsProviderItems = computed<number[]>(() =>
  state.choosedProviderComing.map(coming => coming.id)
);

const hasAccess = computed(() =>
  authStore.hasRoleAccess(
    'sclad',
    'changeEverything',
    'receiptsWarehouseForSuppliersAndProduction',
    true
  )
);

const isProvider = computed(
  () => props.type === WaybilTypeComingEnums.provider
);

const state = reactive<{
  description: string;
  documents: ModelDocuments[];
  loader: boolean;
  allComing: IComing[];
  // Старый значения, для сохранения измененых данных
  oldComing: IComing[];
  selectedComing: IComing[];
  choosedComing: IComing[];
  allProviderItems: IProviderItem[];
  selectedProviderComing: IProviderItem[];
  choosedProviderComing: IProviderItem[];
  isSclad: boolean;
  selectedAssembleId: number | null;
  selectedMaxCreateKol: number;
  isShowKitsAssembled: boolean;
  isShowProvidersModal: boolean;
  isShowAttachmentCompanyEntity: boolean;
  providersList: IFilterAttachmentList;
  assembleKits: Record<number, IKitAssemble[]>;
}>({
  description: '',
  documents: [],
  loader: false,
  allComing: [],
  oldComing: [],
  allProviderItems: [],
  selectedComing: [],
  choosedComing: [],
  isSclad: false,
  selectedAssembleId: null,
  selectedMaxCreateKol: 0,
  isShowKitsAssembled: false,
  isShowProvidersModal: false,
  isShowAttachmentCompanyEntity: false,
  choosedProviderComing: [],
  selectedProviderComing: [],
  providersList: {
    equipment: [],
    instrument: [],
    inventary: [],
    material: []
  },
  assembleKits: {}
});

const unmountClose = (): void => {
  emit('unmount-close');
};

const unmountUnmounted = (): void => {
  emit('unmount-unmounted');
};

/**
 * Обрабатывает закрытие модальных окон
 */
const unmountCloseModal = (): void => {
  state.isShowKitsAssembled = false;
  state.isShowAttachmentCompanyEntity = false;
  state.isShowProvidersModal = false;
};

/**
 * Обрабатывает окончание анимации закрытия
 */
const unmountEndAnimation = (): void => {
  emit('unmount-end-animation');
};

/**
 * Обрабатывает поиск
 */
const unmountSearch = (value: string): void => {
  value = value.trim();
  switch (props.type) {
    case WaybilTypeComingEnums.metal:
      stateMetalloworking.searchString = value;
      break;

    case WaybilTypeComingEnums.cbed:
      stateAssemble.searchString = value;
      break;

    case WaybilTypeComingEnums.provider:
      stateProvider.searchString = value;
      break;

    default:
      break;
  }
};

/**
 * Получаем выбранные элементы, но не добавленые
 */
const unmountSelectComing = (comings: IComing[]): void => {
  state.selectedComing = comings;
};

/**
 * Обрабатывает выбор элементов
 * @param comings
 */
const unmountSelectProbiveComing = (comings: IProviderItem[]): void => {
  state.selectedProviderComing = comings;
};

/**
 * Удаляем продукты из зафиксированного списка
 */
const unmountDeleteChoosed = (id: number): void => {
  switch (props.type) {
    // удаляем из списка поставщиков компаний
    case WaybilTypeComingEnums.provider:
      state.choosedProviderComing = state.choosedProviderComing.filter(
        coming => coming.id !== id
      );
      break;

    default:
      state.choosedComing = state.choosedComing.filter(
        coming => coming.id !== id
      );
      break;
  }
};

/**
 * Получаем значение описания
 */
const unmountDescription = (value: string): void => {
  state.description = value;
};

/**
 * Получаем список прикрепленных документов
 */
const unmountDocuments = (documents: ModelDocuments[]): void => {
  state.documents = documents;
};

const unmountSelecteKits = async (assembleId: number): Promise<void> => {
  const assemble = state.allComing.find(assemble => assemble.id === assembleId);
  if (assemble) {
    if (!state.assembleKits[assembleId])
      state.assembleKits[assembleId] = await getKitsByAssembleId(
        assembleId,
        assemble.maxCreateKol
      );

    state.selectedMaxCreateKol = assemble.maxCreateKol;
    state.selectedAssembleId = assembleId;
    state.isShowKitsAssembled = true;
  }
};

/**
 * Обрабатывает сохранение наборов сборки
 */
const unmountSaveKits = (kits: IKitAssemble[]): void => {
  if (state.selectedAssembleId) {
    setKitsToAssemble(state.selectedAssembleId, kits);
  }
};

/**
 * Обрабатывает изменения поставщика
 * @param provider
 */
const unmountChangeProvider = (provider: ModelCompany): void => {
  stateProvider.selectedProvider = provider;
};

/**
 * Обрабатывает очистку поставщика
 */
const unmountClearProvider = (): void => {
  stateProvider.selectedProvider = null;
};

/**
 * Фиксирует выбранные элементы
 */
const handleChoseComings = (): void => {
  switch (props.type) {
    case WaybilTypeComingEnums.provider:
      state.selectedProviderComing.forEach(coming => {
        if (
          !state.choosedProviderComing.some(choosed => choosed.id === coming.id)
        )
          state.choosedProviderComing.push(coming);
      });
      break;

    default:
      state.selectedComing.forEach(coming => {
        if (!state.choosedComing.some(choosed => choosed.id === coming.id))
          state.choosedComing.push(coming);
      });
      break;
  }
};

/**
 * Обрабатывает получения сущностей ресурсов из базы
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const unmountSelectFromBase = (list: IFilterAttachmentList): void => {
  showMessage('', 'Элементы выбранны, но функционал еще не реализован', 'i');
};

/**
 * Обрабатывает клик на добавление из базы для сущностей от поставщиков
 */
const handleAddedFromBase = (): void => {
  state.isShowAttachmentCompanyEntity = true;
};

/**
 * Обрабатывает создания накладной
 */
const handleCreateWaybill = async (): Promise<void> => {
  if (!hasAccess.value) return showMessage('', 'Недостаточно прав', 'w');

  if (props.type === WaybilTypeComingEnums.provider)
    return showMessage('', 'Пока что данный функционал не работает', 'i');
  state.loader = true;

  try {
    const documentsIds = state.documents.map(document => document.id);

    if (props.type === WaybilTypeComingEnums.cbed) {
      for (const coming of state.choosedComing) {
        if (!coming.kitsSelected) {
          const kits = await getKitsByAssembleId(
            coming.id,
            coming.maxCreateKol
          );
          kits.filter(kit => kit.countToReceived > 0);

          coming.kitsSelected = kits.map(kit => ({
            id: kit.id,
            count_to_received: Number(kit.countToReceived)
          }));
        }
      }
    }

    const productList = getProductList(state.choosedComing);

    if (productList.length === 0) {
      state.loader = false;
      return showMessage('', 'Выберите позиции для прихода', 'w');
    }

    const res = await waybillStore.fetchPushWaybillCreate({
      sclad: state.isSclad,
      documentsIds: documentsIds,
      productList,
      typeComing: props.type,
      description: state.description,
      // TODO при верстке поставщиков - поменять
      providerId: null
    });

    showMessage('', 'Приход создан', 's');
    state.loader = false;
    emit('unmount-create', res);
  } catch (error: any) {
    showMessage('', error?.message || 'Не удалось создать приход', 'e');
  } finally {
    state.loader = false;
  }
};

/**
 * Устанавливает комплекты для сборки по id
 * @param {number} id
 * @param {IKitAssemble[]} kits если переданы, то подставлются данные значение, иначе подгружатся все комплекты
 */
const setKitsToAssemble = async (
  id: number,
  kits?: IKitAssemble[]
): Promise<void> => {
  // ищем нужную сборку
  const currentComing = state.allComing.find(coming => coming.id === id);

  if (!currentComing) return;

  let kitsSelected = [];

  // если переданны измененные комплекты, то устанавливаем их
  if (kits) {
    kitsSelected = kits.map(kit => ({
      id: kit.id,
      count_to_received: Number(kit.countToReceived)
    }));

    const kitsIds = kits.map(kit => kit.id);

    // сохраняем наборы для повторного открытия модального окна
    state.assembleKits[id] = state.assembleKits[id].map(originKit => {
      if (!kitsIds.includes(originKit.id))
        return { ...originKit, countToReceived: 0 };

      const newKit = kits.find(kit => kit.id === originKit.id);

      return newKit;
    });

    // если не переданы, то получаем все комплекты и устанавливаем их
  } else {
    const assemble = state.allComing.find(coming => coming.id === id);
    const result = await getKitsByAssembleId(id, assemble.maxCreateKol);

    if (result === null) {
      showMessage('', 'Такой сборки не существует', 'e');
      return;
    }

    kitsSelected = result.map(kit => ({
      id: kit.id,
      count_to_received: Number(kit.kolvo_collected)
    }));
  }

  // Считаем новое количество на приход
  const countParish = kitsSelected.reduce(
    (acc, cur) => acc + Number(cur.count_to_received),
    0
  );

  // Заменяем старый объект на новый для реактивности
  Object.assign(currentComing, {
    ...currentComing,
    kitsSelected,
    countParish
  });

  // заменяем также в таблице выбранных элементов
  const choosedComing = state.choosedComing.find(coming => coming.id === id);
  if (choosedComing)
    Object.assign(choosedComing, {
      ...choosedComing,
      kitsSelected,
      countParish
    });
};

/**
 * Получаем продукт для отправки на сервер
 */
const getProductList = (data: IComing[] | any[]): CreateWaybillProductDto[] => {
  const cloned = JSON.parse(JSON.stringify(data));

  return cloned
    .map(currentElement => {
      const isCbed = currentElement.type === PositionItemType.cbed;
      const id =
        currentElement.entityId ||
        (isCbed ? currentElement.cbed_id : currentElement.product_id);

      const quantity = Number(currentElement.countParish);

      const materialId =
        currentElement.type === PositionItemType.material ? id : null;
      const toolsId =
        currentElement.type === PositionItemType.tools ? id : null;
      const productId =
        currentElement.type === PositionItemType.product ? id : null;
      const inventaryId =
        currentElement.type === PositionItemType.inventary ? id : null;
      const instrumentId =
        currentElement.type === PositionItemType.instrument ? id : null;
      const cbedId = currentElement.type === PositionItemType.cbed ? id : null;
      const detalId =
        currentElement.type === PositionItemType.detal ? id : null;
      const equipmentId =
        currentElement.type === PositionItemType.equipment ? id : null;

      const assembleId =
        props.type === WaybilTypeComingEnums.cbed
          ? currentElement.worker_id
          : null;
      const metalloworkingId =
        props.type === WaybilTypeComingEnums.metal
          ? currentElement.worker_id
          : null;
      const providerId =
        props.type === WaybilTypeComingEnums.provider
          ? currentElement.worker_id
          : null;

      return {
        art: currentElement.designation || currentElement.articl,
        name: currentElement.name,
        quantity,
        ezId: 1,
        entityType: currentElement.type,
        workerType: props.type,
        description: currentElement.description,
        sum: currentElement.sum,
        kitsSelected: currentElement.kitsSelected,
        unitType: currentElement?.unitTypeId || null,
        materialId,
        toolsId,
        productId,
        inventaryId,
        instrumentId,
        cbedId,
        detalId,
        equipmentId,
        assembleId,
        metalloworkingId,
        providerId
      };
    })
    .filter(productListItem => productListItem.quantity > 0);
};

/**
 * Инициализаруем состояние модального окна при открытие
 */
const init = async (): Promise<void> => {
  // clearPagination();
  state.isSclad = props.type !== WaybilTypeComingEnums.provider;

  if (props.parentData) {
    stateAssemble.parentId = props.parentData.parentId;
    stateMetalloworking.parentId = props.parentData.parentId;

    stateMetalloworking.parentType = props.parentData.parentType;
    stateAssemble.parentType = props.parentData.parentType;
  }

  await loadData();
};

const loadData = async (): Promise<void> => {
  switch (props.type) {
    case WaybilTypeComingEnums.metal:
      await fetchMetaloworkingComing();

      break;

    case WaybilTypeComingEnums.cbed:
      await fetchAssembleComing();
      break;

    case WaybilTypeComingEnums.provider:
      await fetchProviderItemsComing();
      break;

    default:
      break;
  }
};

/**
 * Обрабатываем скролл таблицы
 */
const callPagination = (event: Event): void => {
  switch (props.type) {
    case WaybilTypeComingEnums.metal:
      callPaginationMetalloworking(event);
      break;

    case WaybilTypeComingEnums.cbed:
      callPaginationAssemble(event);
      break;

    case WaybilTypeComingEnums.provider:
      callPaginationProvider(event);
      break;

    default:
      clearPagination();
      break;
  }
};

/**
 * Сбрасывает фильтры у всех типов поставщиков
 */
const resetFilters = (): void => {
  resetProviderFilters();
  resetMetalloworkinFilter();
  resetAssembleFilter();
};

/**
 * Сбрасывает все подгруженные данные у всех типов поставщиков
 */
const clearPagination = (): void => {
  clearPaginationAssemble();
  clearPaginationMetalloworking();
  clearPaginationProvider();
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      init();
    } else {
      state.allComing = [];
      state.oldComing = [];
      state.selectedComing = [];
      state.selectedProviderComing = [];
      state.choosedComing = [];
      state.choosedProviderComing = [];
      state.assembleKits = {};
      resetFilters();
      clearPagination();
    }
  },
  {
    immediate: true
  }
);
</script>

<style scoped>
.modal-add-new-waybill {
}
.modal-add-new-waybill__main,
.modal-add-new-waybill__table-wrapper,
.modal-add-new-waybill__block {
  display: flex;
  flex-direction: column;
}

.modal-add-new-waybill__main {
  gap: 15px;
}

.modal-add-new-waybill__provider-filter {
  height: 44px;
}

.modal-add-new-waybill__provider-label {
  display: flex;
  gap: 10px;
  margin: 0;
  font-size: 18px;
}

.modal-add-new-waybill__provider-title {
  color: var(--primary-color);
}

.modal-add-new-waybill__provider {
}

.modal-add-new-waybill__table-wrapper,
.modal-add-new-waybill__block {
  gap: 10px;
}

.modal-add-new-waybill__block:has(.scroll-wrapper__track_vertical) {
  padding: 15px 6px 15px 15px;
}

.modal-add-new-waybill__block-title {
  font-size: 18px;
}

.modal-add-new-waybill__table {
  height: 500px;
}

.modal-add-new-waybill__table-wrapper button.modal-add-new-waybill__button {
  align-self: flex-end;
  padding: 10.5px 13px;
}

:deep(button.modal-add-new-waybill__button span),
.modal-add-new-waybill__actions-buttons,
.modal-add-new-waybill__buttons {
  display: flex;
}

.modal-add-new-waybill__actions-buttons {
  justify-content: flex-end;
  gap: 10px;
}

.modal-add-new-waybill__buttons {
  gap: 20px;
  justify-content: center;
}

button.modal-add-new-waybill__button {
  gap: 10px;
}

.modal-add-new-waybill__switch {
  align-self: flex-start;
}

.modal-add-new-waybill__available {
  display: flex;
  gap: 10px;
}
</style>
