import { reactive } from 'vue';
import {
  EntityTypes,
  ModuleInclude,
  type ModelDetal,
  type ModelCbed,
  type ModelProduct
} from '@pksep/zod-shared';
import { useDetalStore } from '@/stores/detal';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';

export const useDetalsSelection = (selectedType?: EntityTypes[]) => {
  const detalStore = useDetalStore();
  const cbedStore = useCbedStore();
  const productStore = useProductStore();

  type EntityStatus = 'active' | 'passive';
  type SelectedType =
    | (ModelDetal & { type: EntityTypes })
    | (ModelCbed & { type: EntityTypes })
    | (ModelProduct & { type: EntityTypes });

  const state = reactive<{
    status: {
      product: EntityStatus | null;
      cbed: EntityStatus | null;
      detal: EntityStatus | null;
    };
    parametrs: {
      cbed: number | null;
      detal: number | null;
      product: number | null;
    };
    showModal: {
      cbed: boolean;
      product: boolean;
      detal: boolean;
    };
    selected: SelectedType | null;
    isDisabled: boolean;
    oneProductListDetal: any;
    oneProductListCbed: any;
  }>({
    status: {
      product: null,
      cbed: null,
      detal: null
    },
    isDisabled: true,
    selected: null,
    oneProductListDetal: [],
    oneProductListCbed: [],
    parametrs: {
      cbed: null,
      detal: null,
      product: null
    },
    showModal: {
      cbed: false,
      product: false,
      detal: false
    }
  });

  const setDetals = async (detal: ModelDetal): Promise<void> => {
    if (state.selected && state.selected?.id === detal.id) {
      if (
        state.status.product === 'passive' &&
        state.status.cbed !== 'passive'
      ) {
        state.status.product = 'active';
      }
      if (state.status.cbed === 'passive') {
        state.status.cbed = 'active';
      }
      state.status.detal = null;
      state.selected = null;
      state.isDisabled = true;
      return;
    }

    const res = await detalStore.getOneDetal({
      id: detal.id,
      modelsInclude: [ModuleInclude.material, ModuleInclude.document]
    });
    if (!res) return;

    detalStore.addOneSelectDetal(res);
    state.selected = { ...detal, type: EntityTypes.detal };

    if (state.status.cbed === 'active') {
      state.status.cbed = 'passive';
    }
    state.status.detal = 'active';
    state.isDisabled = false;
  };

  const setCbed = async (cbed: ModelCbed): Promise<void | false> => {
    if (state.status.cbed !== null) {
      state.status.cbed = 'passive';
    }

    if (
      (state.selected && state.selected?.id === cbed.id) ||
      state.status.cbed === 'active'
    ) {
      detalStore.clearFilterDetalByProduct();
      state.status.cbed = null;
      state.status.detal = null;
      state.oneProductListDetal = [];
      state.selected = null;
      state.isDisabled = true;
      return;
    }

    const res = await cbedStore.getOneCbEdById({ id: cbed.id });
    if (!res) return false;

    cbedStore.setOneCbed(res);
    state.oneProductListDetal = res.listDetal;

    if (selectedType) {
      if (selectedType.includes(EntityTypes.cbed)) {
        state.isDisabled = false;
        state.selected = { ...res, type: EntityTypes.cbed };
      } else {
        state.isDisabled = true;
        state.selected = null;
      }
    } else {
      state.isDisabled = false;
      state.selected = { ...res, type: EntityTypes.cbed };
    }

    if (state.status.product === 'active') {
      state.status.product = 'passive';
    }

    state.status.cbed = 'active';
  };

  const setProduct = async (product: ModelProduct): Promise<void | false> => {
    if (state.status.product !== null) {
      state.status.product = 'passive';
    }

    if (
      state.selected?.id === product.id ||
      state.status.product === 'active'
    ) {
      cbedStore.clearFilterCbedByProduct();
      detalStore.clearFilterDetalByProduct();
      state.status.cbed = null;
      state.status.detal = null;
      state.oneProductListCbed = [];
      state.oneProductListDetal = [];
      state.selected = null;
      state.isDisabled = true;
      state.status.product = null;
      return;
    }

    const res = await productStore.getAllProductById({ id: product.id });
    if (!res) return false;

    productStore.setOneProduct(res);
    state.oneProductListCbed = res.listCbed;
    state.oneProductListDetal = res.listDetal;

    if (state.status.detal === 'active') {
      state.status.detal = null;
    }
    if (state.status.cbed === 'active' || state.status.cbed === 'passive') {
      state.status.cbed = null;
    }
    state.status.product = 'active';

    if (selectedType) {
      if (selectedType.includes(EntityTypes.product)) {
        state.isDisabled = false;

        state.selected = { ...res, type: EntityTypes.product };
      } else {
        state.isDisabled = true;
        state.selected = null;
      }
    } else {
      state.isDisabled = false;

      state.selected = { ...res, type: EntityTypes.product };
    }
  };

  const handleModalCbed = (cb: Pick<ModelCbed, 'id'>): false | void => {
    if (!cb) return false;
    state.parametrs.cbed = cb.id;
    state.showModal.cbed = true;
  };

  const handleModalProduct = (
    product: Pick<ModelProduct, 'id'>
  ): false | void => {
    if (!product) return false;
    state.parametrs.product = product.id;
    state.showModal.product = true;
  };

  const handleModalDetal = (detal: Pick<ModelDetal, 'id'>): false | void => {
    if (!detal) return false;
    state.parametrs.detal = detal.id;
    state.showModal.detal = true;
  };

  const closeModal = (type: EntityTypes): void => {
    state.parametrs[type] = null;
    state.showModal[type] = null;
  };

  return {
    state,
    setDetals,
    setCbed,
    setProduct,
    handleModalCbed,
    handleModalDetal,
    handleModalProduct,
    closeModal
  };
};
