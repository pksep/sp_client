import { computed } from 'vue';

import { ActionEntityTypes } from '@pksep/zod-shared';
import { useDetalStore } from '@/stores/detal';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import { useMaterialStore } from '@/stores/material';
import { useInstrumentStore } from '@/stores/instrument';
import { useEquipmentStore } from '@/stores/equipment';
import { useInventaryStore } from '@/stores/inventary';
import { useShipmentStore } from '@/stores/shipments';

const stores = {
  product: computed(() => useProductStore()),
  cbed: computed(() => useCbedStore()),
  detal: computed(() => useDetalStore()),
  instrument: computed(() => useInstrumentStore()),
  material: computed(() => useMaterialStore()),
  equipment: computed(() => useEquipmentStore()),
  inventary: computed(() => useInventaryStore()),
  shipment: computed(() => useShipmentStore())
};

export const useBanItem = async (type: ActionEntityTypes, id: number) => {
  switch (type) {
    case ActionEntityTypes.product:
      await stores.product.value.fetchDeleteProduct(id);
      break;
    case ActionEntityTypes.cbed:
      await stores.cbed.value.deleteCbedById(id);
      break;
    case ActionEntityTypes.instrument:
      await stores.instrument.value.banNameInstrument(id);
      break;
    case ActionEntityTypes.material:
      await stores.material.value.bannedMaterial(id);
      break;
    case ActionEntityTypes.equipment:
      await stores.equipment.value.banEquipment(id);
      break;
    case ActionEntityTypes.inventary:
      await stores.inventary.value.banInventary(id);
      break;
    case ActionEntityTypes.shipment:
      await stores.shipment.value.fetchDeleteShipments(id);
      break;
    case ActionEntityTypes.detal:
      await stores.detal.value.deleteDetelyId(id);
      break;
  }
};
