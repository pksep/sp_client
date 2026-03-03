<template>
  <YModal
    class="modal-products right-menu-modal"
    :data-testid="`${props.dataTestid}-Modal`"
    :open="state.openModal"
    @close="closeModal"
  >
    <div
      class="modal-products-content"
      :data-testid="`${props.dataTestid}-Content`"
    >
      <h3 :data-testid="`${props.dataTestid}-Title`">Выбрать изделие</h3>

      <Filter
        class="base_company__content__filter_component"
        label=""
        disable-sort-by-own
        :data-testid="`${props.dataTestid}-Filter`"
        @unmount="unmountFilterParams"
      />

      <div
        class="table-content"
        :data-testid="`${props.dataTestid}-TableContent`"
      >
        <h4 :data-testid="`${props.dataTestid}-SectionTitle`">Изделие</h4>

        <div
          class="table-yui-kit__border table-yui-kit-with-scroll"
          :data-testid="`${props.dataTestid}-TableBorder`"
        >
          <table
            class="table-yui-kit"
            :data-testid="`${props.dataTestid}-Table`"
          >
            <thead
              class="table-yui-kit__thead table-file-head"
              :data-testid="`${props.dataTestid}-TableHead`"
            >
              <tr class="table-yui-kit__tr">
                <th
                  class="table-yui-kit__th colored center"
                  width="52"
                  :data-testid="`${props.dataTestid}-HeaderCheckbox`"
                >
                  <YCheckbox
                    size="small"
                    disabled
                    :data-testid="`${props.dataTestid}-HeaderCheckboxInput`"
                  />
                </th>
                <th
                  class="table-yui-kit__th colored"
                  width="112"
                  :data-testid="`${props.dataTestid}-HeaderDesignation`"
                >
                  Обозначение
                </th>
                <th
                  class="table-yui-kit__th colored"
                  width="112"
                  :data-testid="`${props.dataTestid}-HeaderArticle`"
                >
                  Артикул
                </th>
                <th
                  class="table-yui-kit__th colored"
                  width="398"
                  :data-testid="`${props.dataTestid}-HeaderName`"
                >
                  Наименование
                </th>
              </tr>
              <tr
                class="table-yui-kit__tr"
                :data-testid="`${props.dataTestid}-SearchRow`"
              >
                <td
                  class="table-yui-kit__td table-yui-kit__td-search"
                  colspan="4"
                  :data-testid="`${props.dataTestid}-SearchCell`"
                >
                  <YSearch
                    v-model="state.searchData"
                    placeholder="Поиск по обозначению, артикулу и наименованию"
                    show-history
                    :data-testid="`${props.dataTestid}-Search`"
                    @enter="keySearch"
                  />
                </td>
              </tr>
            </thead>

            <tbody
              class="table-yui-kit__tbody table-yui-kit__tbody-with-scroll table-file-body"
              :data-testid="`${props.dataTestid}-TableBody`"
              @scroll="e => nextTick(() => callPagination(e))"
            >
              <tr
                v-for="product in state.allProducts"
                :key="product.id"
                class="table-yui-kit__tr"
                :data-testid="`${props.dataTestid}-ProductRow-${product.id}`"
                @click="
                  () =>
                    (state.selectedProducts =
                      state.selectedProducts?.id !== product.id
                        ? product
                        : null)
                "
              >
                <td
                  class="table-yui-kit__td center"
                  width="52"
                  :data-testid="`${props.dataTestid}-ProductCheckboxCell-${product.id}`"
                  @click.stop
                >
                  <YCheckbox
                    size="small"
                    :data-testid="`${props.dataTestid}-ProductCheckbox-${product.id}`"
                    :model-value="state.selectedProducts?.id === product.id"
                    @update:model-value="
                      () =>
                        (state.selectedProducts =
                          state.selectedProducts?.id !== product.id
                            ? product
                            : null)
                    "
                  />
                </td>
                <td
                  class="table-yui-kit__td"
                  width="112"
                  :data-testid="`${props.dataTestid}-ProductDesignationCell-${product.id}`"
                >
                  {{ product.designation }}
                </td>
                <td
                  class="table-yui-kit__td"
                  width="112"
                  :data-testid="`${props.dataTestid}-ProductArticleCell-${product.id}`"
                >
                  {{ product.articl }}
                </td>
                <td
                  class="table-yui-kit__td"
                  width="398"
                  :data-testid="`${props.dataTestid}-ProductNameCell-${product.id}`"
                >
                  {{ product.name }}
                  <AlertTriangle
                    v-if="product?.attention"
                    :data-testid="`${props.dataTestid}-AlertTriangle-${product.id}`"
                    :text="product?.description"
                  />
                  <DiscontinuedIcon
                    v-if="product.discontinued"
                    :data-testid="`${props.dataTestid}-DiscontinuedIcon-${product.id}`"
                  />
                </td>
              </tr>
              <tr
                class="table-yui-kit__empty"
                :data-testid="`${props.dataTestid}-EmptyRow`"
              ></tr>
            </tbody>
          </table>
        </div>

        <div
          class="base-modal__footer"
          :data-testid="`${props.dataTestid}-Footer`"
        >
          <div
            class="base-modal__section-button-return"
            :data-testid="`${props.dataTestid}-ButtonSection`"
          >
            <YButton
              type="outline"
              :data-testid="`${props.dataTestid}-CancelButton`"
              @click="closeModal"
            >
              Отменить
            </YButton>
            <YButton
              :data-testid="`${props.dataTestid}-AddButton`"
              :disabled="!state.selectedProducts"
              @click="selectProduct"
            >
              Добавить
            </YButton>
          </div>
        </div>
      </div>
    </div>
  </YModal>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /filebase
 * [DiscoveryConditions]:
 * Кликнул на 'Присвоить к...' -> Присвоить к Поставщику
 */

import { computed, nextTick, onMounted, reactive } from 'vue';
import { ModelProduct, ModuleInclude } from '@pksep/zod-shared';
import { handleScroll } from '@/utils/pagination';
import { useProductStore } from '@/stores/product';
import Filter from '@/UI/Filter.vue';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';

type ModalListProduct = {
  defaultProduct: ModelProduct;
  dataTestid?: string;
};

const props = withDefaults(defineProps<ModalListProduct>(), {
  defaultProduct: null,
  dataTestid: 'ModalListProduct'
});

const emits = defineEmits(['unmount', 'change']);

const productStore = useProductStore();

const state = reactive({
  openModal: false,
  selectedProducts: null,
  allProducts: computed(() => productStore.allProduct),
  allProductsCount: computed(() => productStore.allProductsCount),
  searchData: '',
  currentPage: 0,
  searchString: '',
  loader: false,
  isScrolling: false,
  params: {
    isSortedByAttention: false,
    isSortedByDate: false,
    isSortedByOwn: false
  }
});

const selectProduct = async () => {
  await productStore
    .getAllProductById({
      id: state.selectedProducts.id,
      modelsInclude: [ModuleInclude.detal, ModuleInclude.cbed]
    })
    .then(res => {
      if (!res) return false;
      state.selectedProducts = res;
    });

  emits('change', state.selectedProducts);

  closeModal();
};

const closeModal = () => {
  state.openModal = false;
  emits('unmount');
};

const unmountFilterParams = async (params): Promise<void> => {
  state.params = params;
  await updateData();
};

const keySearch = async (key: string): Promise<void> => {
  state.currentPage = 0;
  state.searchString = key;
  await updateData();
};

const updateData = async (deleteOlds = false): Promise<void> => {
  const parametrs = {
    page: state.currentPage,
    isSortedByAttention: state.params?.isSortedByAttention,
    isSortedByDate: state.params?.isSortedByDate,
    isSortedByOwn: state.params?.isSortedByOwn,
    searchString: state.searchString,
    enableIsDiscontinuedView: true,
    listCbed: '[]',
    listDetal: '[]'
  };
  await productStore.getAllProductPagination(parametrs, deleteOlds);
};
const paginationFetch = async () => {
  state.loader = true;
  state.currentPage += 1;
  const res = await updateData();
  state.loader = false;
  return res;
};
const callPagination = event => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.allProductsCount,
    itemsLength: state.allProducts.length,
    state: state,
    scrollElement: '.table-yui-kit__tbody-with-scroll'
  });
};

onMounted(async () => {
  await updateData();
  state.selectedProducts = props.defaultProduct;
  state.openModal = true;
});
</script>

<style scoped>
@import url('@/assets/style/base-pagination-table-globals.css');

.modal-products {
  width: 766px;
  height: 100%;
  overflow-y: scroll;

  & .modal-products-content {
    display: grid;
    gap: 15px;
    padding: 30px;

    & > h3 {
      margin: 0;
      font-size: 20px;
      font-weight: 700;
      line-height: 24.2px;
      color: #181818;
    }

    & h4 {
      font-weight: 700;
      font-size: 16px;
      line-height: 100%;
      letter-spacing: 0;
      color: var(--primary-color);
      text-align: center;
      margin: 0 0 10px;
    }
  }

  & .modal-products-content:after {
    content: '';
    display: block;
    height: 95px;
  }
}
.table-content {
  padding: 12px;
  background-color: var(--background-light-color);
  border-radius: 5px;
}

table.table-yui-kit {
  overflow: visible;
  background-color: var(--white);

  & td.table-yui-kit__td {
    padding: 3px 8px;

    &.table-yui-kit__td-left {
      text-align: left;
    }

    & button.button-yui-kit {
      padding: 2px;

      & .icon-yui-kit {
        color: var(--color, var(--error-color));
      }
    }
  }
}

.base-modal__footer {
  position: fixed;
  bottom: 0;
  background-color: var(--white);
  padding-bottom: 30px;
}

.base-modal__section-button-return {
  display: grid;
  place-content: center;
  grid-auto-flow: column;
  background: var(--white);
  box-shadow: 0 0 22px 0 #00000012;
  transform: translateX(-12px);
  padding: 15px;
  gap: 20px;
  width: 700px;
}

.center {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}

.table-yui-kit {
  overflow: hidden;
}

.table-yui-kit__border {
  overflow: visible;
}

table.table-yui-kit {
  border-radius: 15px;
}

table.table-yui-kit tr.table-yui-kit__tr {
  cursor: pointer;
}

table.table-yui-kit thead.table-yui-kit__thead {
  border-radius: 15px;
  overflow: hidden;
  display: contents;
}

table.table-yui-kit tr.table-yui-kit__tr {
  height: 40px;
}

table.table-yui-kit td.table-yui-kit__td {
  padding: 10px 8px;
  height: 100%;
}

.center {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}

:deep(.table-yui-kit tbody.table-yui-kit__tbody) {
  --width: 674px;
  --offset-height: -62px;
}

:deep(.checkbox-yui-kit_small) {
  margin: 0;
  padding: 0;
}

:deep(
    table.table-yui-kit thead.table-yui-kit__thead tr.table-yui-kit__tr:hover
  ) {
  background-color: transparent;
}
</style>
