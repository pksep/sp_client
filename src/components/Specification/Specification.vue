<template>
  <div class="specification" :data-testid="props.dataTestid">
    <h3 class="specification__heading" data-testid="Specification-Heading">
      {{ props.title }}
    </h3>
    <div class="specification__btns" data-testid="Specification-Buttons">
      <YButton
        v-if="props.type !== ActionEntityTypes.detal"
        class="specification__btns-full"
        data-testid="Specification-Buttons-openSpecification"
        size="small"
        type="outline"
        @click="openModalComplect"
      >
        Полная спецификация
      </YButton>
      <YButton
        v-if="!props.isShortInformation"
        class="specification__btns-adding"
        data-testid="Specification-Buttons-addingSpecification"
        size="small"
        @click="handleClickAddButton"
      >
        <YIcon height="16" name="plus16" width="16" />
        Добавить
      </YButton>
    </div>
    <TableSpecification
      ref="refTableSpecification"
      :data-testid="`${removeLastPart(props.dataTestid)}-TableSpecification-${toPascalCase(props.type)}`"
      :disabled
      :table-specification="state.tableSpecification"
      :type="props.type"
      @unmount-draggable="unmountDraggable"
    />
    <BaseModal
      class="specification-dialog"
      data-testid="Specification-DialogSpecification"
      position="center"
      :open="state.specificationDialog"
      @close="state.specificationDialog = false"
    >
      <div
        class="specification-dialog__wrapper"
        data-testid="Specification-Dialog-Wrapper"
      >
        <template
          v-for="(element, inx) in state.specificationDialogElements"
          :key="inx"
        >
          <YCard
            class="specification-dialog__card"
            :data-testid="`Specification-Dialog-Card${element.icon}${inx}`"
            @click="element.clickFn"
          >
            <YIcon
              color="var(--primary-color)"
              :class="[
                'specification-dialog__icon',
                {
                  'specification-dialog__icon-standart':
                    element.text === 'Cтандартную или покупную деталь'
                }
              ]"
              :data-testid="`Specification-Dialog-Card${element.icon}${inx}`"
              :name="element.icon"
            />
            <span
              :data-testid="`Specification-Dialog-Text${element.icon}${inx}`"
              >{{ element.text }}</span
            >
          </YCard>
        </template>
      </div>
    </BaseModal>
    <ModalBaseCbed
      v-if="state.show.createCbed"
      :data-testid="`Specification-ModalBaseCbed`"
      :get-list-cbed="true"
      :list-cbed="state.listCbed"
      :parent-cbeds="props.izd.parentCbeds"
      :relative-cbed-id="
        props.type === ActionEntityTypes.cbed ? Number(route.params?.id) : null
      "
      @respons-cbed="responsCbed"
      @unmount="state.show.createCbed = false"
    />
    <ModalBaseDetal
      v-if="state.show.createDetal"
      :data-testid="`Specification-ModalBaseDetal`"
      :get-list-detal="true"
      :list-detal="state.listDetal"
      @unmount="state.show.createDetal = false"
      @unmount-response-detal="responsDetal"
    />
    <ModalBaseMaterial
      v-if="state.show.createMaterial"
      light
      :data-testid="`Specification-ModalBaseMaterial`"
      :get-one-material="false"
      :instan-material="state.instanMaterial"
      :list-material="state.listMaterial"
      :title="state.modalLabel"
      @respons-material="unmountMaterial"
      @unmount="state.show.createMaterial = false"
    />
    <ModalComplect
      v-if="state.showComplectModal && props.izd"
      :id="props.izd.id"
      :data-testid="`Specification-ModalCbed`"
      :type="props.type"
      @unmount="state.showComplectModal = false"
    />
  </div>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { onMounted, reactive, ref, watch } from 'vue';
import TableSpecification from '@/components/Specification/TableSpecification.vue';
import ModalComplect from '@/components/BaseProduct/ModalComplect.vue';
import ModalBaseDetal from '@/components/BaseDetal/ModalBaseDetal.vue';
import ModalBaseCbed from '@/components/CbEd/ModalBaseCbed.vue';
import ModalBaseMaterial from '@/components/Materials/ModalBaseMaterial.vue';

import type { ISpecificationProps } from '@/components/Specification/interfaces/interfaces';
import { ActionEntityTypes } from '@pksep/zod-shared';
import { toPascalCase } from '@/utils';
import { ISpecificationEmit } from './interfaces/interfaces';
import { specificationItemsType } from '@/extensions/interface/interface';
import { useRoute } from 'vue-router';
import { useSpecificationStore } from '@/stores/specification';
import BaseModal from '@/UI/Modal/BaseModal.vue';

const route = useRoute();
const specificationStore = useSpecificationStore();

const props = withDefaults(defineProps<ISpecificationProps>(), {
  tableSpecification: () => [],
  isShortInformation: false,
  title: 'Спецификация',
  dataTestid: 'Specification',
  disabled: false
});

const emits = defineEmits<ISpecificationEmit>();

const refTableSpecification = ref(null);

const state = reactive({
  specificationDialog: false,
  showComplectModal: false,
  tableSpecification: [],
  listDetal: [],
  listCbed: [],
  listPokDet: [],
  listMaterial: [],
  instanMaterial: 0,
  parametrs: {
    createMaterialKey: random(1, 999),
    createDetalKey: random(1, 999),
    createCbedKey: random(1, 999)
  },
  show: {
    createDetal: false,
    createCbed: false,
    createMaterial: false
  },
  modalLabel: 'Добавление материала',
  specificationDialogElements: [
    {
      text: 'Сборочную единицу',
      icon: 'baseOfAssemblyUnits',
      modal: refTableSpecification.value?.cbed(),
      clickFn: () => createCbed()
    },
    {
      text: 'Деталь',
      icon: 'baseDetail',
      modal: refTableSpecification.value?.detal(),
      clickFn: () => createDetal()
    },
    {
      text: 'Cтандартную или покупную деталь',
      icon: 'theDatabaseOfMaterials',
      modal: refTableSpecification.value?.material(),
      clickFn: () => createMaterial(2)
    },
    {
      text: 'Расходный материал',
      icon: 'theDatabaseOfMaterials',
      modal: refTableSpecification.value?.material(),
      clickFn: () => createMaterial(3)
    }
  ]
});

const createCbed = (): void => {
  state.show.createCbed = true;
  state.parametrs.createCbedKey = random(1, 999);
  state.specificationDialog = false;
};

const createDetal = (): void => {
  state.show.createDetal = true;
  state.parametrs.createDetalKey = random(1, 999);
  state.specificationDialog = false;
};

const createMaterial = (id: number): void => {
  if (id === 3) {
    state.modalLabel = 'Расходные материалы';
  } else {
    state.modalLabel = 'Добавление материала';
  }
  state.instanMaterial = id;
  state.parametrs.createMaterialKey = random(1, 999);
  state.show.createMaterial = true;
  state.specificationDialog = false;
};

const responsCbed = (res): void => {
  state.listCbed = res;
  emits('unmountResponseList', {
    type: ActionEntityTypes.cbed,
    data: res
  });
};

const responsDetal = (detal): void => {
  state.listDetal = detal;

  emits('unmountResponseList', {
    type: ActionEntityTypes.detal,
    data: detal
  });
};

const unmountMaterial = (mat): void => {
  state.listMaterial = mat.map(itm => ({
    ...itm,
    instan: state.instanMaterial
  }));

  emits('unmountResponseList', {
    type: state.instanMaterial === 2 ? 'pokDetal' : ActionEntityTypes.material,
    data: mat
  });
};

const unmountDraggable = (data: specificationItemsType[]): void => {
  emits('unmount-draggable-list', data);
};

const removeLastPart = (str: string): string =>
  str.split('-').slice(0, -1).join('-');

const openModalComplect = (): void => {
  state.showComplectModal = true;
};

const handleClickAddButton = (): void => {
  if (props.type === ActionEntityTypes.detal) {
    createMaterial(3);
  } else {
    state.specificationDialog = true;
  }
};

watch(
  () => props.tableSpecification,
  async () => {
    await initFetch();
  },
  { deep: true }
);

const initFetch = async () => {
  state.tableSpecification = props.tableSpecification;

  if (props.type === ActionEntityTypes.detal) {
    state.listMaterial = [
      { entries: state.tableSpecification[0]?.entities, instan: 3 }
    ];
    return;
  }
  if (props.tableSpecification?.length) {
    const attributes = await specificationStore.getAttributesFromIds({
      cbedIds:
        state.tableSpecification[0]?.entities?.map(cbed => cbed.id) || [],
      detalIds:
        state.tableSpecification[1]?.entities?.map(detal => detal.id) || [],
      materialIds: state.tableSpecification[2]?.entities
        .concat(state.tableSpecification[3]?.entities)
        .map(material => material.id),
      attributes: [
        'id',
        'discontinued',
        'name',
        'attention',
        'description',
        'designation'
      ]
    });

    state.tableSpecification = props.tableSpecification.map(
      tableSpecificationItem => {
        let attributesEntities = [];
        switch (tableSpecificationItem.type) {
          case ActionEntityTypes.cbed:
            attributesEntities = attributes.cbeds;
            break;
          case ActionEntityTypes.detal:
            attributesEntities = attributes.detals;
            break;
          case ActionEntityTypes.material:
            attributesEntities = attributes.materials;
            break;
        }
        return {
          ...tableSpecificationItem,
          entities: tableSpecificationItem.entities.map(entity => {
            let foundEntity = {};
            if (attributesEntities) {
              foundEntity = attributesEntities.find(
                attributesEntity => attributesEntity.id === entity.id
              );
            }
            return { ...entity, ...foundEntity };
          })
        };
      }
    );

    state.listCbed = state.tableSpecification[0]?.entities;
    state.listDetal = state.tableSpecification[1]?.entities?.map(item => item);
    state.listMaterial = [
      { entries: state.tableSpecification[2]?.entities, instan: 2 },
      { entries: state.tableSpecification[3]?.entities, instan: 3 }
    ];
  }
};

onMounted(async () => {
  await initFetch();
});
</script>

<style scoped>
.specification {
  display: grid;
  place-content: start;
  border-radius: 5px;
  background: var(--white);
  justify-content: var(--justify, start);
  padding: var(--padding, 0 15px);
  gap: 15px;
}

.specification__heading {
  font-size: 18px;
  margin: var(--margin, 15px 0 0);
}

.specification__btns {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: auto min-content;

  .button-yui-kit {
    text-align: center;
    justify-content: center;
  }

  gap: 10px;
}

.specification__btns-adding {
  width: max-content;
}

.specification-dialog__wrapper {
  padding: 60px 40px;
  background-color: var(--primary-hover-light-color);
  display: grid;
  grid-template-areas:
    '. .'
    '. .';
  gap: 20px;
}

.specification-dialog {
}

.specification-dialog__card {
  width: 162px;
  height: 140px;
  margin-right: 20px;
  gap: 5px !important;

  & > span {
    width: min-content;
  }
}

.specification-dialog__icon {
  width: 40px;
  height: 40px;
}
</style>
