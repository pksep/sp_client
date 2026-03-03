<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      data-testid="ModalNewPosition-LeftClose"
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
    ></div>
    <div data-testid="ModalNewPosition-RightContent" :class="destroyModalRight">
      <div data-testid="ModalNewPosition-HiddenContent" :style="hiddens">
        <h3 data-testid="ModalNewPosition-Title">Добавить поставку</h3>
        <TableObjects
          data-testid="ModalNewPosition-TableObjects"
          @unmount="unmount_table"
        />

        <div
          v-if="state.position_list.length"
          data-testid="ModalNewPosition-PositionList"
        >
          <table data-testid="ModalNewPosition-Table" style="width: 90%">
            <thead data-testid="ModalNewPosition-TableHeader">
              <tr data-testid="ModalNewPosition-TableHeaderRow">
                <th data-testid="ModalNewPosition-TableHeader-Selected">
                  Выбранное
                </th>
                <th data-testid="ModalNewPosition-TableHeader-Type">Тип</th>
                <th data-testid="ModalNewPosition-TableHeader-Quantity">
                  Кол-во, м
                </th>
                <th
                  data-testid="ModalNewPosition-TableHeader-DeleteAll"
                  style="cursor: pointer"
                  @click="allItemsDel"
                >
                  <unicon
                    data-testid="ModalNewPosition-TableHeader-DeleteAllIcon"
                    fill="#ee0942d0"
                    name="glass-tea"
                    width="20"
                  />
                </th>
              </tr>
            </thead>
            <tbody data-testid="ModalNewPosition-TableBody">
              <tr
                v-for="pos of state.position_list"
                :key="pos.id"
                :data-testid="`ModalNewPosition-TableRow${pos.id}`"
              >
                <td :data-testid="`ModalNewPosition-TableRow-Name${pos.id}`">
                  {{ pos.name }}
                </td>
                <td :data-testid="`ModalNewPosition-TableRow-Type${pos.id}`">
                  {{ returnTypePositions(pos.type) }}
                </td>
                <td
                  class="center"
                  :data-testid="`ModalNewPosition-TableRow-Quantity${pos.id}`"
                >
                  {{ pos.kol }}
                </td>
                <td
                  class="center_block checkbox_parent"
                  style="border: none; border-bottom: 1px solid #e4e4e4ce"
                  :data-testid="`ModalNewPosition-TableRow-Delete${pos.id}`"
                >
                  <p
                    class="checkbox_block_det"
                    :data-testid="`ModalNewPosition-TableRow-DeleteIcon${pos.id}`"
                    @click="delProd(pos)"
                  ></p>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div
          class="container__out-btn-control"
          data-testid="ModalNewPosition-ButtonControlContainer"
        >
          <div
            v-if="state.hasAcess"
            class="btn-control out-btn-control"
            data-testid="ModalNewPosition-ButtonControl"
          >
            <button
              class="btn-status"
              data-testid="ModalNewPosition-CancelButton"
              @click="
                () => {
                  destroyModalF();
                }
              "
            >
              Отменить
            </button>
            <button
              class="btn-status btn-black"
              data-testid="ModalNewPosition-AddButton"
              @click="pushMaterial"
            >
              Добавить выбранное
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Приход на склад от поставщика и производства
 * [DiscoveryConditions]:
 * Кликнул на "создать приход" -> поставщик -> добавить новый
 */

import TableObjects from '@/components/Sclad/MatEqInstrTechTable.vue';
import { reactive, computed } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useAuthStore } from '@/stores/auth';
import { returnTypePosition, TypeCategoryEnum } from '@pksep/zod-shared';
import type { IDataTestidProp } from '@/utils/types/types';

const emits = defineEmits(['unmount']);
const authStore = useAuthStore();
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const state = reactive({
  position_list: [],

  loader: false,
  hasAcess: computed(() =>
    authStore.hasRoleAccess(
      'sclad',
      'changeEverything',
      'receiptsWarehouseForSuppliersAndProduction',
      true
    )
  )
});

const props = defineProps<IDataTestidProp>();

const unmount_table = data => {
  if (!data) return false;

  const { entity, type } = data;

  let check = true;
  for (const mat of state.position_list) {
    if (mat.entity.id == entity.id && mat.type == type) check = false;
  }
  // units_measurement
  if (check)
    state.position_list.push({
      kol: 1,
      name: entity.name,
      entity: entity,
      type: type
    });
  else check = true;
};

const returnTypePositions = (type: TypeCategoryEnum) =>
  returnTypePosition(type)[0];

const delProd = mat => {
  const arr = [];
  for (const item of state.position_list) {
    if (item.entity.id == mat.entity.id && item.entity.type == mat.entity.type)
      continue;
    arr.push(item);
  }
  state.position_list = arr;
};

const allItemsDel = () => {
  state.position_list = [];
};

const pushMaterial = () => {
  emits('unmount', state.position_list);
  destroyModalF();
};
</script>

<style scoped>
.out-btn-control {
  position: fixed;
  bottom: 10px;
  width: 36%;
}
.table_material {
  display: flex;
  height: 500px;
  width: 880px;
}
.checkbox_parent {
  height: 15px;
}
table {
  height: fit-content;
}
.content-modal-right-menu-hidden {
  animation: width-replace 1s 1 ease;
}
.content-modal-right-menu-hidden > div {
  animation: hidden-content-replace 1s 1 ease;
}
.content-modal-right-menu {
  animation: width 1s 1 ease;
  width: 60vw;
}
.left-block-modal {
  width: 40vw;
  animation: width-right 1s 1 ease;
}
.left-block-modal-hidden {
  animation: width-right-replace 1s 1 ease;
}
.content-modal-right-menu > div {
  animation: hidden-content 1s 1 ease;
}
@keyframes width {
  from {
    width: 1vw;
  }
  to {
    width: 60vw;
  }
}
@keyframes width-right {
  from {
    width: 0vw;
  }
  to {
    width: 40vw;
  }
}
@keyframes hidden-content {
  from {
    opacity: 0;
  }
  80% {
    opacity: 0;
  }
  90% {
    opacity: 0.5;
  }
  to {
    opacity: 1;
  }
}
@keyframes width-replace {
  from {
    width: 60vw;
  }
  to {
    width: 00vw;
  }
}
@keyframes width-right-replace {
  from {
    width: 40vw;
  }
  to {
    width: 0vw;
  }
}
@keyframes hidden-content-replace {
  from {
    opacity: 1;
  }
  20% {
    opacity: 0;
  }
  to {
    opacity: 0;
  }
}
</style>
