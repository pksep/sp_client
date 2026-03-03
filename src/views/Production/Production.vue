<template>
  <BasePage class="production" data-testid="Production">
    <template #title> Производство </template>

    <template #default>
      <div class="production__container" data-testid="Production-Container">
        <div class="production__nav" data-testid="Production-Container-Nav">
          <RouterLink
            class="poduction__link"
            data-testid="Production-Container-Nav-Metalloworking"
            :to="{ name: 'metalloworking' }"
          >
            <YCard
              class="poduction__card"
              data-testid="Production-Container-Nav-Metalloworking-CardMO"
            >
              Металлообработка
            </YCard>
          </RouterLink>

          <RouterLink
            class="poduction__link"
            data-testid="Production-Container-Nav-Assembly"
            :to="{ name: 'assembly' }"
          >
            <YCard
              class="poduction__card"
              data-testid="Production-Container-Nav-Assembly-CardAssembly"
            >
              Сборка
            </YCard>
          </RouterLink>

          <RouterLink
            class="poduction__link"
            data-testid="Production-Container-Nav-ProductionTask"
            :to="{ name: 'production-task' }"
          >
            <YCard
              class="poduction__card"
              data-testid="Production-Container-Nav-ProductionTask-Card"
            >
              Производственные <br />
              задания
            </YCard>
          </RouterLink>

          <RouterLink
            class="poduction__link"
            data-testid="Production-Container-Nav-OnlineBoard"
            :to="{ name: 'production-online-board' }"
          >
            <YCard
              class="poduction__card"
              data-testid="Production-Container-Nav-OnlineBoard-Card"
            >
              Онлайн табло
            </YCard>
          </RouterLink>

          <RouterLink
            class="poduction__link"
            data-testid="Production-Container-Nav-OnlineBoardProduction"
            :to="{ name: 'production-board-production' }"
          >
            <YCard
              class="poduction__card"
              data-testid="Production-Container-Nav-OnlineBoardProduction-Card"
            >
              Онлайн табло по пз
            </YCard>
          </RouterLink>

          <RouterLink
            class="poduction__link"
            data-testid="Production-Container-Nav-OnlineBoardProductionMO"
            :to="{ name: 'production-board-production-mo' }"
          >
            <YCard
              class="poduction__card"
              data-testid="Production-Container-Nav-OnlineBoardProductionMO-Card"
            >
              Онлайн табло для МО по ПЗ Сборки
            </YCard>
          </RouterLink>
        </div>

        <div class="production__row" data-testid="Production-Container-Row">
          <div class="production__accordions">
            <Accordion
              class="production__accordion"
              data-testid="Production-Container-Row-Accordion-UserByProductionTask"
              title="Пользователи по производственным заданиям"
              :open="state.isProductionOpen"
              :type="AccordionTypeEnum.white"
              @unmount-toggle="
                isOpen => unmountToggleAccordion(isOpen, 'isProductionOpen')
              "
            >
              <BodyUserByProductionTask
                v-if="state.isProductionOpen || isProductionLoaded"
                class="production__user-by-production production__body"
                data-testid="Production-Container-Row-Accordion-UserByProductionTask-Body"
              />
            </Accordion>

            <Accordion
              class="production__accordion"
              data-testid="Production-Container-Row-Accordion-EquipmentByProductionTask"
              title="Оборудование по производственным заданиям металлообработки"
              :open="state.isEquipmentsOpen"
              :type="AccordionTypeEnum.white"
              @unmount-toggle="
                isOpen => unmountToggleAccordion(isOpen, 'isEquipmentsOpen')
              "
            >
              <BodyEquipmentByProductionTask
                v-if="state.isEquipmentsOpen || isEquipmentLoaded"
                class="production__user-by-production production__body"
                data-testid="Production-Container-Row-Accordion-EquipmentByProductionTask-Body"
              />
            </Accordion>
          </div>

          <div class="production__accordions">
            <Accordion
              class="production__accordion"
              data-testid="Production-Container-Row-Accordion-ResultWork"
              title="Результаты работ"
              :open="state.isResultOpen"
              :type="AccordionTypeEnum.white"
              @unmount-toggle="
                isOpen => unmountToggleAccordion(isOpen, 'isResultOpen')
              "
            >
              <BodyProductionResultWork
                class="production__result-work production__body"
                data-testid="Production-Container-Row-Accordion-ResultWork-Body"
              />
            </Accordion>
          </div>
        </div>
      </div>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useProductionTaskStore } from '@/stores/production-task';
import { EnumSubdivision } from '@pksep/zod-shared';
import BasePage from '@/components/BasePage/BasePage.vue';
import Accordion from '@/UI/Accordion/Accordion.vue';
import BodyUserByProductionTask from '@/components/Production/BodyUserByProductionTask.vue';
import BodyEquipmentByProductionTask from '@/components/Production/BodyEquipmentByProductionTask.vue';
import BodyProductionResultWork from '@/components/Production/BodyProductionResultWork.vue';
import { AccordionTypeEnum } from '@/UI/Accordion/enum';

const authStore = useAuthStore();
const productionTaskStore = useProductionTaskStore();

const isProductionLoaded = ref(false);
const isEquipmentLoaded = ref(false);

const state = reactive({
  hasRoleAcess: computed(() => authStore.hasRoleAccess),
  getAllTaskForAllUser: computed(
    () => productionTaskStore.getAllTaskForAllUser
  ),
  allSubdivisionTypes: [
    EnumSubdivision.Assemble,
    EnumSubdivision.Sclad,
    EnumSubdivision.Metaloworking
  ],

  subdivisonType: EnumSubdivision.Assemble,
  selectUserIds: [],
  isProductionOpen: false,
  isResultOpen: true,
  isEquipmentsOpen: false
});

watch(
  () => [state.isProductionOpen, state.isEquipmentsOpen],
  ([isProductionOpen, isEquipmentsOpen]) => {
    if (isProductionOpen) isProductionLoaded.value = true;
    if (isEquipmentsOpen) isEquipmentLoaded.value = true;
  },
  { immediate: true }
);

const unmountToggleAccordion = (
  isOpen: boolean,
  key: 'isProductionOpen' | 'isResultOpen' | 'isEquipmentsOpen'
): void => {
  localStorage.setItem(key, String(isOpen));
  state[key] = isOpen;
};
</script>

<style scoped>
:global(body) {
  overflow-y: scroll;
}

.production {
}
.production__container,
.production__accordions {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.production__nav {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;

  padding: 15px;

  background-color: var(--white);
  border-radius: 5px;
}

.production .poduction__card {
  height: 75px;
  width: 250px;

  background-color: var(--background-light-color);
  color: var(--text-color);
  box-shadow: none;
  text-align: center;
}

.production__row {
  display: flex;
  align-items: flex-start;
  gap: 15px;
}
.production__accordion {
  --accordion-title-font-weight: 400;
  --accordion-gap: 15px;

  overflow: auto;
  scrollbar-width: none;
}

.production__body {
  width: 100%;
  min-height: calc(100vh - 476px);
}

.production__accordion::-webkit-scrollbar {
  display: none;
}

.production__accordions:first-child {
  width: 60%;
}

.production__accordions:last-child {
  width: 40%;
}

@media (max-width: 1300px) {
  .production__row {
    flex-direction: column;
  }
}
</style>
