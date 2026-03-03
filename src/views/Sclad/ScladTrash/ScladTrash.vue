<template>
  <div data-testid="ScladTrash-Div-Container">
    <h3 data-testid="ScladTrash-Heading-Title">Склад отходов</h3>
    <div data-testid="ScladTrash-Div-DatePicterContainer">
      <div class="block header_block" data-testid="ScladTrash-Div-HeaderBlock">
        <YCalendar data-testid="ScladTrash-DatePicterRange" is-range />
      </div>
    </div>

    <div data-testid="ScladTrash-Div-TableContainer">
      <div class="scroll-table" data-testid="ScladTrash-Div-ScrollTable">
        <table data-testid="ScladTrash-Table">
          <thead data-testid="ScladTrash-ScladTrashTable-Thead">
            <tr data-testid="ScladTrashScladTrashTableTheadRow1">
              <th
                colspan="3"
                data-testid="ScladTrash-ScladTrashTableTheadRow1Col1"
              ></th>
              <th
                colspan="2"
                data-testid="ScladTrash-ScladTrashTableTheadRow1Col2"
              >
                Приход за период
              </th>
              <th
                colspan="2"
                data-testid="ScladTrash-ScladTrashTableTheadRow1Col3"
              >
                Планируемый приход от плана
              </th>
              <th
                colspan="2"
                data-testid="ScladTrash-ScladTrashTableTheadRow1Col4"
              ></th>
            </tr>
            <tr data-testid="ScladTrashScladTrashTableTheadRow2">
              <th data-testid="ScladTrash-ScladTrashTableTheadRow2Col1">
                Материал
              </th>
              <th data-testid="ScladTrash-ScladTrashTableTheadRow2Col2">ЕИ</th>
              <th data-testid="ScladTrash-ScladTrashTableTheadRow2Col3">
                Остатки на дату
              </th>
              <th data-testid="ScladTrash-ScladTrashTableTheadRow2Col4">
                Заготовительные операции
              </th>
              <th data-testid="ScladTrash-ScladTrashTableTheadRow2Col5">
                Производство
              </th>
              <th data-testid="ScladTrash-ScladTrashTableTheadRow2Col6">
                Заготовительные операции
              </th>
              <th data-testid="ScladTrash-ScladTrashTableTheadRow2Col7">
                Производство
              </th>
              <th data-testid="ScladTrash-ScladTrashTableTheadRow2Col8">
                Реализация отходов
              </th>
              <th data-testid="ScladTrash-ScladTrashTableTheadRow2Col9">
                Остатки на дату
              </th>
            </tr>
          </thead>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';

onMounted(async () => {});
</script>

<style scoped></style>
