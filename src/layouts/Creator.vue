<template>
  <BasePage class="editor" :data-testid="props.dataTestid">
    <template #title>
      {{ props.title }}
    </template>

    <template #default>
      <section
        class="editor__layout"
        :data-testid="`${props.dataTestid}-Layout`"
      >
        <aside
          class="editor__left"
          :data-testid="`${props.dataTestid}-Layout-Left`"
        >
          <section
            class="editor__information"
            :data-testid="`${props.dataTestid}-Information`"
          >
            <!-- row 1 -->
            <div
              class="editor__information-top"
              :data-testid="`${props.dataTestid}-Information-Top`"
            >
              <div
                v-if="props.is === ActionEntityTypes.product"
                class="editor__information-inputs"
                :data-testid="`${props.dataTestid}-Information-ArticleInput`"
              >
                <span :data-testid="`${props.dataTestid}-Article-Text`"
                  >Артикул:
                </span>
                <YInput
                  v-model="state.entity.articl"
                  class="initial editor__information-input"
                  placeholder="Введите артикул"
                  :data-testid="`${props.dataTestid}-Article-Input`"
                />
              </div>
              <div
                class="editor__information-inputs editor__information-inputs__designation"
                :data-testid="`${props.dataTestid}-Information-Designation`"
              >
                <span :data-testid="`${props.dataTestid}-Designation-Title`"
                  >Обозначение:
                </span>
                <YInput
                  v-model="state.entity.designation"
                  class="initial editor__information-input"
                  placeholder="Введите обозначение"
                  :data-testid="`${props.dataTestid}-Designation-Input`"
                />
              </div>
              <div
                class="editor__information-inputs large"
                :data-testid="`${props.dataTestid}-Name`"
              >
                <span :data-testid="`${props.dataTestid}-Name-Title`"
                  >Наименование:
                </span>
                <YInput
                  v-model="state.entity.name"
                  class="initial editor__information-input"
                  placeholder="Введите наименование"
                  :data-testid="`${props.dataTestid}-Information-Input`"
                />
              </div>
            </div>
            <!-- row 2 -->
            <div
              class="editor__information-btns"
              :data-testid="`${props.dataTestid}-Information-Buttons`"
            >
              <template
                v-for="(item, inx) in state.informationButtons"
                :key="inx"
              >
                <YButton
                  v-if="!item.isHide"
                  type="outline"
                  :data-testid="`${props.dataTestid}-Buttons-${toPascalCase(item.label)}`"
                  :disabled="item.isDisabled"
                  @click="item.clickFn"
                >
                  {{ $tt(item.label) }}
                </YButton>
              </template>
            </div>
            <!-- row 3 -->
            <div
              class="editor__information-btns"
              :data-testid="`${props.dataTestid}-Buttons`"
            >
              <div
                v-if="props.is === ActionEntityTypes.product"
                class="editor__information-attention is_custom"
                :data-testid="`${props.dataTestid}-Buttons-AttentionCustom`"
              >
                <label
                  class="editor__information-attention__label"
                  for="custom"
                  :data-testid="`${props.dataTestid}-AttentionCustom-Product`"
                  >Кастомное изделие
                </label>
                <YCheckbox
                  id="custom"
                  v-model="state.entity.is_custom"
                  :data-testid="`${props.dataTestid}-AttentionCustom-Checkbox`"
                  @change="handleChangeIsCustom"
                />
              </div>
              <div
                class="editor__information-attention"
                :data-testid="`${props.dataTestid}-Attention`"
              >
                <label
                  class="editor__information-attention__label"
                  for="attention"
                  :data-testid="`${props.dataTestid}-Attention-Label`"
                  >Выделить в поиске
                </label>
                <YCheckbox
                  id="attention"
                  v-model="state.entity.attention"
                  :data-testid="`${props.dataTestid}-Attention-Checkbox`"
                />
              </div>
              <div
                v-if="props.action === ActionsEnum.update"
                class="editor__information-attention ml-5"
                :data-testid="`${props.dataTestid}-discontinued`"
              >
                <label
                  class="editor__information-attention__label"
                  for="discontinued"
                  :data-testid="`${props.dataTestid}-discontinued-Label`"
                  >Снято с производства
                </label>
                <YCheckbox
                  id="discontinued"
                  v-model="state.entity.discontinued"
                  color="red"
                  :data-testid="`${props.dataTestid}-discontinued-Checkbox`"
                />
              </div>
              <div>
                <YBaseFilter
                  v-model="defaultOptionResponsible"
                  class="editor__information-responsible"
                  default-option="Не выбран"
                  title="Ответственный:"
                  is-search
                  :data-testid="`${props.dataTestid}-SelectFilter-Responsible`"
                  :options="unwrapTitle(state.getUsers)"
                  @change="filterUsers"
                />
              </div>
            </div>
          </section>
          <section
            class="editor__specification"
            :data-testid="`${props.dataTestid}-Specification`"
          >
            <Specification
              :key="state.entity.id"
              data-testid="Editor-Specification"
              :disabled="props.action !== ActionsEnum.update"
              :izd="state.entity"
              :table-specification="state.tableSpecification"
              :type="props.is"
              @unmount-draggable-list="unmountDraggable"
              @unmount-response-list="responseList"
            />
          </section>
          <section
            class="editor__characteristic"
            :data-testid="`${props.dataTestid}-Characteristic-Section`"
          >
            <CharacteristicTable
              v-model="state.entity.characteristic"
              :data-testid="`${props.dataTestid}-Characteristic`"
              :entity-type="props.is"
              :style="props.style?.characteristics"
              :title="
                props.is === ActionEntityTypes.detal
                  ? 'Характеристики детали'
                  : 'Характеристики'
              "
            />

            <CharacteristicBlanksTable
              v-if="props.is === ActionEntityTypes.detal"
              title="Характеристики заготовки"
              :data-testid="`${props.dataTestid}-CharacteristicBlanks`"
              :mass-detal="+state.entity.characteristic?.[0]?.znach || 0"
              :mat-zag="state.entity.matZag"
              :mat-zag-zam="state.entity.matZagZam"
              :model-value="state.entity.workpieceCharacterization"
              :style="props.style?.characteristicsZag"
              @change="val => (state.entity.workpieceCharacterization = val)"
              @change-mat-zag="val => (state.entity.matZag = val)"
              @change-mat-zag-zam="val => (state.entity.matZagZam = val)"
              @check-variables-records="val => checkedDetalValues(val)"
            />

            <ParameterDetailsTable
              v-if="props.is === ActionEntityTypes.detal"
              title="Параметры детали"
              :data-testid="`${props.dataTestid}-Detail-Parameters`"
              :model-value="state.entity.parametrs"
            />

            <CharacteristicTable
              v-else
              v-model="state.entity.parametrs"
              title="Параметры"
              :data-testid="`${props.dataTestid}-Detail-Characteristics`"
              :style="props.style?.parametrs"
            />
          </section>
        </aside>

        <div
          class="editor__right"
          :data-testid="`${props.dataTestid}-Editor-Right`"
        >
          <section
            class="editor__description"
            :data-testid="`${props.dataTestid}-Editor-Description`"
          >
            <h3
              class="editor__specification-headings"
              :data-testid="`${props.dataTestid}-Description-Title`"
            >
              Описание / Примечание
            </h3>
            <YTextarea
              v-model.trim="state.entity.description"
              class="initial editor__specification-textarea"
              maxlength="250"
              placeholder="Введите описание / примечание"
              :data-testid="`${props.dataTestid}-Description-Textarea`"
            />
          </section>
          <section
            class="editor__specification-media"
            :data-testid="`${props.dataTestid}-Specification-Media`"
          >
            <h3
              class="editor__specification-headings"
              :data-testid="`${props.dataTestid}-Specification-Title`"
            >
              Медиа файлы
            </h3>

            <AttachFileComponent
              v-model="state.entity.documents"
              editable
              :ava-path="state.entity.avaPath"
              :data-testid="`${props.dataTestid}-FileComponent`"
            />
          </section>
        </div>
      </section>
      <ButtonSaveAndCancel
        exit-path="baseproduct"
        :action="props.action"
        :data-testid="`${props.dataTestid}-ButtonSaveAndCancel`"
        :name="state.entity.name"
        :route-name
        :type="props.is"
        @save="save"
      />
      <YModal
        v-if="state.parametrs.accessoryModal"
        :key="state.parametrs.accessoryKey"
        class="editor__information-accessory"
        height="649px"
        width="655px"
        :data-testid="`${props.dataTestid}-Dialog`"
        :open="state.parametrs.accessoryModal"
        @close="hideAccessory"
      >
        <NodeTable
          :data-testid="`${props.dataTestid}-NodeTable`"
          :file="state.entity.accessory"
        />
      </YModal>
      <ModalBaseFiles
        v-if="state.parametrs.fileModal"
        :key="state.parametrs.fileKey"
        :data-testid="`${props.dataTestid}-ModalBaseFiles`"
        :file-arr-modal="state.entity.documents"
        :search="state.entity.designation"
        @unmount="unmountFileModal"
      />
      <ModalTechProcess
        :data-testid="`${props.dataTestid}-ModalTechProcess`"
        :documents="state.entity?.documents"
        :entity-id="state.entity?.id"
        :entity-type="props.is"
        :open="state.parametrs.techProcessesModal"
        :tech-process-id="state.entity.techProcesses?.id"
        @close="state.parametrs.techProcessesModal = false"
        @unmount="unmountTechProcess"
      />
      <ModalHistoryAction
        :data-testid="`${props.dataTestid}-ModalHistoryAction`"
        :entity-id="state.entity.id"
        :name="state.parametrs.historyActionName"
        :open="state.parametrs.historyModal"
        :type="props.is"
        @unmount-close="state.parametrs.historyModal = false"
      />
      <Loader v-if="state.loader" :data-testid="`${props.dataTestid}-Loader`" />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { computed, onBeforeMount, onMounted, reactive, ref } from 'vue';
import { random } from 'lodash';
import { showMessage } from '@/utils';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { onBeforeRouteUpdate, useRoute } from 'vue-router';
import {
  useCalcParametersCbedProduct,
  useCalcParametersDetals
} from '@/extensions/use-calc-parameters';
import {
  ActionEntityTypes,
  isThisExclusionDesignation
} from '@pksep/zod-shared';
import { useAuthStore } from '@/stores/auth';
import { useUsersStore } from '@/stores/users';
import { useSpecificationItems } from '@/extensions/items/table-specification-items';
import { unwrapTitle } from '@/utils';
import ButtonSaveAndCancel from '@/components/Editor/ButtonSaveAndCancel.vue';
import CharacteristicTable from '@/components/Editor/CharacteristicTable.vue';
import Specification from '@/components/Specification/Specification.vue';
import ModalBaseFiles from '@/components/FileBase/ModalBaseFiles.vue';
import { ActionsEnum } from '@/layouts/enums/enums';
import NodeTable from '@/components/FileBase/NodeTable.vue';
import ModalTechProcess from '@/components/BaseDetal/ModalTechProcess.vue';
import ModalHistoryAction from '@/components/Editor/ModalHistoryAction.vue';
import CharacteristicBlanksTable from '@/components/Editor/CharacteristicBlanksTable.vue';
import ParameterDetailsTable from '@/components/Editor/ParameterDetailsTable.vue';
import AttachFileComponent from '@/components/FileBase/AttachFileComponent.vue';
import type { ICreatorProps } from './interfaces/interfaces';
import {
  defaultParametrsCbedProduct,
  defaultParametrsDetal
} from '@/extensions/items/default-values';
import { useTechProcess } from '@/stores/techprocess';
import { specificationItemsType } from '@/extensions/interface/interface';
import BasePage from '@/components/BasePage/BasePage.vue';

const usersStore = useUsersStore();
const authStore = useAuthStore();
const techProcessStore = useTechProcess();
const route = useRoute();

const props = withDefaults(defineProps<ICreatorProps>(), {
  dataTestid: 'Creator'
});

const state = reactive({
  entity: {
    id: null,
    attention: false,
    is_custom: false,
    discontinued: false,
    avaPath: null,
    designation: '',
    articl: '',
    name: '',
    responsible: 0,
    description: '',
    characteristic: [],
    parametrs: {},
    list: {
      material: [],
      detal: props.is === ActionEntityTypes.detal ? null : [],
      pokDet: props.is === ActionEntityTypes.detal ? null : [],
      cbed: props.is === ActionEntityTypes.detal ? null : []
    },
    documents: [],
    techProcesses: null,
    accessory: {},
    workpieceCharacterization: [],
    matZag: null,
    matZagZam: null,
    parentCbeds: []
  },
  checkedDetal: false,
  formData: null,
  informationButtons: [
    {
      label: 'creator.informationButton.techProcess',
      isDisabled: computed(() => props.action !== ActionsEnum.update),
      clickFn: () => openTechnologyProcess()
    },
    {
      label: 'creator.informationButton.costPrice',
      isDisabled: true
    },
    {
      label: 'creator.informationButton.accessory',
      isDisabled: computed(() => props.action !== ActionsEnum.update),
      clickFn: () => openAccessoryDialog(),
      isHide: computed(() => props.is === ActionEntityTypes.product)
    },
    {
      label: 'creator.informationButton.changeHistory',
      isDisabled: computed(() => props.action !== ActionsEnum.update),
      clickFn: () => openHistoryChanges()
    },
    {
      label: 'creator.informationButton.publication',
      isDisabled: true,
      isHide: computed(() => props.is !== ActionEntityTypes.product)
    }
  ],
  parametrs: {
    techProcessesModal: false,
    accessoryModal: false,
    accessoryKey: random(1, 9999),
    fileModal: false,
    fileKey: random(1, 999),
    historyModal: false,
    historyKey: random(1, 999),
    historyActionName: computed(() => [
      {
        key: 'Тип обьекта:',
        value: getTypeObject(props.is)
      }
    ])
  },
  idWithThisDesignation: -1,
  tableSpecification: null,
  loader: false,
  getUsers: computed(() => usersStore.getUsers),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseCbed', 'changeEverything')
  )
});

const emits = defineEmits(['save']);

const defaultOptionResponsible = ref(null);

const entity = defineModel();

const toPascalCase = (input: string): string => {
  const lastPart = input.split('.').pop();
  const cleaned = lastPart.replace(/^\[|\]$/g, '');
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
};

const unmountFileModal = (res): void => {
  if (res)
    state.entity.documents = res.map(file => ({
      ...file,
      path: file.path.includes(PATH_TO_FILE_CDN)
        ? file.path
        : PATH_TO_FILE_CDN + file.path
    }));
};

const unmountTechProcess = (techProcesses): void => {
  if (!techProcesses?.id) return;
  state.entity.techProcesses = techProcesses;
  let result;

  if (props.is === ActionEntityTypes.detal) {
    result = useCalcParametersDetals(
      defaultParametrsDetal,
      state.entity.techProcesses?.operations
    );
  } else {
    result = useCalcParametersCbedProduct(
      state.entity.parametrs as any[],
      state.entity.techProcesses?.operations || []
    );
  }

  state.entity.parametrs = result;
};

const unmountDraggable = (data: specificationItemsType[]): void => {
  if (props.is === ActionEntityTypes.detal) {
    state.entity.list.material = data[0].entities;
  } else {
    state.entity.list.cbed = data[0].entities;
    state.entity.list.detal = data[1].entities;
    state.entity.list.pokDet = data[2].entities;
    state.entity.list.material = data[3].entities;
  }
};

const checkDesignationUniq = async () => {
  if (isThisExclusionDesignation(state.entity.designation)) {
    state.idWithThisDesignation = 0;
    return;
  }
  state.loader = true;
  const result = await props.store.checkDesignationUniq(
    state.entity.designation
  );
  state.idWithThisDesignation = Number(result);
  state.loader = false;
};

const openTechnologyProcess = (): any => {
  state.parametrs.techProcessesModal = true;
};

const responseList = (responseObj): void => {
  switch (responseObj.type) {
    case ActionEntityTypes.cbed:
      state.entity.list.cbed = responseObj.data;
      break;
    case ActionEntityTypes.detal:
      state.entity.list.detal = responseObj.data;
      break;
    case 'pokDetal':
      state.entity.list.pokDet = responseObj.data;
      break;
    case ActionEntityTypes.material:
      state.entity.list.material = responseObj.data;
      break;
    default:
      break;
  }

  state.tableSpecification = useSpecificationItems({
    entity: {
      cbed: state.entity.list.cbed,
      detal: state.entity.list.detal,
      pokDet: state.entity.list.pokDet,
      material: state.entity.list.material
    },
    is: props.is
  });
};

const getTypeObject = (is: string): string => {
  switch (is) {
    case ActionEntityTypes.product:
      return 'Продукт';
    case ActionEntityTypes.cbed:
      return 'Сборочная единица';
    case ActionEntityTypes.detal:
      return 'Деталь';
  }
};

const openAccessoryDialog = (): void => {
  state.parametrs.accessoryModal = true;
  state.parametrs.accessoryKey = random(1, 100);
};

const filterUsers = (val: string): void => {
  state.entity.responsible =
    state.getUsers.find(item => item.login === val)?.id || 0;
};

const openHistoryChanges = (): void => {
  state.parametrs.historyModal = true;
  state.parametrs.historyKey = random(1, 100);
};

const checkedDetalValues = (check: boolean): void => {
  state.checkedDetal = check;
};

const save = async (): Promise<void> => {
  if (state.entity.name.length < 3)
    return showMessage(
      '',
      'Наименование должно быть длинее или равно 3-м символам',
      'w'
    );
  await checkDesignationUniq();
  if (
    state.idWithThisDesignation &&
    (Number(route.params.id) !== Number(state.idWithThisDesignation) ||
      props.action !== ActionsEnum.update)
  ) {
    return showMessage('', 'Объект с таким обозначением уже существует', 'w');
  }
  if (props.is === ActionEntityTypes.detal && state.checkedDetal) {
    return showMessage(
      '',
      'Все характеристики детали должны быть заполнены',
      'w'
    );
  }
  state.formData = new FormData();
  state.formData.append(
    'techProcessID',
    props.action === ActionsEnum.update ? state.entity.techProcesses?.id : null
  );

  state.formData.append(
    'characteristic',
    JSON.stringify(state.entity.characteristic)
  );

  state.formData.append('name', state.entity.name);
  state.formData.append('designation', state.entity.designation);
  if (props.is === ActionEntityTypes.product) {
    state.formData.append('articl', state.entity.articl);
  }
  if (props.is === ActionEntityTypes.product) {
    state.formData.append('is_custom', state.entity.is_custom);
  }
  state.formData.append('discontinued', state.entity.discontinued);
  state.formData.append('responsible', state.entity.responsible);
  state.formData.append('description', state.entity.description);
  if (props.is !== ActionEntityTypes.detal) {
    const correctedParamters = (state.entity.parametrs as any[]).map(
      parametr => ({
        ez: parametr.ez,
        name: parametr.name,
        znach: parametr.znach
      })
    );
    state.formData.append('parametrs', JSON.stringify(correctedParamters));
  } else {
    const correctedParamters = Object.keys(state.entity.parametrs).map(key => {
      const copyObject = Object.assign({}, state.entity.parametrs[key]);

      delete copyObject.name;
      delete copyObject.realZnach;

      return { [key]: copyObject };
    });

    state.formData.append(
      'parametrs',
      JSON.stringify({
        ...correctedParamters[0],
        ...correctedParamters[1],
        ...correctedParamters[2]
      })
    );
  }
  state.loader = true;
  state.formData.append('attention', state.entity.attention);

  if (state.entity.workpieceCharacterization) {
    const workpieceCharacterizationValues =
      state.entity.workpieceCharacterization
        .map(item => item.key && { [item.key]: item.znach })
        .reduce((acc, entity) => ({ ...acc, ...entity }), {});

    state.formData.append(
      'workpiece_characterization',
      JSON.stringify(workpieceCharacterizationValues)
    );
  }
  if (props.is !== ActionEntityTypes.detal) {
    const cbedWithOrder = getEnititiesWithOrder(state.entity.list.cbed);
    const detalWithOrder = getEnititiesWithOrder(state.entity.list.detal);
    const pokDetWithOrder = getEnititiesWithOrder(state.entity.list.pokDet);

    state.formData.append('listDetal', JSON.stringify(detalWithOrder));
    state.formData.append('listCbed', JSON.stringify(cbedWithOrder));
    state.formData.append('listPokDet', JSON.stringify(pokDetWithOrder));
  }
  const materialWithOrder = getEnititiesWithOrder(state.entity.list.material);
  state.formData.append('materialList', JSON.stringify(materialWithOrder));

  if (props.is === ActionEntityTypes.detal) {
    state.entity.matZag &&
      state.formData.append('mat_zag', state.entity.matZag.id);
    state.entity.matZagZam &&
      state.formData.append('mat_zag_zam', state.entity.matZagZam.id);
  }

  const files = state.entity.documents.map(file => file.id);
  state.formData.append('fileBase', JSON.stringify(files));

  if (props.action === ActionsEnum.update) {
    state.formData.append('id', route.params.id);
  }
  emits('save', state.formData, () => {
    showMessage(
      '',
      `${getTypeObject(props.is)} успешно ${props.action === ActionsEnum.update ? 'обновлена' : 'создана'}.`,
      's'
    );
    if (props.action === ActionsEnum.update) {
      {
        setTimeout(() => {
          window.location.reload();
          state.loader = false;
        }, 1000);
      }
    }
  });

  state.formData = null;
};

const updateArrayObjects = (
  targetObj,
  editable: boolean,
  isCharacteristic: boolean
) => {
  if (targetObj?.length) {
    let disableItemsCount = 2;

    switch (props.is) {
      case ActionEntityTypes.detal:
        disableItemsCount = 1;
        break;

      case ActionEntityTypes.cbed:
        disableItemsCount = 1;
        break;

      default:
        disableItemsCount = 2;
        break;
    }

    targetObj = targetObj.map((item, index) => {
      if ((index < disableItemsCount && isCharacteristic) || index === 0) {
        return {
          ...item,
          disabled: true,
          editableZnach: editable
        };
      }
      return item;
    });
  }
  return targetObj;
};

const getEnititiesWithOrder = (
  entities: any[]
): (any & { order: number })[] => {
  const result = entities.map((entity, idx) => {
    // eslint-disable-next-line prefer-const
    let { order, ...args } = entity;
    order = idx;
    return {
      order: order,
      ...args
    };
  });

  return result;
};

const fillCharacteriticWithUpdate = (): void => {
  if (props.action == ActionsEnum.create) {
    fillCharacterestic();
  }

  if (props.action !== ActionsEnum.create) {
    state.entity = Object.assign(state.entity, entity.value || {});

    if (props.is !== ActionEntityTypes.detal) {
      state.entity.parametrs = updateArrayObjects(
        state.entity?.parametrs || [],
        false,
        false
      );
      state.entity.characteristic = updateArrayObjects(
        state.entity?.characteristic || [],
        true,
        true
      );
    } else {
      state.entity.characteristic = updateArrayObjects(
        state.entity?.characteristic || [],
        true,
        true
      );

      state.entity.parametrs = state.entity.techProcesses?.id
        ? useCalcParametersDetals(
            props.store.getOneSelectDetal.parametrs,
            state.entity?.techProcesses?.operations || []
          )
        : Object.assign({}, defaultParametrsDetal);
    }
  } else {
    state.entity = Object.assign(entity.value || {}, state.entity);
    if (props.is === ActionEntityTypes.detal) {
      state.entity.parametrs = Object.assign({}, defaultParametrsDetal);
    } else {
      state.entity.parametrs = (state.entity?.parametrs as any[])?.length
        ? state.entity?.parametrs
        : [Object.assign({}, defaultParametrsCbedProduct)];
    }
  }

  if (state.entity.avaPath) {
    state.entity.documents = (state.entity.documents as any).sort((a, b) => {
      const aMatches = a.path === state.entity.avaPath;
      const bMatches = b.path === state.entity.avaPath;

      if (aMatches) return 1;
      if (bMatches) return -1;
      return 0;
    });
  }

  state.tableSpecification = useSpecificationItems({
    entity: {
      cbed: state.entity.list?.cbed,
      detal: state.entity.list?.detal,
      pokDet: state.entity.list?.pokDet,
      material: state.entity.list?.material
    },
    is: props.is
  });
};

const handleChangeIsCustom = (checked: boolean): void => {
  state.entity.name = checked
    ? `КИ ${state.entity.name}`
    : state.entity.name.replace(/^КИ/, '').trim();
};

const fillCharacterestic = (): void => {
  if (props.is === ActionEntityTypes.product) {
    state.entity.characteristic = [
      {
        name: 'Рекомендуемый остаток',
        ez: 'шт',
        znach: 0,
        disabled: true,
        editableZnach: true
      },
      {
        name: 'Минимальный остаток',
        ez: 'шт',
        znach: 0,
        disabled: true,
        editableZnach: true
      }
    ];
  } else {
    state.entity.characteristic = [
      {
        name: `Масса ${props.is === ActionEntityTypes.detal ? 'детали' : 'сборки'}`,
        ez: 'кг',
        znach: 0,
        disabled: true,
        editableZnach: true
      }
    ];
  }
};

const hideAccessory = (): void => {
  state.parametrs.accessoryModal = false;
};

onBeforeMount(async () => {
  fillCharacteriticWithUpdate();
  state.loader = true;
  await usersStore.getAllUsers({ light: true, checkedCaсhе: false });
  defaultOptionResponsible.value = state.getUsers.find(
    val => val.id === state.entity.responsible
  )?.login;
  state.loader = false;
});

onMounted(async () => {
  if (state.entity.techProcesses?.id) {
    const res = await techProcessStore.fetchTechProcess(
      state.entity.techProcesses.id
    );
    unmountTechProcess({
      id: state.entity.techProcesses?.id,
      opers: res.operations,
      operations: res.operations
    });
  }
});

onBeforeRouteUpdate(async () => {
  fillCharacteriticWithUpdate();
});
</script>

<style scoped>
:global(.container) {
  margin-bottom: 0;
  padding-right: 0;
  margin-right: 24px;
}

.complectaion {
  display: grid;
  grid-template-columns: 1fr 0.5fr;
  column-gap: 10px;
}

.complectaion__block {
  display: grid;
  justify-content: center;
  border: 1px solid #9cbeff;
  padding: 11.5px;
  border-radius: 5px;

  & .complectaion__block-text {
    font-size: 14px;
  }
}

.editor__characteristic {
  background: var(--white);
  padding: 15px;
  display: grid;
  align-content: start;
  gap: 15px;
}

.editor {
  display: grid;
  align-content: start;
  gap: 20px;
}

.editor__table-document {
  margin-block: 5px;
}

.editor__specification {
  & > div {
    min-height: 60vh;
    padding-bottom: 10vh;
    justify-content: stretch;
  }
}

.editor__specification-headings {
  margin: 0;
  font-size: 18px;
}

.editor__specification-media__btn {
  justify-self: end;
}

.editor__specification-media__dnd {
  height: 64px;
  background: var(--background-light-color) !important;
  border-radius: 5px;
}

.editor__layout {
  display: grid;
  align-items: start;
  grid-template-columns: 2fr 0.922fr;
  gap: 20px;
  margin-bottom: 100px;

  & .editor__left {
    display: grid;
    gap: 20px;
    grid-template-columns: 1fr 1fr;

    & .editor__information-inputs {
      display: grid;
      gap: 12px;

      & .editor__information-input {
        margin-left: 0;
      }

      & span {
        height: 18px;
      }
    }
  }

  & .editor__right {
    .editor__description {
      .editor__specification-textarea {
        height: 137px;
        margin-top: 10px;
        & :deep(.input-yui-kit__input) {
          border: inherit;
          border-radius: 0;
          height: 100%;
        }
      }
    }

    .editor__specification-media {
      margin-top: 20px;
      display: grid;
      align-content: start;
      padding: 15px;
      gap: 10px;
      background: var(--white);
      min-height: 60vh;
    }
  }
}

.editor__information {
  grid-column: 1 / span 2;
  display: grid;
  row-gap: 15px;
  padding: 20px;
  background: var(--white);
}

.editor__information-top {
  display: flex;
  align-items: end;
  gap: 20px;

  & .large {
    width: 200%;
  }
}

.editor__information-btns {
  display: grid;
  grid-auto-flow: column;
  justify-content: start;
  gap: 15px;

  & .editor__information-responsible {
    margin-left: 5px;
  }

  & button.button-yui-kit {
    min-height: 40px;
    padding: 11.5px 13px;
    text-align: center;
    justify-content: center;
    letter-spacing: 0.08px;
  }
}

.editor__information-attention {
  display: inline-grid;
  grid-auto-flow: column;
  align-items: center;
  height: 40px;

  &.is_custom {
    margin-right: 9px;
  }

  &.ml-5 {
    margin-left: 5px;
  }

  & label {
    padding-right: 10px;
  }
}

.editor__information-attention__label {
  font-size: 16px;
  color: var(--text-black);
  margin: 0;
  font-weight: normal;
}

:deep(.specification-dialog__card) {
  width: 220px;
  margin-right: 0;
}

.editor__information-responsible {
  & :deep(.filter__header) {
    max-height: 44px;
  }

  & :deep(.filter__options) {
    width: initial;
  }
}

.editor__information-input {
  --background: var(--background-light-color) !important;
  width: 261px;
}

.editor__headings {
  margin: 0;
  margin-top: 10px;
  margin-bottom: -5px;
  font-size: 18px;
}

:deep(.modal-yui-kit.editor__information-accessory) {
  margin-right: auto;
  min-height: auto;
  border-radius: 10px;
}

:global(.dnd-yui-kit__label) {
  margin: 0;
}

:global(.dnd-yui-kit) {
  --background: var(--background-light-color) !important;
}

.editor__information-input,
.editor__information-inputs {
  width: 100%;
  max-width: 565px;
}

.editor__information-inputs__designation {
  max-width: 360px;
}
section {
  border-radius: 5px;
}
</style>
