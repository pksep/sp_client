<template>
  <YModal
    class="modal-chain"
    :data-testid="props.dataTestid"
    :open="state.openModal"
    @close="closeModal"
  >
    <ModalLoader v-if="state.loader" data-testid="ModalDetal-Loader" />
    <section
      v-else-if="!isEmptyF(state.selectedAction)"
      class="short-information"
      :data-testid="`${props.dataTestid}-SectionInformation`"
    >
      <h3
        class="short-information__headings"
        :data-testid="`${props.dataTestid}-SectionInformation-Heading`"
      >
        Цепочка событий
      </h3>

      <div class="modal-history-action__information">
        <span class="modal-chain-action__information-title">
          Автор события:
        </span>
        {{ state.selectedAction?.user?.login }}
      </div>
      <div class="modal-history-action__information">
        <span class="modal-chain-action__information-title">
          Дата создания:
        </span>
        {{ getLocalDate(state.selectedAction?.createdAt, '-') }}
      </div>

      <VueFlow
        class="interaction-flow"
        fit-view-on-init
        :edges="edges"
        :node-types="nodeTypes"
        :nodes="nodes"
      />
    </section>
  </YModal>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /addorder/false/false/0 Создать заказ
 * [DiscoveryConditions]:
 * Кликнул на "Выбрать" выбрал изделие и далее дважды кликнул на ячейку с типом "Д" в столбце "Наименование СБ или детали"
 */

import { isEmpty } from 'lodash';
import { markRaw, onMounted, reactive, ref, watch } from 'vue';
import { VueFlow } from '@vue-flow/core';
import ModalLoader from '@/UI/ModalLoader.vue';
import { useActionsStore } from '@/stores/actions';
import { IModalChainProps } from './interfaces/interfaces';
import BlockNumberNode from './BlockNumberNode.vue';
import { getLocalDate } from '@/utils/date/date-to-locale';

const actionStore = useActionsStore();

const emits = defineEmits(['unmount']);
const props = withDefaults(defineProps<IModalChainProps>(), {});

const state = reactive({
  openModal: false,
  loader: false,
  selectedAction: null
});

const nodes = ref([]);
const edges = ref([]);
const nodeTypes = {
  blockNumber: markRaw(BlockNumberNode)
};

watch(
  () => props.open,
  async () => {
    state.openModal = props.open;
    if (props.open) await setActualData();
  }
);

const isEmptyF = entity => {
  return isEmpty(entity);
};

const closeModal = (): void => {
  state.openModal = false;
  setTimeout(() => emits('unmount'), 10);
};

const setActualData = async (): Promise<void> => {
  if (!props.actionId) closeModal();

  state.loader = true;
  state.selectedAction = await actionStore.fetchActionWithChilds(
    props.actionId
  );

  nodes.value = [];
  edges.value = [];

  const isCurrentUsed = state.selectedAction?.id === props.actionId;

  nodes.value.push({
    id: `${state.selectedAction?.id}`,
    type: 'blockNumber',
    data: {
      label: `${state.selectedAction?.parsedActionsText?.join(', \n')}`,
      createdAt: state.selectedAction?.createdAt,
      used: isCurrentUsed
    },
    position: { x: 0, y: 0 }
  });

  calculateTreeLayout(state.selectedAction, 0, -250, 250, isCurrentUsed);

  state.loader = false;
};

const calculateTreeLayout = (
  parentAction: any,
  level: number,
  minX: number,
  maxX: number,
  isUsedBranch: boolean = false
): void => {
  if (!parentAction?.child_actions?.length) return;

  const childCount = parentAction.child_actions.length;
  const step = (maxX - minX) / (childCount + 1);

  parentAction.child_actions.forEach((childAction, index) => {
    const x = minX + step * (index + 1);
    const y = (level + 1) * 100;

    const isChildUsed = isUsedBranch || childAction.id === props.actionId;

    nodes.value.push({
      id: `${childAction.id}`,
      type: 'blockNumber',
      data: {
        label: `${childAction?.parsedActionsText?.join(', \n')}`,
        createdAt: childAction?.createdAt,
        used: isChildUsed
      },
      position: { x, y }
    });

    edges.value.push({
      id: `${parentAction?.id}-${childAction.id}`,
      source: `${parentAction?.id}`,
      target: `${childAction.id}`
    });

    const childWidth = (maxX - minX) * 0.7;
    const childMinX = x - childWidth / 2;
    const childMaxX = x + childWidth / 2;

    calculateTreeLayout(
      childAction,
      level + 1,
      Math.max(minX, childMinX),
      Math.min(maxX, childMaxX),
      isChildUsed
    );
  });
};

onMounted(async () => {
  if (!props.actionId) {
    return (state.openModal = false);
  }
  if (!props.open) {
    state.openModal = true;
  }

  await setActualData();
});
</script>

<style scoped>
@import url('@/assets/style/short-information.css');
@import url('https://cdn.jsdelivr.net/npm/@vue-flow/core@1.45.0/dist/style.css');
@import url('https://cdn.jsdelivr.net/npm/@vue-flow/core@1.45.0/dist/theme-default.css');
@import url('https://cdn.jsdelivr.net/npm/@vue-flow/controls@latest/dist/style.css');
@import url('https://cdn.jsdelivr.net/npm/@vue-flow/minimap@latest/dist/style.css');
@import url('https://cdn.jsdelivr.net/npm/@vue-flow/node-resizer@latest/dist/style.css');

.short-information__characteristic_har:not(:last-child) {
  border-bottom: 0.5px solid var(--border-color);
}

.interaction-flow {
  height: 600px;
  width: 100%;
  background-color: #f8f8f8;
}

.modal-chain {
  width: 1124px;
  height: 100%;
  overflow-y: scroll;
}

.short-information__characteristic-table {
  padding: 8px 20px;
}

.modal-chain-action__information-title {
  color: var(--primary-color);
}
</style>
