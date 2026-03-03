<template>
  <ModalRight
    width="1633px"
    :data-testid="props.dataTestid"
    :open
    @close="closeModal"
  >
    <template #title>Производственный путь</template>
    <MiniLoader
      v-if="state.loader"
      data-testid="ModalOperationPathMetaloworking-Loader"
    />
    <div
      v-if="!state.loader"
      id="spec_table"
      data-testid="ModalOperationPathMetaloworking-LoadingBlock"
    >
      <Information
        v-if="state.fetchedMetaloworking?.detal"
        data-testid="ModalOperationPath-InformationDetal"
        style="margin-bottom: 100px"
        :entity="state.fetchedMetaloworking.detal"
        :entity-type="ActionEntityTypes.detal"
        :tech-process-id="state.fetchedMetaloworkingProcess?.id"
      />
      <div
        class="operation_table"
        data-testid="ModalOperationPathMetaloworking-OperationTable-Wrapper"
        style="margin: 20px 0"
      >
        <OperationPathInfo
          v-if="state.fetchedMetaloworkingProcess && state.fetchedMetaloworking"
          ref="operationTable"
          data-testid="ModalOperationPathMetaloworking-OperationTable"
          :izdeles="state.fetchedMetaloworking"
          :metaloworking-id="props.metaloworkingId"
          :tp="state.fetchedMetaloworkingProcess"
          @unmount-ban-mark="unmountBanMark"
          @unmount-change-operations="unmountChangeOperations"
          @unmount-mark="unmountSelectMark"
          @unmount-operation="unmountSelectOperation"
        />
        <h3
          v-else
          data-testid="ModalOperationPathMetaloworking-OperationTable-NotFound"
        >
          У данной детали нет активного тех процесса
        </h3>
      </div>
      <ComplectationTable
        v-if="!!state.fetchedMetaloworking?.detal"
        data-testid="ModalOperationPath-ComplectationTable"
        style="margin-bottom: 100px"
        :entity="state.fetchedMetaloworking?.detal"
        :entity-type="ActionEntityTypes.detal"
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
          data-testid="ModalOperationPathMetaloworking-Button-Print"
          type="outline"
          @click="printPage"
        >
          <template #left-icon>
            <YIcon height="16" name="printer" width="16" />
          </template>
          Печать
        </YButton>
        <YTooltip
          hint="Сначала выберите операцию"
          position="top-right"
          :is-can-show="!state.selectedOperation?.id"
        >
          <YButton
            data-testid="ModalOperationPathMetaloworking-Button-AddMark"
            style="height: 100%"
            type="outline"
            :disabled="!state.selectedOperation?.id"
            @click="addMarkChild"
          >
            Добавить отметку
          </YButton>
        </YTooltip>
      </div>
    </div>
  </ModalRight>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /metalloworkingsclad  Металлообработка склад
 * [DiscoveryConditions]:
 * Кликнул на "Операции"
 */
import OperationPathInfo from '@/components/Sclad/OperationPathInfo.vue';
import { computed, reactive, ref, watch } from 'vue';
import { useMetalworkingStore } from '@/stores/metaloworking';
import {
  IModalOperationPathMetaloworkingEmit,
  IModalOperationPathMetaloworkingProps
} from '@/components/Metalloworking/interfaces/interfaces';
import print from 'print-js';
import ModalRight from '@/UI/ModalRight.vue';
import Information from '@/components/Assembly/Information.vue';
import ComplectationTable from '@/components/Assembly/ComplectationTable.vue';
import {
  ActionEntityTypes,
  ModelMarks,
  ModelOperation
} from '@pksep/zod-shared';
import MiniLoader from '@/UI/MiniLoader.vue';

const metalworkingStore = useMetalworkingStore();
const emit = defineEmits<IModalOperationPathMetaloworkingEmit>();

const props = withDefaults(
  defineProps<IModalOperationPathMetaloworkingProps>(),
  {}
);

const state = reactive({
  fetchedMetaloworkingProcess: null,
  fetchedMetaloworking: null,

  shipments: null,
  komplect: [],
  mass_detal: 0,
  markSelected: null,
  selectedOperation: null,

  loader: false,
  characteristic: computed(() => {
    if (!state.fetchedMetaloworking?.detal?.workpiece_characterization)
      return '';
    return state.fetchedMetaloworking?.detal?.workpiece_characterization;
  })
});

const operationTable = ref();

const unmountSelectOperation = (operation: ModelOperation): void => {
  if (!operation.id) return;

  state.markSelected = null;
  state.selectedOperation = operation;
};

const unmountSelectMark = (mark: ModelMarks): void => {
  if (!mark.id) return;

  state.selectedOperation = null;
  state.markSelected = mark;
};

const unmountBanMark = (mark: ModelMarks): void => {
  emit('unmount-mark-ban', mark);
};

const unmountChangeOperations = (opreations: ModelOperation[]): void => {
  emit('unmount-change-operations', opreations);
};

const addMarkChild = () => {
  if (!state.selectedOperation?.id) return;

  operationTable.value.addMark(state.selectedOperation);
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
    ignoreElements: ['button_control'],
    documentTitle: 'Производственный путь детали',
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

  if (!props.detal) {
    const work = await metalworkingStore.fetchMetaloworkingById(
      props.metaloworkingId
    );

    if (work) {
      if (work.number_order.split('_').length > 1)
        work.number_order = work.number_order.split('_')[0];

      state.fetchedMetaloworkingProcess = work?.detal?.techProcesses || null;
      state.fetchedMetaloworking = work;

      if (work.number_order.split('_').length > 1)
        work.number_order = work.number_order.split('_')[0];
    }
  } else {
    state.fetchedMetaloworkingProcess = props.detal?.techProcesses || null;
    state.fetchedMetaloworking = { detal: props.detal };
  }

  try {
    if (props.detal) {
      const izd = props.detal;
      state.mass_detal = izd.characteristic[0].znach;

      if (izd.materialList) {
        const mat = izd.materialList;
        for (const m of mat) {
          state.komplect.push({
            type: 'РМ',
            designation: m.designation,
            name: m.name,
            quantity: m.quanity,
            units: m.units
          });
        }
      }
    }
  } catch (e) {
    console.error(e);
  }
  state.loader = false;
};

const closeModal = (): void => {
  emit('unmount-close');
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      if (!props.metaloworkingId) return closeModal();
      await initialize();
    }
  },
  {
    immediate: true
  }
);
</script>

<style scoped>
.operation_table {
  margin-bottom: 100px;
}
.head_block {
  display: flex;
  justify-content: space-between;
  background: #c1c1c1;
  padding-left: 10px;
  padding-right: 10px;
  flex-direction: column;
}
.head_block div {
  display: flex;
}
.head_block div p {
  width: 50%;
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

.main-fb-modal-block > p * {
  margin-left: 10px;
}

table {
  width: 100%;
}
table th {
  text-align: start;
}

.action-buttons {
  position: sticky;
  z-index: 9;
  width: 1573px;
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

.medium {
  height: 50px;
}
</style>
