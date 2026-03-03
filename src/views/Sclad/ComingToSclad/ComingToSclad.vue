<template>
  <BasePage
    id="coming-to-sclad"
    class="coming-to-sclad"
    data-testid="ComingToSclad"
  >
    <template #title>
      {{ $t('sclad.warehouse') }}
    </template>

    <template #default>
      <div class="coming-to-sclad__main" data-testid="ComingToSclad-Main">
        <div
          class="coming-to-sclad__filters"
          data-testid="ComingToSclad-Main-Filters"
        >
          <YTooltip
            data-testid="ComingToSclad-Main-Filters-Tooltip"
            hint="Дата прихода"
            position="top-center"
          >
            <YCalendar
              class="coming-to-sclad__calendar"
              data-testid="ComingToSclad-Main-Filters-Tooltip-Calendar"
              is-range
              :range
              @change="handleRange"
            />
          </YTooltip>
        </div>

        <div
          class="coming-to-sclad__content"
          data-testid="ComingToSclad-Main-Content"
        >
          <div
            class="coming-to-sclad__table-wrapper"
            data-testid="ComingToSclad-Main-Content-TableWrapper"
          >
            <YSwitch
              class="coming-to-sclad__switch"
              data-testid="ComingToSclad-Main-Content-TableWrapper-Switch"
              theme="contrast"
              :default-value="selecteSwitchLabel"
              :items="switchType"
              @change="unmountSwitch"
            />

            <ComingToScladTable
              class="coming-to-sclad__table"
              data-testid="ComingToSclad-Main-Content-TableWrapper-Table"
              :waybills="state.getAllWaybills"
              @unmount-scroll="callPagination"
              @unmount-search="unmountSearch"
            />
          </div>

          <div
            class="coming-to-sclad__buttons"
            data-testid="ComingToSclad-Main-Content-Buttons"
          >
            <YButton
              class="coming-to-sclad__button"
              data-testid="ComingToSclad-Main-Content-Buttons-Print"
              size="small"
              @click="handlePrint"
            >
              <template #left-icon>
                <YIcon
                  class="coming-to-sclad__icon"
                  data-testid="ComingToSclad-Main-Content-Buttons-Print-Icon"
                  height="16"
                  name="printer"
                  width="16"
                />
              </template>

              <template #default>
                {{ $t('comingToSclad.buttons.print') }}
              </template>
            </YButton>

            <YTooltip
              data-testid="ComingToSclad-Main-Content-Tooltip"
              position="top-center"
              :hint="createButtonHint"
              :is-can-show="isShowTooltipCreateButton"
            >
              <YButton
                class="coming-to-sclad__button"
                data-testid="ComingToSclad-Main-Content-Tooltip-Buttons-Parish"
                size="small"
                :disabled="!hasAccess"
                @click="handleComing"
              >
                {{ $t('comingToSclad.buttons.parish') }}
              </YButton>
            </YTooltip>
          </div>
        </div>
      </div>

      <ModalDescription
        data-testid="ComingToSclad-ModalDescription"
        :open="state.isShowdescription"
        :parametrs="state.description"
        @unmount-close="unmountDescription"
      />
      <ModalUpComing
        data-testid="ComingToSclad-ModalUpdateComing"
        :open="state.isShowWaybillModal"
        :order="state.order"
        @unmount-close="unmountCloseUpComing"
      />

      <ModalComing
        data-testid="ComingToSclad-ModalComing"
        :loader="true"
        :open="state.isShowComingModal"
        @unmount-close="unmountCloseComing"
      />

      <Loader v-if="state.loader" data-testid="ComingToSclad-Loader" />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import ModalUpComing from '@/components/Sclad/ComingToSclad/ModalUpComing.vue';
import ModalDescription from '@/UI/ModalDescription.vue';
import { reactive, computed, onMounted, onUnmounted } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useWaybillsStore } from '@/stores/waybills';
import BasePage from '@/components/BasePage/BasePage.vue';
import ComingToScladTable from '@/components/Sclad/ComingToSclad/ComingToScladTable.vue';
import useComingToSclad from '@/components/Sclad/ComingToSclad/extensions/use-coming-to-sclad';
import { printFromHtml } from '@/utils/print/print-from-html';
import ModalComing from '@/components/Sclad/ComingToSclad/ModalComing.vue';
import { WaybilTypeComingEnums } from '@pksep/zod-shared';

const waybillsStore = useWaybillsStore();
const authStore = useAuthStore();

const props = defineProps<{
  q?: string;
  rangeStart?: string | null;
  rangeEnd?: string | null;
  type?: WaybilTypeComingEnums;
}>();

const {
  range,
  handleRange,
  fetchWaybill,
  callPagination,
  switchType,
  unmountSwitch,
  selecteSwitchLabel,
  unmountSearch
} = useComingToSclad({
  decorators: {
    fetch: calle => {
      return async () => {
        try {
          state.loader = true;
          return await calle();
        } finally {
          state.loader = false;
        }
      };
    }
  },
  filters: {
    q: props.q,
    rangeStart: props.rangeStart
      ? new Date(props.rangeStart)
      : props.rangeStart === null
        ? null
        : undefined,
    rangeEnd: props.rangeEnd
      ? new Date(props.rangeEnd)
      : props.rangeEnd === null
        ? null
        : undefined,
    type: props.type
  }
});

const state = reactive({
  isShowWaybillModal: false,
  isShowComingModal: false,

  order: null,
  isShowFileModal: false,

  description: '',
  isShowdescription: false,

  loader: false,
  getAllWaybills: computed(() => waybillsStore.getAllWaybills),
  getAllWaybillsCount: computed(() => waybillsStore.getAllWaybillsCount)
});

const hasAccess = computed(() =>
  authStore.hasRoleAccess(
    'sclad',
    'changeEverything',
    'receiptsWarehouseForSuppliersAndProduction',
    true
  )
);

const createButtonHint = computed(() => {
  return !hasAccess.value ? 'Нет прав на создание' : '';
});

const isShowTooltipCreateButton = computed(() => !hasAccess.value);

const unmountCloseUpComing = (): void => {
  state.isShowWaybillModal = false;
};

const unmountCloseComing = (): void => {
  state.isShowComingModal = false;
};

const handlePrint = (): void => {
  printFromHtml('#coming-to-sclad', {
    changesStyles: {
      '.coming-to-sclad__table': {
        'max-height': 'none'
      }
    }
  });
};

const handleComing = (): void => {
  state.isShowComingModal = true;
};

const unmountDescription = (): void => {
  state.isShowdescription = false;
  state.description = '';
};

onMounted(async () => {
  waybillsStore.clearWaybill();
  await fetchWaybill();
});

onUnmounted(() => {
  waybillsStore.clearWaybill();
});
</script>

<style scoped>
.coming-to-sclad__content,
.coming-to-sclad__main,
.coming-to-sclad__table-wrapper {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.coming-to-sclad__content {
  max-width: 1251px;
}

.coming-to-sclad__filters {
  display: flex;
  gap: 10px;
}

:deep(.coming-to-sclad__calendar button button) {
  padding: 0;
  min-height: auto;
}

.coming-to-sclad__table-wrapper {
  padding: 10px;
  border-radius: 10px;

  background-color: var(--white);
}

.coming-to-sclad__table {
  max-height: calc(100vh - 330px);
}

.coming-to-sclad__table-wrapper:has(.scroll-wrapper__track_vertical) {
  padding: 10px 3px 10px 10px;
}

.coming-to-sclad__buttons {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}

.coming-to-sclad__buttons button.coming-to-sclad__button {
  padding: 10.5px 13px;
}

.coming-to-sclad__switch {
  align-self: flex-start;
}
</style>
