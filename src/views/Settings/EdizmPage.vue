<template>
  <BasePage class="edizm-page" data-testid="EdizmPage">
    <template #title> {{ $t('views.settings.unitsOfMeasurement') }}</template>

    <template #default>
      <div class="edizm-page__row" data-testid="EdizmPage-Row">
        <div class="edizm-page__section" data-testid="EdzimPage-section">
          <EdizmTable
            class="edizm-page__table"
            :headers="state.headers"
            :sections="state.sections"
          />
        </div>
      </div>

      <Loader v-if="state.loader" />
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { onMounted, reactive } from 'vue';
import { useEdizmStore } from '@/stores/edizm';
import { ISectionTable } from '@/components/BaseTable/interface/interface';
import BasePage from '@/components/BasePage/BasePage.vue';
import EdizmTable from '@/components/Edizm/EdizmTable.vue';
import { getCurrentInstance } from 'vue';

const instance = getCurrentInstance();
const $tt = instance.appContext.config.globalProperties.$tt;
const edizmStore = useEdizmStore();
const state = reactive<{
  showIs: boolean;
  keyModals: number;
  loader: boolean;
  headers: [string, string];
  sections: ISectionTable<[string, string]>[];
}>({
  showIs: false,
  keyModals: random(20, 999),
  loader: false,
  headers: [
    $tt('unitDefignation', 'full record'),
    $tt('unitDefignation', 'short record')
  ],
  sections: []
});

const setSections = () => {
  state.sections = edizmStore.allTypeEdizm.map(type => ({
    id: type.id,
    title: $tt('typeUnits', type.name),
    values: type.edizm.map(edizm => ({
      name: $tt('unitDefignation', edizm.name),
      short_name: $tt('unitDefignation', edizm.short_name)
    }))
  }));
};

onMounted(async () => {
  state.loader = true;
  await edizmStore.getAllTypeEdizm();
  setSections();

  state.loader = false;
});
</script>
<style>
.edizm-page__row {
  display: flex;
  flex-wrap: wrap;
}

.edizm-page__section {
  padding: 15px 6px 15px 15px;
  border-radius: 5px;
  width: 100%;
  max-width: 550px;
  background-color: var(--white);
}

.edizm-page__table {
  max-height: calc(100vh - 189px);
}

.edizm-table th {
  text-align: start;
}
.edizm-table {
  width: 400px;
}
</style>
