<template>
  <figure
    class="authorization__block__figure"
    :class="`authorization__block__figure--${variant}`"
    :data-testid="props.dataTestId"
  >
    <picture :data-testid="`${props.dataTestid}-Picture`">
      <img
        v-if="variant === 'session'"
        alt="логотип sep-erp"
        class="authorization__block__figure__logo"
        loading="lazy"
        src="@/assets/icons/LogotypeWhite.png"
        :data-testid="`${props.dataTestid}-Image`"
      />
      <img
        v-else
        alt="логотип sep-erp"
        class="authorization__block__figure__logo"
        loading="lazy"
        src="@/assets/icons/Logotype.png"
        :data-testid="`${props.dataTestid}-Image`"
      />
      <SantaHat />
    </picture>
  </figure>
</template>

<script setup lang="ts">
import SantaHat from '@/UI/Holidays/SantaHat.vue';
import { IAuthorizationFigureProps } from '@/components/Authorization/interfaces/interfaces';

const props = defineProps<IAuthorizationFigureProps>();
</script>

<style scoped>
.authorization__block__figure {
  position: relative;
  margin: 0;

  & .authorization__block__figure__logo {
    width: 60px;
    height: 60px;
  }
}
</style>
