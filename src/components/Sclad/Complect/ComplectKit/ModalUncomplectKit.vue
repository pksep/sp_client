<template>
  <ModalRight
    v-bind="filteredProps"
    width="758px"
    :data-testid="props.dataTestid"
    @unmount-close="closeModal"
  >
    <template #title>Разкомплектовка</template>
    <template #default>
      <div data-testid="ModalUncomplectKit-RightContent">
        <div data-testid="ModalUncomplectKit-Hiddens">
          <h3
            style="margin: 0 0 15px 0"
            :data-testid="`ModalUncomplectKit-AssemblyInfo`"
          >
            Информация о сущности
          </h3>
          <div
            class="head-block"
            data-testid="ModalUncomplectKit-ContentWrapper"
          >
            <div data-testid="ModalUncomplectKit-AssemblyName">
              <span
                class="title"
                data-testid="ModalUncomplectKit-Cbed-Name-Label"
                >Наименование:
              </span>
              <span data-testid="ModalUncomplectKit-Cbed-Name">{{
                state.assembly?.cbed?.name
              }}</span>
              <YCopyIcon
                data-testid="ModalUncomplectKit-Cbed-Name-CopyIcon"
                style="min-width: 24px"
                :content="state.assembly?.cbed?.name"
              />
            </div>
            <div data-testid="ModalUncomplectKit-AssemblyDesignation">
              <span
                class="title"
                data-testid="ModalUncomplectKit-Cbed-Designation-Label"
                >Обозначение:
              </span>
              <span data-testid="ModalUncomplectKit-Cbed-Designation">{{
                state.assembly?.cbed?.designation
              }}</span>
              <YCopyIcon
                data-testid="ModalUncomplectKit-Cbed-Designation-CopyIcon"
                style="min-width: 24px"
                :content="state.assembly?.cbed?.designation"
              />
            </div>
          </div>
          <h3 :data-testid="`ModalUncomplectKit-AssemblyTitle`">
            Наборы для разкомплектовки
          </h3>
          <div :data-testid="`ModalUncomplectKit-AssemblyBlock`">
            <YTable :data-testid="`${props.dataTestid}-AssemblyTable`">
              <template #colspan>
                <col />
                <col style="width: 150px" />
                <col style="width: 135px" />
                <col style="width: 183px" />
              </template>
              <template #head>
                <YTableRow
                  :data-testid="`ModalUncomplectKit-AssemblyTableHeader`"
                >
                  <YTableTh
                    :data-testid="`ModalUncomplectKit-AssemblyTableHeaderKitNumber`"
                  >
                    № набора
                  </YTableTh>
                  <YTableTh
                    :data-testid="`ModalUncomplectKit-AssemblyTableHeaderKitQuantity`"
                  >
                    Кол-во в наборе
                  </YTableTh>
                  <YTableTh
                    :data-testid="`ModalUncomplectKit-AssemblyTableHeaderKitTransferred`"
                  >
                    Передано на сборку
                  </YTableTh>
                  <YTableTh
                    :data-testid="`ModalUncomplectKit-AssemblyTableHeaderUncomplect`"
                  >
                    К разкомплектовке
                  </YTableTh>
                </YTableRow>
              </template>
              <template #body>
                <YTableRow
                  v-for="(item, inx) of state.assemblyKits"
                  :key="inx"
                  :data-testid="`ModalUncomplectKit-AssemblyTableRow${item.id}`"
                >
                  <YTableTd
                    class="cetner"
                    :data-testid="`ModalUncomplectKit-AssemblyTableKitOrder${item.id}`"
                  >
                    {{
                      item?.number_order ||
                      new Date(item?.createdAt).toLocaleDateString('ru-RU')
                    }}
                  </YTableTd>
                  <YTableTd
                    class="center"
                    :data-testid="`ModalUncomplectKit-AssemblyTableKitCollected${item.id}`"
                  >
                    {{ item.kolvo_collected }}
                  </YTableTd>
                  <!-- Кол-во в наборе -->
                  <YTableTd
                    class="center"
                    :data-testid="`ModalUncomplectKit-AssemblyTableKitSubmitted${item.id}`"
                  >
                    {{ item.kolvo_submitted }}
                  </YTableTd>
                  <YTableTd
                    class="center"
                    :data-testid="`ModalUncomplectKit-AssemblyTableKitInput${item.id}`"
                  >
                    <YInputNumber
                      v-model="item.uncomplectQuntity"
                      class="minor"
                      size="small"
                      style="width: 140px"
                      is-integer
                      :disabled="item.kolvo_collected < 1"
                      :max="item.kolvo_collected"
                      :min="0"
                    />
                  </YTableTd>
                </YTableRow>
              </template>
            </YTable>
          </div>
        </div>
      </div>
    </template>
    <template #bottom>
      <div
        class="template-item-modal__bottom"
        :data-testid="`${props.dataTestid}-Bottom`"
      >
        <div
          class="center_block"
          :data-testid="`${props.dataTestid}-Bottom-ButtonsCenter`"
        >
          <YButton
            class="template-item-modal__button"
            type="outline"
            autofocus
            :data-testid="`${props.dataTestid}-Bottom-ButtonsCenter-Cancel`"
            @click="closeModal"
          >
            Отменить
          </YButton>

          <YButton
            class="template-item-modal__button"
            :data-testid="`${props.dataTestid}-Bottom-ButtonsCenter-Save`"
            :disabled="
              !state.hasAcess ||
              state.assemblyKits.every(ass => !Number(ass.uncomplectQuntity))
            "
            @click="startToWokring()"
          >
            Разкомплектовать
          </YButton>
        </div>
      </div>
    </template>
  </ModalRight>

  <Loader v-if="state.loader" data-testid="ModalUncomplectKit-Loader" />
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /complect_kit/0 Скомплектованные наборы
 * [DiscoveryConditions]:
 * Кликнул на "отметку выбора" - "кнопка Разкомплектовать"
 */

import { computed, reactive, watch } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useAssembleStore } from '@/stores/assemble';
import { IModalUncomplectKitProps } from '@/components/Sclad/Complect/interfaces/interfaces';
import ModalRight from '@/UI/ModalRight.vue';

const assembleStore = useAssembleStore();
const authStore = useAuthStore();
const emit = defineEmits(['unmount']);
const props = withDefaults(defineProps<IModalUncomplectKitProps>(), {});
const filteredProps = computed(() => {
  const copyProps = { ...props };
  delete copyProps.selectKit;
  return copyProps;
});
const state = reactive({
  loader: false,
  assembly: null,
  assemblyKits: [],
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'completeSets', true)
  )
});

const closeModal = (haveChange = false): void => {
  emit('unmount', haveChange);
};

const startToWokring = async (): Promise<void> => {
  const updatePromises = state.assemblyKits
    .filter(assemblyKit => assemblyKit.uncomplectQuntity)
    .map(async assemblyKit => {
      const { uncomplectQuntity, id } = assemblyKit;

      state.loader = true;
      const res = await assembleStore.fetchAssemblyKitUncomplect({
        kitId: id,
        uncomplectQuntity
      });
      state.loader = false;

      return res;
    });
  const results = await Promise.all(updatePromises);
  if (results.every(Boolean)) {
    closeModal(true);
  } else {
    closeModal(false);
  }
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      state.loader = true;

      state.assembly = {
        ...props.selectKit,
        assembly_kits: props.selectKit.assembly_kits.map(kit => {
          kit.uncomplectQuntity = 0;
          return kit;
        })
      };
      state.assemblyKits = state.assembly.assembly_kits;
      state.loader = false;
    } else {
      closeModal();
    }
  }
);
</script>

<style scoped>
h3 {
  font-size: 18px;
  margin: 20px 0 10px;
}
.head-block {
  border-radius: 10px;
  padding: 20px;
  background-color: var(--background-light-color);
  display: grid;
  gap: 15px;

  & > div {
    display: flex;
  }

  & span:not(.title) {
    hyphens: auto;
    word-break: break-word;
    margin-right: 13px;
  }

  & .title {
    color: var(--primary-color);
    margin-right: 10px;
  }

  & .operations {
    display: flex;
    min-height: 28px;

    & .title {
      padding-top: 4px;
    }
  }
}

.template-item-modal__bottom .center_block {
  gap: 20px;
}

.table-th {
  line-height: 18px !important;
  height: 66px;
}

.table-td {
  padding-block: 4px;
}
</style>
