<template>
  <CreatorRack
    data-testid="EditRack"
    :title="$tt('views.racks.editTitle')"
    :type="ActionsEnum.update"
  />
</template>

<script lang="ts" setup>
import CreatorRack from './CreatorRack.vue';
import { ActionsEnum } from '@/layouts/enums/enums';
</script>
