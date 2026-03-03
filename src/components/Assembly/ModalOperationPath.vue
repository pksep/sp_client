<template>
  <ModalRight
    width="1663px"
    :data-testid="props.dataTestid"
    :open="props.open"
    @close="closeModal"
  >
    <template #title>Производственный путь</template>
    <div v-if="!state.loader" id="spec_table">
      <Information
        v-if="!!state.fetchedAssemble?.cbed"
        data-testid="ModalOperationPath-InformationCbed"
        style="margin-bottom: 100px"
        :entity="state.fetchedAssemble.cbed"
        :entity-type="state.typeIzd"
        :tech-process-id="state.fetchedAssembleTechProcess?.id"
      />
      <div
        data-testid="ModalOperationPath-OperationTable-Wrapper"
        style="margin: 20px 0"
      >
        <OperationTable
          v-if="state.fetchedAssembleTechProcess"
          ref="refsOperationTable"
          data-testid="ModalOperationPath-OperationTable"
          :is-assembly="true"
          :izdeles="state.fetchedAssemble"
          :tp="state.fetchedAssembleTechProcess"
          @unmount-change-operations="unmountChangeOperations"
          @unmount-mark="unmountSelectMark"
          @unmount-operation="unmountSelectOperation"
        />
        <h3 v-else data-testid="ModalOperationPath-h3-noActiveTechProcess">
          У данной сборки нет активного тех процесса
        </h3>
      </div>

      <ComplectationTable
        v-if="state.fetchedAssemble?.cbed"
        data-testid="ModalOperationPath-ComplectationTable"
        style="margin-bottom: 100px"
        :collected="state.fetchedAssemble?.collected"
        :entity="state.fetchedAssemble?.cbed"
        :entity-type="state.fetchedAssemble?.type_izd"
      />
      <div
        id="button_control"
        class="action-buttons"
        data-testid="ModalOperationPath-ContainerOutBtnControl"
      >
        <YButton
          data-testid="ModalOperationPath-btn-Update"
          type="outline"
          @click="initialize()"
        >
          Обновить
        </YButton>
        <YButton
          data-testid="ModalOperationPath-btn-StatusPrint"
          type="outline"
          @click="printPage"
        >
          <template v-slot:left-icon>
            <YIcon height="16" name="printer" width="16" />
          </template>
          Печать
        </YButton>

        <YTooltip
          hint="Сначала выберите операцию"
          hint-class="button-tooltip"
          position="top-right"
          :is-can-show="
            !state.selectedOperation?.id || state.selectedOperation?.idx === 1
          "
        >
          <YButton
            data-testid="ModalOperationPath-btn-StatusAddMark"
            type="outline"
            :disabled="
              !state.selectedOperation?.id || state.selectedOperation?.idx === 1
            "
            @click="addMarkChild"
          >
            Добавить отметку
          </YButton>
        </YTooltip>
      </div>
    </div>
    <Loader v-if="state.loader" data-testid="ModalOperationPath-Loader" />
  </ModalRight>
</template>

<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /assembly Сборка
 * [DiscoveryConditions]:
 * Кликнул на ячейку в колонке Операции "Иконка крестика"
 */

import ComplectationTable from '@/components/Assembly/ComplectationTable.vue';
import OperationTable from '@/components/Sclad/OperationPathInfo.vue';
import { reactive, ref, watch } from 'vue';
import print from 'print-js';
import { useAssembleStore } from '@/stores/assemble';
import {
  IModalOperationPathEmit,
  IModalOperationPathProps
} from '@/components/Assembly/interfaces/interfaces';
import ModalRight from '@/UI/ModalRight.vue';
import Information from '@/components/Assembly/Information.vue';
import { ActionEntityTypes, ModelOperation } from '@pksep/zod-shared';

const assembleStore = useAssembleStore();

const emits = defineEmits<IModalOperationPathEmit>();

const props = withDefaults(defineProps<IModalOperationPathProps>(), {});

const refsOperationTable = ref(null);

const state = reactive({
  tp: null,

  loader: false,
  fetchedAssembleTechProcess: null,
  fetchedAssemble: null,

  typeOperation: null,

  markSelected: null,
  selectedOperation: null,
  typeIzd: ActionEntityTypes.cbed
});

const unmountSelectOperation = operation => {
  if (!operation.id) return;

  state.markSelected = null;
  state.selectedOperation = operation;
};

const unmountChangeOperations = (newOperations: ModelOperation[]): void => {
  emits('unmount-change-options', newOperations);
};

const unmountSelectMark = mark => {
  if (!mark.id) return;

  state.selectedOperation = null;
  state.markSelected = mark;
};

const addMarkChild = () => {
  if (!state.selectedOperation?.id) return;
  refsOperationTable.value.addMark(state.selectedOperation);
  state.selectedOperation = null;
};

const printPage = (): void => {
  const style = document.createElement('style');
  style.textContent = `.link { color: black !important; }`;
  document.head.appendChild(style);
  print({
    printable: 'spec_table',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Производственный путь',
    font_size: '10pt',
    maxWidth: '100%',
    style: `
      @media print {
        * {
          overflow: visible !important;
          height: auto !important;
        }
        body {
          zoom: 0.8;
        }
      }
    `
  } as any);
  style.remove();
};

const initialize = async () => {
  state.loader = true;

  const assemble = await assembleStore.fetchAssembleById(props.assembleId);

  if (!assemble) {
    state.loader = false;
    return;
  }
  state.typeIzd = assemble.type_izd as ActionEntityTypes;

  state.fetchedAssembleTechProcess = assemble?.cbed?.techProcesses || null;
  state.fetchedAssemble = assemble;

  state.loader = false;
};

const closeModal = (): void => {
  emits('unmount-close');
};

watch(
  () => props.open,
  async () => {
    if (!props.open) {
      return;
    }
    if (!props.assembleId) return closeModal();
    await initialize();
  }
);
</script>

<style scoped>
.table-end {
  margin-bottom: 100px;
}
.span-type-files-pdf {
  height: 500px;
}
#viewer-frame-pdf {
  width: 100%;
  height: 100%;
}
.abnf {
  padding: 10px;
  cursor: pointer;
}
.slider {
  margin: 5px;
  display: flex;
  justify-content: space-between;
  align-content: center;
  padding: 10px;
  user-select: none;
}
.left-block {
  width: 40%;
}
.left-block p {
  margin-top: 8px;
}
.left-block p span {
  padding: 2px;
}
.right-block {
  width: 60%;
  display: flex;
  justify-content: flex-end;
  flex-direction: column;
}
textarea {
  height: 90px;
  width: 90%;
  border: 1px solid #d3d3d3;
  border-radius: 4px;
}
h4 {
  font-weight: inherit;
  font-size: 20px;
}
.main-fb-modal-block p {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
}
.main-fb-modal-block {
  display: flex;
  flex-wrap: wrap;
  width: 100%;
  justify-content: space-between;
}
.main-fb-modal-block > p * {
  margin-left: 10px;
}
.fb-img-block {
  width: 100%;
  height: 300px;
}

.action-buttons {
  position: sticky;
  z-index: 9;
  width: 1603px;
  height: 80px;
  border-radius: 10px;
  display: flex;
  justify-content: end;
  align-items: center;
  gap: 15px;
  padding: 15px;
  bottom: 30px;
  box-shadow: 0 0 22px 0 #00000012;
  background-color: var(--white);
}

:deep(.button-tooltip) {
  position: fixed !important;
  --hint-width: 235px;
  left: auto !important;
  transform: none !important;
  right: 100px;
}

.medium {
  height: 50px;
}
</style>
