<template>
  <YTableNew class="coming-selected-table" :data-testid>
    <template #head>
      <YHeadTableRow
        class="coming-selected-table"
        :data-testid="`${dataTestid}-HeadRow`"
      >
        <YTableTh
          class="coming-selected-table__th coming-selected-table__th_article"
          :data-testid="`${dataTestid}-HeadRow-ThArticle`"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="coming-selected-table__th coming-selected-table__th_name"
          :data-testid="`${dataTestid}-HeadRow-ThName`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="coming-selected-table__th coming-selected-table__th_count-parish"
          :data-testid="`${dataTestid}-HeadRow-ThCountParish`"
        >
          Кол-во на приход
        </YTableTh>

        <YTableTh
          class="coming-selected-table__th coming-selected-table__th_max"
          :data-testid="`${dataTestid}-HeadRow-ThMax`"
        >
          Макс.доступное по отметкам
        </YTableTh>

        <YTableTh
          class="coming-selected-table__th coming-selected-table__th_plane"
          :data-testid="`${dataTestid}-HeadRow-ThPlane`"
        >
          План. дата прихода
        </YTableTh>

        <YTableTh
          class="coming-selected-table__th coming-selected-table__th_delete"
          :data-testid="`${dataTestid}-HeadRow-ThDelete`"
        />
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow
        v-for="coming in comings"
        :key="coming.id"
        class="coming-selected-table__row"
        :data-testid="`${dataTestid}-Row${coming.id}`"
      >
        <YTableTd
          class="coming-selected-table__td"
          :data-testid="`${dataTestid}-Row${coming.id}-TdDesignation`"
        >
          {{ coming.designation }}
        </YTableTd>

        <YTableTd
          class="coming-selected-table__td coming-selected-table__td_link"
          :data-testid="`${dataTestid}-Row${coming.id}-TdName`"
          @click="handleClickOnName(coming)"
        >
          {{ coming.name }}
        </YTableTd>

        <YTableTd
          v-if="isMetalloworking"
          class="coming-selected-table__td coming-selected-table__td_center"
          :data-testid="`${dataTestid}-Row${coming.id}-TdInput`"
        >
          <YInputNumber
            v-model="coming.countParish"
            class="coming-selected-table__input minor"
            size="small"
            is-integer
            :data-testid="`${dataTestid}-Row${coming.id}-TdInput-Input`"
            :max="coming.maxCreateKol"
            :min="coming.maxCreateKol ? 1 : 0"
            @click.stop
          />
        </YTableTd>

        <YTableTd
          v-if="isCbed"
          class="coming-selected-table__td coming-selected-table__td_center coming-selected-table__td_link"
          :data-testid="`${dataTestid}-Row${coming.id}-TdParish`"
          @click="unmountSelectKits(coming.id)"
        >
          {{ coming.countParish }}
        </YTableTd>

        <YTableTd
          class="coming-selected-table__td coming-selected-table__td_center"
          :data-testid="`${dataTestid}-Row${coming.id}-TdMax`"
        >
          {{ coming.maxCreateKol }}
        </YTableTd>

        <YTableTd
          class="coming-selected-table__td"
          :data-testid="`${dataTestid}-Row${coming.id}-TdShipment`"
        >
          {{ compareShipmentWorkingDate(coming) }}
        </YTableTd>

        <YTableTd
          class="coming-selected-table__td"
          :data-testid="`${dataTestid}-Row${coming.id}-TdDelete`"
          @click="unmountDelete(coming.id)"
        >
          <div
            class="coming-selected-table__wrapper"
            :data-testid="`${dataTestid}-Row${coming.id}-TdDelete-Wrapper`"
          >
            <YIcon
              class="coming-selected-table__icon"
              height="24"
              name="trashSmall"
              width="24"
              :data-testid="`${dataTestid}-Row${coming.id}-TdDelete-Wrapper-Icon`"
            />
          </div>
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalDetal
          v-if="state.isShowDetal"
          :id="state.selectedEntityId"
          :data-testid="`${dataTestid}-ModalDetal`"
          @unmount="unmountCloseModal"
        />

        <ModalProduct
          :id="state.selectedEntityId"
          :data-testid="`${dataTestid}-ModalProduct`"
          :open="state.isShowProduct"
          @unmount="unmountCloseModal"
        />

        <ModalCbed
          :id="state.selectedEntityId"
          :data-testid="`${dataTestid}-ModalCbed`"
          :open="state.isShowCbed"
          @unmount="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTableNew>
</template>

<script setup lang="ts">
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import {
  IComing,
  IComingSelectedTableEmit,
  IComingSelectedTableProps
} from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import {
  compareShipmentWorkingDate,
  EntityTypes,
  WaybilTypeComingEnums
} from '@pksep/zod-shared';
import { computed, reactive } from 'vue';

defineOptions({
  name: 'ComingSelectedTable'
});

const props = defineProps<IComingSelectedTableProps>();
const emit = defineEmits<IComingSelectedTableEmit>();

const isCbed = computed(() => props.type === WaybilTypeComingEnums.cbed);
const isMetalloworking = computed(
  () => props.type === WaybilTypeComingEnums.metal
);

const state = reactive<{
  isShowDetal: boolean;
  isShowProduct: boolean;
  isShowCbed: boolean;
  selectedEntityId: number | null;
}>({
  isShowCbed: false,
  isShowDetal: false,
  isShowProduct: false,
  selectedEntityId: null
});

const unmountDelete = (id: number): void => emit('unmount-delete', id);
const unmountSelectKits = (id: number): void => emit('unmount-select-kits', id);

/**
 * Закрывает модальные окна
 */
const unmountCloseModal = (): void => {
  state.isShowCbed = false;
  state.isShowDetal = false;
  state.isShowProduct = false;
};

const handleClickOnName = (coming: IComing): void => {
  state.selectedEntityId = coming.entityId;
  switch (coming.type) {
    case EntityTypes.detal:
      state.isShowDetal = true;
      break;

    case EntityTypes.cbed:
      state.isShowCbed = true;
      break;

    case EntityTypes.product:
      state.isShowProduct = true;
      break;

    default:
      break;
  }
};
</script>

<style scoped>
th.coming-selected-table__th {
  --th-horizontal-padding: 2px;
  line-height: 100%;
  height: 40px;
}

.coming-selected-table__th_article {
  width: 141px;
}

.coming-selected-table__th_name {
  width: 472px;
}

.coming-selected-table__th_count-parish {
  width: 130px;
}

.coming-selected-table__th_max,
.coming-selected-table__th_plane {
  width: 200px;
}

.coming-selected-table__th_delete {
  width: 50px;
}

.coming-selected-table__td {
  hyphens: auto;
  overflow-wrap: anywhere;
  --td-vertical-padding: 7px;
}

.coming-selected-table__td_center {
  text-align: center;
}

.coming-selected-table__td_link {
  color: var(--primary-color);
  text-decoration: underline;
  text-decoration-skip-ink: none;
  text-underline-offset: 3px;
  cursor: pointer;
}

.coming-selected-table__wrapper {
  display: flex;
  justify-content: center;
}

.coming-selected-table__icon {
  color: var(--error-color);
}

.coming-selected-table__input {
  width: 100%;
}
</style>
