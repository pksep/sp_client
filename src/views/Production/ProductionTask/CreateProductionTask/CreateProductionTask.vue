<template>
  <BasePage data-testid="CreateProductionTask-Container">
    <template #default>
      <Loader v-if="state.loader" data-testid="CreateProductionTask-Loader" />
      <PageSteps
        ref="stepsRef"
        :class="{ 'in-modal': state.inModal }"
        :disabled-next="stepsDisabled"
        :translate-x="state.inModal ? -20 : isCollapsedMenu ? 40 : 220"
      >
        <template #1>
          <h3
            v-if="!state.inModal"
            class="create-production-task__title"
            style="padding-block: 10px 15px"
          >
            Создание производственного задания
          </h3>
          <h3 v-else class="create-production-task__title-modal">
            Выбрать позиции для ПЗ
          </h3>
          <CreateProductionTaskSection
            v-model="state"
            v-bind="props"
            @unmount-positions="handleUnmountPositions"
          />
        </template>
        <template #2>
          <div class="create-production-task step-2" style="margin-top: 10px">
            <h3
              v-if="!state.inModal"
              class="create-production-task__title"
              data-testid="CreateProductionTask-title"
            >
              Выбранные позиции
            </h3>
            <div
              class="create-production-task__content create-production-task__selected-content"
              data-testid="CreateProductionTask-SelectedContent"
            >
              <h3
                v-if="state.inModal"
                class="create-production-task__title"
                data-testid="CreateProductionTask-title"
              >
                Выбранные позиции
              </h3>
              <div class="create-production-task__table">
                <CommonTable
                  data-testid="CreateProductionTask-CommonTable-SelectedPositions"
                  :change-priory-idx="true"
                  :delete-position="true"
                  :items="state.selectedPositionPO"
                  :type-working="state.productionOperationType"
                  @unmount-change-position="
                    items => deletePositionWithSteps(items)
                  "
                  @unmount-search="handleSearch"
                />
              </div>
            </div>
            <YButton
              class="create-production-task__button"
              size="small"
              :disabled="!state.selectedPositionPO.length"
              @click="
                () => {
                  updateOperationListWithSteps();
                }
              "
            >
              Сформировать операции
            </YButton>
          </div>
        </template>
        <template #3>
          <div
            class="create-production-task step-3"
            :style="{ 'margin-top': state.inModal ? 0 : '10px' }"
          >
            <div
              class="create-production-task__content"
              :style="{ display: state.inModal ? 'block' : 'grid' }"
            >
              <div>
                <OperationTable
                  title="Операции"
                  :data-testid="`CreateProductionTask-OperationTable-${state.productionOperationType}`"
                  :in-modal="state.inModal"
                  :operations="operations"
                  :work-type="state.productionOperationType"
                />
              </div>
              <div v-if="!state.inModal">
                <div class="left_block" style="gap: 10px; margin-bottom: 15px">
                  <span data-testid="CreateProductionTask-DateLabel"
                    >Дата выполнения ПЗ:
                  </span>
                  <YCalendar
                    v-model="state.dueDate"
                    class="create-production-task__content__calendar"
                    data-testid="CreateProductionTask-DatePicter"
                    size="small"
                    from-today-time
                    is-small
                  />
                </div>
                <span data-testid="CreateProductionTask-TextareaLabel"
                  >Описание/Примечание:
                </span>
                <YTextarea
                  v-model="state.description"
                  class="create-production-task__content__textarea"
                  data-testid="CreateProductionTask-Textarea"
                  maxlength="250"
                  placeholder="Введите описание"
                  type="minor"
                />
              </div>
            </div>

            <YButton
              v-if="!state.inModal"
              class="create-production-task__button"
              data-testid="CreateProductionTaskFooter-SaveButton"
              size="small"
              :disabled="!isOperationsWithUsers(operations)"
              @click="createProductionTask(operations)"
            >
              Сохранить ПЗ
            </YButton>
            <div
              v-else
              class="create-production-task__action-buttons center_block"
            >
              <YButton
                class="create-production-task__button"
                data-testid="CreateProductionTaskFooter-SaveButton"
                type="outline"
                @click="() => stepsRef.prevStep()"
              >
                Отменить
              </YButton>
              <YButton
                class="create-production-task__button"
                data-testid="CreateProductionTaskFooter-SaveButton"
                :disabled="
                  !isOperationsWithUsers(operations) || state.isFectching
                "
                @click="addingProductionTask(operations)"
              >
                Сохранить ПЗ
              </YButton>
            </div>
            <TaskByUsersTable
              v-if="state.userPositions.length"
              data-testid="CreateProductionTask-TaskByUsersTable"
              :user-positions="state.userPositions"
            />
          </div>
        </template>
      </PageSteps>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { useTemplateRef, computed, ref } from 'vue';
import CommonTable from '@/views/Production/ProductionTask/CreateProductionTask/CommonTable.vue';
import OperationTable from '@/views/Production/ProductionTask/OperationTable.vue';
import TaskByUsersTable from '@/views/Production/ProductionTask/TaskByUsersTable';
import CreateProductionTaskSection from './CreateProductionTaskSection.vue';
import { useRoute } from 'vue-router';
import { useGlobalStore } from '@/stores/global';
import { useMainCreateProductionTask } from '@/views/Production/ProductionTask/CreateProductionTask/extenstions/use-main-create-production-task';
import { StockOrderType } from '@pksep/zod-shared';
import { ICreateProductionTask } from './interfaces/interface';
import BasePage from '@/components/BasePage/BasePage.vue';
import PageSteps from '@/components/BasePage/PageSteps.vue';

const route = useRoute();

const emits = defineEmits(['unmount-add-position']);
const props = defineProps<ICreateProductionTask>();

const stepsRef =
  useTemplateRef<InstanceType<(typeof PageSteps)['default']>>('stepsRef');

const {
  state,
  handleSearch,
  deletePosition,
  createProductionTask,
  addingProductionTask,
  updateOperationList
} = useMainCreateProductionTask({
  props,
  productionOperationType: route.params.productionType as any,
  emits
});

const isOperationStep = ref<boolean>(false);

const globalStore = useGlobalStore();

const operations = computed(() => {
  return state.productionOperationType === StockOrderType.metall
    ? state.uniqueOperationsMo
    : state.uniqueOperationsAss;
});

const isOperationsWithUsers = operationsParam => {
  if (!operationsParam) return;

  return operationsParam.every(item => {
    if (!item.productionOperatioins) return false;
    return item.productionOperatioins.every(op => op.selectedUsers.length > 0);
  });
};

const isCollapsedMenu = computed(() => globalStore.getCollapsedMenu);

const deletePositionWithSteps = (items): void => {
  deletePosition(items);
  isOperationStep.value = false;
  if (
    stepsRef.value?.activeStep === 2 &&
    state.selectedPositionPO.length === 0
  ) {
    stepsRef.value?.prevStep();
  }
};

const stepsDisabled = computed(() => {
  if (stepsRef.value?.activeStep === 1 && state.selectedPositionPO.length > 0)
    return false;
  if (stepsRef.value?.activeStep === 2 && isOperationStep.value) return false;
  return true;
});

const updateOperationListWithSteps = (): void => {
  updateOperationList();
  stepsRef.value?.nextStep();
  isOperationStep.value = true;
};

const handleUnmountPositions = () => {
  stepsRef.value?.nextStep();
};
</script>

<style scoped>
.create-production-task {
  --height: calc(100vh - 170px);
  padding: 15px;
  background-color: var(--white);
  border-radius: 10px;
  height: var(--height);

  & .create-production-task__content {
    padding: 10px;
    background-color: var(--background-light-color);
    border-radius: 10px;
    height: calc(var(--height) - 226px);

    & .create-production-task__switch {
      width: fit-content;
      margin-bottom: 10px;
    }

    & .create-production-task__content__calendar {
      & :deep(.button-yui-kit) {
        min-height: 24px;
        padding: 5px;
      }
      & :deep(.date-picker-yui-kit__header-btn) {
        padding-left: 10px;
      }
    }
  }

  & .create-production-task__button {
    margin-top: 10px;
    margin-left: auto;
  }

  &.step-2 {
    height: calc(var(--height) + 32px);

    & .create-production-task__content {
      height: calc(var(--height) - 81px);
      margin-top: 10px;
    }
  }

  &.step-3 {
    background-color: transparent;
    padding: 0;

    & .create-production-task__content {
      padding: 0;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      height: fit-content;

      & > div {
        background-color: var(--white);
        border-radius: 10px;
        padding: 15px;
      }

      & .create-production-task__button {
        margin: 15px 0 0 0;
      }

      & .create-production-task__content__textarea {
        margin-top: 15px;
        max-width: 510px;
      }
    }

    & .create-production-task__action-buttons {
      position: absolute;
      bottom: 30px;
      width: 100%;
      gap: 20px;
      box-shadow: 0 0 22px 0 #00000012;
      padding: 15px;

      & button {
        margin: 0;
        min-height: 50px;
      }
    }
  }
}

.step-3 span,
.create-production-task__title {
  padding: 0 0 10px;
  margin: 0;
  font-size: var(--base-page-font-size, 18px);
  font-weight: 400;
  line-height: 100%;
  letter-spacing: 0;
  color: #181818;
}

.step-3 span {
  padding: 0;
}

.in-modal {
  position: relative;
  & .create-production-task {
    padding: 0;
    --height: calc(100vh - 40px);
  }
  & .create-production-task__title-modal {
    font-weight: 700;
    margin: 0 0 15px;
  }

  & .step-2 {
    margin-top: 0 !important;

    & .create-production-task__content {
      margin-top: 0 !important;
    }
  }

  & .step-3 .create-production-task__content {
    margin-top: 0 !important;

    & > div {
      background-color: var(--background-light-color);
    }
  }
}

.header-block {
  display: flex;
  justify-content: space-between;
  margin-bottom: 15px;
  max-height: 100px;

  @media screen and (width <= 1500px) {
    max-height: 150px;
  }

  @media screen and (width <= 1080px) {
    max-height: 200px;
  }
}

:deep(.create-production-task__table .scroll-wrapper) {
  max-height: calc(var(--height) - 295px);
}

:deep(.create-production-task__selected-content .scroll-wrapper) {
  max-height: calc(var(--height) - 109px);
}

:deep(.in-modal .create-production-task__selected-content .scroll-wrapper) {
  max-height: calc(var(--height) - 135px);
}

:deep(.create-production-task__table .table-th) {
  line-height: 18px;
  height: 66px;
}

:deep(.create-production-task .filter) {
  gap: 15px;
}

:deep(.step-3 fieldset.input-yui-kit .input-yui-kit__input) {
  height: 111px !important;
}

:deep(.order-filter-settings__table) {
  height: calc(100vh - 400px);
}
</style>
