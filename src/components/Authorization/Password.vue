<template>
  <div class="authorization__inputs" :data-testid="props.dataTestid">
    <div
      class="authorization__password-wrapper"
      data-testid="Password-Inputs-Wrapper"
    >
      <label
        class="authorization__label"
        data-testid="Password-Inputs-Title"
        for="password"
        >Пароль</label
      >
      <YIcon
        v-if="state.typePassword === 'text'"
        data-testid="Password-Inputs-OpenEye"
        name="eye"
        tabindex="0"
        @click="changeType"
        @keyup.enter="changeType"
      />
      <YIcon
        v-if="state.typePassword === 'password'"
        data-testid="Password-Inputs-CloseEye"
        name="eye-off"
        tabindex="0"
        @click="changeType"
        @keyup.enter="changeType"
      />
    </div>
    <YInput
      id="password"
      v-model="password"
      autocomplete="off"
      class="authorization__input"
      data-testid="Password-Inputs-Input"
      name="password"
      placeholder="Введите пароль"
      :type="state.typePassword"
      @focusout="onInputChange"
      @keyup.enter="onInputChange"
    />
  </div>
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import type { IDataTestIdProp } from './interfaces/interfaces';

const props = withDefaults(defineProps<IDataTestIdProp>(), {
  dataTestid: 'Password'
});

const emits = defineEmits(['blur']);

const password = defineModel();

const state = reactive({
  typePassword: 'password'
});

const changeType = (): string =>
  (state.typePassword = state.typePassword !== 'text' ? 'text' : 'password');

const onInputChange = (): void => {
  emits('blur');
};
</script>

<style scoped>
.authorization__inputs {
  display: grid;
  gap: 4px;
}

fieldset.input-yui-kit.authorization__input {
  &::before {
    border-radius: 12px;
    border-color: #66666659;
  }
  height: auto;
}

fieldset.input-yui-kit :deep(input.input-yui-kit__input) {
  padding-top: 18px;
  padding-bottom: 18px;
  padding-left: 15px;
  width: calc(100% + 5px);
  font-size: 16px;
  border-radius: 12px;
  &::placeholder {
    color: var(--text-light-color);
  }
}

.authorization__password-wrapper {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #666666;
  & svg.icon-yui-kit {
    color: var(--text-neutral-color);
    cursor: pointer;
    margin-right: 3px;
  }
}

.authorization__label {
  color: var(--text-neutral-color);
}

@media (max-width: 768px) {
  fieldset.input-yui-kit :deep(input.input-yui-kit__input) {
    width: 100%;
    padding: 15px;
  }

  .authorization__password-wrapper {
    justify-content: space-between;
  }
}
</style>
