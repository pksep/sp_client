<template>
  <div class="modal-loader-component">
    <div class="loader-component">
      <YLoader class="loader" />
    </div>
  </div>
</template>

<script setup lang="ts"></script>

<style scoped>
.modal-loader-component {
  height: 100%;
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}

.loader-component {
  padding-top: 19px;
  width: 185px;
  height: 185px;
  background-color: var(--primary-hover-light-color);
  position: absolute;
  z-index: 1;
  border-radius: 15px;
}
</style>
