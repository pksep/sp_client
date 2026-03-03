<template>
  <div
    class="editor__specification-characteristic__table"
    :data-testid="props.dataTestid"
  >
    <h3
      class="editor__specification-headings"
      :data-testid="`${props.dataTestid}-Title`"
    >
      {{ props.title }}
    </h3>
    <div
      class="table-yui-kit__border"
      :data-testid="`${props.dataTestid}-Table-Border`"
    >
      <table class="table-yui-kit" :data-testid="`${props.dataTestid}-Table`">
        <thead :data-testid="`${props.dataTestid}-Table-Thead`">
          <tr
            class="table-yui-kit__tr"
            :data-testid="`${props.dataTestid}-Thead-TableRow`"
          >
            <th
              class="table-yui-kit__th colored"
              width="45%"
              :data-testid="`${props.dataTestid}-Thead-Name`"
            >
              Наименование
            </th>
            <th
              class="table-yui-kit__th colored"
              width="20%"
              :data-testid="`${props.dataTestid}-Thead-Ez`"
            >
              ЕИ
            </th>
            <th
              class="table-yui-kit__th colored"
              width="25%"
              :data-testid="`${props.dataTestid}-Thead-Znach`"
            >
              Значение
            </th>
            <th
              class="table-yui-kit__th colored"
              width="10%"
              :data-testid="`${props.dataTestid}-Thead-Recycle`"
            ></th>
          </tr>
        </thead>
        <tbody :data-testid="`${props.dataTestid}-Tbody`">
          <tr
            class="table-yui-kit__tr"
            :data-testid="`${props.dataTestid}-Tbody-TableRow`"
          >
            <td
              class="table-yui-kit__td left"
              :data-testid="`${props.dataTestid}-Tbody-MaterialZag`"
            >
              Материал заготовки
            </td>
            <td
              class="table-yui-kit__td"
              :data-testid="`${props.dataTestid}-Tbody-MaterialZagUnit`"
            >
              шт
            </td>
            <td
              class="table-yui-kit__td"
              :data-testid="`${props.dataTestid}-Tbody-SelectedMaterialName`"
            >
              <span
                v-if="state.selectedMaterial"
                class="characteristic__table-span link"
                :data-testid="`${props.dataTestid}-SelectedMaterialName-Text`"
                @click="openInformationModal(state.selectedMaterial)"
              >
                {{ state.selectedMaterial?.name }}
              </span>
              <YButton
                v-else
                class="characteristic__table-td__button"
                size="small"
                type="secondary"
                :data-testid="`${props.dataTestid}-SelectedMaterialName-Set`"
                @click="state.showMaterialListModal = true"
              >
                Задать
              </YButton>
            </td>
            <td
              class="table-yui-kit__td"
              :data-testid="`${props.dataTestid}-Selected-Reset`"
            >
              <YButton
                class="characteristic__button-choose-modal"
                size="small"
                type="secondary"
                :data-testid="`${props.dataTestid}-SelectedMaterialName-Reset`"
                :disabled="!state.selectedMaterial"
                @click="getClearMaterial('main')"
              >
                <YIcon name="reset" />
              </YButton>
            </td>
          </tr>
          <tr
            class="table-yui-kit__tr"
            :data-testid="`${props.dataTestid}-Tbody-MaterialZagZam`"
          >
            <td
              class="table-yui-kit__td left"
              :data-testid="`${props.dataTestid}-MaterialZagZam-Title`"
            >
              {{ 'Материал заготовки(Заменитель)' }}
            </td>
            <td
              class="table-yui-kit__td"
              :data-testid="`${props.dataTestid}-MaterialZagZam-Unit`"
            >
              шт
            </td>
            <td
              class="table-yui-kit__td"
              :data-testid="`${props.dataTestid}-MaterialZagZam-Name`"
            >
              <span
                v-if="state.selectedZamMaterial"
                class="characteristic__table-span link"
                :data-testid="`${props.dataTestid}-MaterialZagZamName-Text`"
                @click="openInformationModal(state.selectedZamMaterial)"
              >
                {{ state.selectedZamMaterial?.name }}
              </span>
              <YButton
                v-else
                class="characteristic__table-td__button"
                size="small"
                type="secondary"
                :data-testid="`${props.dataTestid}-MaterialZagZamName-Set`"
                @click="state.showZamMaterialListModal = true"
              >
                Задать
              </YButton>
            </td>
            <td
              class="table-yui-kit__td"
              :data-testid="`${props.dataTestid}-MaterialZagZam-Recycle`"
            >
              <YButton
                class="characteristic__button-choose-modal"
                size="small"
                type="secondary"
                :data-testid="`${props.dataTestid}-MaterialZagZam-RecycleButton`"
                :disabled="!state.selectedZamMaterial"
                @click="getClearMaterial('zam')"
              >
                <YIcon
                  name="reset"
                  :data-testid="`${props.dataTestid}-MaterialZagZam-RecycleIcon`"
                />
              </YButton>
            </td>
          </tr>

          <tr
            v-for="(har, inx) in state.workpieceCharacterization"
            :key="inx"
            class="table-yui-kit__tr"
            :data-testid="`${props.dataTestid}-TbodyRow-Workpiece${inx}`"
          >
            <td
              class="table-yui-kit__td left"
              :data-testid="`${props.dataTestid}-Tbody-Name${inx}`"
            >
              <span :data-testid="`${props.dataTestid}-Tbody-NameText${inx}`">
                {{ har.name }}
              </span>
            </td>
            <td
              class="table-yui-kit__td"
              :data-testid="`${props.dataTestid}-Tbody-Ez${inx}`"
            >
              <span :data-testid="`${props.dataTestid}-Tbody-EzText${inx}`">{{
                har.ez
              }}</span>
            </td>
            <td
              class="table-yui-kit__td"
              :data-testid="`${props.dataTestid}-Tbody-Znach${inx}`"
            >
              <template v-if="!har.editable">
                {{ har.znach }}
              </template>
              <template v-else>
                <YInputNumber
                  v-model="har.znach"
                  class="initial table-input input-number"
                  size="small"
                  :data-testid="`${props.dataTestid}-Tbody-InputNumber${inx}`"
                  :min="0"
                  @update:model-value="updateCharacteristic()"
                />
              </template>
            </td>
            <td :class="['table-yui-kit__td', 'table-yui-kit__td_button']">
              <YButton
                class="characteristic__button-choose-modal"
                size="small"
                type="secondary"
                :data-testid="`${props.dataTestid}-Tbody-Reset${inx}`"
                :disabled="!har.znach?.name"
                @click="har.znach?.openChooseModal"
              >
                <YIcon name="reset" />
              </YButton>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <ModalBaseMaterial
    v-if="state.showMaterialListModal"
    get-one-material
    light
    :data-testid="`${props.dataTestid}-ModalBaseMaterial`"
    :instan-material="1"
    @respons-material="unmountMaterial"
    @unmount="state.showMaterialListModal = false"
  />

  <ModalBaseMaterial
    v-if="state.showZamMaterialListModal"
    get-one-material
    :data-testid="`${props.dataTestid}-ModalBaseZamMaterial`"
    :instan-material="1"
    @respons-material="unmountZamMaterial"
    @unmount="state.showZamMaterialListModal = false"
  />

  <ModalMaterialInformation
    :id="state.selectedMaterialIdForInfo"
    :data-testid="`${props.dataTestid}-ModalBaseMaterialInformation`"
    :open="state.selectedMaterialShow"
    @unmount-close="closeMaterialInformation"
  />
  <ModalConfirm
    :open="state.openBanDialog"
    @unmount-close="state.openBanDialog = false"
    @unmount-confirm="clearMaterial"
  >
    <template #title>Cбросить материал</template>

    <template #default>
      Вы уверены, что хотите сбросить материал “{{
        state.selectedMaterial?.name || state.selectedZamMaterial?.name
      }}”?
    </template>
  </ModalConfirm>
</template>

<script setup lang="ts">
import { reactive, watch, computed, onMounted } from 'vue';
import { type ModelMaterial, moreMinusNum, UnitsEnum } from '@pksep/zod-shared';
import { useDetalStore } from '@/stores/detal';
import { useWorkpieceCharacterizationItems } from '@/extensions/items/use-workpiece-characterization';

import ModalBaseMaterial from '@/components/Materials/ModalBaseMaterial.vue';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';

import type { ICharacteristicBlanksTableProps } from './interfaces/interfaces';

const props = defineProps<ICharacteristicBlanksTableProps>();

const model = defineModel();

const state = reactive({
  characteristic: model.value,
  units: Object.values(UnitsEnum),
  selectedMaterial: props.matZag,
  selectedZamMaterial: props.matZagZam,
  selectedMaterialShow: false,
  showMaterialListModal: false,
  showZamMaterialListModal: false,
  selectedMaterialIdForInfo: null,
  workpieceCharacterization: [],
  openBanDialog: false,
  resetMaterial: null,
  getOneSelectalDetal: computed(() => detalStore.getOneSelectDetal)
});

const emits = defineEmits([
  'change',
  'change-mat-zag',
  'change-mat-zag-zam',
  'check-variables-records'
]);

const detalStore = useDetalStore();

const isAllVariableRecord = (checkedValues): boolean => {
  if (!state.selectedMaterial?.characteristics) return true;
  const keys = Object.keys(checkedValues);

  for (const key of keys) {
    const value = Number(checkedValues[key]?.znach);
    if (
      checkedValues[key].key === 'trash' ||
      checkedValues[key].key === 'mass'
    ) {
      return true;
    }
    if (
      (value === 0 || !checkedValues[key].znach) &&
      checkedValues[key].editable
    ) {
      return false;
    }
  }

  return true;
};

const checkedValuesEmit = (value): void => {
  emits('check-variables-records', !isAllVariableRecord(value));
};

const updateCharacteristic = (): void => {
  if (!state.workpieceCharacterization?.length) return;

  const densityZnach =
    state.workpieceCharacterization.find(ch => ch.key === 'density')?.znach ||
    1;

  const areaCrossSectionalZnach =
    +state.workpieceCharacterization.find(ch => ch.key === 'areaCrossSectional')
      ?.znach || 1;

  const lengthObj = state.workpieceCharacterization.find(
    ch => ch.key === 'length'
  );

  const lengthZnach =
    state.workpieceCharacterization.find(ch => ch.key === 'length')?.znach || 0;

  const widthObj = state.workpieceCharacterization.find(
    ch => ch.key === 'width'
  );

  const heightObj = state.workpieceCharacterization.find(
    ch => ch.key === 'height'
  );

  state.workpieceCharacterization.find(ch => ch.key === 'mass').znach =
    lengthObj?.editable && widthObj?.editable
      ? Number(
          (
            (Number(lengthObj?.znach) / 1000) *
            (Number(widthObj?.znach) / 1000) *
            (Number(heightObj?.znach) / 1000) *
            densityZnach
          ).toFixed(3)
        )
      : Number(
          (
            densityZnach *
            (Number(areaCrossSectionalZnach) * Number(lengthZnach / 1000))
          ).toFixed(3)
        ) || 0;

  const massZnach = state.workpieceCharacterization.find(
    ch => ch.key === 'mass'
  ).znach;

  state.workpieceCharacterization.find(ch => ch.key === 'trash').znach = Number(
    moreMinusNum(massZnach - props.massDetal).toFixed(3)
  );

  model.value = state.workpieceCharacterization;
  emits('change', state.workpieceCharacterization);
  checkedValuesEmit(state.workpieceCharacterization);
};

watch(
  () => props.matZag,
  () => {
    state.selectedMaterial = props.matZag;

    state.workpieceCharacterization = useWorkpieceCharacterizationItems(
      state.selectedMaterial,
      state.getOneSelectalDetal?.workpiece_characterization
    );
    updateCharacteristic();
  },
  { immediate: true }
);

watch(
  () => props.matZagZam,
  () => {
    state.selectedZamMaterial = props.matZagZam;
  }
);

watch(
  () => props.massDetal,
  () => {
    updateCharacteristic();
  }
);

const openInformationModal = (material): void => {
  state.selectedMaterialIdForInfo = material.id;
  state.selectedMaterialShow = true;
};

const unmountMaterial = (materials: ModelMaterial[] | null): void => {
  state.selectedMaterial = materials[0];
  emits('change-mat-zag', state.selectedMaterial);
  if (state.selectedMaterial?.characteristics) {
    state.workpieceCharacterization = useWorkpieceCharacterizationItems(
      state.selectedMaterial,
      null
    );
    emits('change', state.workpieceCharacterization);
  }
  state.showMaterialListModal = false;
};

const unmountZamMaterial = (materials: ModelMaterial[]): void => {
  state.showZamMaterialListModal = false;
  state.selectedZamMaterial = materials[0];

  emits('change-mat-zag-zam', state.selectedZamMaterial);
};

const getClearMaterial = (type: 'main' | 'zam'): void => {
  state.openBanDialog = true;
  state.resetMaterial = type;
};

const closeMaterialInformation = (): void => {
  state.selectedMaterialShow = false;
  state.selectedMaterialIdForInfo = null;
};

const clearMaterial = (): void => {
  state.openBanDialog = false;
  detalStore.resetWorkpiceCharacterization();

  if (state.resetMaterial === 'main') {
    state.selectedMaterial = null;
    state.workpieceCharacterization = useWorkpieceCharacterizationItems(
      state.selectedMaterial,
      state.getOneSelectalDetal?.workpiece_characterization
    );
    emits('change-mat-zag', null);
    state.showMaterialListModal = true;
  } else if (state.resetMaterial === 'zam') {
    state.selectedZamMaterial = null;
    emits('change-mat-zag-zam', null);
    state.showZamMaterialListModal = true;
  }
};

onMounted(async () => {
  state.selectedMaterial = props.matZag;

  if (!state.getOneSelectalDetal) {
    detalStore.resetWorkpiceCharacterization();
  }
  state.workpieceCharacterization = useWorkpieceCharacterizationItems(
    state.selectedMaterial,
    state.getOneSelectalDetal?.workpiece_characterization
  );
  updateCharacteristic();
});
</script>

<style scoped>
div.table-yui-kit__border {
  margin-top: 15px;
}

table.table-yui-kit {
  margin: 0;
  border: none;
  font-size: 14px;
  table-layout: fixed;
  width: 100%;
}

table.table-yui-kit th.table-yui-kit__th {
  text-overflow: ellipsis;
  white-space: nowrap;
  overflow: hidden;
  padding: 0 8px;
}

table.table-yui-kit td.table-yui-kit__td {
  padding: 5px 9px;
  &.left {
    text-align: left;
  }
  & button.button-yui-kit {
    padding: 2px;
    & .icon-yui-kit {
      color: var(--color, var(--error-color));
    }
  }
  & .disabled-yui-kit {
    background-color: transparent;
    & .icon-yui-kit {
      --color: var(--text-light-color);
    }
  }
}

.table-input {
  width: 100%;
  font-size: 14px;
  height: 32px !important;
  margin-left: 0;
  --white: var(--background-light-color);

  & :deep(.input-yui-kit__input) {
    font-size: 14px !important;
  }

  &.input-number {
    --white: var(--primary-hover-light-color);

    & :deep(.input-yui-kit__input) {
      padding: 3px 6px !important;
    }
  }
}

:deep(fieldset.input-yui-kit.small.table-input) {
  & input.input-yui-kit__input {
    padding: 6.5px !important;
    padding-right: 0 !important;
  }
}

:global(input) {
  border-radius: 0;
  padding: 0;
  border: none;
}

table.table-yui-kit tr.table-yui-kit__tr:hover {
  --background: var(--white);
  cursor: default;
}

table.table-yui-kit thead tr.table-yui-kit__tr {
  height: 40px;
}

tr.table-yui-kit__tr:hover:has(td.table-yui-kit__td_buttons) {
  --background: var(--white);
}

.table-yui-kit__td_buttons {
  border: none;
  text-align: center;
  vertical-align: middle;
}

.editor__specification-characteristic__table {
  & h3 {
    margin: 0 0 15px;
    font-size: 18px;
  }
}

.characteristic__table-td__button {
  width: 75px;
  justify-content: center;
  margin: 0 auto;
  min-height: 30px !important;
  padding: 0;
}

span.characteristic__table-span {
  text-decoration: underline;
  cursor: pointer;
}

.characteristic__button-choose-modal {
  padding: 4px !important;
  min-height: 30px !important;
  & .icon-yui-kit {
    --color: var(--primary-color);
  }
  &.disabled-yui-kit {
    background-color: var(--button-neutral-color) !important;
    & .icon-yui-kit {
      --color: var(--text-neutral-color) !important;
    }
  }
}
</style>
