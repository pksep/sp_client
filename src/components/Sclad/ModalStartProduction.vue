<template>
  <ModalRight
    v-bind="props"
    class="modal-start-production"
    width="760px"
    @unmount-close="unmountCloseModal"
  >
    <template #title>{{ $t('startProduction.title') }}</template>

    <template #default>
      <section
        class="modal-start-production__section"
        data-testid="ModalStartProduction-ModalContent"
      >
        <div
          class="modal-start-production__block"
          data-testid="ModalStartProduction-OrderInfoBlock"
        >
          <p
            class="modal-start-production__info"
            data-testid="ModalStartProduction-OrderDateTitle"
          >
            Дата заказа:
            <span data-testid="ModalStartProduction-OrderDateValue">
              {{ state.date_order }}
            </span>

            <YIcon
              class="modal-shipments-to-ized__copy"
              height="24"
              name="copy"
              width="24"
              @click="copyToClipboard(state.date_order)"
            />
          </p>

          <p
            class="modal-start-production__info"
            data-testid="ModalStartProduction-OrderNumberTitle"
          >
            № Заказа:
            <span data-testid="ModalStartProduction-OrderNumberValue">
              {{ state.number_order }}
            </span>

            <YIcon
              class="modal-shipments-to-ized__copy"
              height="24"
              name="copy"
              width="24"
              @click="copyToClipboard(state.number_order)"
            />
          </p>
        </div>

        <div
          class="modal-start-production__block"
          data-testid="ModalStartProduction-ComplectationSection"
        >
          <h3
            class="modal-start-production__block-title"
            data-testid="ModalStartProduction-ComplectationTitle"
          >
            {{ $t('startProduction.blockTitle.complectation') }}
          </h3>

          <YTableNew
            class="modal-start-production__table"
            data-testid="ModalStartProduction-ComplectationTable"
          >
            <template #head>
              <YHeadTableRowNew
                data-testid="ModalStartProduction-ComplectationTableHeader-Row"
              >
                <YTableTh
                  class="modal-start-production__th"
                  data-testid="ModalStartProduction-ComplectationTableHeader-Designation"
                >
                  {{ $t('startProduction.table.headers.designation') }}
                </YTableTh>

                <YTableTh
                  class="modal-start-production__th"
                  data-testid="ModalStartProduction-ComplectationTableHeader-Name"
                >
                  {{ $t('startProduction.table.headers.name') }}
                </YTableTh>

                <YTableTh
                  class="modal-start-production__th"
                  data-testid="ModalStartProduction-ComplectationTableHeader-OrderQuantity"
                >
                  {{
                    $t('startProduction.table.headers.quantityByCustomerOrders')
                  }}
                </YTableTh>

                <YTableTh
                  class="modal-start-production__th"
                  data-testid="ModalStartProduction-ComplectationTableHeader-Recommendation"
                >
                  {{
                    $t(
                      'startProduction.table.headers.recommendationForOrdering'
                    )
                  }}
                </YTableTh>

                <YTableTh
                  class="modal-start-production__th"
                  data-testid="ModalStartProduction-ComplectationTableHeader-MyQuantity"
                >
                  {{ $t('startProduction.table.headers.myQuantity') }}
                </YTableTh>
              </YHeadTableRowNew>
            </template>

            <template #body>
              <YTableRowNew
                v-for="(izd, idx) of state.komplect"
                :key="idx"
                :data-testid="`ModalStartProduction-ComplectationTableRow${izd.id}`"
              >
                <YTableTd
                  class="modal-start-production__td"
                  data-testid="ModalStartProduction-ComplectationTable-TypeDesignation"
                >
                  {{ izd.designation }}
                </YTableTd>

                <YTableTd
                  class="modal-start-production__td"
                  data-testid="ModalStartProduction-ComplectationTable-TypeName"
                >
                  {{ izd.name }}
                  <AlertTriangle
                    v-if="izd?.attention"
                    :text="izd?.description"
                  />
                  <DiscontinuedIcon v-if="izd.discontinued" />
                </YTableTd>

                <YTableTd
                  class="modal-start-production__td modal-start-production__td_center"
                  data-testid="ModalStartProduction-ComplectationTable-ShipmentsKolvo"
                >
                  {{ izd.shipmentsCount }}
                </YTableTd>

                <YTableTd
                  class="modal-start-production__td modal-start-production__td_center"
                  data-testid="ModalStartProduction-ComplectationTable-ShipmentsKolvo"
                >
                  {{ izd.minRemaining * 3 + izd.shipmentsCount }}
                </YTableTd>

                <YTableTd
                  class="modal-start-production__td modal-start-production__td_input"
                  data-testid="ModalStartProduction-ComplectationTable-ShipmentsCenter"
                >
                  <YInputNumber
                    v-model="izd.myQuantity"
                    class="modal-start-production__input minor"
                    data-testid="ModalStartProduction-ComplectationTable-ShipmentsCenterInput"
                    size="small"
                    is-integer
                    @change="
                      e =>
                        changeKolvo(idx, (e.target as HTMLInputElement).value)
                    "
                  />
                </YTableTd>
              </YTableRowNew>
            </template>
          </YTableNew>
        </div>

        <div
          class="modal-start-production__block"
          data-testid="ModalStartProduction-NoteSection"
        >
          <h3
            class="modal-start-production__block-title"
            data-testid="ModalStartProduction-NoteTitle"
          >
            {{ $t('startProduction.blockTitle.description') }}
          </h3>

          <YTextarea
            v-model="state.description"
            class="modal-start-production__textarea minor"
            data-testid="ModalStartProduction-NoteTextarea"
            :placeholder="$t('startProduction.textarea.placeholder')"
          />
        </div>
      </section>
      <Loader
        v-if="state.loader"
        :key="state.description_loader"
        data-testid="ModalStartProduction-Loader"
        :description="state.description_loader"
      />
    </template>

    <template #bottom>
      <div
        class="modal-start-production__buttons"
        data-testid="ModalStartProduction-ComplectationTable-ButtonControl"
      >
        <YButton
          class="modal-start-production__button"
          data-testid="ModalStartProduction-ComplectationTable-CancelButton"
          type="outline"
          autofocus
          @click="unmountCloseModal"
        >
          {{ $t('startProduction.buttons.cancel') }}
        </YButton>

        <YButton
          class="modal-start-production__button"
          data-testid="ModalStartProduction-ComplectationTable-InProduction"
          :disabled="state.loader"
          @click="start"
        >
          {{ $t('startProduction.buttons.intoProduction') }}
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Дефицит сборочных единиц => Запустить в производство
 * [DiscoveryConditions]:
 * Кликнул на "чекбокс выбрать сборку" => "Запустить в производство" => Запустить в производство
 */

import { reactive, watch } from 'vue';
import { useStockOrderStore } from '@/stores/stock-order';
import {
  IModalStartProductionEmit,
  IModalStartProductionProps,
  TModalStartProductionSave
} from '@/components/Sclad/interfaces/interfaces';
import { showMessage } from '@/utils';
import { dateToTimestampFormat } from '@pksep/zod-shared';
import ModalRight from '@/UI/ModalRight.vue';
import { copyToClipboard } from '@/utils/copy-to-clipboard';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import { getLocalDate } from '@/utils/date/date-to-locale';

const stockOrderStore = useStockOrderStore();
const emit = defineEmits<IModalStartProductionEmit>();

const props = withDefaults(defineProps<IModalStartProductionProps>(), {});

const state = reactive({
  date_order: getLocalDate(new Date()),
  number_order: '',
  description: '',

  komplect: [],
  loader: false,
  description_loader: '',
  search: ''
});

const unmountCloseModal = (): void => {
  emit('unmount-close');
};

watch(
  () => props.open,
  async () => {
    if (!props.parametrs) return unmountCloseModal();

    state.komplect = props.parametrs.izd.map(parametr => ({
      /**
       * @todo Упразднить my_kolvo как будет переработана последняя сущность использующая my_kolvo
       * my_kolvo -> myQuantity
       * @date 15.05.2025
       */
      ...parametr,
      myQuantity: parametr.myQuantity || parametr.my_kolvo || 0,
      recommendedBalance: parametr.myQuantity || parametr.quantity || 0,
      shipmentsCount: parametr.shipments_kolvo || parametr.shipmentsCount || 0,
      minRemaining: parametr.min_remaining || parametr.minRemaining || 0
    }));

    const count =
      (await stockOrderStore.fetchStockOrdersCount()) || new Date().getTime();
    state.number_order =
      state.date_order.slice(state.date_order.length - 2) + '-' + (count + 1);
  }
);

const changeKolvo = (idx, value): void => {
  if (Number(value) > 0)
    return showMessage(
      '',
      '',
      'Указанное количество неверно, для запуска в производство',
      'w'
    );
  state.komplect[idx].my_kolvo = value;
};

const start = async (): Promise<void> => {
  if (!props.parametrs || !props.parametrs.izd)
    return showMessage('', 'Сначала выберите изделие', 'w');

  const workersData = {
    date_order: dateToTimestampFormat(state.date_order),
    number_order: state.number_order,
    description: state.description,
    type: props.parametrs.type
  };
  const data = {};
  const working = [];

  for (const komplect of state.komplect) {
    // если количество не выбрано, то пропускаем
    if (komplect.myQuantity < 1) continue;

    data['my_kolvo'] = Number(komplect.myQuantity);
    data['shipments_kolvo'] = komplect.shipments_kolvo;

    working.push({
      ...data,
      object_id: komplect.id
    });
  }

  if (!working.length)
    return showMessage('', 'Комплектация не определена', 'w');

  state.loader = true;
  const res = await stockOrderStore.fetchCreateStockOrder({
    workersComplect: working,
    workersData
  });
  state.loader = false;
  endResult(res);
};

const endResult = async (res): Promise<void> => {
  if (!res) return showMessage('', 'Произошла ошибка...', 'e');
  showMessage('', `Заказ №${state.number_order} отправлен в производство`, 's');

  const results: TModalStartProductionSave<any>[] = state.komplect;
  emit('unmount-save', results);
  unmountCloseModal();
};
</script>

<style scoped>
.modal-start-production__section,
.modal-start-production__block {
  display: flex;
  flex-direction: column;
}

.modal-start-production__section {
  gap: 20px;
}

.modal-start-production__info {
  display: flex;
  gap: 10px;

  margin: 0;
  color: var(--primary-color);
  font-size: 18px;
}

.modal-start-production__info span {
  color: var(--text-color);
}

.modal-start-production__block {
  gap: 10px;
}

.modal-start-production__block:has(.modal-start-production__info) {
  gap: 15px;
}

.modal-start-production__block-title {
  color: var(--text-color);
  margin: 0;
  font-size: 18px;
}

.modal-start-production__table {
  color: var(--text-color);
  max-height: calc(100vh - 472px);
}

th.modal-start-production__th {
  --th-horizontal-padding: 8px;

  line-height: 100%;
  height: 66px;
  hyphens: auto;
  overflow-wrap: break-word;
}
.modal-start-production__th:nth-child(1) {
  width: 100px;
}

.modal-start-production__th:nth-child(2) {
  width: 308px;
}

.modal-start-production__th:nth-child(3) {
  --th-horizontal-padding: 3px;
  width: 95px;
}

th.modal-start-production__th:nth-child(4) {
  --th-horizontal-padding: 3px;

  width: 115px;
}

.modal-start-production__th:nth-child(5) {
  width: 80px;
}

td.modal-start-production__td {
  hyphens: auto;
  word-wrap: break-word;
  --td-vertical-padding: 4.5px;
}

.modal-start-production__td_center {
  text-align: center;
}

fieldset.modal-start-production__input.minor {
  background-color: var(--primary-hover-light-color);
  width: 100%;
}

.modal-start-production__buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
}

.modal-start-production__textarea textarea {
  height: 140px;
}

.modal-shipments-to-ized__copy {
  cursor: pointer;
}
</style>
