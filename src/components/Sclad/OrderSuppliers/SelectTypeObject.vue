<template>
  <div
    v-if="!state.tc"
    class="select_type_coming"
    :data-testid="props.dataTestid"
  >
    <div
      class="type-operation"
      data-testid="SelectTypeObject-Operation-Suppliers"
      @click="state.tc = 'Поставщики'"
    >
      <img alt="" class="icon-li" src="@/assets/icons/SuppliersBase.png" />
      Поставщик
    </div>
    <div>
      <div
        class="type-operation"
        data-testid="SelectTypeObject-Operation-Details"
        @click="state.tc = 'Детали'"
      >
        <img alt="" class="icon-li" src="@/assets/icons/PartsBase.png" />
        Детали
      </div>
      <div
        class="type-operation"
        data-testid="SelectTypeObject-Operation-Assemblies"
        @click="state.tc = 'Сборки'"
      >
        <img
          alt=""
          class="icon-li"
          src="@/assets/icons/AssemblyUnitsBase.png"
        />
        Сборка
      </div>
      <div
        class="type-operation"
        data-testid="SelectTypeObject-Operation-Products"
        @click="state.tc = 'Изделии'"
      >
        <img alt="" class="icon-li" src="@/assets/icons/Product.png" />
        Изделии
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { reactive, onMounted, watch } from 'vue';
import { ISelectTypeObjectProps } from '@/components/Sclad/OrderSuppliers/interfaces/interfaces';

const emits = defineEmits(['unmount']);
const props = withDefaults(defineProps<ISelectTypeObjectProps>(), {});

const state = reactive({
  tc: ''
});

watch(
  () => state.tc,
  function (news) {
    return emits('unmount', news);
  }
);

onMounted(async () => {
  if (props.typeComing) state.tc = props.typeComing;
});
</script>

<style scoped>
.select_type_coming {
  z-index: 6;
  position: absolute;
  top: 0;
  left: 0px;
  background: white;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.select_type_coming .type-operation {
  flex-direction: column;
  width: 170px;
  height: 170px;
  font-size: 18px;
}
.select_type_coming > div {
  display: flex;
}
.select_type_coming img {
  width: 30px !important;
  height: 30px !important;
}
</style>
