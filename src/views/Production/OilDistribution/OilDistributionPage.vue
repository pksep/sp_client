<template>
  <BasePage class="oil-page" data-testid="OilDistributionPage">
    <template #title>Система маслораздачи</template>

    <template #default>
      <div class="oil-page__summary">
        <YCard
          v-for="item in summaryItems"
          :key="item.label"
          class="oil-page__summary-card"
        >
          <span>{{ item.label }}</span>
          <strong>{{ item.value }}</strong>
          <small>{{ item.hint }}</small>
        </YCard>
      </div>

      <div v-if="openAlarms.length" class="oil-page__alarms" role="alert">
        <div class="oil-page__alarms-title">
          <strong>Активные предупреждения: {{ openAlarms.length }}</strong>
          <span>Interlock остановил небезопасное действие</span>
        </div>
        <div
          v-for="alarm in openAlarms.slice(0, 3)"
          :key="alarm.id"
          class="oil-page__alarm"
          :class="`oil-page__alarm_${alarm.severity}`"
        >
          <span>{{ alarm.message }}</span>
          <small>{{ formatDate(alarm.triggeredAt) }}</small>
          <YButton
            v-if="alarm.status === 'active'"
            :size="SizesEnum.small"
            :type="ButtonTypeEnum.outline"
            @click="acknowledgeAlarm(alarm.id)"
          >
            Квитировать
          </YButton>
          <YButton
            :size="SizesEnum.small"
            :type="ButtonTypeEnum.outline"
            @click="clearAlarm(alarm.id)"
          >
            Сбросить
          </YButton>
        </div>
      </div>

      <header class="oil-page__toolbar">
        <nav aria-label="Разделы системы маслораздачи" class="oil-page__tabs">
          <YButton
            v-for="item in tabs"
            :key="item.key"
            :size="SizesEnum.small"
            :type="
              tab === item.key ? ButtonTypeEnum.primary : ButtonTypeEnum.outline
            "
            @click="tab = item.key"
          >
            {{ item.label }}
          </YButton>
        </nav>
        <YButton
          :disabled="loading"
          :size="SizesEnum.small"
          :type="ButtonTypeEnum.outline"
          @click="refreshAll"
        >
          Обновить
        </YButton>
      </header>

      <section v-if="tab === 'orders'" class="oil-page__section">
        <div class="oil-page__section-heading">
          <div>
            <h2>Задания на выдачу</h2>
            <p>
              Бизнес-учёт находится в приложении; выполнение делегируется
              опубликованным процессам Core.
            </p>
          </div>
          <YButton :size="SizesEnum.small" @click="openDialog('order')">
            Новое задание
          </YButton>
        </div>

        <div class="oil-page__filters">
          <YSearch
            v-model="orderSearch"
            placeholder="Номер, материал или линия"
            @enter="value => (orderSearch = value)"
          />
          <YBaseFilter
            v-model="statusFilter"
            default-option="Все статусы"
            title="Статус"
            is-posible-to-clear
            :options="statusOptions"
          />
        </div>

        <div v-if="!filteredOrders.length" class="oil-page__empty">
          {{ loading ? 'Загрузка заданий…' : 'Заданий пока нет' }}
        </div>
        <YTableNew v-else class="oil-page__table">
          <template #head>
            <YHeadTableRowNew>
              <YTableTh>Задание</YTableTh>
              <YTableTh>Линия</YTableTh>
              <YTableTh>Материал / партия</YTableTh>
              <YTableTh>План / факт</YTableTh>
              <YTableTh>Приоритет</YTableTh>
              <YTableTh>Статус</YTableTh>
              <YTableTh>Действия</YTableTh>
            </YHeadTableRowNew>
          </template>
          <template #body>
            <YTableRowNew
              v-for="order in filteredOrders"
              :key="order.id"
              class="oil-page__row"
            >
              <YTableTd>
                <strong>{{ order.number }}</strong>
                <small class="oil-page__muted">
                  {{ formatDate(order.startedAt || order.createdAt) }}
                </small>
              </YTableTd>
              <YTableTd>
                {{
                  order.dispensingPoint?.name || `#${order.dispensingPointId}`
                }}
                <small class="oil-page__muted">
                  {{ order.dispensingPoint?.resourceKey }}
                </small>
              </YTableTd>
              <YTableTd>
                {{ order.lot?.material?.name || `Партия #${order.lotId}` }}
                <small class="oil-page__muted">{{ order.lot?.batch }}</small>
              </YTableTd>
              <YTableTd>
                <div class="oil-page__volume">
                  <span>
                    {{ number(order.actualQuantity) }} /
                    {{ number(order.plannedQuantity) }} л
                  </span>
                  <div class="oil-page__progress">
                    <i :style="{ width: `${orderProgress(order)}%` }" />
                  </div>
                </div>
              </YTableTd>
              <YTableTd>{{ order.priority }}</YTableTd>
              <YTableTd>
                <span
                  class="oil-page__status"
                  :class="`oil-page__status_${order.status}`"
                >
                  {{ statusLabel(order.status) }}
                </span>
              </YTableTd>
              <YTableTd>
                <div class="oil-page__row-actions">
                  <YButton
                    v-if="order.status === 'draft'"
                    :size="SizesEnum.small"
                    @click="runOrderCommand(order, 'reserve')"
                  >
                    Резерв
                  </YButton>
                  <YButton
                    v-if="
                      ['reserved', 'paused', 'failed'].includes(order.status)
                    "
                    :size="SizesEnum.small"
                    @click="runOrderCommand(order, 'start')"
                  >
                    {{
                      order.status === 'reserved' ? 'Запустить' : 'Продолжить'
                    }}
                  </YButton>
                  <YButton
                    v-if="order.status === 'running'"
                    :size="SizesEnum.small"
                    :type="ButtonTypeEnum.outline"
                    @click="runOrderCommand(order, 'pause')"
                  >
                    Пауза
                  </YButton>
                  <YButton
                    v-if="order.status === 'running'"
                    :size="SizesEnum.small"
                    :type="ButtonTypeEnum.outline"
                    @click="runOrderCommand(order, 'refresh')"
                  >
                    Проверить
                  </YButton>
                  <YButton
                    v-if="
                      ['awaiting_confirmation', 'paused', 'failed'].includes(
                        order.status
                      )
                    "
                    :size="SizesEnum.small"
                    @click="openCompleteDialog(order)"
                  >
                    Зафиксировать факт
                  </YButton>
                  <YButton
                    v-if="!['completed', 'cancelled'].includes(order.status)"
                    :size="SizesEnum.small"
                    :type="ButtonTypeEnum.outline"
                    @click="runOrderCommand(order, 'cancel')"
                  >
                    Отменить
                  </YButton>
                </div>
              </YTableTd>
            </YTableRowNew>
          </template>
        </YTableNew>
      </section>

      <section v-else-if="tab === 'tanks'" class="oil-page__section">
        <div class="oil-page__section-heading">
          <div>
            <h2>Резервуары и модель потоков</h2>
            <p>
              Здесь только физическая модель: вместимость, текущий объём,
              скорость и направление потока.
            </p>
          </div>
          <div class="oil-page__heading-actions">
            <YButton
              :size="SizesEnum.small"
              :type="ButtonTypeEnum.outline"
              @click="openDialog('interlock')"
            >
              Новый interlock
            </YButton>
            <YButton
              :size="SizesEnum.small"
              :type="ButtonTypeEnum.outline"
              @click="openDialog('transfer')"
            >
              Новый поток
            </YButton>
            <YButton :size="SizesEnum.small" @click="openDialog('tank')">
              Новый резервуар
            </YButton>
          </div>
        </div>

        <div class="oil-page__tank-grid">
          <YCard v-for="tank in tanks" :key="tank.id" class="oil-page__tank">
            <div class="oil-page__tank-top">
              <span class="oil-page__tank-icon">◉</span>
              <div>
                <strong>{{ tank.name }}</strong>
                <small>{{ tank.equipmentInstanceId }}</small>
              </div>
              <span>{{ tankFill(tank) }}%</span>
            </div>
            <div class="oil-page__tank-level">
              <i :style="{ height: `${tankFill(tank)}%` }" />
            </div>
            <div class="oil-page__tank-volume">
              {{ number(tank.currentVolume) }} / {{ number(tank.capacity) }}
              {{ tank.unit }}
            </div>
          </YCard>
        </div>

        <h3 class="oil-page__subheading">Сессии потоков</h3>
        <div v-if="!transfers.length" class="oil-page__empty">
          Потоки ещё не запускались
        </div>
        <div v-else class="oil-page__transfer-list">
          <YCard
            v-for="transfer in transfers"
            :key="transfer.id"
            class="oil-page__transfer"
          >
            <div>
              <strong>
                {{ transfer.sourceTank?.name || `#${transfer.sourceTankId}` }}
                →
                {{
                  transfer.targetTank?.name ||
                  (transfer.targetTankId
                    ? `#${transfer.targetTankId}`
                    : 'выдача')
                }}
              </strong>
              <span>
                {{ number(transfer.transferredVolume) }} /
                {{ number(transfer.requestedVolume) }} л ·
                {{ number(transfer.flowRate) }} л/с
              </span>
            </div>
            <span
              class="oil-page__status"
              :class="`oil-page__status_${transfer.status}`"
            >
              {{ transferStatusLabel(transfer.status) }}
            </span>
            <div class="oil-page__row-actions">
              <YButton
                v-if="transfer.status === 'running'"
                :size="SizesEnum.small"
                @click="runTransferCommand(transfer, 'advance')"
              >
                +1 сек
              </YButton>
              <YButton
                v-if="transfer.status === 'running'"
                :size="SizesEnum.small"
                :type="ButtonTypeEnum.outline"
                @click="runTransferCommand(transfer, 'pause')"
              >
                Пауза
              </YButton>
              <YButton
                v-if="transfer.status === 'paused'"
                :size="SizesEnum.small"
                @click="runTransferCommand(transfer, 'resume')"
              >
                Продолжить
              </YButton>
              <YButton
                v-if="['running', 'paused'].includes(transfer.status)"
                :size="SizesEnum.small"
                :type="ButtonTypeEnum.outline"
                @click="runTransferCommand(transfer, 'cancel')"
              >
                Остановить
              </YButton>
            </div>
          </YCard>
        </div>

        <h3 class="oil-page__subheading">Защитные interlock-правила</h3>
        <div class="oil-page__point-list">
          <YCard
            v-for="rule in interlocks"
            :key="rule.id"
            class="oil-page__point"
          >
            <strong>{{ rule.name }}</strong>
            <span>
              {{ rule.tank?.name || `Резервуар #${rule.tankId}` }} ·
              {{
                rule.conditionType === 'tank-min-volume' ? 'не ниже' : 'не выше'
              }}
              {{ number(rule.threshold) }} л
            </span>
            <small>{{ rule.enabled ? 'Включено' : 'Отключено' }}</small>
          </YCard>
          <div v-if="!interlocks.length" class="oil-page__empty">
            Защитные правила пока не настроены
          </div>
        </div>
      </section>

      <section v-else-if="tab === 'inventory'" class="oil-page__section">
        <div class="oil-page__section-heading">
          <div>
            <h2>Материалы, партии и точки выдачи</h2>
            <p>
              Эта конфигурация принадлежит приложению маслораздачи и не
              добавляет складские обязанности операциям Smart Press.
            </p>
          </div>
          <div class="oil-page__heading-actions">
            <YButton
              :size="SizesEnum.small"
              :type="ButtonTypeEnum.outline"
              @click="openDialog('material')"
            >
              Материал
            </YButton>
            <YButton
              :size="SizesEnum.small"
              :type="ButtonTypeEnum.outline"
              @click="openDialog('lot')"
            >
              Партия
            </YButton>
            <YButton :size="SizesEnum.small" @click="openDialog('point')">
              Точка выдачи
            </YButton>
          </div>
        </div>

        <div class="oil-page__inventory-grid">
          <div>
            <h3 class="oil-page__subheading">Партии</h3>
            <YTableNew v-if="lots.length" class="oil-page__table">
              <template #head>
                <YHeadTableRowNew>
                  <YTableTh>Материал</YTableTh>
                  <YTableTh>Партия</YTableTh>
                  <YTableTh>Резервуар</YTableTh>
                  <YTableTh>Остаток</YTableTh>
                  <YTableTh>Резерв</YTableTh>
                </YHeadTableRowNew>
              </template>
              <template #body>
                <YTableRowNew v-for="lot in lots" :key="lot.id">
                  <YTableTd>{{ lot.material?.name }}</YTableTd>
                  <YTableTd>{{ lot.batch }}</YTableTd>
                  <YTableTd>{{ lot.tank?.name }}</YTableTd>
                  <YTableTd>{{ number(lot.quantity) }} л</YTableTd>
                  <YTableTd>{{ number(lot.reservedQuantity) }} л</YTableTd>
                </YTableRowNew>
              </template>
            </YTableNew>
            <div v-else class="oil-page__empty">Партий пока нет</div>
          </div>

          <div>
            <h3 class="oil-page__subheading">Точки выдачи</h3>
            <div class="oil-page__point-list">
              <YCard
                v-for="point in points"
                :key="point.id"
                class="oil-page__point"
              >
                <strong>{{ point.name }}</strong>
                <span>{{ point.code }} · {{ point.resourceKey }}</span>
                <small>
                  Процесс:
                  {{ point.workflow?.name || `workflow #${point.workflowId}` }}
                </small>
              </YCard>
              <div v-if="!points.length" class="oil-page__empty">
                Точек выдачи пока нет
              </div>
            </div>
          </div>
        </div>
      </section>

      <section v-else class="oil-page__section">
        <div class="oil-page__section-heading">
          <div>
            <h2>Журнал движения</h2>
            <p>Неизменяемая история резервов, выдач и возврата резерва.</p>
          </div>
        </div>
        <YTableNew v-if="transactions.length" class="oil-page__table">
          <template #head>
            <YHeadTableRowNew>
              <YTableTh>Дата</YTableTh>
              <YTableTh>Операция</YTableTh>
              <YTableTh>Задание</YTableTh>
              <YTableTh>Материал / партия</YTableTh>
              <YTableTh>Количество</YTableTh>
              <YTableTh>Остаток</YTableTh>
            </YHeadTableRowNew>
          </template>
          <template #body>
            <YTableRowNew
              v-for="transaction in transactions"
              :key="transaction.id"
            >
              <YTableTd>{{ formatDate(transaction.createdAt) }}</YTableTd>
              <YTableTd>{{ transactionTypeLabel(transaction.type) }}</YTableTd>
              <YTableTd>{{ transaction.order?.number || '—' }}</YTableTd>
              <YTableTd>
                {{ transaction.lot?.material?.name }} /
                {{ transaction.lot?.batch }}
              </YTableTd>
              <YTableTd>{{ signedNumber(transaction.quantity) }} л</YTableTd>
              <YTableTd>{{ number(transaction.balanceAfter) }} л</YTableTd>
            </YTableRowNew>
          </template>
        </YTableNew>
        <div v-else class="oil-page__empty">Журнал пока пуст</div>
      </section>

      <YDialog
        v-if="dialog"
        width="520px"
        :open="Boolean(dialog)"
        @close="dialog = null"
      >
        <form class="oil-page__dialog" @submit.prevent="submitDialog">
          <h3>{{ dialogTitle }}</h3>

          <template v-if="dialog === 'order'">
            <label class="oil-page__field">
              <span>Номер задания</span>
              <YInput v-model="orderForm.number" class="minor" />
            </label>
            <YBaseFilter
              v-model="orderForm.lotId"
              default-option="Выберите партию"
              title="Партия"
              :options="lotOptions"
            />
            <YBaseFilter
              v-model="orderForm.pointId"
              default-option="Выберите точку"
              title="Точка выдачи"
              :options="pointOptions"
            />
            <div class="oil-page__form-row">
              <label class="oil-page__field">
                <span>План, л</span>
                <YInputNumber
                  v-model="orderForm.quantity"
                  class="minor"
                  input-message=""
                  :min="0.001"
                />
              </label>
              <label class="oil-page__field">
                <span>Приоритет</span>
                <YInputNumber
                  v-model="orderForm.priority"
                  class="minor"
                  input-message=""
                  :max="100"
                  :min="0"
                />
              </label>
            </div>
          </template>

          <template v-else-if="dialog === 'tank'">
            <label class="oil-page__field">
              <span>Название</span>
              <YInput v-model="tankForm.name" class="minor" />
            </label>
            <label class="oil-page__field">
              <span>ID экземпляра на схеме</span>
              <YInput v-model="tankForm.equipmentInstanceId" class="minor" />
            </label>
            <div class="oil-page__form-row">
              <label class="oil-page__field">
                <span>Вместимость, л</span>
                <YInputNumber
                  v-model="tankForm.capacity"
                  class="minor"
                  input-message=""
                  :min="0.001"
                />
              </label>
              <label class="oil-page__field">
                <span>Текущий объём, л</span>
                <YInputNumber
                  v-model="tankForm.currentVolume"
                  class="minor"
                  input-message=""
                  :min="0"
                />
              </label>
            </div>
          </template>

          <template v-else-if="dialog === 'transfer'">
            <YBaseFilter
              v-model="transferForm.sourceTankId"
              default-option="Выберите источник"
              title="Источник"
              :options="tankOptions"
            />
            <YBaseFilter
              v-model="transferForm.targetTankId"
              default-option="Выдача наружу"
              title="Приёмник"
              is-posible-to-clear
              :options="targetTankOptions"
            />
            <div class="oil-page__form-row">
              <label class="oil-page__field">
                <span>Объём, л</span>
                <YInputNumber
                  v-model="transferForm.volume"
                  class="minor"
                  input-message=""
                  :min="0.001"
                />
              </label>
              <label class="oil-page__field">
                <span>Скорость, л/с</span>
                <YInputNumber
                  v-model="transferForm.flowRate"
                  class="minor"
                  input-message=""
                  :min="0.001"
                />
              </label>
            </div>
          </template>

          <template v-else-if="dialog === 'material'">
            <label class="oil-page__field">
              <span>Код</span>
              <YInput v-model="materialForm.code" class="minor" />
            </label>
            <label class="oil-page__field">
              <span>Название</span>
              <YInput v-model="materialForm.name" class="minor" />
            </label>
            <label class="oil-page__field">
              <span>Плотность, кг/л</span>
              <YInputNumber
                v-model="materialForm.density"
                class="minor"
                input-message=""
                :min="0.001"
              />
            </label>
          </template>

          <template v-else-if="dialog === 'lot'">
            <YBaseFilter
              v-model="lotForm.materialId"
              default-option="Выберите материал"
              title="Материал"
              :options="materialOptions"
            />
            <YBaseFilter
              v-model="lotForm.tankId"
              default-option="Выберите резервуар"
              title="Резервуар"
              :options="tankOptions"
            />
            <label class="oil-page__field">
              <span>Номер партии</span>
              <YInput v-model="lotForm.batch" class="minor" />
            </label>
            <label class="oil-page__field">
              <span>Количество, л</span>
              <YInputNumber
                v-model="lotForm.quantity"
                class="minor"
                input-message=""
                :min="0.001"
              />
            </label>
          </template>

          <template v-else-if="dialog === 'point'">
            <label class="oil-page__field">
              <span>Код</span>
              <YInput v-model="pointForm.code" class="minor" />
            </label>
            <label class="oil-page__field">
              <span>Название</span>
              <YInput v-model="pointForm.name" class="minor" />
            </label>
            <label class="oil-page__field">
              <span>ID экземпляра на схеме</span>
              <YInput v-model="pointForm.equipmentInstanceId" class="minor" />
            </label>
            <YBaseFilter
              v-model="pointForm.workflowId"
              default-option="Выберите опубликованный процесс"
              title="Технологический процесс"
              :options="workflowOptions"
            />
            <label class="oil-page__field">
              <span>Ключ физического ресурса</span>
              <YInput v-model="pointForm.resourceKey" class="minor" />
            </label>
          </template>

          <template v-else-if="dialog === 'interlock'">
            <label class="oil-page__field">
              <span>Код правила</span>
              <YInput v-model="interlockForm.code" class="minor" />
            </label>
            <label class="oil-page__field">
              <span>Название</span>
              <YInput v-model="interlockForm.name" class="minor" />
            </label>
            <YBaseFilter
              v-model="interlockForm.tankId"
              default-option="Выберите резервуар"
              title="Резервуар"
              :options="tankOptions"
            />
            <YBaseFilter
              v-model="interlockForm.conditionType"
              default-option="Выберите условие"
              title="Условие"
              :options="interlockConditionOptions"
            />
            <label class="oil-page__field">
              <span>Порог, л</span>
              <YInputNumber
                v-model="interlockForm.threshold"
                class="minor"
                input-message=""
                :min="0"
              />
            </label>
            <label class="oil-page__field">
              <span>Сообщение оператору</span>
              <YInput v-model="interlockForm.message" class="minor" />
            </label>
          </template>

          <template v-else-if="dialog === 'complete'">
            <p>
              Задание <strong>{{ selectedOrder?.number }}</strong
              >, план {{ number(selectedOrder?.plannedQuantity) }} л.
            </p>
            <label class="oil-page__field">
              <span>Фактически выдано, л</span>
              <YInputNumber
                v-model="completeForm.actualQuantity"
                class="minor"
                input-message=""
                :max="number(selectedOrder?.plannedQuantity)"
                :min="0"
              />
            </label>
          </template>

          <div class="oil-page__dialog-actions">
            <YButton :type="ButtonTypeEnum.outline" @click="dialog = null">
              Отмена
            </YButton>
            <YButton :disabled="saving || !dialogValid" @click="submitDialog">
              {{ saving ? 'Сохранение…' : 'Сохранить' }}
            </YButton>
          </div>
        </form>
      </YDialog>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import {
  BaseFilter as YBaseFilter,
  Button as YButton,
  ButtonTypeEnum,
  Card as YCard,
  Dialog as YDialog,
  HeadTableRowNew as YHeadTableRowNew,
  Input as YInput,
  InputNumber as YInputNumber,
  Search as YSearch,
  SizesEnum,
  TableNew as YTableNew,
  TableRowNew as YTableRowNew,
  TableTd as YTableTd,
  TableTh as YTableTh
} from '@pksep/yui';
import BasePage from '@/components/BasePage/BasePage.vue';
import useOilDistributionApi, {
  type LiquidTank,
  type LiquidTransfer,
  type OilDashboard,
  type OilDispensingPoint,
  type OilInventoryLot,
  type OilInventoryTransaction,
  type OilMaterial,
  type OilOrderStatus,
  type OilTransferOrder,
  type ScadaAlarm,
  type ScadaInterlockRule
} from '@/api/oil-distribution';
import useScadaCoreApi, { type WorkflowDocument } from '@/api/scada-core';
import type { CoreDefinition } from '@/api/scada-core';
import { useAuthStore } from '@/stores/auth';
import { showMessage } from '@/utils';

type Tab = 'orders' | 'tanks' | 'inventory' | 'journal';
type Dialog =
  | 'order'
  | 'tank'
  | 'transfer'
  | 'material'
  | 'lot'
  | 'point'
  | 'interlock'
  | 'complete';

const api = useOilDistributionApi();
const coreApi = useScadaCoreApi();
const authStore = useAuthStore();
const tab = ref<Tab>('orders');
const dialog = ref<Dialog | null>(null);
const loading = ref(false);
const saving = ref(false);
const orderSearch = ref('');
const statusFilter = ref('');
const selectedOrder = ref<OilTransferOrder | null>(null);
const dashboard = ref<OilDashboard | null>(null);
const tanks = ref<LiquidTank[]>([]);
const transfers = ref<LiquidTransfer[]>([]);
const materials = ref<OilMaterial[]>([]);
const lots = ref<OilInventoryLot[]>([]);
const points = ref<OilDispensingPoint[]>([]);
const orders = ref<OilTransferOrder[]>([]);
const transactions = ref<OilInventoryTransaction[]>([]);
const workflows = ref<CoreDefinition<WorkflowDocument>[]>([]);
const alarms = ref<ScadaAlarm[]>([]);
const interlocks = ref<ScadaInterlockRule[]>([]);

const tabs: { key: Tab; label: string }[] = [
  { key: 'orders', label: 'Задания' },
  { key: 'tanks', label: 'Резервуары' },
  { key: 'inventory', label: 'Материалы и точки' },
  { key: 'journal', label: 'Журнал' }
];

const orderForm = reactive({
  number: '',
  lotId: '',
  pointId: '',
  quantity: 0,
  priority: 0
});
const tankForm = reactive({
  name: '',
  equipmentInstanceId: '',
  capacity: 0,
  currentVolume: 0
});
const transferForm = reactive({
  sourceTankId: '',
  targetTankId: '',
  volume: 0,
  flowRate: 1
});
const materialForm = reactive({ code: '', name: '', density: 0.9 });
const lotForm = reactive({
  materialId: '',
  tankId: '',
  batch: '',
  quantity: 0
});
const pointForm = reactive({
  code: '',
  name: '',
  equipmentInstanceId: '',
  workflowId: '',
  resourceKey: ''
});
const interlockForm = reactive({
  code: '',
  name: '',
  tankId: '',
  conditionType: '' as '' | ScadaInterlockRule['conditionType'],
  threshold: 0,
  message: ''
});
const completeForm = reactive({ actualQuantity: 0 });
const interlockConditionOptions = [
  { key: 'tank-min-volume', value: 'Минимальный объём' },
  { key: 'tank-max-volume', value: 'Максимальный объём' }
];

const statusLabels: Record<OilOrderStatus, string> = {
  draft: 'Черновик',
  reserved: 'Зарезервировано',
  starting: 'Запускается',
  running: 'Выдаётся',
  paused: 'Пауза',
  awaiting_confirmation: 'Ожидает факта',
  completed: 'Выполнено',
  cancelled: 'Отменено',
  failed: 'Ошибка'
};
const statusOptions = Object.entries(statusLabels).map(([key, value]) => ({
  key,
  value
}));
const summaryItems = computed(() => [
  {
    label: 'Физический остаток',
    value: `${dashboard.value?.physicalQuantity ?? 0} л`,
    hint: `зарезервировано ${dashboard.value?.reservedQuantity ?? 0} л`
  },
  {
    label: 'Активные задания',
    value: dashboard.value?.activeOrders ?? 0,
    hint: `выполнено ${dashboard.value?.completedOrders ?? 0}`
  },
  {
    label: 'Точки выдачи',
    value: dashboard.value?.points ?? 0,
    hint: `${dashboard.value?.materials ?? 0} материалов`
  },
  {
    label: 'Резервуары',
    value: tanks.value.length,
    hint: `${transfers.value.filter(item => item.status === 'running').length} потоков`
  }
]);
const openAlarms = computed(() =>
  alarms.value.filter(item => item.status !== 'cleared')
);

const option = (key: number, value: string) => ({
  key: String(key),
  value
});
const lotOptions = computed(() =>
  lots.value.map(item =>
    option(
      item.id,
      `${item.material?.name || 'Материал'} · ${item.batch} · ${number(
        item.quantity
      )} л`
    )
  )
);
const pointOptions = computed(() =>
  points.value.map(item => option(item.id, `${item.code} · ${item.name}`))
);
const tankOptions = computed(() =>
  tanks.value.map(item => option(item.id, item.name))
);
const targetTankOptions = computed(() =>
  tanks.value
    .filter(item => String(item.id) !== transferForm.sourceTankId)
    .map(item => option(item.id, item.name))
);
const materialOptions = computed(() =>
  materials.value.map(item => option(item.id, `${item.code} · ${item.name}`))
);
const workflowOptions = computed(() =>
  workflows.value
    .filter(item => item.publishedVersionId)
    .map(item => option(item.id, item.name))
);

const filteredOrders = computed(() => {
  const search = orderSearch.value.trim().toLocaleLowerCase();
  return orders.value.filter(order => {
    if (statusFilter.value && order.status !== statusFilter.value) return false;
    if (!search) return true;
    return [
      order.number,
      order.dispensingPoint?.name,
      order.lot?.material?.name,
      order.lot?.batch
    ].some(value => value?.toLocaleLowerCase().includes(search));
  });
});

const dialogTitle = computed(
  () =>
    ({
      order: 'Новое задание',
      tank: 'Новый резервуар',
      transfer: 'Новый поток',
      material: 'Новый материал',
      lot: 'Новая партия',
      point: 'Новая точка выдачи',
      interlock: 'Новое защитное правило',
      complete: 'Подтверждение фактической выдачи'
    })[dialog.value || 'order']
);
const dialogValid = computed(() => {
  switch (dialog.value) {
    case 'order':
      return (
        Boolean(orderForm.number.trim()) &&
        Boolean(orderForm.lotId) &&
        Boolean(orderForm.pointId) &&
        orderForm.quantity > 0
      );
    case 'tank':
      return (
        Boolean(tankForm.name.trim()) &&
        Boolean(tankForm.equipmentInstanceId.trim()) &&
        tankForm.capacity > 0 &&
        tankForm.currentVolume >= 0 &&
        tankForm.currentVolume <= tankForm.capacity
      );
    case 'transfer':
      return (
        Boolean(transferForm.sourceTankId) &&
        transferForm.volume > 0 &&
        transferForm.flowRate > 0
      );
    case 'material':
      return Boolean(materialForm.code.trim() && materialForm.name.trim());
    case 'lot':
      return Boolean(
        lotForm.materialId &&
          lotForm.tankId &&
          lotForm.batch.trim() &&
          lotForm.quantity > 0
      );
    case 'point':
      return Boolean(
        pointForm.code.trim() &&
          pointForm.name.trim() &&
          pointForm.equipmentInstanceId.trim() &&
          pointForm.workflowId &&
          pointForm.resourceKey.trim()
      );
    case 'interlock':
      return Boolean(
        interlockForm.code.trim() &&
          interlockForm.name.trim() &&
          interlockForm.tankId &&
          interlockForm.conditionType &&
          interlockForm.threshold >= 0 &&
          interlockForm.message.trim()
      );
    case 'complete':
      return (
        completeForm.actualQuantity >= 0 &&
        completeForm.actualQuantity <=
          number(selectedOrder.value?.plannedQuantity)
      );
    default:
      return false;
  }
});

const number = (value: number | string | null | undefined) => {
  const numeric = Number(value ?? 0);
  return Number.isInteger(numeric) ? numeric : Number(numeric.toFixed(3));
};
const signedNumber = (value: string) => {
  const numeric = number(value);
  return numeric > 0 ? `+${numeric}` : String(numeric);
};
const tankFill = (tank: LiquidTank) =>
  Math.min(
    100,
    Math.round((number(tank.currentVolume) / number(tank.capacity)) * 100)
  );
const orderProgress = (order: OilTransferOrder) =>
  Math.min(
    100,
    Math.round(
      (number(order.actualQuantity) / number(order.plannedQuantity)) * 100
    )
  );
const statusLabel = (status: OilOrderStatus) => statusLabels[status] || status;
const transferStatusLabel = (status: LiquidTransfer['status']) =>
  ({
    running: 'Идёт',
    paused: 'Пауза',
    completed: 'Завершён',
    cancelled: 'Остановлен'
  })[status];
const transactionTypeLabel = (type: OilInventoryTransaction['type']) =>
  ({
    receipt: 'Приход партии',
    reserve: 'Резерв',
    release: 'Освобождение',
    issue: 'Выдача',
    adjustment: 'Корректировка'
  })[type];
const formatDate = (value?: string | null) =>
  value ? new Date(value).toLocaleString('ru-RU') : '—';
const errorMessage = (error: unknown, fallback: string) => {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === 'object' && error) {
    const value = error as { message?: string; data?: { message?: string } };
    return value.data?.message || value.message || fallback;
  }
  return fallback;
};

const refreshAll = async () => {
  loading.value = true;
  try {
    const result = await Promise.all([
      api.getDashboard(),
      api.getTanks(),
      api.getTransfers(),
      api.getMaterials(),
      api.getLots(),
      api.getPoints(),
      api.getOrders(),
      api.getTransactions(),
      coreApi.getWorkflows(),
      api.getAlarms(),
      api.getInterlocks()
    ]);
    [
      dashboard.value,
      tanks.value,
      transfers.value,
      materials.value,
      lots.value,
      points.value,
      orders.value,
      transactions.value,
      workflows.value,
      alarms.value,
      interlocks.value
    ] = result;
  } catch (error) {
    showMessage(
      '',
      errorMessage(error, 'Не удалось загрузить маслораздачу'),
      'e'
    );
  } finally {
    loading.value = false;
  }
};

const openDialog = (type: Exclude<Dialog, 'complete'>) => {
  if (type === 'order') {
    orderForm.number = `ORD-${new Date()
      .toISOString()
      .replace(/\D/g, '')
      .slice(0, 14)}`;
    orderForm.lotId = '';
    orderForm.pointId = '';
    orderForm.quantity = 0;
    orderForm.priority = 0;
  }
  dialog.value = type;
};
const openCompleteDialog = (order: OilTransferOrder) => {
  selectedOrder.value = order;
  completeForm.actualQuantity =
    number(order.actualQuantity) || number(order.plannedQuantity);
  dialog.value = 'complete';
};

const submitDialog = async () => {
  if (!dialog.value || !dialogValid.value || saving.value) return;
  saving.value = true;
  try {
    switch (dialog.value) {
      case 'order':
        await api.createOrder({
          number: orderForm.number.trim(),
          lotId: Number(orderForm.lotId),
          dispensingPointId: Number(orderForm.pointId),
          plannedQuantity: orderForm.quantity,
          priority: orderForm.priority,
          operatorId: authStore.getAuth?.id
        });
        break;
      case 'tank':
        await api.createTank({
          name: tankForm.name.trim(),
          equipmentInstanceId: tankForm.equipmentInstanceId.trim(),
          capacity: tankForm.capacity,
          currentVolume: tankForm.currentVolume
        });
        break;
      case 'transfer':
        await api.startTransfer({
          sourceTankId: Number(transferForm.sourceTankId),
          targetTankId: transferForm.targetTankId
            ? Number(transferForm.targetTankId)
            : undefined,
          volume: transferForm.volume,
          flowRate: transferForm.flowRate
        });
        break;
      case 'material':
        await api.createMaterial({
          code: materialForm.code.trim(),
          name: materialForm.name.trim(),
          density: materialForm.density
        });
        break;
      case 'lot':
        await api.createLot({
          materialId: Number(lotForm.materialId),
          tankId: Number(lotForm.tankId),
          batch: lotForm.batch.trim(),
          quantity: lotForm.quantity
        });
        break;
      case 'point':
        await api.createPoint({
          code: pointForm.code.trim(),
          name: pointForm.name.trim(),
          equipmentInstanceId: pointForm.equipmentInstanceId.trim(),
          workflowId: Number(pointForm.workflowId),
          resourceKey: pointForm.resourceKey.trim()
        });
        break;
      case 'interlock':
        await api.createInterlock({
          code: interlockForm.code.trim(),
          name: interlockForm.name.trim(),
          tankId: Number(interlockForm.tankId),
          conditionType:
            interlockForm.conditionType as ScadaInterlockRule['conditionType'],
          threshold: interlockForm.threshold,
          message: interlockForm.message.trim(),
          severity: 'critical'
        });
        break;
      case 'complete':
        if (selectedOrder.value) {
          await api.completeOrder(selectedOrder.value.id, {
            actualQuantity: completeForm.actualQuantity,
            operatorId: authStore.getAuth?.id
          });
        }
        break;
    }
    dialog.value = null;
    showMessage('', 'Данные сохранены', 's');
    await refreshAll();
  } catch (error) {
    showMessage('', errorMessage(error, 'Не удалось сохранить данные'), 'e');
  } finally {
    saving.value = false;
  }
};

const acknowledgeAlarm = async (id: number) => {
  try {
    await api.acknowledgeAlarm(id);
    alarms.value = await api.getAlarms();
  } catch (error) {
    showMessage('', errorMessage(error, 'Не удалось квитировать аварию'), 'e');
  }
};
const clearAlarm = async (id: number) => {
  try {
    await api.clearAlarm(id);
    alarms.value = await api.getAlarms();
  } catch (error) {
    showMessage('', errorMessage(error, 'Не удалось сбросить аварию'), 'e');
  }
};

const runOrderCommand = async (
  order: OilTransferOrder,
  command: 'reserve' | 'start' | 'refresh' | 'pause' | 'cancel'
) => {
  try {
    if (command === 'reserve') await api.reserveOrder(order.id);
    if (command === 'start') {
      await api.startOrder(order.id, { operatorId: authStore.getAuth?.id });
    }
    if (command === 'refresh') await api.refreshOrder(order.id);
    if (command === 'pause') await api.pauseOrder(order.id);
    if (command === 'cancel') await api.cancelOrder(order.id);
    await refreshAll();
  } catch (error) {
    showMessage('', errorMessage(error, 'Команда не выполнена'), 'e');
  }
};

const runTransferCommand = async (
  transfer: LiquidTransfer,
  command: 'advance' | 'pause' | 'resume' | 'cancel'
) => {
  try {
    if (command === 'advance') await api.advanceTransfer(transfer.id);
    if (command === 'pause') await api.pauseTransfer(transfer.id);
    if (command === 'resume') await api.resumeTransfer(transfer.id);
    if (command === 'cancel') await api.cancelTransfer(transfer.id);
    await refreshAll();
  } catch (error) {
    showMessage('', errorMessage(error, 'Поток не изменён'), 'e');
  }
};

let refreshTimer: ReturnType<typeof setInterval> | undefined;
onMounted(async () => {
  await refreshAll();
  refreshTimer = setInterval(async () => {
    const running = orders.value.filter(order => order.status === 'running');
    if (!running.length) return;
    await Promise.all(
      running.map(order => api.refreshOrder(order.id).catch(() => undefined))
    );
    const [nextOrders, nextDashboard] = await Promise.all([
      api.getOrders(),
      api.getDashboard()
    ]);
    orders.value = nextOrders;
    dashboard.value = nextDashboard;
  }, 2000);
});
onBeforeUnmount(() => {
  if (refreshTimer) clearInterval(refreshTimer);
});
</script>

<style scoped>
.oil-page {
  --oil-border: #dce3ee;
  --oil-muted: #64748b;
}

.oil-page__summary {
  display: grid;
  grid-template-columns: repeat(4, minmax(170px, 1fr));
  gap: 12px;
  margin-bottom: 16px;
}

.oil-page__summary-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-height: 108px;
  padding: 16px;
  border: 1px solid var(--oil-border);
  box-shadow: none;
}

.oil-page__summary-card span,
.oil-page__summary-card small,
.oil-page__muted {
  color: var(--oil-muted);
}

.oil-page__summary-card strong {
  font-size: 24px;
}

.oil-page__toolbar,
.oil-page__section-heading,
.oil-page__heading-actions,
.oil-page__tabs,
.oil-page__filters,
.oil-page__row-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.oil-page__alarms {
  display: grid;
  gap: 8px;
  margin-bottom: 14px;
  padding: 12px;
  border: 1px solid #f59e0b;
  border-radius: 8px;
  background: #fffbeb;
}

.oil-page__alarms-title {
  display: flex;
  justify-content: space-between;
  color: #92400e;
}

.oil-page__alarm {
  display: grid;
  grid-template-columns: minmax(200px, 1fr) auto auto auto;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 6px;
  background: #fff;
}

.oil-page__alarm small {
  color: var(--oil-muted);
}

.oil-page__alarm_critical {
  border-left: 4px solid #dc2626;
}

.oil-page__alarm_warning {
  border-left: 4px solid #f59e0b;
}

.oil-page__toolbar,
.oil-page__section-heading {
  justify-content: space-between;
}

.oil-page__toolbar {
  padding-bottom: 14px;
  border-bottom: 1px solid var(--oil-border);
}

.oil-page__section {
  padding-top: 18px;
}

.oil-page__section-heading {
  align-items: flex-start;
  margin-bottom: 16px;
}

.oil-page__section-heading h2,
.oil-page__subheading {
  margin: 0 0 6px;
  font-size: 18px;
}

.oil-page__section-heading p {
  max-width: 700px;
  margin: 0;
  color: var(--oil-muted);
}

.oil-page__filters {
  max-width: 620px;
  margin-bottom: 14px;
}

.oil-page__filters > * {
  flex: 1;
}

.oil-page__table {
  color: #181818;
}

.oil-page__row {
  background: #fff;
}

.oil-page__row td {
  vertical-align: middle;
}

.oil-page__muted {
  display: block;
  margin-top: 4px;
  font-size: 11px;
}

.oil-page__row-actions {
  flex-wrap: wrap;
  min-width: 190px;
}

.oil-page__volume {
  min-width: 130px;
}

.oil-page__progress {
  height: 6px;
  margin-top: 6px;
  overflow: hidden;
  border-radius: 999px;
  background: #e8edf4;
}

.oil-page__progress i {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: #2f80ed;
}

.oil-page__status {
  display: inline-flex;
  padding: 4px 8px;
  border-radius: 999px;
  color: #475569;
  background: #eef2f7;
  font-size: 12px;
  white-space: nowrap;
}

.oil-page__status_running,
.oil-page__status_starting {
  color: #075985;
  background: #e0f2fe;
}

.oil-page__status_completed {
  color: #166534;
  background: #dcfce7;
}

.oil-page__status_reserved,
.oil-page__status_awaiting_confirmation {
  color: #92400e;
  background: #fef3c7;
}

.oil-page__status_failed,
.oil-page__status_cancelled {
  color: #991b1b;
  background: #fee2e2;
}

.oil-page__tank-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
  gap: 12px;
}

.oil-page__tank,
.oil-page__transfer,
.oil-page__point {
  border: 1px solid var(--oil-border);
  box-shadow: none;
}

.oil-page__tank {
  display: grid;
  grid-template-columns: 1fr 42px;
  gap: 12px;
  padding: 14px;
}

.oil-page__tank-top {
  display: flex;
  grid-column: 1 / -1;
  align-items: center;
  gap: 10px;
}

.oil-page__tank-top div {
  display: flex;
  flex: 1;
  flex-direction: column;
}

.oil-page__tank-top small,
.oil-page__point small,
.oil-page__point span {
  color: var(--oil-muted);
}

.oil-page__tank-icon {
  color: #2f80ed;
  font-size: 24px;
}

.oil-page__tank-level {
  position: relative;
  height: 88px;
  overflow: hidden;
  border: 2px solid #64748b;
  border-radius: 12px 12px 8px 8px;
  background: #f8fafc;
}

.oil-page__tank-level i {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  background: linear-gradient(#60a5fa, #2563eb);
}

.oil-page__tank-volume {
  align-self: end;
  font-weight: 600;
}

.oil-page__subheading {
  margin-top: 22px;
}

.oil-page__transfer-list,
.oil-page__point-list {
  display: grid;
  gap: 10px;
}

.oil-page__transfer {
  display: grid;
  grid-template-columns: minmax(220px, 1fr) auto auto;
  align-items: center;
  gap: 16px;
  padding: 12px 14px;
}

.oil-page__transfer > div:first-child,
.oil-page__point {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.oil-page__inventory-grid {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(260px, 1fr);
  gap: 20px;
}

.oil-page__point {
  padding: 12px;
}

.oil-page__empty {
  padding: 32px;
  border: 1px dashed #cbd5e1;
  border-radius: 8px;
  color: var(--oil-muted);
  text-align: center;
}

.oil-page__dialog {
  display: grid;
  gap: 14px;
  padding: 4px;
}

.oil-page__dialog h3,
.oil-page__dialog p {
  margin: 0;
}

.oil-page__field {
  display: grid;
  gap: 6px;
}

.oil-page__field > span {
  color: #475569;
  font-size: 13px;
}

.oil-page__form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.oil-page__dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 6px;
}

@media (max-width: 1100px) {
  .oil-page__summary {
    grid-template-columns: repeat(2, 1fr);
  }

  .oil-page__inventory-grid {
    grid-template-columns: 1fr;
  }

  .oil-page__transfer {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 720px) {
  .oil-page__summary {
    grid-template-columns: 1fr;
  }

  .oil-page__toolbar,
  .oil-page__section-heading,
  .oil-page__tabs,
  .oil-page__heading-actions {
    align-items: stretch;
    flex-direction: column;
  }

  .oil-page__alarm {
    grid-template-columns: 1fr;
  }

  .oil-page__filters,
  .oil-page__form-row {
    grid-template-columns: 1fr;
  }
}
</style>
