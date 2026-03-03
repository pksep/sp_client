<template>
  <div v-if="state.entity" class="tooltiptext" :data-testid="props.dataTestid">
    <table data-testid="MarkTooltip-Table">
      <thead data-testid="MarkTooltip-Thead">
        <tr data-testid="MarkTooltip-Thead-TableRow">
          <th data-testid="MarkTooltip-Thead-TypeIzd">Тип объекта</th>
          <th data-testid="MarkTooltip-Thead-Name">Название операции</th>
          <th data-testid="MarkTooltip-Thead-EntityName">Наименование</th>
          <th data-testid="MarkTooltip-Thead-EntityDesignation">Обозначение</th>
          <th data-testid="MarkTooltip-Thead-UserName">Инициалы</th>
          <th data-testid="MarkTooltip-Thead-Quantity">Кол-во сделанных</th>
          <th data-testid="MarkTooltip-Thead-DateBuild">Дата выполнения</th>
        </tr>
      </thead>

      <tbody data-testid="MarkTooltip-Tbody">
        <tr class="td-row" data-testid="MarkTooltip-Tbody-TableRow">
          <td data-testid="MarkTooltip-Tbody-TypeIzd">
            {{
              state.entity?.typeIzd === ProductionOperationType.assembly
                ? 'СБ:'
                : 'Д'
            }}
          </td>
          <td data-testid="MarkTooltip-Tbody-Name">
            {{
              state.entity?.current?.name
                ? `${state.entity?.current?.name}. ${state.entity?.current?.full_name}`
                : '-'
            }}
          </td>
          <td data-testid="MarkTooltip-Tbody-EntityName">
            {{ state.entity?.entityName || '-' }}
          </td>
          <td data-testid="MarkTooltip-Tbody-EntityDesignation">
            {{ state.entity?.entityDesignation || '-' }}
          </td>
          <td data-testid="MarkTooltip-Tbody-UserName">
            {{ state.entity?.userName }}
          </td>
          <td data-testid="MarkTooltip-Tbody-Quantity">
            <span style="font-weight: bold"
              >{{ moreMinusNum(state.entity.kol) }}
            </span>
          </td>
          <td data-testid="MarkTooltip-Tbody-DateBuild">
            {{ state.entity?.dateBuild || '-' }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="MarkTooltip-Loader" />
  </div>
</template>
<script setup lang="ts">
import { moreMinusNum, ProductionOperationType } from '@pksep/zod-shared';
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { useMarkStore } from '@/stores/marks';
import { onMounted, reactive } from 'vue';
import { showMessage } from '@/utils';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const marksStore = useMarkStore();

const state = reactive({
  loader: false,
  entity: null
});

const getMarkInfo = async (markId: number): Promise<void | boolean> => {
  if (!markId) return false;
  try {
    state.loader = true;
    const entity = await marksStore.fetchOneMark(markId, true);
    if (!entity) {
      return showMessage(
        'Информация недоступна',
        'Отметка находится в архиве',
        'w'
      );
    }
    const mark = entity?.current?.marks.find(mark => mark.id === markId);

    state.entity = {
      ...entity,
      userName: mark.user?.login || '-',
      kol: mark.kol - mark.quantity_shipped
    };
    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;
  await getMarkInfo(props.entityId);
  state.loader = false;
});
</script>
