<template>
  <div data-testid="CurrentTaskTable-Container">
    <table data-testid="CurrentTaskTable-Table">
      <thead data-testid="CurrentTaskTable-TableHead">
        <tr data-testid="CurrentTaskTable-TableHead-TitleRow">
          <th colspan="6" data-testid="CurrentTaskTable-TableHead-Title">
            Действующие производственные задания
          </th>
        </tr>
        <tr data-testid="CurrentTaskTable-TableHead-HeadersRow">
          <th data-testid="CurrentTaskTable-TableHead-Number">№</th>
          <th data-testid="CurrentTaskTable-TableHead-Date">Дата</th>
          <th data-testid="CurrentTaskTable-TableHead-Order">
            ПЗ на сборку/МО
          </th>
          <th data-testid="CurrentTaskTable-TableHead-Time">
            Общее время на выполнение ПЗ, мин/часы
          </th>
          <th data-testid="CurrentTaskTable-TableHead-Completion">
            Общий % выполнения ПЗ
          </th>
          <th data-testid="CurrentTaskTable-TableHead-CompletionDate">
            Дата выполнения
          </th>
        </tr>
      </thead>
    </table>
  </div>
</template>
