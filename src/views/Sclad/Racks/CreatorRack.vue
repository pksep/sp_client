<template>
  <BasePage
    id="racks-creator"
    class="racks-creator"
    :data-testid="props.dataTestid"
  >
    <template #title>
      {{ props.title }}
      <template v-if="props.type === ActionsEnum.update">
        №{{ state.rackRouterId }}
      </template>
    </template>
    <template #default>
      <div
        class="racks-creator__inputs"
        :data-testid="`${props.dataTestid}-Inputs`"
      >
        <label
          class="racks-creator__inputs-label"
          for="deept"
          :data-testid="`${props.dataTestid}-Label-Depth`"
        >
          {{ $tt('creator.racks.inputs.deept') }}
          <YInputNumber
            id="deept"
            v-model="state.deept"
            class="racks-creator__inputs-input"
            :data-testid="`${props.dataTestid}-Input-Depth`"
            :min="1"
            @keyup.enter="validateDeeptSize"
          />
        </label>
        <label
          class="racks-creator__inputs-label"
          for="x-size"
          :data-testid="`${props.dataTestid}-Label-XSize`"
        >
          {{ $tt('creator.racks.inputs.xSize') }}
          <YInputNumber
            id="x-size"
            v-model="state.size.x"
            class="racks-creator__inputs-input"
            :data-testid="`${props.dataTestid}-Input-XSize`"
            :min="1"
            @keyup.enter="shelfSizeChange"
          />
        </label>
        <label
          class="racks-creator__inputs-label"
          for="y-size"
          :data-testid="`${props.dataTestid}-Label-YSize`"
        >
          {{ $tt('creator.racks.inputs.ySize') }}
          <YInputNumber
            id="y-size"
            v-model="state.size.y"
            class="racks-creator__inputs-input"
            :data-testid="`${props.dataTestid}-Input-YSize`"
            :min="1"
            @keyup.enter="shelfSizeChange"
          />
        </label>
      </div>
      <div
        :class="[
          'racks-creator__table-wrapper',
          {
            'fit-content': state.size.x < 3
          }
        ]"
      >
        <div
          class="table-yui-kit__border"
          :data-testid="`${props.dataTestid}-Table-Border`"
        >
          <table
            class="table-yui-kit racks-creator-table"
            :data-testid="`${props.dataTestid}-Table`"
          >
            <thead :data-testid="`${props.dataTestid}-Thead`">
              <YTableRowNew :data-testid="`${props.dataTestid}-Tr-Header`">
                <YTableTh
                  v-for="index in state.shelfs[0].cells.length + 1"
                  :key="index"
                  class="header-title"
                  :data-testid="`${props.dataTestid}-Th-Header${index}`"
                >
                  <template v-if="index === 1">
                    {{ $tt('creator.racks.headerTitle') }}
                  </template>
                  <template v-else>
                    <div class="racks-creator__th-with-inputs">
                      №{{ index - 1 }}
                      <YInputNumber
                        id="y-size"
                        size="small"
                        is-integer
                        :data-testid="`${props.dataTestid}-Input-Width`"
                        :min="1"
                        :model-value="state.shelfs[0].cells[index - 2].width"
                        @update:model-value="
                          value => {
                            validateWidth(value, index - 2);
                          }
                        "
                      />
                    </div>
                  </template>
                </YTableTh>
              </YTableRowNew>
            </thead>
            <tbody :data-testid="`${props.dataTestid}-Tbody`">
              <YTableRowNew
                v-for="yIndex in state.shelfs.length"
                :key="`${yIndex}-y`"
                :data-testid="`${props.dataTestid}-Tr-Body${yIndex}`"
              >
                <YTableTd
                  v-for="xIndex in state.shelfs[0].cells.length + 1"
                  :key="`${xIndex}-x`"
                  class="racks-creator__td"
                  :data-testid="`${props.dataTestid}-Td${yIndex}-Body${xIndex}`"
                >
                  <template v-if="xIndex === 1">
                    <YInputNumber
                      id="y-size"
                      class="table-input"
                      size="small"
                      :data-testid="`${props.dataTestid}-Input-Height`"
                      :min="1"
                      :model-value="state.shelfs[yIndex - 1].height"
                      @update:model-value="
                        value => {
                          validateHeigth(value, yIndex - 1);
                        }
                      "
                    />
                  </template>
                  <template v-else>
                    П{{ state.shelfs.length - (yIndex - 1) }}-{{ xIndex - 1 }}
                  </template>
                </YTableTd>
              </YTableRowNew>
            </tbody>
          </table>
        </div>
      </div>
      <ButtonSaveAndCancel
        id="editor-buttons"
        exit-path="racks"
        route-name="rack-edit"
        :action="props.type"
        :data-testid="`${props.dataTestid}-EditorButtons`"
        :type="ActionEntityTypes.rack"
        @print="printRack"
        @save="createRack"
      />
      <QRTableRack
        v-if="state.isPrint"
        :items="state.shelfs"
        :rack-router-id="state.rackRouterId"
        @close="state.isPrint = false"
      />
      <Loader v-if="state.loader" :data-testid="`${props.dataTestid}-Loader`" />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import BasePage from '@/components/BasePage/BasePage.vue';
import { useRackStore } from '@/stores/rack';
import { reactive, watch, onBeforeMount, computed } from 'vue';
import { returnEmptyShelf } from '@/views/Sclad/Racks/ts/defaultData';
import { generateShelfArray } from '@/views/Sclad/Racks/ts/';
import { showMessage } from '@/utils';
import { useRoute, useRouter } from 'vue-router';
import { ActionEntityTypes, compressJson } from '@pksep/zod-shared';
import ButtonSaveAndCancel from '@/components/Editor/ButtonSaveAndCancel.vue';
import { ActionsEnum } from '@/layouts/enums/enums';
import QRTableRack from '@/components/Sclad/Rack/QRTableRack.vue';
import type { ICreatorRackProps } from './interfaces/interfaces';
import { isNaN } from 'lodash';

const rackStore = useRackStore();
const route = useRoute();
const router = useRouter();

const props = withDefaults(defineProps<ICreatorRackProps>(), {
  dataTestid: 'CreatorRack'
});

const state = reactive({
  loader: false,
  deept: 1,
  size: {
    x: 1,
    y: 1
  },
  isPrint: false,
  shelfs: [returnEmptyShelf()],
  rackRouterId: computed(() => Number(route.params.id)),
  oneRack: computed(() => rackStore.oneRack)
});

watch([() => state.size.x, () => state.size.y], value => {
  validateXSize(value[0]);
  validateYSize(value[1]);
  shelfSizeChange();
});

watch(
  () => state.deept,
  value => {
    validateDeeptSize(value);
  }
);

const shelfSizeChange = (): void => {
  if (state.size.x > 0 && state.size.y > 0) {
    state.shelfs = generateShelfArray(state.size.x, state.size.y, state.shelfs);
  }
};

const isValidNumber = (number: number) => !(Number(number) < 1);

const validateXSize = (value: number): void => {
  if (isValidNumber(value)) {
    state.size.x = Number(value);
  }
};

const validateDeeptSize = (value: number): void => {
  if (isValidNumber(value) && !isNaN(value)) {
    state.deept = Number(value);
  }
};

const validateYSize = value => {
  if (isValidNumber(value)) {
    state.size.y = Number(value);
  }
};

const validateHeigth = (value: number, indexToChangeHeight: number): void => {
  const newVal = Number(value);
  if (isValidNumber(value)) {
    state.shelfs = state.shelfs.map((currentShelf, shelfIndex) => {
      return {
        ...currentShelf,
        height:
          shelfIndex === indexToChangeHeight ? newVal : currentShelf.height
      };
    });
  }
};

const validateWidth = (value: number, indexToChangeWidth: number): void => {
  const newVal = Number(value);
  if (isValidNumber(value)) {
    state.shelfs = state.shelfs.map(currentShelf => {
      return {
        ...currentShelf,
        cells: currentShelf.cells.map((currentCell, cellIndex) => {
          return {
            ...currentCell,
            width: cellIndex === indexToChangeWidth ? newVal : currentCell.width
          };
        })
      };
    });
  }
};

const createRack = async (): Promise<void> => {
  state.loader = true;
  if (props.type === ActionsEnum.create) {
    const res = await rackStore.createRack({
      is_active: true,
      shelf: compressJson(JSON.stringify(state.shelfs)),
      deept: state.deept
    });
    if (res.id) {
      showMessage('', 'Стеллаж создан успешно', 's');
      const route = router.resolve({
        name: 'rack-edit',
        params: { id: res.id }
      });
      setTimeout(() => {
        router.push({
          path: route.fullPath
        });
      }, 3000);
    }
  } else if (props.type === ActionsEnum.update) {
    const res = await rackStore.updateRack({
      id: state.rackRouterId,
      is_active: true,
      shelf: compressJson(JSON.stringify(state.shelfs)),
      deept: state.deept
    });
    if (res.id) {
      showMessage('', 'Стеллаж обновлен успешно', 's');
      // state.isRackChanged = false;
      setTimeout(() => {
        router.push({
          path: route.fullPath
        });
      }, 1000);
    }
  }
  state.loader = false;
};

const printRack = (): void => {
  state.isPrint = true;
};

onBeforeMount(async () => {
  if (props.type === ActionsEnum.update) {
    state.loader = true;
    const res = await rackStore.getOneRack(Number(route.params.id));
    if (!res) {
      router.push({ name: 'not-found' });
      return;
    }
    state.size.x = res.shelf[0]?.cells?.length;
    state.size.y = res.shelf?.length;
    state.shelfs = res.shelf;
    state.deept = res.deept;
    state.loader = false;
  }
});
</script>

<style scoped>
main.racks-creator {
  display: grid;
  grid-template-columns: min-content;
  justify-content: start;
  gap: 10px;
}

table.racks-creator-table {
  border: none;
  table-layout: fixed;
  & th.header-title {
    --th-horizontal-padding: 8px;
    --th-vertical-padding: 18px;
    &:first-child {
      width: 160px;
    }
    &:nth-child(n + 2) {
      width: 132px;
    }
    & fieldset {
      width: 60px;
    }
  }
}

.racks-creator__th-with-inputs {
  display: flex;
  align-items: center;
  gap: 5px;
}

.table-yui-kit__border {
  overflow: auto;
  max-width: calc(100vw - 290px);
  width: 100%;
  max-height: calc(100vh - 403px);
}

.racks-creator__table-wrapper {
  padding: 12px;
  border-radius: 10px;
  background: var(--white);
}

.racks-creator__table-wrapper.fit-content {
  width: fit-content;
  & .table-yui-kit__border {
    width: initial;
  }
}

.racks-creator__inputs {
  display: flex;
  gap: 20px;
  border-radius: 10px;
  max-width: max-content;
  background: var(--white);
  padding: 20px;
  margin-top: -10px;
}

td.racks-creator__td {
  --td-vertical-padding: 5px;
  --td-horizontal-padding: 10px;
  &:nth-child(n + 2) {
    --td-vertical-padding: 11.5px;
    --td-horizontal-padding: 8px;
    text-align: left;
  }
}

label.racks-creator__inputs-label {
  --text-black: #181818;
  color: var(--text-black);
  font-size: 16px;
}

.table-input {
  width: 100%;
  font-size: 14px;
  margin-left: 0;
  --white: var(--primary-hover-light-color);
}

fieldset.racks-creator__inputs-input {
  --background: var(--primary-hover-light-color);
  margin-top: 11px;
  width: 91px;
}

tbody:has(tr.table-row:last-child) > td.table-td {
  border-bottom: 0;
}
</style>
