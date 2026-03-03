<template>
  <div class="center-menu-modal" :data-testid="props.dataTestid">
    <div class="center-menu-modal-block">
      <h3 data-testid="ModalChangeRoleVotiong-Heading">
        Выбор способа смены роли у пользователей
      </h3>
      <p data-testid="ModalChangeRoleVotiong-Paragraph">
        У выбранной вами роли ещё есть пользователи
      </p>
      <div class="btn-control">
        <button
          data-testid="ModalChangeRoleVotiong-ManualButton"
          @click="
            () => {
              emit('unmount', false);
            }
          "
        >
          Вручную
        </button>
        <button
          data-testid="ModalChangeRoleVotiong-AutoButton"
          @click="
            () => {
              emit('unmount', true);
            }
          "
        >
          Автоматически
        </button>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { IDataTestidProp } from '@/utils/types/types';

/**
 * [TemplateDiscovery]:
 * /dolznuser
 * [DiscoveryConditions]:
 * Кликнул на 'Создать"
 */

const props = defineProps<IDataTestidProp>();

const emit = defineEmits(['unmount']);
</script>

<style scoped>
.center-menu-modal {
  position: absolute;
  margin: 0 auto;
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 10;
  width: 100%;
}

.center-menu-modal-block {
  border: 1px solid black;
  background-color: rgb(226, 226, 226);
  padding: 15px 30px;
  border-radius: 8px;
  display: flex;
  width: 500px;
  height: 200px;
  align-items: center;
  flex-direction: column;
}
</style>
