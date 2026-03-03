<template>
  <div
    v-if="state.messages.length"
    class="main"
    :data-testid="props.dataTestid"
  >
    <div
      v-for="(msg, inx) of state.messages"
      :key="inx"
      :data-testid="`InformFolder-InformFolder-Messages${msg.id}`"
    >
      <div
        class="message-folder-block"
        data-testid="InformFolder-InformFolder-MessageType"
        :class="getMessageType(msg.type)"
      >
        <div data-testid="InformFolder-MessageType-Root">
          <span
            class="message-block-title"
            data-testid="InformFolder-MessageType-Title"
            >{{ msg.title }}</span
          >
          <div
            data-testid="InformFolder-MessageType-DestroyDiv"
            @click="destroyInformFolder(msg.id)"
          >
            <unicon
              data-testid="InformFolder-MessageType-Icon"
              fill="black"
              name="times"
              width="25px"
            />
          </div>
        </div>
        <p
          v-html="msg.message"
          data-testid="InformFolder-MessageType-Paragraph"
        ></p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, watch } from 'vue';
import { useNotificationsStore } from '@/stores/notifications';
import type { IDataTestidProp } from '@/utils/types/types';

const notificationsStore = useNotificationsStore();

const props = defineProps<IDataTestidProp>();

const state = reactive({
  messages: [],
  userActionNotified: computed(() => notificationsStore.getUserActionNotified)
});

const destroyInformFolder = id => {
  notificationsStore.removeUserActionNotified(id);
};
const getMessageType = type => {
  switch (type) {
    case 'w':
      return 'warning-message';
    case 'e':
      return 'error-message';
    case 's':
      return 'success-message';
    default:
      return 'inform-message';
  }
};

watch(
  () => state.userActionNotified,
  newVal => (state.messages = newVal),
  { immediate: true }
);
</script>

<style scoped>
.main {
  z-index: 1111111;
  position: fixed;
  top: 20px;
  right: 20px;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.message-folder-block {
  border-radius: 6px 6px 0px 0px;
  padding-left: 10px;
  margin-top: 10px;
  opacity: 0.8;
  display: flex;
  flex-direction: column;
  width: max-content;
  max-width: 450px;
  word-wrap: break-word;
}

.message-folder-block > div {
  display: flex;
  justify-content: space-between;
}

.message-folder-block > div > div {
  cursor: pointer;
  margin-right: 3px;
}

.message-folder-block span,
.message-folder-block p {
  margin-right: 20px;
}

.inform-message {
  border-bottom: 4px solid #0074d9;
  background: #d7dfe6;
}

.error-message {
  border-bottom: 4px solid #ee0000;
  background: #ffc2c2;
}

.warning-message {
  border-bottom: 4px solid #ffa700;
  background: #ffee63;
}

.success-message {
  border-bottom: 4px solid #2c9b00;
  background: #bdffa9;
}

.message-block-title {
  font-size: 20px;
  font-weight: bold;
  margin: 5px;
  margin-top: 13px;
}

.message-folder-block > span:last-child {
  margin-left: 5px;
}
</style>
