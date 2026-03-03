<template>
  <ModalRight
    class="modal-operation__create"
    v-bind="props"
    width="1255px"
    :data-testid="props.dataTestid"
    @unmount-close="unmountCancel"
  >
    <template #title> Операция: {{ props.operation?.full_name }}</template>

    <template #default>
      <POTableByTypeOperation
        data-testid="ModalOperation-POTableByTypeOperation"
        :items="props.operation.productionOperatioins"
        :type-operation-id="props.operation.tOperationId"
      />
    </template>

    <template #bottom>
      <div class="modal-operation__buttons center_block">
        <YButton type="outline" @click="unmountCancel">Отменить</YButton>

        <YButton :disabled="isDisableSave" @click="unmountClose">
          Добавить
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /create-production-task Создать производственное задание
 * [DiscoveryConditions]:
 * Выбрать мо или сборку, сформировать операции, нажать на любую операцию
 */
import { IModalOperationProps } from './interfaces/modal-operation';
import POTableByTypeOperation from '@/views/Production/ProductionTask/POTableByTypeOperation.vue';
import ModalRight from '@/UI/ModalRight.vue';
import { computed, ref, watch } from 'vue';
import { StockOrderType } from '@pksep/zod-shared';

const emits = defineEmits(['unmount-close']);
const props = defineProps<IModalOperationProps>();

const prevProductionOperatioins = ref(null);

const isDisableSave = computed(
  () =>
    !props.operation.productionOperatioins.every(
      item => item.selectedUsers.length > 0
    ) ||
    (props.workType === StockOrderType.metall &&
      !props.operation.productionOperatioins.every(
        item => item.selectedEquipments.length > 0
      ))
);

const unmountClose = () => {
  emits('unmount-close');
};

const unmountCancel = () => {
  emits('unmount-close');
  props.operation?.productionOperatioins.forEach((item, index) => {
    item.selectedUsers = prevProductionOperatioins.value[index].selectedUsers;
    item.selectedEquipments =
      prevProductionOperatioins.value[index].selectedEquipments;
  });
};

watch(
  () => props.open,
  () => {
    if (props.open) {
      prevProductionOperatioins.value = JSON.parse(
        JSON.stringify(props.operation.productionOperatioins)
      );
    }
  }
);
</script>

<style scoped>
.modal-operation__buttons {
  gap: 20px;
}
</style>
