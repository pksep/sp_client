<template>
  <CreatorRack
    data-testid="CreateRack"
    :title="$tt('views.racks.createTitle')"
    :type="ActionsEnum.create"
  />
</template>

<script lang="ts" setup>
import CreatorRack from './CreatorRack.vue';
import { ActionsEnum } from '@/layouts/enums/enums';
</script>
