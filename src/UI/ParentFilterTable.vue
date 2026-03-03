<template>
  <YTableSimple
    class="parent-filter__table"
    :data-testid="`${props.dataTestid}-Table`"
  >
    <template #head>
      <YHeadTableRowNew
        class="parent-filter-table__header-row"
        :data-testid="`${props.dataTestid}-Thead-TableRow`"
      >
        <YTableTh
          class="parent-filter-table__header-designation"
          :data-testid="`${props.dataTestid}-Thead-Designation`"
          >{{ $tt('parentFilter.table.designation') }}
        </YTableTh>
        <YTableTh
          class="parent-filter-table__header-name"
          :data-testid="`${props.dataTestid}-Thead-Name`"
          >{{ $tt('parentFilter.table.name') }}</YTableTh
        >
        <YTableTh
          class="parent-filter-table__header-remove"
          :data-testid="`${props.dataTestid}-Thead-Remove`"
        />
      </YHeadTableRowNew>
    </template>

    <template #body>
      <template v-for="[title, model] in state.tableItems" :key="title">
        <YTableRowNew
          v-if="model.entities.length > 0"
          :data-testid="`${props.dataTestid}-Tbody-TableRowTitleProduct`"
        >
          <YTableTd
            class="parent-filter-table__sub-header-title"
            colspan="3"
            :data-testid="`${props.dataTestid}-TableRow-TitleProduct`"
          >
            {{ $tt(title) }}
          </YTableTd>
        </YTableRowNew>
        <YTableRowNew
          v-for="item in model.entities"
          :key="item.id"
          :data-testid="`${props.dataTestid}-Tbody-TableRowProduct`"
        >
          <YTableTd
            :data-testid="`${props.dataTestid}-Tbody-DesignationProduct`"
          >
            {{ item?.designation }}
          </YTableTd>
          <YTableTd
            class="parent-filter__table-td__name"
            :data-testid="`${props.dataTestid}-Tbody-NameProduct`"
          >
            {{ item?.name }}
            <AlertTriangle
              v-if="item.attention"
              class="parent-filter__table-td__name-attention"
            />
            <DiscontinuedIcon
              v-if="item.discontinued"
              class="parent-filter__table-td__name-discontuned"
            />
          </YTableTd>
          <YTableTd :data-testid="`${props.dataTestid}-Tbody-RemoveProduct`">
            <YButton
              class="remove-button"
              size="little"
              type="ghost"
              :data-testid="`${props.dataTestid}-Remove-Button`"
              @click="deleteItem(item.id, item.type)"
            >
              <YIcon height="24" name="delete-small" width="24" />
            </YButton>
          </YTableTd>
        </YTableRowNew>
      </template>
    </template>
  </YTableSimple>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, reactive, watch } from 'vue';
import { useParentTableItems } from '@/UI/items/parent-filter';
import type {
  IParentTableItems,
  EntriesEntityType,
  IParentFilterTableEmits
} from './interfaces/parent-filter';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import { EntityTypes } from '@pksep/zod-shared';

const props = withDefaults(defineProps<IParentTableItems>(), {
  dataTestid: 'ParentFilter-Table',
  multiple: false
});

const emits = defineEmits<IParentFilterTableEmits>();

const state = reactive({
  tableItems: new Map()
});

const updateTableItems = (items: EntriesEntityType[]): void => {
  if (!items?.length) {
    state.tableItems.clear();
    return;
  }
  state.tableItems = useParentTableItems({
    entities: items
  });
};

watch(
  () => props.items,
  item => updateTableItems(item),
  { deep: true }
);

const deleteItem = (id: number, type: EntityTypes): void => {
  let items = [];
  state.tableItems.forEach(item => {
    if (item.entities) {
      if (props.multiple) {
        item.entities = item.entities.filter(
          entity => entity.id !== id || entity.type !== type
        );
        items = [...items, ...item.entities];
      } else {
        item.entities = item.entities.filter(entity => entity.id !== id);
        items = item.entities;
      }
    }
  });
  if (!items.length) {
    state.tableItems.clear();
  }

  emits('unmount-remove', items);
};

onMounted(() => updateTableItems(props.items));

onUnmounted(() => {
  state.tableItems.clear();
});
</script>

<style scoped>
table.simple-table-yui-kit.parent-filter__table {
  --th-vertical-padding: 7.5px;
  --th-horizontal-padding: 7px;
  --td-vertical-padding: 5px;
  --td-horizontal-padding: 5px;
  --border-radius: 10px;
  font-size: 12px;

  & th.table-th {
    line-height: 100%;
  }

  & th.parent-filter-table__header-designation {
    width: 110px;
    line-height: 100%;
  }

  & th.parent-filter-table__header-remove {
    width: 30px;
    line-height: 100%;
  }

  & td.parent-filter-table__sub-header-title {
    --td-vertical-padding: 2.5px;
    --td-font-size: 12px;
    color: var(--primary-color);
    font-weight: bold;
    text-align: center;
  }

  & td.table-td.parent-filter__table-td__name {
    & .parent-filter__table-td__name-attention {
      &:deep(svg.icon-yui-kit) {
        width: inherit;
        height: inherit;
      }
    }
  }
  & td {
    overflow: hidden;
    overflow-wrap: break-word;
  }

  & :deep(tbody.simple-table-yui-kit__body:has(tr.table-row:last-child)) {
    & .table-row > * {
      border-bottom: 0;
    }
  }
}

button.button-yui-kit.remove-button {
  padding: 1px;
  margin-left: -2px;

  & .icon-yui-kit {
    color: var(--color, var(--error-color));
  }
}
</style>
