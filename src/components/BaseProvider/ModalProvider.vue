<template>
  <div
    class="right-menu-modal"
    :data-testid="`ModalProvider-RightMenuModal-Container${props.dataTestid}`"
  >
    <div
      data-testid="ModalProvider-LeftBlockModal-Background"
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
    ></div>
    <div
      data-testid="ModalProvider-ContentModalRight-Container"
      :class="destroyModalRight"
    >
      <div data-testid="ModalProvider-Hiddens" :style="hiddens">
        <div data-testid="ModalProvider-Wrapper">
          <div class="flex-box-main" data-testid="ModalProvider-Main">
            <div
              class="left-block-bprovider"
              data-testid="ModalProvider-LeftBlock"
            >
              <h3 data-testid="ModalProvider-Title-ProvidersBase">
                База поставщиков
              </h3>
              <div
                class="scroll-table"
                data-testid="ModalProvider-TableProvider-Scroll"
                style="height: 400px"
              >
                <table
                  class="provider_table_modal"
                  data-testid="ModalProvider-TableProvider-Table"
                >
                  <thead data-testid="ModalProvider-TableProvider-TableHead">
                    <tr data-testid="ModalProvider-TableProvider-TableRow">
                      <th
                        data-testid="ModalProvider-TableProvider-TableHeadInn"
                      >
                        ИНН
                      </th>
                      <th
                        data-testid="ModalProvider-TableProvider-TableHeadName"
                        style="width: 440px"
                      >
                        Наименование поставщика
                      </th>
                    </tr>
                  </thead>
                  <tbody data-testid="ModalProvider-TableProvider-Tbody">
                    <tr
                      v-for="provider in props.allProvider"
                      :key="provider"
                      class="td-row"
                      :data-testid="`ModalProvider-TableProvider-Row${provider.id}`"
                      @click="
                        e =>
                          setProvider(
                            provider,
                            (e.target as HTMLElement).parentElement
                          )
                      "
                    >
                      <td
                        :data-testid="`ModalProvider-TableProvider-Inn${provider.id}`"
                      >
                        {{ provider.inn }}
                      </td>
                      <td
                        :data-testid="`ModalProvider-TableProvider-Name${provider.id}`"
                      >
                        {{ provider.name }}
                      </td>
                    </tr>
                    <tr data-testid="ModalProvider-TableProvider-TableRowEmpty">
                      <td data-testid="ModalProvider-TableProvider-TdEmpty">
                        ...
                      </td>
                      <td data-testid="ModalProvider-TableProvider-TdEmpty">
                        ...
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div
                v-if="props.getProvider"
                class="btn-control"
                data-testid="ModalProvider-Select-ButtonControl"
              >
                <button
                  class="btn-small btn-add"
                  data-testid="ModalProvider-Button-SelectProvider"
                  @click="returnProvider"
                >
                  Выбрать поставщика
                </button>
              </div>
            </div>
            <div
              class="right-block-bprovider"
              data-testid="ModalProvider-RightBlock"
            >
              <h3 data-testid="ModalProvider-Title-DetailedProviderInfo">
                Подробная информация о поставщике
              </h3>
              <div class="block" data-testid="ModalProvider-Block">
                <div
                  class="first-block-description"
                  data-testid="ModalProvider-Block-Description"
                >
                  <p data-testid="ModalProvider-BlockParagraph-Name">
                    <span data-testid="ModalProvider-BlockParagraph-NameText"
                      >Наименование: </span
                    ><input
                      data-testid="ModalProvider-Input-ProviderName"
                      type="text"
                      :value="state.entity.name"
                    />
                  </p>
                  <p data-testid="ModalProvider-BlockParagraph-Inn">
                    <span data-testid="ModalProvider-BlockParagraph-InnText"
                      >ИНН: </span
                    ><input
                      data-testid="ModalProvider-Input-ProviderInn"
                      type="text"
                      :value="state.entity.inn"
                    />
                  </p>
                  <p data-testid="ModalProvider-BlockParagraph-Cpp">
                    <span data-testid="ModalProvider-BlockParagraph-CppText"
                      >КПП: </span
                    ><input
                      data-testid="ModalProvider-Input-ProviderCpp"
                      type="text"
                      :value="state.entity.cpp"
                    />
                  </p>
                </div>
                <div data-testid="ModalProvider-BlockDetails-Wrapper">
                  <div
                    class="block-d-r"
                    data-testid="ModalProvider-BlockDetails"
                  >
                    <div data-testid="ModalProvider-BlockDetails-Div1">
                      <div data-testid="ModalProvider-BlockDetails-Div2">
                        <h3 data-testid="ModalProvider-BlockDetails-Title">
                          Реквизиты
                        </h3>
                        <table
                          class="table_rek"
                          data-testid="ModalProvider-Table-Requisites"
                        >
                          <tr
                            v-for="rek in state.entity.rekvisit"
                            :key="rek.id"
                            class="td-row"
                            :data-testid="`ModalProvider-Table-Requisites${rek.id}`"
                          >
                            <th
                              :data-testid="`ModalProvider-Table-RequisitesHeaderName${rek.id}`"
                            >
                              {{ rek.name }}
                            </th>
                            <td
                              :data-testid="`ModalProvider-Table-RequisitesDescription${rek.id}`"
                            >
                              {{ rek.description }}
                            </td>
                          </tr>
                        </table>
                      </div>
                      <div data-testid="ModalProvider-Contacts-Wrapper">
                        <h3 data-testid="ModalProvider-Contacts-Title">
                          Контакты
                        </h3>
                        <table
                          class="table_rek"
                          data-testid="ModalProvider-Table-Contacts"
                        >
                          <tr
                            v-for="cont in state.entity.contact"
                            :key="cont.id"
                            class="td-row"
                            :data-testid="`ModalProvider-Table-ContactsRow${cont.id}`"
                          >
                            <th
                              :data-testid="`ModalProvider-Table-ContactsInitial${cont.id}`"
                            >
                              {{ cont.initial }}
                            </th>
                            <th
                              :data-testid="`ModalProvider-Table-ContactsDescription${cont.id}`"
                            >
                              {{ cont.description }}
                            </th>
                          </tr>
                        </table>
                      </div>
                      <div data-testid="ModalProvider-Description-Wrapper">
                        <h3 data-testid="ModalProvider-Description-Textarea">
                          Описание / примечание
                        </h3>
                        <textarea
                          class="table_rek"
                          data-testid="ModalProvider-Textarea-ProviderDescription"
                          maxlength="250"
                          :value="state.entity.description"
                        ></textarea>
                        <h3
                          data-testid="ModalProvider-Description-HistoryOfChange"
                        >
                          История изменений
                        </h3>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div data-testid="ModalProvider-Print">
                <div
                  class="btn-control block endgroup"
                  data-testid="ModalProvider-PrintButtons"
                >
                  <button
                    class="btn-black"
                    data-testid="ModalProvider-Button-PrintProviderInfo"
                  >
                    Печать подробной информации о поставщике
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /basetools
 * [DiscoveryConditions]:
 * Кликнул на 'наименование' -> на поставщики
 */

import { random } from 'lodash';
import { useModal } from '@/extensions/use-modal';
import { eSelectSpan } from '@pksep/zod-shared';

import { onMounted, reactive } from 'vue';
import { IModalProviderProps } from '@/components/BaseProvider/interfaces/interfaces';

const emits = defineEmits(['unmount']);
const props = withDefaults(defineProps<IModalProviderProps>(), {
  getProvider: false
});

const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const state = reactive({
  entity: {
    name: '',
    inn: '',
    cpp: '',
    description: '',
    contact: [],
    rekvisit: [],
    documents: []
  },
  provider: null,
  keyWhenModalGenerateFileOpen: random(10, 999),
  tr: null
});

const setProvider = (provider, e?) => {
  if (!provider) {
    console.error('Provider is undefined or null');
    return;
  }
  if (e) state.tr = eSelectSpan(state.tr, e);
  state.provider = provider;
  state.entity.name = provider.name || '';
  state.entity.inn = provider.inn || '';
  state.entity.cpp = provider.cpp || '';
  state.entity.description = provider.description || '';

  if (provider.contacts) state.entity.contact = JSON.parse(provider.contacts);
  else state.entity.contact = [];

  if (provider.rekvisit) state.entity.rekvisit = JSON.parse(provider.rekvisit);
  else state.entity.rekvisit = [];

  if (provider.documents) state.entity.documents = provider.documents;
  else state.entity.documents = [];
};

const returnProvider = () => {
  if (!state.provider) return 0;
  emits('unmount', state.provider);
  destroyModalF();
};

onMounted(async () => {
  if (props.allProvider) setProvider(props.allProvider[0]);
});
</script>

<style scoped>
.table_rek {
  width: 420px;
}
.table-filter-bproveder th {
  width: 158px;
}
.left-block-bprovider {
  width: 528px;
  float: left;
}
.left-block-bprovider .btn-control {
  margin-top: 20px;
}
.right-block-bprovider {
  margin-left: 20px;
}
.block {
  display: flex;
  flex-direction: column;
}
.flex-box-main {
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
}
.first-block-description p {
  margin-left: 5px;
  width: 80%;
  display: flex;
  justify-content: space-between;
}
.first-block-description p * {
  margin-left: 5px;
}

textarea {
  height: 90px;
  width: 350px;
  border: 1px solid #d3d3d3;
  border-radius: 4px;
}
.block-d-r {
  display: flex;
  flex-wrap: wrap;
  padding: 10px;
}
.block-d-r > div > div {
  margin: 5px;
  margin-top: 10px;
  margin-left: 5px;
}
.block-d-r > div {
  width: 50%;
}
.block-d-r th {
  text-align: start;
}
.btn-black {
  width: max-content;
  height: 45px;
}
.endgroup {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
  align-items: flex-end;
}
.provider_table {
  width: 520px;
}

.main-fb-modal-block p {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
}
.main-fb-modal-block {
  display: flex;
  flex-wrap: wrap;
  width: 64%;
  justify-content: space-between;
}
.main-fb-modal-block > p * {
  margin-left: 10px;
}
.fb-img-block {
  width: 36%;
  float: left;
  height: 190px;
}
.scroll-table {
  width: 98%;
  height: 78vh;
}
.span-type-files {
  width: 100%;
  display: flex;
  height: 100%;
  justify-content: center;
  align-items: center;
  font-size: 70px;
  color: #606060;
  background: #a4a4a4;
}
.imgShow-modal {
  height: 100%;
  width: 100%;
}
.imgShow-modal-div {
  display: flex;
  justify-content: center;
  widows: 100%;
  height: 100%;
}
.content-modal-right-menu-hidden {
  animation: width-replace 1s 1 ease;
}
.content-modal-right-menu-hidden > div {
  animation: hidden-content-replace 1s 1 ease;
}
.content-modal-right-menu {
  animation: width 1s 1 ease;
  width: 50%;
}
.left-block-modal {
  width: 50%;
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
    width: 50%;
  }
}
@keyframes width-right {
  from {
    width: 0vw;
  }
  to {
    width: 50%;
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
    width: 50%;
  }
  to {
    width: 00vw;
  }
}
@keyframes width-right-replace {
  from {
    width: 50%;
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
