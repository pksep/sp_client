<template>
  <BasePage>
    <template #title> Настройки </template>

    <template #default>
      <div class="settings-block" data-testid="SettingsPage">
        <router-link
          data-testid="SettingsPage-Link-Emploee"
          :to="{ name: 'employee' }"
        >
          <Card class="setting-card" data-testid="SettingsPage-Card-Staff">
            <template #default>{{ $tt('settings.staff') }}</template>
          </Card>
        </router-link>

        <router-link
          data-testid="SettingsPage-Link-Cycles"
          :to="{ name: 'cycles' }"
        >
          <Card class="setting-card" data-testid="SettingsPage-Card-Cycles">
            <template #default>Циклы</template>
          </Card>
        </router-link>

        <router-link
          data-testid="SettingsPage-Link-TestCycles"
          :to="{ name: 'test-cycles' }"
        >
          <Card class="setting-card" data-testid="SettingsPage-Card-TestCycles">
            <template #default>Тестовые циклы</template>
          </Card>
        </router-link>

        <router-link
          data-testid="SettingsPage-Link-Operations"
          :to="{ name: 'operations' }"
        >
          <Card class="setting-card" data-testid="SettingsPage-Card-Operations">
            <template #default>Действия</template>
          </Card>
        </router-link>

        <router-link
          data-testid="SettingsPage-Link-ManualModeEditor"
          :to="{ name: 'manual-mode-configurations' }"
        >
          <Card
            class="setting-card"
            data-testid="SettingsPage-Card-ManualModeEditor"
          >
            <template #default>Конструктор ручного режима</template>
          </Card>
        </router-link>

        <router-link
          data-testid="SettingsPage-Link-Calibration"
          :to="{ name: 'calibration' }"
        >
          <Card
            class="setting-card"
            data-testid="SettingsPage-Card-Calibration"
          >
            <template #default>Калибровка</template>
          </Card>
        </router-link>

        <router-link
          data-testid="SettingsPage-Link-ControlValve"
          :to="{ name: 'control-valve' }"
        >
          <Card
            class="setting-card"
            data-testid="SettingsPage-Card-ControlValve"
          >
            <template #default>Регулировочный клапан</template>
          </Card>
        </router-link>

        <router-link
          data-testid="SettingsPage-Link-StopButton"
          :to="{ name: 'stop-button' }"
        >
          <Card class="setting-card">Аварийный Стоп</Card>
        </router-link>

        <router-link data-testid="SettingsPage-Link-Plc" :to="{ name: 'plc' }">
          <Card class="setting-card" data-testid="SettingsPage-Card-Plc">
            <template #default>ПЛК</template>
          </Card>
        </router-link>

        <router-link
          data-testid="SettingsPage-Link-PlcInputs"
          :to="{ name: 'plc-inputs' }"
        >
          <Card class="setting-card" data-testid="SettingsPage-Card-PlcInputs">
            <template #default>Входы ПЛК</template>
          </Card>
        </router-link>

        <router-link
          data-testid="SettingsPage-Link-PlcOutputs"
          :to="{ name: 'sensors' }"
        >
          <Card class="setting-card" data-testid="SettingsPage-Card-PlcOutputs">
            <template #default>Выходы ПЛК</template>
          </Card>
        </router-link>

        <router-link
          data-testid="SettingsPage-Link-Variables"
          :to="{ name: 'variables' }"
        >
          <Card class="setting-card" data-testid="SettingsPage-Card-Variables">
            <template #default>Переменные</template>
          </Card>
        </router-link>

        <router-link
          data-testid="SettingsPage-Link-InputsOutputs"
          :to="{ name: 'inputs-outputs' }"
        >
          <Card
            class="setting-card"
            data-testid="SettingsPage-Card-InputsOutputs"
          >
            <template #default>Входы/Выходы</template>
          </Card>
        </router-link>

        <router-link
          data-testid="SettingsPage-Link-Schedules"
          :to="{ name: 'schedules' }"
        >
          <Card class="setting-card" data-testid="SettingsPage-Card-Schedules">
            <template #default>Графики</template>
          </Card>
        </router-link>
        <router-link data-testid="SettingsPage-Link-SystemMessages" :to="{ name: 'system-messages' }">
          <Card class="setting-card">Системные сообщения</Card>
        </router-link>

        <router-link
          data-testid="SettingsPage-Link-ActionHistory"
          :to="{ name: 'action-history' }"
        >
          <Card
            class="setting-card"
            data-testid="SettingsPage-Card-ActionHistory"
          >
            <template #default>История действий</template>
          </Card>
        </router-link>

        <router-link
          data-testid="SettingsPage-Link-Backups"
          :to="{ name: 'savebasedata' }"
        >
          <Card class="setting-card" data-testid="SettingsPage-Card-Backups">
            <template #default>Резервные копии</template>
          </Card>
        </router-link>
      </div>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { onMounted, reactive } from 'vue';
import { Card } from '@pksep/yui';
import BasePage from '@/components/BasePage/BasePage.vue';

const state = reactive({
  blackTheme: false,
  loader: true
});

onMounted(() => {
  state.loader = false;
});
</script>

<style scoped>
.settings-block {
  display: flex;
  flex-wrap: wrap;
  gap: 15px 20px;
  padding-right: 70px;
}
.settings-block > * {
  flex: 1 1 19%;
  max-width: calc(20% - (20px * 4 / 5));
  min-width: 250px;
}
.setting-card {
  --font-size: 16px;
  width: 100%;
  margin: 0;
  min-height: 110px;
  text-align: center;
}
</style>
