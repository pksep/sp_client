<template>
  <AssemblyTemplate :type="AssemblyTableTypeEnum.assembly" />
</template>

<script setup lang="ts">
import AssemblyTemplate from './AssemblyTemplate.vue';
import { AssemblyTableTypeEnum } from './interfaces/interfaces';
</script>
