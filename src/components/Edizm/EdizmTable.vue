<template>
  <YTableNew
    class="edizm-table"
    data-testid="EdizmTable"
    is-show-vertical-scroll
  >
    <template #colgroup>
      <col class="edizm-table__column" data-testid="EdizmTable-Col-1" />
      <col class="edizm-table__column" data-testid="EdizmTable-Col-2" />
    </template>

    <template #head>
      <YHeadTableRowNew data-testid="EdizmTable-HeadRow">
        <YTableTh
          v-for="(header, idh) in headers"
          :key="idh"
          class="edizm-table__th"
          :data-testid="`EdizmTable-HeadRow-th-${idh}`"
        >
          {{ header }}
        </YTableTh>
      </YHeadTableRowNew>
    </template>

    <template #body>
      <template v-for="(section, idx) in sections" :key="idx">
        <YTableRowNew
          v-if="section.title"
          colspan="2"
          :data-testid="`EdizmTable-SectionRow-${idx}`"
        >
          <YTableTd class="edizm-table__td edizm-table__td_title" colspan="2">
            {{ section.title }}
          </YTableTd>
        </YTableRowNew>

        <template v-for="(row, idz) in section.values" :key="row.id">
          <YTableRowNew :data-testid="`EdizmTable-BaseRow-${idx}-${idz}`">
            <YTableTd
              v-for="(column, idy) in row"
              :key="idy"
              class="edizm-table__td edizm-table__column"
              :data-testid="`EdizmTable-BaseRow-BaseTd-${idx}-${idz}-${idy}`"
            >
              {{ column }}
            </YTableTd>
          </YTableRowNew>
        </template>
      </template>
    </template>
  </YTableNew>
</template>

<script setup lang="ts">
import { IEdizmTable } from '@/components/Edizm/interfaces/interfaces';

defineOptions({
  name: 'EdizmTable'
});

defineProps<IEdizmTable>();
</script>

<style scoped>
.edizm-table {
  --th-vertical-padding: 18.5px;
  width: 100%;
}
.edizm-table__column:first-child {
  width: 319px;
}

.edizm-table__column:last-child {
  width: 199px;
}

.edizm-table__td {
  --td-vertical-padding: 11px;
}
.edizm-table__td:nth-child(2) {
  text-align: center;
}

.edizm-table__td_title {
  --td-vertical-padding: 10px;

  text-align: center;
  font-size: 16px;
  font-weight: 700;
  color: var(--primary-color);
}
</style>
