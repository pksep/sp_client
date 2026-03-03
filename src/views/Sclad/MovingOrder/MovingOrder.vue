<template>
  <div data-testid="MovingOrder">
    <h3 data-testid="MovingOrder-Title-Relocation">
      Перемещение склад / производство / офис
    </h3>
    <div data-testid="MovingOrder-HeaderBlock">
      <div
        class="block header_block"
        data-testid="MovingOrder-HeaderBlock-Wrapper"
      >
        <YCalendar
          data-testid="MovingOrder-DatePicterRange-DateRange"
          is-range
        />
      </div>
    </div>

    <div data-testid="MovingOrder-ScrollTable-Root" style="width: fit-content">
      <div
        class="scroll-table"
        data-testid="MovingOrder-ScrollTable-Deliveries"
        style="width: 99%"
      >
        <table data-testid="MovingOrder-Table-Deliveries">
          <thead>
            <tr data-testid="MovingOrder-TableHeader-TableHeader">
              <th data-testid="MovingOrder-MovementTable-SelectColumn">
                <unicon fill="royalblue" name="check" />
              </th>
              <th data-testid="MovingOrder-MovementTable-MovementNumberColumn">
                № Перемещения
              </th>
              <th data-testid="MovingOrder-MovementTable-MovementDateColumn">
                Дата перемещения
              </th>
              <th data-testid="MovingOrder-MovementTable-SenderColumn">
                отправитель
              </th>
              <th data-testid="MovingOrder-MovementTable-RecipientColumn">
                Получатель
              </th>
              <th data-testid="MovingOrder-MovementTable-NoteColumn">
                Примечание
              </th>
              <th data-testid="MovingOrder-MovementTable-DetailsColumn">
                Подробности
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="order of state.getAllDeliveries"
              :key="order.id"
              class="td-row"
              :data-testid="`MovingOrder-TableRow-Delivery${order.id}`"
            >
              <td data-testid="MovingOrder-TableCell-Check">
                <unicon fill="royalblue" name="check" />
              </td>
              <td data-testid="MovingOrder-TableCell-OrderNumber">
                {{ order.name }}
              </td>
              <td data-testid="MovingOrder-TableCell-OrderDate">
                {{ order.date_create }}
              </td>
              <td data-testid="MovingOrder-TableCell-Sender">
                {{ order.provider.name }}
              </td>
              <td data-testid="MovingOrder-TableCell-Recipient">
                {{ order.number_check }}
              </td>
              <td data-testid="MovingOrder-TableCell-Note">
                {{ order.count }}
              </td>
              <td data-testid="MovingOrder-TableCell-DateShipments">
                {{ order.date_shipments }}
              </td>
              <td data-testid="MovingOrder-TableCell-Status">Заказано</td>
              <td
                class="center tooltip"
                data-testid="MovingOrder-TableCell-Details"
              >
                <div class="tooltiptext">
                  <table data-testid="MovingOrder-Table-DeliveryDetails">
                    <thead>
                      <tr data-testid="MovingOrder-TableHeader-DeliveryDetails">
                        <th>Обозначение</th>
                        <th>Наименование</th>
                        <th>ЕИ</th>
                        <th>Кол-во</th>
                        <th>Сумма, руб (за шт.)</th>
                        <th>Примечание</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr
                        v-for="material of state.detals_order"
                        :key="material.id"
                        class="td-row"
                        :data-testid="`MovingOrder-TableRow-DeliveryDetail${material.id}`"
                      >
                        <td
                          data-testid="MovingOrder-TableCell-DetailDesignation"
                        >
                          {{ material.designation }}
                        </td>
                        <td data-testid="MovingOrder-TableCell-DetailName">
                          {{ material.name }}
                        </td>
                        <td
                          v-html="material.ez"
                          data-testid="MovingOrder-TableCell-DetailUnit"
                        ></td>
                        <td data-testid="MovingOrder-TableCell-DetailQuantity">
                          {{ material.kol }}
                        </td>
                        <td
                          class="tooltip"
                          data-testid="MovingOrder-TableCell-DetailSum"
                        >
                          {{ material.sum }}
                          <span class="tooltiptext"
                            >Общая сумма:
                            {{
                              Number(material.kol) * Number(material.sum)
                            }}</span
                          >
                        </td>
                        <td
                          data-testid="MovingOrder-TableCell-DetailDescription"
                        >
                          {{ material.description }}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <img
                  atl="Показать"
                  class="link_img"
                  data-testid="MovingOrder-Image-ShowDetails"
                  src="@/assets/img/link.jpg"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="btn-control">
        <button class="btn-small" data-testid="MovingOrder-Button-Print">
          Печать
        </button>
        <button
          v-if="state.hasAcess"
          class="btn-small btn-add"
          data-testid="MovingOrder-Button-CreateMovement"
          @click="newMoving"
        >
          Создать перемещение
        </button>
      </div>
    </div>
    <ModalAddMoving
      v-if="state.showAddMoving"
      :key="state.keyAddMovind"
      :data-testid="`MovingOrder-ModalAddMoving-AddMovementModal${state.keyAddMovind}`"
    />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import ModalAddMoving from '@/components/Sclad/MovingOrder/ModalAddMoving';
import { reactive, onMounted, computed } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useDeliveriesStore } from '@/stores/deliveries';

const deliveriesStore = useDeliveriesStore();
const authStore = useAuthStore();
const state = reactive({
  detals_order: [],
  span: null,
  order: null,
  order_parametr: null,

  showAddMoving: false,
  keyAddMovind: random(1, 999),
  getAllDeliveries: computed(() => deliveriesStore.getAllDeliveries),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'relocation', true)
  )
});

const newMoving = () => {
  state.showAddMoving = true;
  state.keyAddMovind = random(1, 999);
};

onMounted(async () => {});
</script>

<style scoped>
.tooltiptext {
  margin-top: 40px;
}
</style>
