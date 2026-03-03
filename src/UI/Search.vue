<template>
  <div
    id="cover"
    :data-testid="props.dataTestid"
    @mouseleave="hidehistory"
    @mousemove="showhistory"
  >
    <div class="tb" data-testid="Search-Cover-Tb">
      <!-- finds -->
      <div class="finds" data-testid="Search-Cover-Finds">
        <div class="td" data-testid="Search-Cover-DivTd">
          <input
            ref="inputRef"
            v-model="state.input"
            data-testid="Search-Cover-Input"
            type="text"
            required
            :placeholder="props.placeholder"
            @keyup.enter="e => key((e.target as HTMLInputElement).value)"
          />
        </div>
        <div
          class="icon"
          data-testid="Search-Cover-Icon"
          @click="key(state.input)"
        >
          <unicon fill="gray" name="search-alt" />
        </div>
      </div>
      <!-- END finds -->
      <div
        v-if="state.show_history_bar"
        class="search_history"
        data-testid="Search-Cover-History"
      >
        <p
          v-for="item of state.getHistorySearch"
          :key="item"
          :data-testid="`Search-Cover-HistoryParagraph${item.id}`"
          @click="showHistoryPanel(item)"
        >
          {{ item }}
        </p>
      </div>
      <div
        v-else-if="state.mousehover && state.getHistorySearch.length"
        class="show_history"
        data-testid="Search-Cover-ShowHistoryParagraph"
        @click="showHistoryPanel()"
      >
        <p>Показать историю запросов</p>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { useGlobalStore } from '@/stores/global';
import { ISearchProps } from '@/UI/interfaces/interfaces';

const globalStore = useGlobalStore();
const props = withDefaults(defineProps<ISearchProps>(), {
  placeholder: '',
  search_data: ''
});
const emits = defineEmits(['unmount']);

const state = reactive({
  input: '',
  show_history_bar: false,
  mousehover: false,

  getHistorySearch: computed(() => globalStore.getHistorySearch)
});

const inputRef = ref(null);

const key = val => {
  inputRef.value.blur();
  emits('unmount', val.trim());
  globalStore.addHistorySearch(val.trim());
};

const showhistory = () => {
  state.mousehover = true;
};

const hidehistory = () => {
  state.mousehover = false;
  state.show_history_bar = false;
};

const showHistoryPanel = (val = null) => {
  state.show_history_bar = !state.show_history_bar;
  if (val) key(val);
};

onMounted(() => {
  if (props.search_data) state.input = props.search_data;
});
</script>

<style scoped>
.show_history {
  font-size: 12px;
  font-weight: bold;
  padding: 0px;
  margin: 0px;
  text-align: center;
  cursor: pointer;
  padding: 1px;

  width: 100%;

  background: #cecece;
  border-radius: 6px;

  position: absolute;
  z-index: 2;
}

.search_history {
  background: white;
  width: 100%;
  border-radius: 6px;
  max-height: 120px;
  overflow: auto;

  position: absolute;
  z-index: 2;
}

.search_history > p {
  cursor: pointer;
  padding: 5px 1px 5px 5px;
}

.search_history > p:last-child {
  border-radius: 0 0 6px 6px;
}

.search_history > p:hover {
  background: #cecece;
}

* {
  outline: none;
  scrollbar-width: none;
}

.icon:hover {
  border-radius: 5px;
  border: 1px solid #ececec;
  background-color: #efefef;
  cursor: pointer;
}

input,
button {
  color: rgb(61, 61, 61);
  padding: 0;
  padding-left: 4px;
  margin: 0;
  border: 0;
  background-color: transparent;
}

#cover {
  width: 90%;
  background-color: #f8f8f8;
  border-radius: 6px;

  position: static;
}

#cover:hover {
  box-shadow:
    0 0 0 #cecece,
    0 0 0 0 #ffffffeb;
}

input[type='text'] {
  width: 90%;
  font-size: 13px;
  line-height: 1;
}

input[type='text']::placeholder {
  color: #d4d4d4;
  font-size: 12px;
  font-weight: bold;
}

input[type='text']:hover::placeholder {
  color: #03030352;
}

.tb {
  position: relative;
}

.tb > .finds {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.td {
  width: 90%;
  height: 25px;
  display: flex;
  align-items: center;
}

.td input {
  height: 100%;
}
</style>
