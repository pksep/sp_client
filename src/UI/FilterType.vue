<template>
  <div class="filter_type_component">
    <p v-if="props.label">{{ props.label }}</p>
    <YFilterTag
      :max-show-count="props.maxShowCount"
      :options="state.options"
      :selected-values="props.selectedValues"
      :show-clear-button="props.is === 'statusType' || props.showClearButton"
      :title="props.title"
      @change="handleChange"
    />
  </div>
</template>

<script setup lang="ts">
import { IFilterTypeProps } from '@/UI/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { DtoEnumCompanyType } from '@pksep/zod-shared';

const props = withDefaults(defineProps<IFilterTypeProps>(), {
  options: () => [],
  title: 'Тип:',
  is: '',
  selectedValues: () => [],
  maxShowCount: 9,
  showClearButton: false
});

const state = reactive({
  options: []
});

const emits = defineEmits<{
  (e: 'change', value: string[]): void;
}>();

const handleChange = (newValue: string[]) => {
  emits('change', newValue);
};

onMounted(() => {
  if (props.is === 'companyType') {
    state.options = [
      {
        value: DtoEnumCompanyType.buyer,
        label: 'Покупатель',
        type: 'green'
      },
      {
        value: DtoEnumCompanyType.provider,
        label: 'Поставщик',
        type: 'blue'
      },
      {
        value: DtoEnumCompanyType.dealer,
        label: 'Дилер',
        type: 'violet'
      },
      {
        value: DtoEnumCompanyType.noType,
        label: 'Не выбрано',
        type: 'orange'
      }
    ];
  } else if (props.is === 'statusType') {
    state.options = [
      {
        value: 'Удалено',
        label: 'Удалено',
        type: 'pink'
      },
      {
        value: 'Отгружено',
        label: 'Отгружено',
        type: 'green'
      },
      {
        value: 'Заказано',
        label: 'Заказано',
        type: 'orange'
      },
      {
        value: 'Просрочено',
        label: 'Просрочено',
        type: 'red'
      }
    ];
  }
});
</script>

<style scoped>
.filter_type_component {
  display: flex;
  gap: 10px;
  align-items: center;

  & > p {
    font-weight: 400;
    font-size: 16px;
    line-height: 19.36px;
    margin: 0;
  }
}
</style>
