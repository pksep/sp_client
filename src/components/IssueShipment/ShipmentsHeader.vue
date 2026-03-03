<template>
  <div class="shipments_header_component" :data-testid="props.dataTestid">
    <div
      class="shipments_header_component__content"
      :data-testid="`${props.dataTestid}-Content`"
    >
      <div
        class="shipments_header_component__content__info"
        :data-testid="`${props.dataTestid}-Content-Info`"
      >
        <div :data-testid="`${props.dataTestid}-ContentInfo-Wrapper`">
          <span
            class="shipments_header_component__content__info__title"
            :data-testid="`${props.dataTestid}-ContentInfo-Title`"
            >Количество:</span
          >
          <span :data-testid="`${props.dataTestid}-ContentInfo-Count`">{{
            state.getOneShipments.kol
          }}</span>
        </div>
        <div :data-testid="`${props.dataTestid}-StatusOrder`">
          <span
            class="shipments_header_component__content__info__title"
            :data-testid="`${props.dataTestid}-StatusOrder-Title`"
          >
            Статус заказа:</span
          >
          <YBadges
            v-if="!!state.getOneShipments.status"
            class="badge"
            disabled
            readonly
            :data-testid="`${props.dataTestid}-StatusOrder-Badges`"
            :text="state.getOneShipments.status"
            :type="
              {
                Удалено: 'pink',
                Отгружено: 'green',
                Заказано: 'orange',
                Просрочено: 'red'
              }[state.getOneShipments.status]
            "
          />
        </div>
      </div>

      <div
        class="divider"
        :data-testid="`${props.dataTestid}-Badges-Divider`"
      />

      <div
        class="shipments_header_component__content__additional"
        :data-testid="`${props.dataTestid}-Content-Additional`"
      >
        <div :data-testid="`${props.dataTestid}-ContentAdditional-Wrapper`">
          <span
            class="shipments_header_component__content__additional__title"
            :data-testid="`${props.dataTestid}-ContentAdditional-Title`"
            >Дата заказа:</span
          >
          <span :data-testid="`${props.dataTestid}-OneShipments-Date`">{{
            getLocalDate(state.getOneShipments?.date_order)
          }}</span>
        </div>
        <div :data-testid="`${props.dataTestid}-DateShipments-Wrapper`">
          <span
            class="shipments_header_component__content__additional__title"
            :data-testid="`${props.dataTestid}-DateShipments-Title`"
            >Дата плановой отгрузки:</span
          >
          <span :data-testid="`${props.dataTestid}-DateShipments-Date`">{{
            getLocalDate(state.getOneShipments?.date_shipments)
          }}</span>
        </div>
        <div :data-testid="`${props.dataTestid}-DateByUrgency-Wrapper`">
          <span
            class="shipments_header_component__content__additional__title"
            :data-testid="`${props.dataTestid}-DateByUrgency-Title`"
            >Дата по срочности:</span
          >
          <span :data-testid="`${props.dataTestid}-DateByUrgency-Date`">{{
            getLocalDate(state.getOneShipments?.date_by_urgency)
          }}</span>
        </div>
        <div :data-testid="`${props.dataTestid}-DateShipments-Wrapper`">
          <span
            class="shipments_header_component__content__additional__title"
            :data-testid="`${props.dataTestid}-DateShipments-DateComplits`"
            >Дата фактической отгрузки:</span
          >
          <span
            style="width: 100px; display: inline-block"
            :data-testid="`${props.dataTestid}-DateShipments-Date`"
          >
            {{
              state.getOneShipments.sh_complits?.[0]?.date_shipments_fakt &&
              state.getOneShipments.status === 'Отгружено'
                ? getLocalDate(
                    state.getOneShipments.sh_complits[0].date_shipments_fakt
                  )
                : '-'
            }}</span
          >
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { computed, onMounted, reactive, watch } from 'vue';
import { useProductStore } from '@/stores/product';
import { useShipmentStore } from '@/stores/shipments';
import { useCompanyStore } from '@/stores/company';

import type { IShipmentsHeaderProps } from './interfaces/interfaces';
import { getLocalDate } from '@/utils/date/date-to-locale';

const props = withDefaults(defineProps<IShipmentsHeaderProps>(), {
  dataTestid: 'ShipmentsHeader'
});

const shipmentsStore = useShipmentStore();
const productStore = useProductStore();
const companyStore = useCompanyStore();
const state = reactive({
  select_product: null,
  is_not_product: false,
  buyer: null,

  productModalKey: random(1, 999),
  parametrs_product: null,
  getOneShipments: computed(() => shipmentsStore.getOneShipments),
  allBuyer: computed(() => companyStore.allCompanies)
});
watch(
  () => state.getOneShipments,
  async () => {
    if (state.getOneShipments) {
      await initFetch();
    }
  }
);

const initFetch = async () => {
  if (state.getOneShipments?.productId) {
    const res = await productStore.getAllProductByIdLight(
      state.getOneShipments?.productId
    );
    state.is_not_product = false;
    state.select_product = res;
  } else state.is_not_product = true;

  if (state.getOneShipments?.buyer?.id)
    state.buyer = state.getOneShipments.buyer.id;
};

onMounted(async () => {
  await initFetch();
});
</script>

<style scoped>
.shipments_header_component {
  & .shipments_header_component__content {
    border-radius: 5px;
    background-color: var(--background-light-color);
    padding: 20px;

    & .shipments_header_component__content__info {
      display: flex;
      gap: 30px;

      & > div {
        display: flex;
        gap: 10px;

        & span {
          font-weight: 700;
          font-size: 16px;
          line-height: 19.36px;

          &.shipments_header_component__content__info__title {
            color: var(--primary-color);
          }
        }
      }
    }

    & .divider {
      width: 100%;
      height: 1px;
      background-color: var(--border-color);
      margin: 15px 0 20px;
    }

    & .shipments_header_component__content__additional {
      display: flex;
      gap: 20px;
      flex-wrap: wrap;

      & span {
        color: #181818;
        font-weight: 400;
        font-size: 16px;
        line-height: 19.36px;

        &.shipments_header_component__content__additional__title {
          color: var(--text-neutral-color);
          margin-right: 10px;
        }
      }
    }
  }
}
</style>
