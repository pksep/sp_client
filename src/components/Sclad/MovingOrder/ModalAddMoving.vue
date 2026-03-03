<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      data-testid="ModalAddMoving-LeftCloseButton"
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
    ></div>
    <div data-testid="ModalAddMoving-RightContent" :class="destroyModalRight">
      <div :style="hiddens">
        <h3 data-testid="ModalAddMoving-Title">
          Создание Перемещение от
          {{ new Date().toLocaleString('ru-RU').split(',')[0] }}
        </h3>
        <div v-if="state.hasAcess" class="block header_block">
          <p data-testid="ModalAddMoving-SenderSelection">
            <span>Выбор отправителя:</span>
            <input
              data-testid="ModalAddMoving-SenderInput"
              type="text"
              :value="state.to_user ? state.to_user.login : ''"
            />
            <button
              class="btn-small"
              data-testid="ModalAddMoving-SenderSelectButton"
              @click="openUserModal('to')"
            >
              Выбрать
            </button>
          </p>
          <p data-testid="ModalAddMoving-ReceiverSelection">
            <span>Выбор получаеля:</span>
            <input
              data-testid="ModalAddMoving-ReceiverInput"
              type="text"
              :value="state.from_user ? state.from_user.login : ''"
            />
            <button
              class="btn-small"
              data-testid="ModalAddMoving-ReceiverSelectButton"
              @click="openUserModal('from')"
            >
              Выбрать
            </button>
          </p>
          <p>
            <label data-testid="ModalAddMoving-ReasonLabel" for="cause"
              >Причина перемещения
            </label>
            <select
              id="cause"
              v-model="state.cause"
              class="select-small btn-add"
              data-testid="ModalAddMoving-ReasonSelect"
            >
              <option
                data-testid="ModalAddMoving-ReasonOption-Return"
                value="Возврат на склад (товар в годном сосотоянии)"
              >
                Возврат на склад (товар в годном сосотоянии)
              </option>
              <option
                data-testid="ModalAddMoving-ReasonOption-Wear"
                value="Износ (естественный износ или плохой товар)"
              >
                Износ (естественный износ или плохой товар)
              </option>
              <option
                data-testid="ModalAddMoving-ReasonOption-Breakage"
                value="Поломка (виноват сотрудник)"
              >
                Поломка (виноват сотрудник)
              </option>
              <option
                data-testid="ModalAddMoving-ReasonOption-Defect"
                value="Брак (виноват сотрудник)"
              >
                Брак (виноват сотрудник)
              </option>
            </select>
          </p>
        </div>

        <div data-testid="ModalAddMoving-ProductTable-Wrapper">
          <table data-testid="ModalAddMoving-ProductTable">
            <thead data-testid="ModalAddMoving-ProductThead">
              <tr data-testid="ModalAddMoving-ProductTableHeader">
                <th data-testid="ModalAddMoving-ProductTableHeader-Select">
                  <unicon fill="royalblue" name="check" />
                </th>
                <th data-testid="ModalAddMoving-ProductTableHeader-Category">
                  Категория
                </th>
                <th data-testid="ModalAddMoving-ProductTableHeader-Type">
                  Тип
                </th>
                <th data-testid="ModalAddMoving-ProductTableHeader-Article">
                  Артикул
                </th>
                <th data-testid="ModalAddMoving-ProductTableHeader-Name">
                  Наименование
                </th>
                <th data-testid="ModalAddMoving-ProductTableHeader-Unit">ЕИ</th>
                <th data-testid="ModalAddMoving-ProductTableHeader-Quantity">
                  Кол-во
                </th>
                <th
                  data-testid="ModalAddMoving-ProductTableHeader-MoveQuantity"
                >
                  Кол-во на перемещение
                </th>
              </tr>
            </thead>
            <tbody data-testid="ModalAddMoving-TableBody">
              <tr
                v-for="(product, inx) of state.all_product"
                :key="product.id"
                :data-testid="`ModalAddMoving-ProductTableRow${product.id}`"
              >
                <td
                  class="center_block checkbox_parent"
                  data-testid="ModalAddMoving-ProductTableSelectCell"
                  style="border: none; border-bottom: 1px solid #e4e4e4ce"
                >
                  <p
                    class="checkbox_block"
                    data-testid="ModalAddMoving-ProductTableSelectCheckbox"
                    @click="e => toElements(product, e.target)"
                  ></p>
                </td>
                <td data-testid="ModalAddMoving-ProductTableCategory">
                  Продукция
                </td>
                <td data-testid="ModalAddMoving-ProductTableType">П</td>
                <td data-testid="ModalAddMoving-ProductTableArticle">
                  {{ product.articl }}
                </td>
                <td data-testid="ModalAddMoving-ProductName">
                  {{ product.name }}
                </td>
                <td
                  class="center"
                  data-testid="ModalAddMoving-ProductTableUnit"
                >
                  шт
                </td>
                <td
                  class="center"
                  data-testid="ModalAddMoving-ProductTableQuantity"
                >
                  {{ product.quantity }}
                </td>
                <td
                  contenteditable="true"
                  data-testid="ModalAddMoving-ProductTableMoveQuantity"
                  @keyup="e => editMove(inx, e.target)"
                >
                  {{ product.movind_kolvo }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div data-testid="ModalAddMoving-ReasonDescription">
          <h3 data-testid="ModalAddMoving-ReasonDescriptionTitle">
            Причина перемещения
          </h3>
          <textarea
            v-model="state.description"
            class="textarea"
            data-testid="ModalAddMoving-ReasonDescriptionTextarea"
            maxlength="250"
          ></textarea>
        </div>

        <AttachFileComponent v-model="state.docFiles" editable />

        <div
          class="container__out-btn-control"
          data-testid="ModalAddMoving-ButtonControls"
        >
          <div
            class="btn-control out-btn-control"
            data-testid="ModalAddMoving-ButtonControlsInner"
          >
            <div data-testid="ModalAddMoving-ButtonControlsLeft">
              <button
                class="btn-status"
                data-testid="ModalAddMoving-ButtonControlsCancelButton"
                @click="
                  () => {
                    destroyModalF();
                  }
                "
              >
                Отменить</button
              ><button
                v-if="state.hasAcess"
                class="btn-status btn-black"
                data-testid="ModalAddMoving-ButtonControlsCreateButton"
                @click="save"
              >
                Создать перемещение
              </button>
            </div>

            <button
              class="btn-status"
              data-testid="ModalAddMoving-ButtonControlsPrintButton"
              @click="
                () => {
                  destroyModalF();
                }
              "
            >
              Печать
            </button>
          </div>
        </div>
      </div>
    </div>
    <ModalUsersList
      v-if="state.showModalUser"
      data-testid="ModalAddMoving-ModalUsersList"
      :get-one="true"
      :open-modal="state.showModalUser"
      :users-list="returnUsers()"
      @close="state.showModalUser = false"
      @unmount="response_user_list"
    />
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Перемещение склад / производство / офис
 * [DiscoveryConditions]:
 * Кликнул на " Создать перемещение"
 */

import { random } from 'lodash';
import { showMessage } from '@/utils/';
import ModalUsersList from '@/components/Users/ModalListUser.vue';
import { useModal } from '@/extensions/use-modal';
import { reactive, onMounted, computed } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useMaterialStore } from '@/stores/material';
import { useProductStore } from '@/stores/product';
import { useMovingStore } from '@/stores/moving';
import { IDataTestidProp } from '@/utils/types/types';
import AttachFileComponent from '@/components/FileBase/AttachFileComponent.vue';

const productStore = useProductStore();
const movingStore = useMovingStore();
const materialStore = useMaterialStore();

const emits = defineEmits(['unmount']);
const authStore = useAuthStore();
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const props = defineProps<IDataTestidProp>();

const state = reactive({
  docFiles: [],
  keyWhenModalGenerate: random(1, 999),
  isChangeFolderFile: false,
  showModalUser: false,
  keyModalUser: random(1, 999),
  formData: new FormData(),

  cause: 'Возврат на склад (товар в годном сосотоянии)',
  to_user: null,
  from_user: null,
  from_sklad: false,
  description: '',
  from_is_to: '',

  all_product: [],
  new_arr_product: [],
  getAllMaterials: computed(() => materialStore.getAllMaterials),
  allProduct: computed(() => productStore.allProduct),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'relocation', true)
  )
});

const save = () => {
  if (!state.to_user) return showMessage('', 'Выберите отправителя', 'w');
  if (!state.from_user && !state.from_sklad)
    return showMessage('', 'Выберите получателя', 'w');

  state.formData.append('arr_product', JSON.stringify(state.new_arr_product));
  state.formData.append('description', state.description);
  state.formData.append('to_user', state.to_user);
  state.formData.append('from_user', state.from_user);
  state.formData.append('from_sklad', `${state.from_sklad}`);
  state.formData.append('cause', state.cause);

  movingStore.fetchCreateMoving(state.formData);
};

const response_user_list = user => {
  if (state.from_is_to == 'to') state.to_user = user;
  if (state.from_is_to == 'from') state.from_user = user;
};

const returnUsers = (): Array<number> => {
  if (state.from_is_to == 'to') return [state.to_user?.id];
  if (state.from_is_to == 'from') return [state.from_user?.id];
};

const openUserModal = from_is_to => {
  state.from_is_to = from_is_to;
  state.keyModalUser = random(1, 999);
  state.showModalUser = true;
};

const editMove = (inx, e) => {
  if (!Number(e.innerText)) return false;
  state.all_product[inx].movind_kolvo = Number(e.innerText);
  for (const product in state.new_arr_product) {
    if (state.new_arr_product[product].id == state.all_product[inx].id)
      state.new_arr_product[product].movind_kolvo = Number(e.innerText);
  }
};

const toElements = (product, e) => {
  e.classList.toggle('checkbox_block_select');
  for (const nap of state.new_arr_product) {
    if (nap.id == product.id) {
      state.new_arr_product = state.new_arr_product.filter(
        p => p.id !== product.id
      );
      return false;
    }
  }
  state.new_arr_product.push(product);
};

onMounted(async () => {
  await productStore.getAllProduct();
  state.all_product = state.allProduct;
  for (const product in state.all_product) {
    state.all_product[product].movind_kolvo = 0;
  }
});
</script>

<style scoped>
.append_file {
  margin: 20px;
  color: black;
  border: 1px solid rgba(160, 160, 160, 0.377);
  cursor: pointer;
  border-radius: 10px;
  padding: 10px;
  background: #e9e9e9;
}
.block_file {
  height: 30px;
  padding: 20px;
}
.textarea {
  margin: 10px;
  width: 48%;
  height: 120px;
}
.header_block * {
  margin-left: 6px;
}
.btn-file {
  color: black;
  background: #d3d3d3;
  padding: 6px;
  font-weight: normal;
  font-size: 16px;
  cursor: pointer;
}
.header_block {
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;
}
.header_block > p:not(:last-child) {
  width: 100%;
  display: flex;
  justify-content: space-around;
  align-items: center;
}

.header_block input[type='text'] {
  width: 50%;
}
.block {
  margin-bottom: 10px;
}
table {
  width: 100%;
}
label {
  margin: 0px;
}
.two_header * {
  margin: 4px;
}
.two_header input {
  width: 23%;
}
.two_header p {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.content-modal-right-menu {
  width: 50vw;
}
.left-block-modal {
  width: 50vw;
}
@keyframes width {
  from {
    width: 1vw;
  }
  to {
    width: 50vw;
  }
}
@keyframes width-right {
  from {
    width: 0vw;
  }
  to {
    width: 50vw;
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
    width: 50vw;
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
