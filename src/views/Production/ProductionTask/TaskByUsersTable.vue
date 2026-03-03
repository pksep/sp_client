<template>
  <YTable data-testid="TaskByUsersTable-Table">
    <template #colspan>
      <col style="width: 28px" />
      <col style="width: 190px" />
      <col style="width: 225px" />
      <col style="width: 180px" />
      <col style="width: 149px" />
    </template>
    <template #head>
      <YHeadTableRow data-testid="TaskByUsersTable-Headr-TableRow">
        <YTableTh data-testid="TaskByUsersTable-TableHeader-Popover" />
        <YTableTh data-testid="TaskByUsersTable-TableHeader-TableNumber">
          Табельный номер
        </YTableTh>
        <YTableTh data-testid="TaskByUsersTable-TableHeader-UserName"
          >ФИО</YTableTh
        >
        <YTableTh data-testid="TaskByUsersTable-TableHeader-PositionLength">
          Кол-во позиций
        </YTableTh>
        <YTableTh data-testid="TaskByUsersTable-TableHeader-RequiredTime">
          Необходимое время на ПЗ ч/мин
        </YTableTh>
      </YHeadTableRow>
    </template>
    <template #body>
      <YTableRow
        v-for="(user, inx) of props.userPositions"
        :key="inx"
        :data-testid="`TaskByUsersTable-Row${user.id}`"
      >
        <YTableTd
          data-testid="TaskByUsersTable-Popover"
          @click.stop="toggleShipmentPopover(user.id, $event)"
        >
          <div class="center_block">
            <YPopover
              tooltip="Смотреть пз"
              :data-testid="`${props.dataTestid}-TableRow${user.id}-Popover-wrapper-Popover`"
              :is-show="stateShipmentPopover.popoverOpen[user.id]"
              :options="[
                {
                  value: 'Смотреть ПЗ',
                  function: () => {
                    handleOpenTask(props.productionTaskId, user.id);
                  }
                }
              ]"
              @click.stop="toggleShipmentPopover(user.id, $event)"
              @close="closeShipmentPopover(user.id)"
            />
          </div>
        </YTableTd>
        <YTableTd data-testid="TaskByUsersTable-TableNumber">
          {{ user.tabel }}
        </YTableTd>
        <YTableTd class="center" data-testid="TaskByUsersTable-UserName">
          {{ user.login }}
        </YTableTd>
        <YTableTd class="center" data-testid="TaskByUsersTable-PositionLength">
          {{ user.positionLength }}
        </YTableTd>
        <YTableTd class="center" data-testid="TaskByUsersTable-RequiredTime">{{
          getTimeFromMinute(user.requiredTime)
        }}</YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import usePopover from '@/extensions/popover/use-popover';
import { openInNewTab } from '@pksep/zod-shared';
import { getTimeFromMinute } from '@/utils/time';
import { useRouter } from 'vue-router';

const {
  closePopover: closeShipmentPopover,
  state: stateShipmentPopover,
  togglePopover: toggleShipmentPopover
} = usePopover();

const router = useRouter();

const props = defineProps({
  userPositions: {
    type: Array,
    default: () => []
  },
  productionTaskId: {
    type: Number
  }
});

const handleOpenTask = (
  taskId: number | string = 'null',
  userId: number | string = 'null'
): void => {
  taskId = String(taskId);
  userId = String(userId);

  const route = router.resolve({
    name: 'task-by-user',
    params: {
      taskId,
      userId
    }
  });
  openInNewTab(route.fullPath);
};
</script>

<style scoped>
.table-th {
  line-height: 18px !important;
  height: 66px;
  padding-inline: 20px !important;
}
</style>
