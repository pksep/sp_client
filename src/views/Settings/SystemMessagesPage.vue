<template>
  <BasePage class="messages-page" data-testid="SystemMessagesPage">
    <template #title>Системные сообщения</template>
    <div class="messages-page__column">
      <div class="messages-page__panel">
        <YTableNew
          class="messages-page__table"
          is-show-horizontal-scroll
          is-show-vertical-scroll
        >
          <template #head>
            <YHeadTableRowNew>
              <YTableTh
                v-for="column in columns"
                :key="column"
                class="messages-page__heading messages-page__cell"
                >{{ column }}</YTableTh
              >
            </YHeadTableRowNew>
          </template>
          <template #search>
            <YSearch
              v-model="search"
              class="messages-page__search"
              data-testid="SystemMessages-Search"
              placeholder="Поиск по заголовку или описанию"
              show-history
            />
          </template>
          <template #body>
            <YTableRowNew
              v-for="(rule, index) in filtered"
              :key="rule.id"
              :data-testid="'SystemMessages-Row-' + rule.id"
              class="messages-page__row"
              :class="{
                'messages-page__row_selected': selected?.id === rule.id
              }"
              @click="selectedId = rule.id"
            >
              <YTableTd class="messages-page__cell">{{ index + 1 }}</YTableTd>
              <YTableTd class="messages-page__cell">{{ rule.title }}</YTableTd>
              <YTableTd class="messages-page__cell">{{
                rule.description
              }}</YTableTd>
              <YTableTd class="messages-page__cell">{{
                severityLabels[rule.severity]
              }}</YTableTd>
              <YTableTd class="messages-page__cell">{{
                triggerText(rule.trigger)
              }}</YTableTd>
            </YTableRowNew>
          </template>
        </YTableNew>
      </div>
      <div class="messages-page__actions">
        <YButton
          class="messages-page__button"
          data-testid="SystemMessages-Create"
          :size="SizesEnum.small"
          :disabled="loading || loadFailed"
          @click="edit('create')"
        >
          <template #left-icon>
            <YIcon :name="IconNameEnum.plus" :height="16" :width="16" />
          </template>
          Создать
        </YButton>
        <YButton
          class="messages-page__button"
          data-testid="SystemMessages-Edit"
          :size="SizesEnum.small"
          :disabled="!selected"
          @click="edit('edit')"
        >
          <template #left-icon>
            <YIcon :name="IconNameEnum.editing" :height="16" :width="16" />
          </template>
          Редактировать
        </YButton>
        <YButton
          class="messages-page__button"
          data-testid="SystemMessages-Delete"
          :size="SizesEnum.small"
          :disabled="!selected || deleting"
          @click="confirmId = selected?.id"
        >
          <template #left-icon>
            <YIcon :name="IconNameEnum.archive" :height="16" :width="16" />
          </template>
          Удалить
        </YButton>
      </div>
    </div>
    <SystemMessageEditor
      v-if="editor"
      :rule="editor.rule"
      :events="events"
      :operations="operations"
      @close="editor = null"
      @saved="onSaved"
    />
    <ModalConfirm
      v-if="confirmId !== undefined"
      :open="true"
      data-testid="SystemMessages-ConfirmRemove"
      cancel-label="Отмена"
      confirm-label="Удалить"
      @unmount-close="confirmId = undefined"
      @unmount-confirm="remove"
    >
      <template #title>Удалить сообщение?</template>
      {{ rules.find(rule => rule.id === confirmId)?.title }}
    </ModalConfirm>
  </BasePage>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import {
  Button as YButton,
  Icon as YIcon,
  IconNameEnum,
  SizesEnum,
  TableNew as YTableNew,
  TableTd as YTableTd,
  TableTh as YTableTh,
  TableRowNew as YTableRowNew,
  HeadTableRowNew as YHeadTableRowNew,
  Search as YSearch
} from '@pksep/yui';
import BasePage from '@/components/BasePage/BasePage.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import SystemMessageEditor from './components/SystemMessageEditor.vue';
import {
  getMessageSettings,
  deleteMessage,
  severityLabels,
  type MessageRule,
  type MessageSettings,
  type MessageTrigger
} from '@/api/system-messages';
import { useOperationVariableStore } from '@/stores/operation-variable';
import useVariablesApi from '@/api/variables';
import { showMessage, showRequestError } from '@/utils';

const columns = ['№', 'Заголовок', 'Описание', 'Тип', 'Когда показывать'];
const operators = {
  eq: '=',
  flag_eq: '=',
  ne: '≠',
  gt: '>',
  gte: '≥',
  lt: '<',
  lte: '≤',
  reached: 'достигло или пересекло'
};
const rules = ref<MessageRule[]>([]);
const events = ref<Record<string, string>>({});
const operations = ref<MessageSettings['operations']>([]);
const search = ref('');
const selectedId = ref<number>();
const confirmId = ref<number>();
const editor = ref<{ rule?: MessageRule } | null>(null);
const loading = ref(true);
const deleting = ref(false);
const loadFailed = ref(false);
const variables = useOperationVariableStore();
const variablesApi = useVariablesApi();
const filtered = computed(() => {
  const query = search.value.trim().toLocaleLowerCase();
  return rules.value.filter(rule =>
    (rule.title + ' ' + rule.description).toLocaleLowerCase().includes(query)
  );
});
const selected = computed(() =>
  filtered.value.find(rule => rule.id === selectedId.value)
);

function variableName(id: number): string {
  return variables.getVariableById(id)?.name ?? 'Переменная #' + id;
}

function triggerText(trigger: MessageTrigger): string {
  if (trigger.kind === 'event')
    return events.value[trigger.event] ?? trigger.event;
  const right =
    trigger.right.kind === 'variable'
      ? variableName(trigger.right.id)
      : trigger.right.value;

  return [
    variableName(trigger.leftId),
    operators[trigger.operator],
    right
  ].join(' ');
}

async function load(): Promise<void> {
  loading.value = true;
  loadFailed.value = false;
  try {
    const [settings, definitions] = await Promise.all([
      getMessageSettings(),
      variablesApi.fetchVariables()
    ]);
    rules.value = settings.rules;
    events.value = settings.events;
    operations.value = settings.operations ?? [];
    variables.setVariables(definitions);
  } catch (cause) {
    loadFailed.value = true;
    showRequestError(cause, 'Не удалось загрузить настройки системных сообщений');
  } finally {
    loading.value = false;
  }
}

function edit(mode: 'create' | 'edit'): void {
  editor.value = mode === 'edit' ? { rule: selected.value } : {};
}

function onSaved(rule: MessageRule): void {
  rules.value = [...rules.value.filter(item => item.id !== rule.id), rule].sort(
    (a, b) => a.id - b.id
  );
  selectedId.value = rule.id;
  editor.value = null;
}

async function remove(): Promise<void> {
  const id = confirmId.value;
  if (id === undefined || deleting.value) return;
  deleting.value = true;
  try {
    await deleteMessage(id);
    rules.value = rules.value.filter(rule => rule.id !== id);
    selectedId.value = undefined;
  } catch (cause) {
    showMessage(
      '',
      cause instanceof Error ? cause.message : 'Не удалось удалить сообщение',
      'e'
    );
  } finally {
    deleting.value = false;
  }
}

onMounted(load);
</script>

<style scoped>
.messages-page__column {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
  max-width: 1040px;
  min-width: 0;
}

.messages-page__panel {
  min-width: 0;
  overflow: hidden;
  padding: 15px 3px 12px 12px;
  border-radius: 5px;
  background: var(--white);
}

.messages-page__table {
  height: max(180px, calc(100vh - 331px));
}

.messages-page__table :deep(.table__table) {
  min-width: 760px;
}

.messages-page__heading {
  --th-vertical-padding: 26px;
  --th-horizontal-padding: 2px;
  line-height: 100%;
}

.messages-page__cell:first-child {
  width: 64px;
  text-align: center;
}

.messages-page__cell:nth-child(2) {
  width: 180px;
}

.messages-page__cell:nth-child(3) {
  width: auto;
}

.messages-page__cell:nth-child(4) {
  width: 132px;
}

.messages-page__cell:nth-child(5) {
  width: 200px;
}

.messages-page__table :deep(.table__search-th) {
  --th-vertical-padding: 4.5px;
}

.messages-page__search {
  max-height: 40px;
}

.messages-page__row .messages-page__cell {
  --td-vertical-padding: 10.5px;
  hyphens: auto;
  overflow-wrap: anywhere;
}

.messages-page__row {
  cursor: pointer;
}

.messages-page__row_selected {
  background: var(--primary-hover-light-color);
}

.messages-page__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 10px;
  min-height: 40px;
}

.messages-page__button {
  padding: 10.5px 13px;
  gap: 10px;
}
</style>
