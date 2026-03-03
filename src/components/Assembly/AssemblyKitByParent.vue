<template>
  <ModalRight
    v-bind="props"
    class="assembly-kit-by-parent"
    width="758px"
    :data-testid
    :loader="stateNew.loader"
    @unmount-close="closeModal"
    @unmount-end-animation="$emit('unmount-end-animation')"
    @unmount-unmounted="$emit('unmount-unmounted')"
  >
    <template #title> Наборы по родителям </template>

    <template #default>
      <div
        class="assembly-kit-by-parent__content"
        :data-testid="`${dataTestid}-Content`"
      >
        <YTable
          class="assembly-kit-by-parent__table"
          :data-testid="`${dataTestid}-TableMain`"
        >
          <template #head>
            <YHeadTableRow
              class="assembly-kit-by-parent__head-row"
              :data-testid="`${dataTestid}-TableMain-HeadRow`"
            >
              <YTableTh
                class="assembly-kit-by-parent__th assembly-kit-by-parent__th_designation"
                :data-testid="`${dataTestid}-TableMain-HeadRow-Designation`"
              >
                Обозначение
              </YTableTh>

              <YTableTh
                class="assembly-kit-by-parent__th assembly-kit-by-parent__th_name"
                :data-testid="`${dataTestid}-TableMain-HeadRow-Name`"
              >
                Наименование
              </YTableTh>

              <YTableTh
                class="assembly-kit-by-parent__th assembly-kit-by-parent__th_in-kits"
                :data-testid="`${dataTestid}-TableMain-HeadRow-InKits`"
              >
                В наборах
              </YTableTh>
            </YHeadTableRow>
          </template>

          <template #body>
            <YTableRow
              class="assembly-kit-by-parent__row"
              :data-testid="`${dataTestid}-TableMain-Row`"
            >
              <!-- Обозначение -->
              <YTableTd
                class="assembly-kit-by-parent__td center"
                :data-testid="`${dataTestid}-TableMain-Row-Designation`"
              >
                {{ stateNew.entity?.designation }}
              </YTableTd>

              <!-- Наименование -->
              <YTableTd
                class="assembly-kit-by-parent__td center"
                :data-testid="`${dataTestid}-TableMain-Row-Name`"
              >
                {{ stateNew.entity?.name }}
              </YTableTd>

              <!-- В наборах -->
              <YTableTd
                class="assembly-kit-by-parent__td center"
                :data-testid="`${dataTestid}-TableMain-Row-InKits`"
              >
                {{ stateNew.entity?.in_kit }}
              </YTableTd>
            </YTableRow>
          </template>
        </YTable>

        <TableAssemblyKits
          class="assembly-kit-by-parent__table"
          :data-testid="`${dataTestid}-TableKits`"
          :items="stateNew.itemsWithKits"
        />
      </div>
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Сборка => Левый сайдбар с задачами на отгрузку => задача с прочерком в графе дата
 * [DiscoveryConditions]:
 * Кликнул на "задачу, колонку с датой, где прочерк" => "Заказ, Примечание и т д"
 */

import { onMounted, reactive, watch } from 'vue';
import {
  IAssemblyKitByParent,
  ITableAssemblyKitItem
} from './interfaces/interfaces';
import { useAssembleStore } from '@/stores/assemble';
import {
  IGetKitsByParents,
  IzdType,
  ModelCbed,
  ModelProduct
} from '@pksep/zod-shared';
import ModalRight from '@/UI/ModalRight.vue';
import { IYModalEmit } from '@/UI/interfaces/interfaces';
import TableAssemblyKits from '@/components/Assembly/TableAssemblyKits.vue';

const assemblyStore = useAssembleStore();

const props = withDefaults(defineProps<IAssemblyKitByParent>(), {});
const emits = defineEmits<IYModalEmit>();

const stateNew = reactive<{
  loader: boolean;
  itemsWithKits: ITableAssemblyKitItem[];
  entity: ModelCbed | ModelProduct | null;
}>({
  loader: false,
  itemsWithKits: [],
  entity: null
});

const closeModal = (): void => {
  emits('unmount-close');
};

/**
 * Возвращает форматированные данные из запроса для таблицы
 * @param data
 */
const getTableAssemblyKitItem = (
  data: IGetKitsByParents
): ITableAssemblyKitItem[] => {
  const assign = {
    [IzdType.cbed]: 'СБ',
    [IzdType.detal]: 'Д',
    [IzdType.product]: 'ИЗД'
  };

  return data.parentKitList.map(item => {
    const type = assign[item.entity.type];

    return {
      id: item.entity.id,
      name: item.entity.name,
      designation: item.entity.designation,
      type: type,
      kits: item.kits.map(kit => ({
        id: kit.id,
        numberKit: kit.number_order,
        complited: kit.kolvo_collected,
        received: kit.quantity_received || 0
      }))
    };
  });
};

const init = async (): Promise<void> => {
  stateNew.loader = true;
  const data = await assemblyStore.getKitsByParents(
    props.entityId,
    props.entityType
  );
  stateNew.loader = false;

  if (!data) return closeModal();
  stateNew.entity = data.entity;
  stateNew.itemsWithKits = getTableAssemblyKitItem(data);
};

watch(
  () => props.open,
  async () => {
    try {
      if (props.open) {
        await init();
      } else {
        stateNew.entity = null;
        stateNew.itemsWithKits = [];
      }
    } catch (error) {
      console.error(error);
    }
  },
  {
    immediate: true
  }
);

onMounted(async () => {});
</script>

<style scoped>
.assembly-kit-by-parent__content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.assembly-kit-by-parent__table {
  color: var(--text-color);
}

th.assembly-kit-by-parent__th {
  line-height: 100%;
  height: 66px;
}
.assembly-kit-by-parent__th_designation {
  width: 170px;
}

.assembly-kit-by-parent__th_name {
  width: 330px;
}

.assembly-kit-by-parent__th_in-kits {
  width: 190px;
}
</style>
