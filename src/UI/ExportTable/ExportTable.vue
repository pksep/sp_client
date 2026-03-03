<template>
  <aside class="export-table" :data-testid="`${props.dataTestid}-Aside`">
    <h4 class="export-table__title" :data-testid="`${props.dataTestid}-Title`">
      <slot name="title">
        {{ $tt(`${state.setInformationOfExport}.title`) }}
      </slot>
    </h4>
    <p
      class="export-table__description"
      :data-testid="`${props.dataTestid}-Description`"
    >
      <span>*</span>
      <slot name="description">
        {{ $tt(`${state.setInformationOfExport}.description`) }}
      </slot>
    </p>
    <div class="export-table__table-wrapper">
      <YTable
        class="export-table__table"
        :data-testid="`${props.dataTestid}-Table`"
      >
        <template #head>
          <YHeadTableRow :data-testid="`${props.dataTestid}-Thead-Row`">
            <YTableTh
              class="export-table__table-th export-table__table-th_checkbox"
              :data-testid="`${props.dataTestid}-Thead-Checkbox`"
            >
              <div
                class="export-table__wrapper"
                data-testid="TotalCheckbox-Wrapper"
              >
                <YCheckbox
                  data-testid="Checkbox-AllItems"
                  size="small"
                  :disabled="state.columns.length === 0"
                  :model-value="
                    state.checkColumns.size === state.columns.length &&
                    state.columns.length > 0
                  "
                  @change="handleCheckAll"
                />
              </div>
            </YTableTh>

            <YTableTh
              class="export-table__table-th export-table__table-th_name"
              :data-testid="`${props.dataTestid}-Thead-Name`"
            >
              {{ $tt('exportTable.headerName') }}
            </YTableTh>
          </YHeadTableRow>
        </template>
        <template #search>
          <YSearch
            v-model="state.searchString"
            :data-testid="`${props.dataTestid}-Search`"
            :placeholder="$tt('exportTable.searchPlaceholder')"
          />
        </template>
        <template #body>
          <YTableRow
            v-for="(col, idx) of state.columns"
            :key="idx"
            :data-testid="`${props.dataTestid}-TbodyRow${idx}`"
            @click="handleSelect(col.field)"
          >
            <YTableTd
              class="center"
              :data-testid="`${props.dataTestid}-Tbody-Checkbox${toPascalCase(col.label)}`"
            >
              <div class="export-table__wrapper" data-testid="Checkbox-Wrapper">
                <YCheckbox
                  data-testid="Checkbox-Element"
                  size="small"
                  :model-value="state.checkColumns.has(col.field)"
                  @click.stop
                  @update:model-value="() => handleSelect(col.field)"
                />
              </div>
            </YTableTd>

            <YTableTd
              :data-testid="`${props.dataTestid}-Tbody-Name${toPascalCase(col.label)}`"
            >
              {{ $tt(`${props.translationPrefix}.${col.field}`) }}
            </YTableTd>
          </YTableRow>
        </template>
      </YTable>
    </div>
    <div
      class="export-table__table-buttons"
      :data-testid="`${props.dataTestid}-Buttons`"
    >
      <YButton
        class="export-table__table-button export-table__table-button_cancel"
        size="medium"
        type="outline"
        :data-testid="`${props.dataTestid}-Buttons-Cancel`"
        @click="handleCancel"
      >
        {{ $tt('exportTable.buttons.cancel') }}
      </YButton>

      <YButton
        class="export-table__table-button export-table__table-button_print"
        size="medium"
        :data-testid="`${props.dataTestid}-Buttons-Print`"
        :disabled="!isCanPrint"
        @click="handlePrint"
      >
        <template #left-icon>
          <YIcon height="16" name="printer" width="16" />
        </template>

        {{ $tt('exportTable.buttons.print') }}
      </YButton>
    </div>
  </aside>
</template>

<script setup lang="ts" generic="T extends string | number, ExportData">
import { reactive, computed, watch, ComputedRef } from 'vue';
import { $tt } from '@/utils/translate';
import { toPascalCase } from '@/utils';

import type {
  IExportTableEmits,
  IExportTableItems,
  IExportTableProps
} from './interface/interface';
import printJS from 'print-js';
import { ExportTypesEnum } from './interface/interface';

const props = withDefaults(defineProps<IExportTableProps<T, ExportData>>(), {
  dataTestid: 'ExportTable',
  type: ExportTypesEnum.pdf
});

const emits = defineEmits<IExportTableEmits>();

const isCanPrint = computed(() => state.checkColumns.size !== 0);

const state = reactive<{
  checkColumns: Set<number | string>;
  setInformationOfExport: ComputedRef<string>;
  columns: IExportTableItems<T>[];
  searchString: string;
}>({
  checkColumns: new Set(),
  setInformationOfExport: computed(() =>
    props.type === ExportTypesEnum.pdf ? 'exportTable.pdf' : 'exportTable.excel'
  ),
  columns: [],
  searchString: ''
});

const unmountSelect = (): void => {
  emits('unmount-select', state.checkColumns);
};

const handleCheckAll = (isSelected: boolean | null): void => {
  if (isSelected === null) return;
  if (isSelected) {
    state.columns.forEach(item => state.checkColumns.add(item.field));
  } else state.checkColumns.clear();
  unmountSelect();
};

const handleSelect = (id: string | number): void => {
  if (state.checkColumns.has(id)) {
    state.checkColumns.delete(id);
  } else {
    state.checkColumns.add(id);
  }
  unmountSelect();
};

const initColumns = (cols: unknown[]): void => {
  state.columns = JSON.parse(JSON.stringify(cols));
};

const handleSearch = (key: string): void => {
  state.checkColumns.clear();
  if (key !== '') {
    state.columns = JSON.parse(
      JSON.stringify(
        props.columns.filter(col =>
          key
            .toLowerCase()
            .split(' ')
            .every(val =>
              $tt(`${props.translationPrefix}.${col.field}`)
                .toLowerCase()
                .includes(val)
            )
        )
      )
    );
    return;
  }
  initColumns(props.columns);
};

watch(
  () => state.searchString,
  () => {
    handleSearch(state.searchString);
  }
);

const handleCancel = (): void => {
  state.checkColumns.clear();
  emits('unmount-cancel');
};

const handlePrint = (): void => {
  const columns = state.columns
    .map(column => {
      if (state.checkColumns.has(column.field)) {
        return {
          field: column.field,
          displayName: $tt(`${props.translationPrefix}.${column.field}`)
        };
      }
    })
    .filter(Boolean);
  if (!props.onUnmountPrint) {
    printJS({
      printable: [...props.elements],
      properties: columns,
      type: 'json',
      documentTitle: $tt(`${props.translationPrefix}.export.title`),
      onPrintDialogClose: () => handleCancel(),
      style: `
      @media print {
        * {
          text-align: center !important;
        }
    `
    });
  } else {
    emits('unmount-print');
  }
};

watch(
  () => props.columns,
  newVal => {
    initColumns(newVal);
  },
  { immediate: true }
);
</script>

<style scoped>
aside.export-table {
  display: grid;
  align-content: start;
  padding: 15px;
  box-shadow: 0px 0px 22px 0px #00000008;
  background: var(--white);
  gap: 10px;
  border-radius: 10px;
}

h4.export-table__title,
p.export-table__description {
  margin: 0;
}

h4.export-table__title {
  font-size: 20px;
}

p.export-table__description {
  font-size: 14px;
  & span {
    --red1: var(--error-dark-color);
    color: var(--red1);
  }
}

.export-table__table-buttons {
  width: 100%;
  display: flex;
  gap: 10px;
  padding: 15px;
  justify-content: center;
  background-color: var(--white);
  border-radius: 10px;
  box-shadow: 0px 0px 22px 0px #00000012;
}

.export-table__table-wrapper {
  background: transparent;
  height: calc(100vh - var(--export-table-offset, 350px));
  & .export-table__table {
    max-height: calc(100vh - var(--export-table-offset, 350px));
  }
}

.export-table__table {
  --th-vertical-padding: 25px;
  --th-horizontal-padding: 8px;
  & td,
  th {
    --td-vertical-padding: 11px;
    line-height: 100%;
  }
  & th.export-table__table-th_checkbox {
    width: 50px;
  }
  & th.export-table__table-th_name {
    width: 225px;
  }
}

:deep(tr.table-new-yui-kit__search) {
  --th-vertical-padding: 5px;
  --th-horizontal-padding: 5px;
  & th {
    background: var(--white);
  }
}

button.export-table__table-button {
  gap: 10px;
}

.export-table__wrapper {
  display: flex;
  justify-content: center;
}
</style>
