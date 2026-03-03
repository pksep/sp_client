<template>
  <div data-testid="POTableByTypeOperation-Container">
    <YTable
      data-testid="POTableByTypeOperation-Table"
      style="height: calc(100vh - 240px)"
    >
      <template #colspan>
        <col style="width: 68px" />
        <col style="width: 140px" />
        <col style="width: 130px" />
        <col style="width: 350px" />
        <col style="width: 110px" />
        <col style="width: 200px" />
        <col />
      </template>

      <template #head>
        <YHeadTableRow
          data-testid="POTableByTypeOperation-TableHeadRow"
          style="height: 66px"
        >
          <YTableTh data-testid="POTableByTypeOperation-TableHeadNumber">
            №
          </YTableTh>

          <YTableTh data-testid="POTableByTypeOperation-TableHeadImage">
            Изображение
          </YTableTh>

          <YTableTh data-testid="POTableByTypeOperation-TableHeadDesignation">
            Обозначение
          </YTableTh>

          <YTableTh data-testid="POTableByTypeOperation-TableHeadName">
            Наименование
          </YTableTh>

          <YTableTh data-testid="POTableByTypeOperation-TableHeadQuantity">
            Выбранное кол-во
          </YTableTh>
          <YTableTh data-testid="POTableByTypeOperation-TableHeadExecutors">
            Исполнители
          </YTableTh>
          <YTableTh data-testid="POTableByTypeOperation-TableHeadEquipment">
            Оборудование
          </YTableTh>
        </YHeadTableRow>
      </template>

      <template #body>
        <YTableRow
          v-for="(item, inx) of props.items"
          :key="item.id"
          :data-testid="`POTableByTypeOperation-TableRow${item.id}`"
        >
          <YTableTd
            class="center"
            data-testid="POTableByTypeOperation-TableNumber"
          >
            {{ inx + 1 }}
          </YTableTd>

          <YTableTd
            class="center"
            data-testid="POTableByTypeOperation-TableImage"
          >
            <TableImage
              class="table-by-type-operation__image"
              data-testid="POTableByTypeOperation-TableImageAvailable"
              :ava-alt="'Enitity Image'"
              :ava-path="item.entity.ava_path"
            />
          </YTableTd>

          <YTableTd data-testid="POTableByTypeOperation-TableDesignation">
            {{ item.entity.designation }}
          </YTableTd>

          <YTableTd
            class="link"
            data-testid="POTableByTypeOperation-TableName"
            @click="handleOpenEntityModal(item)"
          >
            <TableNameCell
              :attention="item.entity?.attention"
              :description="item.entity?.description"
              :discontinued="item.entity?.discontinued"
            >
              {{ item.entity.name }}
            </TableNameCell>
          </YTableTd>

          <YTableTd
            class="center"
            data-testid="POTableByTypeOperation-TableQuantity"
          >
            {{ item.myQuantity }}
          </YTableTd>

          <YTableTd
            class="center"
            data-testid="POTableByTypeOperation-TableExecutors"
          >
            <YBaseFilter
              class="editor__information-responsible"
              data-testid="POTableByTypeOperation-TableExecutorsMultiselect"
              default-option="Не выбран"
              style="width: max-content; margin: auto"
              is-search
              :model-value="defaultUser?.[inx]?.login || ''"
              :options="state.getUsersForMultiselect"
              @change="val => handleSelectUser(val, item)"
            />
          </YTableTd>

          <YTableTd
            class="center"
            data-testid="POTableByTypeOperation-EquipmentSelect"
          >
            <YBaseFilter
              v-model="defaultEquipment[`${item.id}-${inx}`]"
              data-testid="POTableByTypeOperation-TableExecutorsMultiselect"
              default-option="Не выбран"
              style="width: max-content; margin: auto"
              tooltip-position="top-right"
              is-posible-to-clear
              is-search
              :options="state.getEquipmentsForMultiselect"
              @change="val => handleSelectEquipment(val, item)"
            />
          </YTableTd>
        </YTableRow>
      </template>
    </YTable>

    <ModalProduct
      :id="state.entityId"
      :data-testid="`CommonTable-ModalProduct${state.entityId}`"
      :open="state.isShowProductModal"
      @unmount="unmountCloseModal"
    />
    <ModalCbed
      :id="state.entityId"
      :data-testid="`CommonTable-ModalCbed${state.entityId}`"
      :open="state.isShowCbedModal"
      @unmount="unmountCloseModal"
    />
    <ModalDetal
      v-if="state.entityType === EntityTypes.detal"
      :id="state.entityId"
      :data-testid="`CommonTable-ModalDetal${state.entityId}`"
      @unmount="state.entityType = null"
    />
  </div>
</template>

<script lang="ts" setup>
import { onMounted, reactive, computed, ref } from 'vue';
import { useUsersStore } from '@/stores/users';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import { EntityTypes } from '@pksep/zod-shared';
import { useEquipmentStore } from '@/stores/equipment';
import TableImage from '@/UI/TableImage.vue';
import TableNameCell from '@/UI/Table/TableNameCell.vue';

interface IPOTableByTypeOperationProps {
  items: any[];
  typeOperationId: number;
}

const usersStore = useUsersStore();
const equipmentStore = useEquipmentStore();
const defaultUser = ref(null);
const defaultEquipment = ref({});
const props = withDefaults(defineProps<IPOTableByTypeOperationProps>(), {});

const state = reactive({
  getUsersForMultiselect: [],
  getEquipmentsForMultiselect: [],
  pathCDN: computed(() => PATH_TO_FILE_CDN),
  getUsers: computed(() => usersStore.getUsers),
  getEquipments: computed(() => equipmentStore.allEquipment),
  entityId: null,
  entityType: null,
  isShowProductModal: false,
  isShowCbedModal: false
});

const unmountCloseModal = (): void => {
  state.isShowCbedModal = false;
  state.isShowProductModal = false;
  state.entityType = null;
  state.entityId = null;
};

const handleSelectUser = (val: string, item) => {
  const user = state.getUsersForMultiselect.find(user => user.login === val);
  item.selectedUsers = user ? [user.id] : [];
};

const handleSelectEquipment = (val: string, item) => {
  const equipment = state.getEquipmentsForMultiselect.find(
    equipment => equipment.id === +val
  );
  item.selectedEquipments = equipment ? [equipment.id] : [];
};

const handleOpenEntityModal = item => {
  state.entityType = item.typeIzd;

  if (item.typeIzd === EntityTypes.cbed) {
    state.isShowCbedModal = true;
  }

  if (item.typeIzd === EntityTypes.product) {
    state.isShowProductModal = true;
  }
  state.entityId = item.entity.id;
};

onMounted(async () => {
  const usersResult = await usersStore.getUsersByTypeOperation(
    props.typeOperationId
  );

  if (usersResult) {
    const userIds = usersResult.map(user => user.id);

    const responsibleUsers = [];
    const otherUsers = [];

    for (const user of state.getUsers) {
      if (userIds.includes(user.id)) {
        responsibleUsers.push({
          ...user,
          key: user.login,
          value: user.login,
          used: true
        });
      } else {
        otherUsers.push({ ...user, key: user.login, value: user.login });
      }
    }

    if (responsibleUsers.length > 0) {
      props.items.forEach(item => {
        if (item.selectedUsers.length === 0)
          item.selectedUsers = [responsibleUsers[0].id];
      });
    }

    state.getUsersForMultiselect = [...responsibleUsers, ...otherUsers];
    defaultUser.value = props.items
      .map(item => item.selectedUsers)
      .map(item =>
        state.getUsersForMultiselect.find(user => user.id === item[0])
      );
  }

  await equipmentStore.fetchAllEquipment(true);

  const equipmentResult = await equipmentStore.getEquipmentsByTypeOperation(
    props.typeOperationId
  );

  if (equipmentResult) {
    const equipmentIds = equipmentResult.map(equipment => equipment.id);

    const responsibleEquipments = [];
    const otherEquipments = [];

    for (const equipment of state.getEquipments) {
      if (equipmentIds.includes(equipment.id)) {
        responsibleEquipments.push({
          ...equipment,
          key: String(equipment.id),
          value: equipment.name,
          used: true
        });
      } else {
        otherEquipments.push({
          ...equipment,
          key: equipment.id,
          value: equipment.name
        });
      }
    }

    if (responsibleEquipments.length > 0) {
      props.items.forEach(item => {
        if (item.selectedEquipments.length === 0)
          item.selectedEquipments = [responsibleEquipments[0].id];
      });
    }

    state.getEquipmentsForMultiselect = [...responsibleEquipments];

    let inx = 0;
    for (const item of props.items) {
      if (item.selectedEquipments?.length)
        defaultEquipment.value[`${item.id}-${inx}`] =
          +item.selectedEquipments[0];

      inx++;
    }
  }
});
</script>

<style scoped>
:deep(.select-list-yui-kit__list) {
  transform: translateX(-285px);
  text-align: left;
  top: 180px;
}
:deep(.filter__header) {
  padding: 6px 10px !important;
  max-width: 150px !important;
}
:deep(.filter__header-title) {
  display: none;
}

.table-by-type-operation__image {
  --width: 100px;
  --height: 100px;
}
</style>
