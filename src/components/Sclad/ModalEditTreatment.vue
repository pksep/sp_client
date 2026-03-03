<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      data-testid="ModalEditTreatment-DestroyModalLeft"
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
    ></div>
    <div
      data-testid="ModalEditTreatment-DestroyModalRight"
      :class="destroyModalRight"
    >
      <div data-testid="ModalEditTreatment-Hiddens" :style="hiddens">
        <h3 data-testid="ModalEditTreatment-Title">
          Редактирование заказа склада
        </h3>

        <div
          class="block two_header"
          data-testid="ModalEditTreatment-Block-TwoHeader"
        >
          <div>
            <p data-testid="ModalEditTreatment-Order-Number">
              <span data-testid="ModalEditTreatment-Order-NumberTitle"
                >№ Заказа:
              </span>
              <span data-testid="ModalEditTreatment-Order-Treatment">{{
                props.treatment?.id || '-'
              }}</span>
            </p>

            <p data-testid="ModalEditTreatment-ItemName">
              <span data-testid="ModalEditTreatment-Order-Detal">{{
                type_treatment === 'detal' ? 'Деталь:' : 'Сборка:'
              }}</span>
              <span
                v-if="props.treatment?.detal?.name"
                data-testid="ModalEditTreatment-Order-DetalName"
                npo-copy
                >{{ props.treatment.detal?.name }}</span
              >
              <span
                v-else-if="props.treatment?.cbed?.name"
                data-testid="ModalEditTreatment-Order-CbedName"
                npo-copy
                >{{ props.treatment.cbed?.name }}</span
              >
              <span
                v-else-if="props.treatment?.product?.name"
                data-testid="ModalEditTreatment-Order-ProductName"
                npo-copy
                >{{ props.treatment.product?.name }}</span
              >
            </p>
          </div>
          <div data-testid="ModalEditTreatment-CountBlock">
            <p data-testid="ModalEditTreatment-Count-Create">
              <span data-testid="ModalEditTreatment-Count-Complete"
                >Количество готовых:</span
              >
              <span data-testid="ModalEditTreatment-Count-CreateTitle">{{
                props.treatment?.count_create
              }}</span>
            </p>
            <p class="tooltip" data-testid="ModalEditTreatment-Count-Shipments">
              <span data-testid="ModalEditTreatment-Count-ShipmentsTitle"
                >Количество заказанных:</span
              >
              <input
                v-model="state.count_shipments"
                data-testid="ModalEditTreatment-Count-ShipmentsInput"
                type="number"
                :min="props.treatment?.count_create"
              />
              <span
                class="tooltiptext"
                data-testid="ModalEditTreatment-Count-ShipmentsTooltipText"
                style="top: 10px; right: 100px"
                >Количество не может быть меньще количества изделий
                задейственных в Технологических операциях</span
              >
            </p>
          </div>
        </div>

        <h3 data-testid="ModalEditTreatment-Note-Title">Примечание:</h3>
        <textarea
          v-model="state.description"
          data-testid="ModalEditTreatment-Note-Textarea"
          maxlength="250"
        ></textarea>

        <div
          v-if="state.hasAcess"
          class="btn-control out-btn-control"
          data-testid="ModalEditTreatment-Button-Control"
        >
          <button
            class="btn-status"
            data-testid="ModalEditTreatment-Cancel-Button"
            @click="
              () => {
                destroyModalF();
              }
            "
          >
            Отменить
          </button>
          <button
            class="btn-status btn-black"
            data-testid="ModalEditTreatment-Save-Button"
            @click="save"
          >
            Сохранить
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /metalloworkingsclad  Металлообработка склад
 * [DiscoveryConditions]:
 * Кликнул на "Заказы" - "Заказы склада Планируемая дата отгрузки" - два раза клинкуть на "Кол-во в задании"
 */

import { showMessage } from '@/utils/';
import { computed, onMounted, reactive } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useAuthStore } from '@/stores/auth';
import { useStockOrderStore } from '@/stores/stock-order';
import { IModalEditTreatmentProps } from '@/components/Sclad/interfaces/interfaces';

const stockOrderStore = useStockOrderStore();
const authStore = useAuthStore();
const emit = defineEmits(['unmount_treatment', 'unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);
const props = withDefaults(defineProps<IModalEditTreatmentProps>(), {});

const state = reactive({
  count_shipments: 0,
  description: '',
  hasAcess: computed(() =>
    authStore.hasRoleAccess(
      'sclad',
      'changeEverything',
      'stockOrderAssembly',
      true
    )
  )
});

const save = async () => {
  if (state.count_shipments <= props.treatment?.count_create) {
    return showMessage(
      '',
      'Кол-во заказанных не может быть меньше кол-ва сделанных',
      'w'
    );
  }

  const data = {
    countShipments: state.count_shipments,
    description: state.description,
    id: props.treatment.id
  };

  const res = await stockOrderStore.fetchUpdateStockOrderItem(data);
  res
    ? showMessage('', 'Успешно', 's')
    : showMessage('', 'Произошла ошибка при изменении', 'e');

  emit('unmount_treatment', res);
  return destroyModalF();
};
onMounted(async () => {
  if (!props.treatment) return destroyModalF();
  if (!props.type_treatment) return destroyModalF();

  state.count_shipments = props.treatment.count_shipments;
  state.description = props.treatment.description;
});
</script>

<style scoped>
.out-btn-control {
  bottom: 10px;
}
textarea {
  margin: 10px;
  width: 48%;
  height: 120px;
}
.btn-file {
  color: black;
  background: #d3d3d3;
  padding: 6px;
  font-weight: normal;
  font-size: 16px;
  cursor: pointer;
}
.block {
  margin-bottom: 10px;
}
table {
  width: 100%;
}
.two_header * {
  margin: 4px;
}
.two_header input {
  width: 23%;
}
.two_header div {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.two_header div > p {
  width: 50%;
}
.content-modal-right-menu-hidden {
  animation: width-replace 1s 1 ease;
}
.content-modal-right-menu-hidden > div {
  animation: hidden-content-replace 1s 1 ease;
}
.content-modal-right-menu {
  animation: width 1s 1 ease;
  width: 40vw;
}
.left-block-modal {
  width: 60vw;
  animation: width-right 1s 1 ease;
}
.left-block-modal-hidden {
  animation: width-right-replace 1s 1 ease;
}
.content-modal-right-menu > div {
  animation: hidden-content 1s 1 ease;
}
@keyframes width {
  from {
    width: 1vw;
  }
  to {
    width: 40vw;
  }
}
@keyframes width-right {
  from {
    width: 0vw;
  }
  to {
    width: 60vw;
  }
}
@keyframes hidden-content {
  from {
    opacity: 0;
  }
  80% {
    opacity: 0;
  }
  90% {
    opacity: 0.5;
  }
  to {
    opacity: 1;
  }
}
@keyframes width-replace {
  from {
    width: 60vw;
  }
  to {
    width: 00vw;
  }
}
@keyframes width-right-replace {
  from {
    width: 50vw;
  }
  to {
    width: 0vw;
  }
}
@keyframes hidden-content-replace {
  from {
    opacity: 1;
  }
  20% {
    opacity: 0;
  }
  to {
    opacity: 0;
  }
}
</style>
