<template>
  <Accordion data-testid="ComplectationTable" title="Комплектация" open>
    <div :data-testid="props.dataTestid">
      <YTable
        v-if="state.load"
        data-testid="ComplectationTable-Table-Root"
        style="width: 100%"
      >
        <template #colspan>
          <col style="width: 120px" />
          <col style="width: 170px" />
          <col style="width: 280px" />
          <col style="width: 115px" />
          <col style="width: 45px" />
          <col style="width: 100px" />
          <col style="width: 60px" />
          <col style="width: 100px" />
          <col style="width: 110px" />
          <col style="width: 100px" />
          <col style="width: 100px" />
          <col style="width: 80px" />
          <col style="width: 120px" />
        </template>
        <template #head>
          <YHeadTableRow
            data-testid="ComplectationTable-Tr-RowHeader"
            style="height: 66px"
          >
            <YTableTh data-testid="ComplectationTable-Th-ImageAvaPath"
              >Изображение</YTableTh
            >
            <YTableTh data-testid="ComplectationTable-Th-Designation"
              >Обозначение</YTableTh
            >
            <YTableTh data-testid="ComplectationTable-Th-Name"
              >Наименование</YTableTh
            >
            <YTableTh data-testid="ComplectationTable-Th-Percent"
              >Процент выполнения</YTableTh
            >
            <YTableTh data-testid="ComplectationTable-Th-Units">ЕИ</YTableTh>
            <YTableTh data-testid="ComplectationTable-Th-Operations"
              >Операции</YTableTh
            >
            <YTableTh data-testid="ComplectationTable-Th-QuantityPerSB">
              Кол-во на 1 СБ
            </YTableTh>
            <YTableTh data-testid="ComplectationTable-Th-TotalQuantity">
              Свободное кол-во
            </YTableTh>
            <YTableTh
              data-testid="ComplectationTable-Th-Demand-Task"
              style="padding-inline: 15px"
              >Потребность по ПЗ</YTableTh
            >
            <YTableTh
              data-testid="ComplectationTable-Th-Deficit-Task"
              style="padding-inline: 15px"
              >Дефицит по ПЗ</YTableTh
            >
            <YTableTh data-testid="ComplectationTable-Th-Demand"
              >Потребность по заказам склада</YTableTh
            >
            <YTableTh data-testid="ComplectationTable-Th-TotalDeficit">
              Дефицит всего
            </YTableTh>
            <YTableTh
              data-testid="ComplectationTable-Th-TotalQuantitySclad"
              style="padding-inline: 10px"
            >
              Потребность по заказам покупателя
            </YTableTh>
          </YHeadTableRow>
        </template>

        <template #body>
          <YTableRow
            v-for="komp of state.komplect"
            :key="komp"
            :data-testid="`ComplectationTable-Tr-RowItem${komp.id}`"
          >
            <YTableTh
              v-if="komp.tableLabel"
              class="table-label center"
              colspan="13"
              :data-testid="`ComplectationTable-TableBody-TableLabel${komp.id}`"
              >{{ komp.tableLabel }}</YTableTh
            >
            <template v-else>
              <YTableTd
                class="center_block"
                data-testid="ComplectationTable-Td-ImageAvaPath"
              >
                <TableImage
                  class="result-work__table-image"
                  :ava-alt="komp.name"
                  :ava-path="komp.avaPath"
                />
              </YTableTd>
              <YTableTd data-testid="ComplectationTable-Td-Designation">
                {{ komp.designation }}
              </YTableTd>
              <YTableTd
                class="link"
                data-testid="ComplectationTable-Td-Name"
                @click="openModalInfo(komp)"
                >{{ komp.name }}</YTableTd
              >
              <YTableTd
                class="center"
                data-testid="ComplectationTable-Td-Percent"
              >
                <div
                  v-if="komp.operationCount"
                  class="center_block"
                  style="gap: 10px"
                >
                  <YCircularProgress
                    :data-testid="`${props.dataTestid}-CircleProgress`"
                    :percent="komp.percent"
                  />
                  {{ komp.percent + '%' }}
                </div>
                <span v-else>-</span></YTableTd
              >
              <YTableTd
                class="center"
                data-testid="ComplectationTable-Td-Units"
              >
                <span data-testid="ComplectationTable-Span-UnitsSh">
                  {{ komp.units }}
                </span>
              </YTableTd>
              <YTableTd
                class="center"
                data-testid="ComplectationTable-Td-Operations"
                :class="{ link: !!komp.operationCount }"
                @click="openOperationPath(komp)"
              >
                {{ komp.operationCount || '-' }}
              </YTableTd>
              <YTableTd
                class="center"
                data-testid="ComplectationTable-Td-Quantity"
              >
                {{ komp.quantity }}
              </YTableTd>
              <YTableTd
                class="center"
                data-testid="ComplectationTable-Td-TotalQuantity"
              >
                {{ komp.availableQuantity }}
              </YTableTd>
              <YTableTd
                class="center"
                data-testid="ComplectationTable-Td-Quantity-Task"
              >
                {{ komp.needByProduction }}
              </YTableTd>
              <YTableTd
                class="center"
                data-testid="ComplectationTable-Td-Deficit-Task"
                :class="{
                  center: true,
                  color_red: komp.availableQuantity - komp.needByProduction < 0
                }"
              >
                {{ komp?.deficitByProductionTask }}
              </YTableTd>
              <YTableTd
                class="center"
                data-testid="ComplectationTable-Td-Demand"
              >
                {{ Number(state.productionOrdered) * Number(komp.quantity) }}
              </YTableTd>
              <YTableTd
                class="center"
                data-testid="ComplectationTable-Td-TotalDeficit"
              >
                {{ komp.dificit }}
              </YTableTd>
              <YTableTd
                class="center"
                data-testid="ComplectationTable-Td-TotalQuantitySclad"
              >
                {{ komp.shipmentsKolvo }}
              </YTableTd>
            </template>
          </YTableRow>
        </template>
      </YTable>
      <MiniLoader
        v-else
        data-testid="ComplectationTable-Component-MiniLoader"
      />

      <ModalOperationPath
        :assemble-id="state.assembleId"
        :data-testid="`ComplectationTable-PrintControls-ModalOperationPath${state.assembleId}`"
        :open="state.isShowAssembleOperationPathModal"
        @unmount-close="unmountOperationPath"
      />

      <ModalOperationPathMetaloworking
        :data-testid="`ComplectationTable-OperationPathMetal${state.keyOperationPathModal}`"
        :metaloworking-id="state.metalloworkingId"
        :open="state.showOperationPathModal"
        @unmount-close="unmountOperationPath"
      />

      <ModalCbed
        :id="state.entityId"
        :data-testid="`${props.dataTestid}-ModalCbed`"
        :open="state.isShowCbedModal"
        @unmount="unmountModalInfo"
      />

      <ModalDetal
        v-if="state.entityType === ActionEntityTypes.detal && state.entityId"
        :id="state.entityId"
        :data-testid="`${props.dataTestid}-ModalDetal`"
        @unmount="unmountModalInfo"
      />

      <ModalMaterialInformation
        v-if="state.entityType === ActionEntityTypes.material && state.entityId"
        :id="Number(state.entityId)"
        :data-testid="`${props.dataTestid}-ModalMaterial`"
        :open="
          state.entityType === ActionEntityTypes.material && state.entityId
        "
        @close="unmountModalInfo"
      />
    </div>
  </Accordion>
</template>
<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue';
import { useMaterialStore } from '@/stores/material';
import { useDetalStore } from '@/stores/detal';
import { useCbedStore } from '@/stores/cbed';
import { IComplectationTableProps } from '@/components/Assembly/interfaces/interfaces';
import {
  ActionEntityTypes,
  calculateByMeasurementRate,
  IzdType,
  ModelCbed,
  ModelDetal,
  ModelTechProcess,
  moreMinusNum,
  returnKolvoCreateWorking
} from '@pksep/zod-shared';
import { useAssembleStore } from '@/stores/assemble';
import { useMetalworkingStore } from '@/stores/metaloworking';
import { showMessage } from '@/utils';
import { random } from 'lodash';
import ModalOperationPath from './ModalOperationPath.vue';
import ModalOperationPathMetaloworking from '../Metalloworking/ModalOperationPathMetaloworking.vue';
import ModalCbed from '../CbEd/ModalCbed.vue';
import ModalDetal from '../BaseDetal/ModalDetal.vue';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import Accordion from '@/UI/Accordion/Accordion.vue';
import { useProductionTaskStore } from '@/stores/production-task';
import { useEdizmStore } from '@/stores/edizm';
import { storeToRefs } from 'pinia';
import useTransate from '@/extensions/use-translate';
import TableImage from '@/UI/TableImage.vue';

const edizmStore = useEdizmStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();
const materialStore = useMaterialStore();
const assembleStore = useAssembleStore();
const metalloworkingStore = useMetalworkingStore();
const productionTaskStore = useProductionTaskStore();
const { $tt } = useTransate();

const props = withDefaults(defineProps<IComplectationTableProps>(), {
  dataTestid: 'ComplectationTable-Accordion',
  collected: 0
});

const { allEdizm } = storeToRefs(edizmStore);

const state = reactive({
  load: false,
  needByParent: 0,
  collectedParent: 0,
  keyOperationPathModal: random(1, 999),
  showOperationPathModal: false,
  isShowAssembleOperationPathModal: false,
  isShowCbedModal: false,
  assembleId: null,
  metalloworkingId: null,
  komplect: [],
  entityId: null,
  entityType: null,
  productionOrdered: 0,
  shipmentQuantity: 0,
  pathCDN: computed(() => PATH_TO_FILE_CDN),
  selectedAssembleId: null
});

const unmountModalInfo = (): void => {
  state.entityId = null;
  state.entityType = null;
  state.isShowCbedModal = false;
};

const openModalInfo = (item: any): void => {
  if (!item?.id || !item.type) return;

  state.entityId = item.id;

  switch (item.type) {
    case 'СБ':
      state.entityType = ActionEntityTypes.cbed;
      state.isShowCbedModal = true;
      break;
    case 'Д':
      state.entityType = ActionEntityTypes.detal;
      break;
    default:
      state.entityType = ActionEntityTypes.material;
      break;
  }
};

const openOperationPath = async (item): Promise<void> => {
  let productionItem;
  if (!item?.id) return;
  if (item.type === 'СБ') {
    productionItem = await assembleStore.fetchAsseblyByIzdIdLight({
      id: item.id,
      typeIzd: IzdType.cbed
    });
  } else if (item.type === 'Д') {
    productionItem =
      await metalloworkingStore.fetchMetalloworkingByDetalIdLight(item.id);
  }

  if (!productionItem?.id) return showMessage('', 'Сущность не заказана!', 'w');

  if (item.type === 'СБ') {
    state.assembleId = productionItem.id;
    state.isShowAssembleOperationPathModal = true;
  } else {
    state.metalloworkingId = productionItem.id;
    state.showOperationPathModal = true;
  }

  state.keyOperationPathModal = random(1, 999);
};

const unmountOperationPath = (): void => {
  state.assembleId = null;
  state.metalloworkingId = null;
  state.showOperationPathModal = false;
  state.isShowAssembleOperationPathModal = false;
};

const getPercentComplect = (
  techProcesses: ModelTechProcess,
  entity: ModelCbed | ModelDetal
): number => {
  const finishedOperationCount = techProcesses.operations.reduce(
    (sum, operation) => sum + returnKolvoCreateWorking(operation.marks),
    0
  );

  return (
    Math.round(
      (finishedOperationCount * 100) /
        (entity.production_ordered * techProcesses.operations.length)
    ) || 0
  );
};

/**
 * Возвращает короткое наименование по id единицы измерения
 * @param id
 */
const getMesureShortName = (id: number | undefined): string => {
  let currentId = 1;
  if (id) {
    currentId = id;
  }

  const edizm = allEdizm.value.find(ed => ed.id === currentId);

  const name = edizm ? $tt('unitDefignation', edizm.short_name) : 'шт';
  return name;
};

const calculateDeficitByProductionTask = (
  entity: any,
  needsBySpecification: number
): number => {
  return (
    moreMinusNum(entity.quantity - entity.in_kit) -
    moreMinusNum(state.needByParent - state.collectedParent) *
      needsBySpecification
  );
};

onMounted(async () => {
  if (!props.entity) return false;

  state.collectedParent =
    props.entityType === ActionEntityTypes.detal ? 0 : props.collected;

  const promises = [];

  if (props.entity?.id && props.entityType) {
    const promiseFunc = async (): Promise<void> => {
      state.needByParent = await productionTaskStore.fetchNeedsByProductionTask(
        {
          id: props.entity?.id,
          productionType: props.entityType as any
        }
      );
    };

    promises.push(promiseFunc());
  }

  const promiseFuncGetUnit = async (): Promise<void> => {
    await edizmStore.getAllEdizm();
  };

  promises.push(promiseFuncGetUnit());

  await Promise.all(promises);

  state.productionOrdered = props.entity.production_ordered;
  state.shipmentQuantity = props.entity.shipments_kolvo;

  if (props.entityType !== ActionEntityTypes.detal) {
    state.komplect.push({ tableLabel: 'Сборочная единица (Тип Сб)' });
    if (props.entity.listCbed) {
      try {
        const listCbed = props.entity.listCbed;

        for (const listCbedItem of listCbed) {
          const cbed = await cbedStore.getOneCbEdById({
            id: listCbedItem.id
          });
          if (!cbed) continue;

          const { techProcesses } = await cbedStore.getOneCbedTechProcess(
            cbed.id
          );
          const percent = getPercentComplect(techProcesses, cbed);

          state.komplect.push({
            id: listCbedItem.id,
            type: 'СБ',
            designation: listCbedItem.designation,
            name: listCbedItem.name,
            quantity: listCbedItem.quantity,
            units: getMesureShortName(listCbedItem.measureId),
            avaPath: cbed.ava_path,
            quantityAll: cbed.quantity,
            needByProduction: listCbedItem.quantity * state.needByParent,
            shipmentsKolvo: state.shipmentQuantity * listCbedItem.quantity,
            dificit: cbed.deficit,
            productionOrdered: state.productionOrdered * listCbedItem.quantity,
            operationCount: techProcesses.operations.length,
            deficitByProductionTask: calculateDeficitByProductionTask(
              cbed,
              listCbedItem.quantity
            ),
            availableQuantity: Math.max(cbed.quantity - cbed.in_kit, 0),
            percent
          });
        }
      } catch (e) {
        console.error(e);
      }
    }
    state.komplect.push({ tableLabel: 'Детали (Тип Д)' });
    if (props.entity.listDetal) {
      try {
        const det = props.entity.listDetal;
        for (const listDetalItem of det) {
          const detal = await detalStore.getOneDetal({
            id: listDetalItem.id,
            modelsInclude: []
          });
          if (!detal) continue;

          const { techProcesses } = await detalStore.getOneDetalTechProcess(
            detal.id
          );

          const percent = getPercentComplect(techProcesses, detal);

          state.komplect.push({
            id: listDetalItem.id,
            type: 'Д',
            avaPath: detal.ava_path,
            designation: listDetalItem.designation,
            name: listDetalItem.name,
            quantity: listDetalItem.quantity,
            units: getMesureShortName(listDetalItem.measureId),
            quantityAll: detal.quantity,
            shipmentsKolvo: state.shipmentQuantity * listDetalItem.quantity,
            dificit: detal.deficit,
            needByProduction: listDetalItem.quantity * state.needByParent,
            productionOrdered: state.productionOrdered * listDetalItem.quantity,
            operationCount: techProcesses.operations.length,
            deficitByProductionTask: calculateDeficitByProductionTask(
              detal,
              listDetalItem.quantity
            ),
            availableQuantity: Math.max(detal.quantity - detal.in_kit, 0),
            percent
          });
        }
      } catch (e) {
        console.error(e);
      }
    }
    state.komplect.push({
      tableLabel: 'Стандартные или покупные детали (Тип ПД)'
    });
    if (props.entity.listPokDet) {
      try {
        const listPokDet = props.entity.listPokDet;

        for (const listPokDetItem of listPokDet) {
          const material = await materialStore.fetchGetOneMaterial({
            id: listPokDetItem.id,
            light: true
          });
          if (!material) continue;

          let avaPath = '';

          if (material.documents && material.documents.length > 0) {
            material.documents.forEach(doc => {
              if (doc.ava) {
                avaPath = doc.path;
              }
            });
          }

          const convertRate = calculateByMeasurementRate(
            material.units_measurement,
            listPokDetItem.measureId
          );

          const listItemQuantity = convertRate
            ? Math.ceil(listPokDetItem.quantity / convertRate)
            : 0;

          const shipmentsKolvo =
            state.shipmentQuantity * listPokDetItem.quantity;
          state.komplect.push({
            id: listPokDetItem.id,
            type: 'ПД',
            avaPath,
            designation: listPokDetItem.designation,
            name: listPokDetItem.name,
            quantity: listPokDetItem.quantity,
            units: getMesureShortName(listPokDetItem.measureId),
            quantityAll: material.quantity,
            needByProduction: listPokDetItem.quantity * state.needByParent,
            shipmentsKolvo: shipmentsKolvo,
            dificit: material.deficit,
            productionOrdered: 0,
            deficitByProductionTask: calculateDeficitByProductionTask(
              material,
              listItemQuantity
            ),
            availableQuantity: Math.max(material.quantity - material.in_kit, 0)
          });
        }
      } catch (e) {
        console.error(e);
      }
    }
  }
  state.komplect.push({ tableLabel: 'Расходные материалы (Тип РМ)' });
  if (props.entity.materialList) {
    try {
      const materialList = props.entity.materialList;

      for (const materialListItem of materialList) {
        const material = await materialStore.fetchGetOneMaterial({
          id: materialListItem.id,
          light: true
        });
        if (!material) continue;

        let avaPath = '';

        if (material.documents && material.documents.length > 0) {
          material.documents.forEach(doc => {
            if (doc.ava) {
              avaPath = doc.path;
            }
          });
        }

        const convertRate = calculateByMeasurementRate(
          material.units_measurement,
          materialListItem.measureId
        );

        const listItemQuantity = convertRate
          ? Math.ceil(materialListItem.quantity / convertRate)
          : 0;

        const shipmentsKolvo =
          state.shipmentQuantity * materialListItem.quantity;
        state.komplect.push({
          id: materialListItem.id,
          type: 'РМ',
          designation: materialListItem.designation,
          name: materialListItem.name,
          avaPath,
          quantity: materialListItem.quantity,
          units: getMesureShortName(materialListItem.measureId),
          quantityAll: material.quantity,
          shipmentsKolvo: shipmentsKolvo,
          dificit: material.deficit,
          productionOrdered: 0,
          needByProduction: materialListItem.quantity * state.needByParent,
          deficitByProductionTask: calculateDeficitByProductionTask(
            material,
            listItemQuantity
          ),
          availableQuantity: Math.max(material.quantity - material.in_kit, 0)
        });
      }
    } catch (e) {
      console.error(e);
    }
  }
  state.load = true;
});
</script>
<style scoped>
h3 {
  margin: 0 0 15px 0;
}

.table-th {
  line-height: 18px !important;
}

.table-complect__image {
  width: 85px;
}

.table-td {
  word-wrap: break-word;
}

.table-label {
  height: 50px;
  background-color: var(--white) !important;
  color: var(--primary-color);
  font-size: 16px !important;
}

:deep(.accordion__summary h3) {
  color: var(--text-color) !important;
  font-weight: 400 !important;
}

.result-work__table-image {
  --width: 86px;
  --height: 75px;
}
</style>
