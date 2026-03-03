<template>
  <BasePage
    class="main-container-sclad"
    data-testid="Sclad-mainContainer-mainContainer"
  >
    <template #title> {{ $tt('leftMenu.warehouse') }} </template>
    <div class="main-container-sclad__content">
      <div class="main-container-sclad__content__group">
        <h3>Дефицит</h3>
        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'deficitProduction', true)"
          class="main-container-sclad__link"
          data-testid="Sclad-deficitProduction-deficitProduction"
          :to="{ name: 'deficitizd' }"
        >
          {{ $tt('sclad.deficit') }}
        </router-link>

        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'deficitCbed', true)"
          class="main-container-sclad__link"
          data-testid="Sclad-deficitCbed-deficitCbed"
          style="padding-inline: 40px"
          :to="{ name: 'deficitcbed' }"
        >
          {{ $tt('sclad.assemblies') }}
        </router-link>

        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'deficitDetal', true)"
          class="main-container-sclad__link"
          data-testid="Sclad-deficitDetal-deficitDetal"
          :to="{ name: 'deficitdetal' }"
        >
          {{ $tt('sclad.partsDeficit') }}
        </router-link>

        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'deficitMaterial', true)"
          class="main-container-sclad__link"
          data-testid="Sclad-deficitMaterial-deficitMaterial"
          :to="{ name: 'deficitmaterial' }"
        >
          {{ $tt('sclad.materialdeficit') }}
        </router-link>

        <router-link
          v-if="
            false &&
            hasRoleAcess('sclad', 'read', 'materialDeficitOnPlanMO', true)
          "
          class="main-container-sclad__link"
          data-testid="Sclad-materialDeficitOnPlanMO"
          style="padding-inline: 0"
          :to="{ name: 'defmatplan' }"
        >
          {{ $tt('sclad.shortageOnPlan') }}
        </router-link>

        <router-link
          v-if="
            false &&
            hasRoleAcess('sclad', 'read', 'materialDeficitOnPlanAssembly', true)
          "
          class="main-container-sclad__link"
          data-testid="Sclad-materialDeficitOnPlanAssembly"
          :to="{ name: 'defmatplanass' }"
        >
          {{ $tt('sclad.deficitPerPlan') }}
        </router-link>
      </div>

      <div class="main-container-sclad__content__group">
        <h3>Заказ и приход</h3>

        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'orderingSuppliers', true)"
          class="main-container-sclad__link"
          data-testid="Sclad-orderingSuppliers"
          :to="{ name: 'ordersuppliers' }"
        >
          {{ $tt('sclad.suppliers') }}
        </router-link>

        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'orderedWay', true)"
          class="main-container-sclad__link"
          data-testid="Sclad-orderedWay"
          :to="{ name: 'ordertoway' }"
        >
          {{ $tt('sclad.transit') }}
        </router-link>

        <router-link
          v-if="
            hasRoleAcess(
              'sclad',
              'read',
              'receiptsWarehouseForSuppliersAndProduction',
              true
            )
          "
          class="main-container-sclad__link"
          data-testid="Sclad-receiptsWarehouseForSuppliersAndProduction"
          style="padding-inline: 20px"
          :to="{ name: 'comingsclad' }"
        >
          {{ $tt('sclad.warehouse') }}
        </router-link>
      </div>

      <div class="main-container-sclad__content__group">
        <h3>Металлообработка</h3>

        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'sheetCutting', true)"
          class="main-container-sclad__link"
          data-testid="Sclad-sheetCutting"
          :to="{ name: 'cuttinglist' }"
        >
          {{ $tt('sclad.sheetCutting') }}
        </router-link>

        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'stockOrderMetalworking', true)"
          class="main-container-sclad__link"
          data-testid="Sclad-stockOrderMetalworking"
          :to="{ name: 'metalloworkingsclad' }"
        >
          {{ $tt('sclad.metalworking') }}
        </router-link>

        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'metalworkingPackage', true)"
          class="main-container-sclad__link"
          data-testid="Sclad-metalworkingPackage"
          :to="{ name: 'complectmetall' }"
        >
          {{ $tt('sclad.assemblyMetalworking') }}
        </router-link>

        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'circleProfileCutting', true)"
          data-testid="Sclad-circleProfileCutting"
          :to="{ name: 'cuttingcircle' }"
        >
          {{ $tt('sclad.profileCutting') }}
        </router-link>
      </div>

      <div class="main-container-sclad__content__group">
        <h3>Сборка</h3>

        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'completionCbedPlan', true)"
          class="main-container-sclad__link"
          data-testid="Sclad-completionCbedPlan"
          style="padding-inline: 0"
          :to="{ name: 'completcbed' }"
        >
          {{ $tt('sclad.kittingPerPlan') }}
        </router-link>

        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'completeSets', true)"
          class="main-container-sclad__link"
          data-testid="Sclad-completeSets"
          :to="{
            name: 'complect-kit',
            params: {
              assembly_id: 0,
              childId: 'null',
              childType: 'null'
            }
          }"
        >
          {{ $tt('sclad.sets') }}
        </router-link>

        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'completionProductPlan', true)"
          class="main-container-sclad__link"
          data-testid="Sclad-completionProductPlan"
          style="padding-inline: 40px"
          :to="{ name: 'complectizd' }"
        >
          {{ $tt('sclad.kittingToPlan') }}
        </router-link>

        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'stockOrderAssembly', true)"
          class="main-container-sclad__link"
          data-testid="Sclad-stockOrderAssembly"
          :to="{ name: 'assemblysclad' }"
        >
          {{ $tt('sclad.stockOrder') }}
        </router-link>
      </div>

      <div class="main-container-sclad__content__group">
        <h3>Остатки</h3>

        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'residualsMaterial', true)"
          class="main-container-sclad__link"
          data-testid="Sclad-residualsMaterial"
          style="padding-inline: 50px; display: none"
          :to="{ name: 'ostatolmat' }"
        >
          {{ $tt('sclad.balancesInStock') }}
        </router-link>

        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'residuals', true)"
          class="main-container-sclad__link"
          data-testid="Sclad-residuals-residuals"
          :to="{ name: 'ostatokprod' }"
        >
          {{ $tt('sclad.balances') }}
        </router-link>
      </div>

      <div class="main-container-sclad__content__group">
        <h3>Аналитика</h3>

        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'warehouseConsumption', true)"
          data-testid="Sclad-warehouseConsumption"
          :to="{ name: 'consumptionsclad' }"
        >
          {{ $tt('sclad.consumptionFromWarehouse') }}
        </router-link>
      </div>

      <div class="main-container-sclad__content__group">
        <h3>Задачи на отгрузку</h3>

        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'shippingTasks', true)"
          class="main-container-sclad__link"
          data-testid="Sclad-shippingTasks"
          :to="{ name: 'issuetopull' }"
        >
          {{ $tt('sclad.shipmentTasks') }}
        </router-link>

        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'ordersShipped', true)"
          class="main-container-sclad__link"
          data-testid="Sclad-ordersShipped"
          :to="{ name: 'ordercomplit' }"
        >
          {{ $tt('sclad.shipped') }}
        </router-link>
      </div>

      <div class="main-container-sclad__content__group">
        <h3>Остальное</h3>

        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'revision', true)"
          class="main-container-sclad__link"
          data-testid="Sclad-revision-revision"
          :to="{
            name: 'revision',
            params: {
              entityType: 'null',
              entityId: 'null'
            }
          }"
        >
          {{ $tt('sclad.revision') }}
        </router-link>

        <router-link
          v-if="false && hasRoleAcess('sclad', 'read', 'wasteStorage', true)"
          class="main-container-sclad__link"
          data-testid="Sclad-wasteStorage"
          :to="{ name: 'scladtrash' }"
        >
          {{ $tt('sclad.wasteWarehouse') }}
        </router-link>

        <router-link
          v-if="false && hasRoleAcess('sclad', 'read', 'relocation', true)"
          class="main-container-sclad__link"
          data-testid="Sclad-relocation"
          :to="{ name: 'movingorder' }"
        >
          {{ $tt('sclad.office') }}
        </router-link>

        <router-link
          class="main-container-sclad__link"
          data-testid="Sclad-onlineBoardLink"
          :to="{ name: 'sclad-online-board' }"
        >
          {{ $tt('sclad.onlineBoard') }}
        </router-link>

        <router-link
          class="main-container-sclad__link"
          data-testid="Sclad-onlineBoardLink"
          :to="{ name: 'sclad-board-production' }"
        >
          {{ $tt('sclad.onlineBoardProduction') }}
        </router-link>

        <router-link
          v-if="hasRoleAcess('sclad', 'read', 'movement', true)"
          class="main-container-sclad__link"
          data-testid="Sclad-movement-movement"
          :to="{ name: 'movement-object' }"
        >
          {{ $tt('sclad.movement') }}
        </router-link>

        <router-link
          class="main-container-sclad__link"
          data-testid="Sclad-racks"
          :to="{ name: 'racks' }"
        >
          {{ $tt('sclad.racks') }}
        </router-link>
      </div>
    </div>
  </BasePage>
</template>
<script setup lang="ts">
import { computed } from 'vue';
import { useAuthStore } from '@/stores/auth';
import BasePage from '@/components/BasePage/BasePage.vue';

const authStore = useAuthStore();
const hasRoleAcess = computed(() => authStore.hasRoleAccess);
</script>
<style scoped>
.main-container-sclad__content {
  display: flex;
  align-content: start;
  flex-wrap: wrap;
  flex-direction: column;
  gap: 15px;
  height: calc(100vh - 200px);

  & .main-container-sclad__content__group {
    padding: 15px;
    border-radius: 5px;
    background-color: var(--white);
    width: 280px;

    & > h3 {
      font-weight: 700;
      font-size: 16px;
      line-height: 100%;
      margin: 0 0 15px;
      color: var(--primary-color);
    }

    & > a {
      width: 250px;
      height: 75px;
      display: flex;
      align-items: center;
      text-align: center;
      justify-content: center;
      margin-bottom: 10px;
      background-color: var(--background-light-color);
      border-radius: 15px;
      padding: 25px;
      font-size: 14px;
      color: var(--text-color) !important;

      &:hover {
        border: 1px solid var(--primary-color);
      }

      &:last-child {
        margin-bottom: 0;
      }
    }
  }
}
</style>
