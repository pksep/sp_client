<template>
  <BasePage class="manual-builder" data-testid="ManualModeEditorPage">
    <template #title>
      Конструктор ручного режима - {{ selectedConfigurationName }}
    </template>

    <template #default>
      <div class="manual-builder__layout">
        <main class="manual-builder__center">
          <ManualModeBlockDashboard
            :key="`manual-mode-editor-${selectedConfigurationFilterValue}`"
            v-model:alarm-enabled="state.alarmEnabled"
            v-model:alarm-sound-enabled="state.alarmSoundEnabled"
            v-model:alarm-time="state.alarmTime"
            v-model:is-hydraulic="state.isHydraulic"
            v-model:is-support-enabled="state.isSupportEnabled"
            v-model:layout="dashboardLayout"
            v-model:lower-limit-force="state.lowerLimitForce"
            v-model:lower-limit-pressure="state.lowerLimitPressure"
            v-model:max-force="maxForceModel"
            v-model:max-pressure="maxPressureModel"
            v-model:max-pressure-support="state.maxPressureSupport"
            v-model:min-pressure-support="state.minPressureSupport"
            v-model:timer-enabled="state.timerEnabled"
            v-model:timer-sound-enabled="state.timerSoundEnabled"
            v-model:timer-time="state.timerTime"
            v-model:tolerance-value="state.toleranceValue"
            v-model:upper-limit-force="state.upperLimitForce"
            v-model:upper-limit-pressure="state.upperLimitPressure"
            editable
            show-canvas-background
            :block-controls="blockControlsMap"
            :block-titles="blockTitleMap"
            :control-style-map="controlStyleMap"
            :excluded-widget-ids="excludedWidgetIds"
            :hidden-widget-options="hiddenWidgetOptions"
            :save-disabled="isSaving"
            :save-visible="hasUnsavedChanges"
            :selected-control-id="selectedControlId"
            :selected-widget-id="selectedWidgetId"
            :state="state"
            :variable-units="variableUnitMap"
            :workspace-columns="editorWorkspaceColumns"
            @create-custom-block="handleCreateCustomBlock"
            @delete-control="handleDashboardDeleteControl"
            @delete-widget="handleDeleteWidget"
            @down="handleDown"
            @duplicate-widget="handleDuplicateWidget"
            @hide-widget="handleHideWidget"
            @layout-user-change="handleLayoutUserChange"
            @restore-hidden-widget="restoreHiddenWidget"
            @save="saveLayout"
            @select-control="handleDashboardSelectControl"
            @select-widget="selectWidget"
            @stop="handleStop"
            @up="handleUp"
            @update-block-controls="handleUpdateBlockControls"
          />
        </main>

        <aside class="manual-builder__right">
          <template v-if="selectedDraft && selectedWidgetId">
            <YAccordion
              :key="`block-${selectedWidgetId}-${inspectorAccordionVersion}`"
              class="manual-builder__panel manual-builder__inspector-panel manual-builder__accordion-panel manual-builder__block-panel"
            >
              <template #summary>
                <div class="manual-builder__panel-head">
                  <div>
                    <div class="manual-builder__panel-title">
                      Кастомный блок
                    </div>
                  </div>
                </div>
              </template>

              <div
                class="manual-builder__panel-body manual-builder__panel-scroll"
              >
                <div class="manual-builder__field">
                  <div class="manual-builder__label">Название</div>
                  <YInput
                    v-model="selectedDraft.name"
                    class="minor"
                    placeholder="Название блока"
                  />
                </div>

                <div class="manual-builder__field">
                  <div class="manual-builder__label">Описание</div>
                  <YTextarea
                    v-model="selectedDraftDescriptionModel"
                    class="manual-builder__textarea"
                    placeholder="Описание блока"
                    type="minor"
                  />
                </div>
              </div>
            </YAccordion>

            <section
              v-if="!isSelectedProtectedSystemWidget"
              class="manual-builder__panel manual-builder__inspector-panel manual-builder__elements-panel"
            >
              <div class="manual-builder__panel-head">
                <div>
                  <div class="manual-builder__panel-title">
                    Порядок внутри блока
                  </div>
                </div>
              </div>

              <div class="manual-builder__panel-body">
                <draggable
                  class="manual-builder__palette"
                  item-key="key"
                  :clone="clonePaletteControl"
                  :group="controlPaletteDragGroup"
                  :list="controlPaletteItems"
                  :sort="false"
                >
                  <template #item="{ element: item }">
                    <button
                      class="manual-builder__palette-item"
                      type="button"
                      @click="addControl(item)"
                    >
                      <YIcon height="16" name="move" width="16" />
                      <span>{{ item.label }}</span>
                    </button>
                  </template>
                </draggable>

                <div class="manual-builder__panel-scroll">
                  <draggable
                    v-model="selectedControlsModel"
                    class="manual-builder__control-list"
                    handle=".manual-builder__drag"
                    item-key="id"
                  >
                    <template #item="{ element: control }">
                      <div
                        class="manual-builder__compact-row manual-builder__control-row"
                        role="button"
                        tabindex="0"
                        :class="{
                          'manual-builder__compact-row--active':
                            selectedControlId === control.id,
                          'manual-builder__control-row--active':
                            selectedControlId === control.id
                        }"
                        @click="selectControl(control.id)"
                        @keydown.enter="selectControl(control.id)"
                      >
                        <span class="manual-builder__drag">
                          <YIcon height="16" name="move" width="16" />
                        </span>
                        <span class="manual-builder__control-text">
                          <strong>{{
                            control.label || controlTypeLabels[control.type]
                          }}</strong>
                          <small>{{ getControlSubtitle(control) }}</small>
                        </span>
                        <span
                          aria-label="Ширина элемента"
                          class="manual-builder__span-toggle"
                          @click.stop
                        >
                          <YButton
                            class="manual-builder__span-button"
                            :class="{
                              'manual-builder__span-button--active':
                                isControlSpanSelected(control, 1)
                            }"
                            :size="SizesEnum.small"
                            :type="
                              isControlSpanSelected(control, 1)
                                ? ButtonTypeEnum.secondary
                                : ButtonTypeEnum.ghost
                            "
                            @click.stop="setControlSpan(control, 1)"
                          >
                            1
                          </YButton>
                          <YButton
                            class="manual-builder__span-button"
                            :class="{
                              'manual-builder__span-button--active':
                                isControlSpanSelected(control, 2)
                            }"
                            :size="SizesEnum.small"
                            :type="
                              isControlSpanSelected(control, 2)
                                ? ButtonTypeEnum.secondary
                                : ButtonTypeEnum.ghost
                            "
                            @click.stop="setControlSpan(control, 2)"
                          >
                            2
                          </YButton>
                        </span>
                        <span
                          class="manual-builder__icon-button"
                          title="Удалить элемент"
                          @click.stop="removeControl(control.id)"
                        >
                          <YIcon height="20" name="delete-small" width="20" />
                        </span>
                      </div>
                    </template>
                  </draggable>

                  <div
                    v-if="selectedControlsModel.length === 0"
                    class="manual-builder__empty"
                  >
                    Добавьте элемент блока
                  </div>
                </div>
              </div>
            </section>

            <section
              :key="`settings-${selectedWidgetId}-${selectedControlId}-${inspectorAccordionVersion}`"
              class="manual-builder__panel manual-builder__inspector-panel manual-builder__settings-panel"
            >
              <div class="manual-builder__panel-head">
                <div>
                  <div class="manual-builder__panel-title">
                    Настройки элемента
                  </div>
                  <div class="manual-builder__panel-note">
                    {{
                      selectedControl
                        ? controlTypeLabels[selectedControl.type]
                        : 'Элемент не выбран'
                    }}
                  </div>
                </div>
              </div>

              <template v-if="selectedControl">
                <div
                  class="manual-builder__panel-body manual-builder__panel-scroll manual-builder__settings-scroll"
                >
                  <div class="manual-builder__field">
                    <div class="manual-builder__label">
                      {{
                        selectedControl.type === 'heading'
                          ? 'Текст заголовка'
                          : 'Название элемента'
                      }}
                    </div>
                    <YInput
                      v-model="selectedControl.label"
                      class="minor"
                      :placeholder="
                        selectedControl.type === 'heading'
                          ? 'Заголовок'
                          : 'Название'
                      "
                    />
                  </div>

                  <template v-if="selectedControl.type === 'heading'" />

                  <template v-else-if="selectedControl.type === 'numberInput'">
                    <div class="manual-builder__field">
                      <div
                        v-if="!selectedControl.systemBinding"
                        class="manual-builder__label manual-builder__variable-label"
                      >
                        <span>Переменная</span>
                        <label
                          class="manual-builder__check manual-builder__unit-check"
                        >
                          <YCheckbox
                            v-model="selectedControl.showUnit"
                            size="small"
                          />
                          <span>Показать ЕИ</span>
                        </label>
                      </div>
                      <YBaseFilter
                        v-if="!selectedControl.systemBinding"
                        class="manual-builder__filter"
                        default-option="Не выбрано"
                        is-search
                        :model-value="String(selectedControl.variableId || '')"
                        :options="variableOptions"
                        @update:model-value="
                          value =>
                            setControlNumberField(
                              selectedControl,
                              'variableId',
                              value
                            )
                        "
                      />
                    </div>

                    <div class="manual-builder__grid-fields">
                      <div
                        v-if="!selectedControl.systemBinding"
                        class="manual-builder__field"
                      >
                        <div class="manual-builder__label">По умолчанию</div>
                        <OperationValueInput
                          v-model="selectedControl.defaultValue"
                          class="manual-builder__number-input"
                          data-testid="ManualModeEditor-Default"
                          optional
                          :min="-Infinity"
                          @clear="selectedControl.defaultValue = undefined"
                        />
                      </div>
                      <div class="manual-builder__field">
                        <div class="manual-builder__label">Мин</div>
                        <OperationValueInput
                          v-model="selectedControl.min"
                          class="manual-builder__number-input"
                          data-testid="ManualModeEditor-Min"
                          optional
                          :min="-Infinity"
                          @clear="selectedControl.min = undefined"
                        />
                      </div>
                      <div class="manual-builder__field">
                        <div class="manual-builder__label">Макс</div>
                        <OperationValueInput
                          v-model="selectedControl.max"
                          class="manual-builder__number-input"
                          data-testid="ManualModeEditor-Max"
                          optional
                          :min="-Infinity"
                          @clear="selectedControl.max = undefined"
                        />
                      </div>
                    </div>
                  </template>

                  <template v-else-if="selectedControl.type === 'watchValue'">
                    <div
                      v-if="!selectedControl.systemBinding"
                      class="manual-builder__field"
                    >
                      <div
                        class="manual-builder__label manual-builder__variable-label"
                      >
                        <span>Переменная</span>
                        <label
                          class="manual-builder__check manual-builder__unit-check"
                        >
                          <YCheckbox
                            v-model="selectedControl.showUnit"
                            size="small"
                          />
                          <span>Показать ЕИ</span>
                        </label>
                      </div>
                      <YBaseFilter
                        class="manual-builder__filter"
                        default-option="Не выбрано"
                        is-search
                        :model-value="String(selectedControl.variableId || '')"
                        :options="readableVariableOptions"
                        @update:model-value="
                          value =>
                            setControlNumberField(
                              selectedControl,
                              'variableId',
                              value
                            )
                        "
                      />
                    </div>
                    <div
                      v-if="!selectedControl.systemBinding"
                      class="manual-builder__field"
                    >
                      <div class="manual-builder__label">По умолчанию</div>
                      <YInputNumber
                        class="minor manual-builder__number-input"
                        size="small"
                        :model-value="selectedControl.defaultValue ?? 0"
                        @update:model-value="
                          value =>
                            setValueControlDefaultValue(selectedControl, value)
                        "
                      />
                    </div>
                  </template>

                  <template
                    v-else-if="selectedControl.type === 'booleanIndicator'"
                  >
                    <div
                      v-if="!selectedControl.systemBinding"
                      class="manual-builder__field"
                    >
                      <div class="manual-builder__label">Переменная</div>
                      <YBaseFilter
                        class="manual-builder__filter"
                        default-option="Не выбрано"
                        is-search
                        :model-value="String(selectedControl.variableId || '')"
                        :options="readableVariableOptions"
                        @update:model-value="
                          value =>
                            setControlNumberField(
                              selectedControl,
                              'variableId',
                              value
                            )
                        "
                      />
                    </div>

                    <div class="manual-builder__field">
                      <div class="manual-builder__label">Текст</div>
                      <YInput
                        v-model="selectedControl.text"
                        class="minor"
                        placeholder="Опционально"
                      />
                    </div>

                    <label class="manual-builder__check">
                      <YCheckbox
                        v-model="selectedControl.defaultValue"
                        size="small"
                      />
                      <span>Включен по умолчанию</span>
                    </label>
                  </template>

                  <template v-else-if="selectedControl.type === 'button'">
                    <div
                      v-if="!selectedControl.systemBinding"
                      class="manual-builder__field"
                    >
                      <div class="manual-builder__label">Действие кнопки</div>
                      <YBaseFilter
                        class="manual-builder__filter"
                        default-option="Цикл"
                        title="Действие кнопки"
                        :model-value="selectedControl.mode || 'cycle'"
                        :options="buttonModeOptions"
                        @update:model-value="
                          value => setButtonMode(selectedControl, value)
                        "
                      />
                    </div>

                    <div
                      v-if="
                        !selectedControl.systemBinding &&
                        (selectedControl.mode ?? 'cycle') === 'cycle'
                      "
                      class="manual-builder__field"
                    >
                      <div class="manual-builder__label">Цикл</div>
                      <YBaseFilter
                        class="manual-builder__filter"
                        default-option="Не выбрано"
                        title="Цикл"
                        is-search
                        :model-value="String(selectedControl.cycleId || '')"
                        :options="cycleOptions"
                        @update:model-value="
                          value =>
                            setControlNumberField(
                              selectedControl,
                              'cycleId',
                              value
                            )
                        "
                      />
                    </div>

                    <div
                      v-else-if="
                        !selectedControl.systemBinding &&
                        selectedControl.mode === 'operation'
                      "
                      class="manual-builder__field"
                    >
                      <div class="manual-builder__label">Действие</div>
                      <YBaseFilter
                        class="manual-builder__filter"
                        default-option="Не выбрано"
                        title="Действие"
                        is-search
                        :model-value="String(selectedControl.operationId || '')"
                        :options="operationOptions"
                        @update:model-value="
                          value =>
                            setControlNumberField(
                              selectedControl,
                              'operationId',
                              value
                            )
                        "
                      />
                    </div>

                    <template
                      v-else-if="
                        !selectedControl.systemBinding &&
                        selectedControl.mode === 'writeVariable'
                      "
                    >
                      <div class="manual-builder__field">
                        <div class="manual-builder__label">
                          Переменная записи
                        </div>
                        <YBaseFilter
                          ref="writeVariableFilterRef"
                          class="manual-builder__filter"
                          default-option="Не выбрано"
                          title="Переменная записи"
                          is-search
                          :model-value="
                            String(selectedControl.variableId || '')
                          "
                          :options="variableOptions"
                          @unmount-open="handleWriteVariableFilterOpen"
                          @update:model-value="
                            value =>
                              setControlNumberField(
                                selectedControl,
                                'variableId',
                                value
                              )
                          "
                        />
                      </div>
                      <div class="manual-builder__field">
                        <div class="manual-builder__label">Значение записи</div>
                        <YInputNumber
                          class="minor manual-builder__number-input"
                          input-message=""
                          :model-value="selectedControl.value ?? 0"
                          :size="SizesEnum.small"
                          @update:model-value="
                            value => setButtonWriteValue(selectedControl, value)
                          "
                        />
                      </div>
                      <label class="manual-builder__check">
                        <YCheckbox
                          size="small"
                          :model-value="isButtonDelayEnabled(selectedControl)"
                          @update:model-value="
                            value =>
                              setButtonDelayEnabled(
                                selectedControl,
                                Boolean(value)
                              )
                          "
                        />
                        <span>Задержка</span>
                      </label>
                      <template v-if="isButtonDelayEnabled(selectedControl)">
                        <div class="manual-builder__grid-fields">
                          <div class="manual-builder__field">
                            <div class="manual-builder__label">
                              Задержка ДО, с
                            </div>
                            <YInputNumber
                              class="minor manual-builder__number-input"
                              input-message=""
                              :min="0"
                              :model-value="selectedControl.delayBefore ?? 0"
                              :size="SizesEnum.small"
                              @update:model-value="
                                value =>
                                  setButtonDelayField(
                                    selectedControl,
                                    'delayBefore',
                                    value
                                  )
                              "
                            />
                          </div>
                          <div class="manual-builder__field">
                            <div class="manual-builder__label">
                              Задержка ПОСЛЕ, с
                            </div>
                            <YInputNumber
                              class="minor manual-builder__number-input"
                              input-message=""
                              :min="0"
                              :model-value="selectedControl.delayAfter ?? 0"
                              :size="SizesEnum.small"
                              @update:model-value="
                                value =>
                                  setButtonDelayField(
                                    selectedControl,
                                    'delayAfter',
                                    value
                                  )
                              "
                            />
                          </div>
                        </div>
                        <div
                          v-if="(selectedControl.delayAfter ?? 0) > 0"
                          class="manual-builder__field"
                        >
                          <div class="manual-builder__label">
                            Установить после загрузки
                          </div>
                          <YInputNumber
                            class="minor manual-builder__number-input"
                            input-message=""
                            :model-value="selectedControl.valueAfterDelay ?? 0"
                            :size="SizesEnum.small"
                            @update:model-value="
                              value =>
                                setButtonDelayValueAfter(selectedControl, value)
                            "
                          />
                        </div>
                      </template>
                    </template>

                    <div class="manual-builder__color-fields">
                      <div
                        class="manual-builder__field manual-builder__color-field"
                      >
                        <div class="manual-builder__label">Фон</div>
                        <div class="manual-builder__color-control">
                          <label
                            class="manual-builder__color-preview"
                            :style="{
                              backgroundColor: getButtonColor(
                                selectedControl,
                                'color',
                                defaultButtonColor
                              )
                            }"
                          >
                            <input
                              aria-label="Выбрать цвет фона"
                              type="color"
                              :value="
                                getButtonColor(
                                  selectedControl,
                                  'color',
                                  defaultButtonColor
                                )
                              "
                              @input="
                                event =>
                                  handleButtonColorInput(
                                    selectedControl,
                                    'color',
                                    event
                                  )
                              "
                            />
                          </label>
                          <YInput
                            v-model="selectedControl.color"
                            class="minor manual-builder__color-input"
                            placeholder="#2563eb"
                          />
                        </div>
                        <div class="manual-builder__color-presets">
                          <button
                            v-for="color in buttonBackgroundPalette"
                            :key="`bg-${color}`"
                            class="manual-builder__color-swatch"
                            type="button"
                            :class="{
                              'manual-builder__color-swatch--active':
                                getButtonColor(
                                  selectedControl,
                                  'color',
                                  defaultButtonColor
                                ) === color
                            }"
                            :style="{ backgroundColor: color }"
                            @click="
                              setButtonColor(selectedControl, 'color', color)
                            "
                          />
                        </div>
                      </div>
                      <div
                        class="manual-builder__field manual-builder__color-field"
                      >
                        <div class="manual-builder__label">Текст</div>
                        <div class="manual-builder__color-control">
                          <label
                            class="manual-builder__color-preview"
                            :style="{
                              backgroundColor: getButtonColor(
                                selectedControl,
                                'textColor',
                                defaultButtonTextColor
                              )
                            }"
                          >
                            <input
                              aria-label="Выбрать цвет текста"
                              type="color"
                              :value="
                                getButtonColor(
                                  selectedControl,
                                  'textColor',
                                  defaultButtonTextColor
                                )
                              "
                              @input="
                                event =>
                                  handleButtonColorInput(
                                    selectedControl,
                                    'textColor',
                                    event
                                  )
                              "
                            />
                          </label>
                          <YInput
                            v-model="selectedControl.textColor"
                            class="minor manual-builder__color-input"
                            placeholder="#ffffff"
                          />
                        </div>
                        <div class="manual-builder__color-presets">
                          <button
                            v-for="color in buttonTextPalette"
                            :key="`text-${color}`"
                            class="manual-builder__color-swatch"
                            type="button"
                            :class="{
                              'manual-builder__color-swatch--active':
                                getButtonColor(
                                  selectedControl,
                                  'textColor',
                                  defaultButtonTextColor
                                ) === color
                            }"
                            :style="{ backgroundColor: color }"
                            @click="
                              setButtonColor(
                                selectedControl,
                                'textColor',
                                color
                              )
                            "
                          />
                        </div>
                      </div>
                    </div>

                    <ControlVariablePicker
                      v-if="
                        !selectedControl.systemBinding &&
                        selectedControl.mode !== 'writeVariable'
                      "
                      :controls="numberInputControls"
                      :target="selectedControl"
                      @toggle="toggleControlVariable"
                    />
                  </template>

                  <template v-else-if="selectedControl.type === 'toggle'">
                    <div
                      v-if="!selectedControl.systemBinding"
                      class="manual-builder__field"
                      data-testid="ManualModeEditor-ToggleMode"
                    >
                      <div class="manual-builder__label">Режим</div>
                      <YBaseFilter
                        class="manual-builder__filter"
                        default-option="Два цикла"
                        :model-value="selectedControl.mode || 'twoCycles'"
                        :options="toggleModeOptions"
                        @update:model-value="
                          value => setToggleMode(selectedControl, value)
                        "
                      />
                    </div>

                    <template
                      v-if="
                        !selectedControl.systemBinding &&
                        selectedControl.mode === 'twoCycles'
                      "
                    >
                      <div class="manual-builder__grid-fields">
                        <div class="manual-builder__field">
                          <div class="manual-builder__label">Цикл Вкл</div>
                          <YBaseFilter
                            class="manual-builder__filter"
                            default-option="Не выбрано"
                            is-search
                            :model-value="
                              String(selectedControl.onCycleId || '')
                            "
                            :options="cycleOptions"
                            @update:model-value="
                              value =>
                                setControlNumberField(
                                  selectedControl,
                                  'onCycleId',
                                  value
                                )
                            "
                          />
                        </div>
                        <div class="manual-builder__field">
                          <div class="manual-builder__label">Цикл Выкл</div>
                          <YBaseFilter
                            class="manual-builder__filter"
                            default-option="Не выбрано"
                            is-search
                            :model-value="
                              String(selectedControl.offCycleId || '')
                            "
                            :options="cycleOptions"
                            @update:model-value="
                              value =>
                                setControlNumberField(
                                  selectedControl,
                                  'offCycleId',
                                  value
                                )
                            "
                          />
                        </div>
                      </div>
                    </template>

                    <template
                      v-else-if="
                        !selectedControl.systemBinding &&
                        selectedControl.mode === 'operation'
                      "
                    >
                      <div
                        v-for="binding in toggleOperationFields"
                        :key="binding.field"
                        class="manual-builder__field"
                        :data-testid="`ManualModeEditor-Toggle-${binding.field}`"
                      >
                        <div class="manual-builder__label">
                          {{ binding.label }}
                        </div>
                        <YBaseFilter
                          class="manual-builder__filter"
                          default-option="Не выбрано"
                          title=""
                          is-search
                          :model-value="
                            String(selectedControl[binding.field] || '')
                          "
                          :options="operationOptions"
                          @update:model-value="
                            value =>
                              setControlNumberField(
                                selectedControl,
                                binding.field,
                                value
                              )
                          "
                        />
                      </div>
                    </template>

                    <template
                      v-else-if="
                        !selectedControl.systemBinding &&
                        selectedControl.mode === 'singleCycle'
                      "
                    >
                      <div class="manual-builder__field">
                        <div class="manual-builder__label">Цикл</div>
                        <YBaseFilter
                          class="manual-builder__filter"
                          default-option="Не выбрано"
                          is-search
                          :model-value="String(selectedControl.cycleId || '')"
                          :options="cycleOptions"
                          @update:model-value="
                            value =>
                              setControlNumberField(
                                selectedControl,
                                'cycleId',
                                value
                              )
                          "
                        />
                      </div>
                    </template>

                    <template v-else-if="!selectedControl.systemBinding">
                      <div class="manual-builder__field">
                        <div class="manual-builder__label">
                          Переменная записи
                        </div>
                        <YBaseFilter
                          ref="writeVariableFilterRef"
                          class="manual-builder__filter"
                          default-option="Не выбрано"
                          is-search
                          :model-value="
                            String(selectedControl.variableId || '')
                          "
                          :options="variableOptions"
                          @unmount-open="handleWriteVariableFilterOpen"
                          @update:model-value="
                            value =>
                              setControlNumberField(
                                selectedControl,
                                'variableId',
                                value
                              )
                          "
                        />
                      </div>
                      <div class="manual-builder__grid-fields">
                        <div class="manual-builder__field">
                          <div class="manual-builder__label">Вкл</div>
                          <YInputNumber
                            class="minor manual-builder__number-input"
                            size="small"
                            :model-value="selectedControl.onValue"
                            @update:model-value="
                              value =>
                                setToggleWriteValue(
                                  selectedControl,
                                  'onValue',
                                  value
                                )
                            "
                          />
                        </div>
                        <div class="manual-builder__field">
                          <div class="manual-builder__label">Выкл</div>
                          <YInputNumber
                            class="minor manual-builder__number-input"
                            size="small"
                            :model-value="selectedControl.offValue"
                            @update:model-value="
                              value =>
                                setToggleWriteValue(
                                  selectedControl,
                                  'offValue',
                                  value
                                )
                            "
                          />
                        </div>
                      </div>
                    </template>

                    <ControlVariablePicker
                      v-if="
                        !selectedControl.systemBinding &&
                        selectedControl.mode !== 'writeVariable'
                      "
                      :controls="numberInputControls"
                      :target="selectedControl"
                      @toggle="toggleControlVariable"
                    />

                    <label class="manual-builder__check">
                      <YCheckbox
                        v-model="selectedControl.defaultValue"
                        size="small"
                      />
                      <span>Включен по умолчанию</span>
                    </label>
                  </template>

                  <div
                    class="manual-builder__field manual-builder__style-field"
                  >
                    <div class="manual-builder__label">Стиль</div>
                    <div class="manual-builder__style-row">
                      <YButton
                        class="manual-builder__style-trigger"
                        :size="SizesEnum.small"
                        :type="ButtonTypeEnum.secondary"
                        @click="openStyleBaseModal"
                      >
                        Выбрать стиль:
                        {{ getControlStyleName(selectedControl.styleId) }}
                        <template #right-icon>
                          <YIcon height="16" name="chevron-down" width="16" />
                        </template>
                      </YButton>
                      <YButton
                        v-if="selectedControl.styleId"
                        :size="SizesEnum.small"
                        :type="ButtonTypeEnum.ghost"
                        @click="setControlStyleId(selectedControl, '')"
                      >
                        Сбросить
                      </YButton>
                    </div>
                  </div>
                </div>
              </template>

              <div
                v-else
                class="manual-builder__panel-body manual-builder__panel-scroll"
              >
                <div class="manual-builder__empty">Выберите элемент блока</div>
              </div>
            </section>
          </template>

          <div v-else class="manual-builder__empty">
            Выберите или добавьте блок
          </div>
        </aside>
      </div>
    </template>
  </BasePage>

  <ModalRight
    v-if="styleBaseModal.show"
    class="manual-builder-style-modal"
    data-testid="ManualModeStyleBaseModal"
    :open="styleBaseModal.open"
    @unmount-close="closeStyleBaseModal"
  >
    <template #title>База стилей</template>

    <template #default>
      <div class="manual-builder-style-modal__main">
        <YTableNew
          class="manual-builder-style-modal__table"
          is-show-vertical-scroll
          @unmount-scroll="() => {}"
        >
          <template #head>
            <YHeadTableRowNew>
              <YTableTh
                class="manual-builder-style-modal__th manual-builder-style-modal__cell"
              >
                №
              </YTableTh>
              <YTableTh
                class="manual-builder-style-modal__th manual-builder-style-modal__cell"
              >
                Название
              </YTableTh>
            </YHeadTableRowNew>
          </template>

          <template #body>
            <YTableRowNew
              v-for="(row, index) in styleBaseRows"
              :key="row.key"
              class="manual-builder-style-modal__row"
              :class="{
                'manual-builder-style-modal__row_active':
                  styleBaseModal.selectedKey === row.key
              }"
              @click="selectStyleBaseRow(row)"
            >
              <YTableTd
                class="manual-builder-style-modal__td manual-builder-style-modal__cell"
              >
                {{ index + 1 }}
              </YTableTd>
              <YTableTd
                class="manual-builder-style-modal__td manual-builder-style-modal__cell"
              >
                {{ row.name }}
              </YTableTd>
            </YTableRowNew>
          </template>
        </YTableNew>
      </div>
    </template>

    <template #bottom>
      <div class="manual-builder-style-modal__bottom">
        <YButton :type="ButtonTypeEnum.outline" @click="closeStyleBaseModal">
          Отменить
        </YButton>
        <YButton
          v-if="styleBaseModal.selectedKey !== null"
          :type="ButtonTypeEnum.primary"
          @click="confirmStyleBaseSelection"
        >
          Выбрать
        </YButton>
        <YButton
          v-if="styleBaseModal.selectedKey === null"
          :type="ButtonTypeEnum.primary"
          @click="openStyleEditModal()"
        >
          <template #left-icon>
            <YIcon height="16" name="plus16" width="16" />
          </template>
          Создать
        </YButton>
        <YButton
          v-if="selectedStyleBaseUserStyle"
          :type="ButtonTypeEnum.secondary"
          @click="openSelectedStyleEditModal"
        >
          Редактировать
        </YButton>
      </div>
    </template>
  </ModalRight>

  <ModalRight
    v-if="styleEditModal.show"
    class="manual-builder-style-modal"
    data-testid="ManualModeStyleEditModal"
    :open="styleEditModal.open"
    @unmount-close="closeStyleEditModal"
  >
    <template #title>
      {{
        styleEditModal.styleId === null
          ? 'Создать стиль'
          : 'Редактировать стиль'
      }}
    </template>

    <template #default>
      <div class="manual-builder-style-modal__form">
        <div class="manual-builder-style-modal__field">
          <div class="manual-builder-style-modal__label">Название</div>
          <YInput
            v-model="styleEditModal.form.name"
            class="minor"
            placeholder="Название стиля"
          />
        </div>

        <div class="manual-builder-style-modal__field">
          <div class="manual-builder-style-modal__label">CSS</div>
          <YTextarea
            v-model="styleEditModal.form.css"
            class="manual-builder-style-modal__textarea"
            placeholder="background-color: #2563eb; color: #fff;"
            type="minor"
          />
        </div>
      </div>
    </template>

    <template #bottom>
      <div class="manual-builder-style-modal__bottom">
        <YButton :type="ButtonTypeEnum.outline" @click="closeStyleEditModal">
          Отменить
        </YButton>
        <YButton
          :disabled="styleEditModal.isSaving"
          :type="ButtonTypeEnum.primary"
          @click="saveStylePreset"
        >
          Сохранить
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import {
  type ComponentPublicInstance,
  computed,
  defineComponent,
  h,
  nextTick,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  watch
} from 'vue';
import draggable from 'vuedraggable';
import {
  Accordion as YAccordion,
  BaseFilter as YBaseFilter,
  Button as YButton,
  ButtonTypeEnum,
  Checkbox as YCheckbox,
  HeadTableRowNew as YHeadTableRowNew,
  Icon as YIcon,
  Input as YInput,
  InputNumber as YInputNumber,
  SizesEnum,
  TableNew as YTableNew,
  TableRowNew as YTableRowNew,
  TableTd as YTableTd,
  TableTh as YTableTh,
  Textarea as YTextarea,
  type OptionsObject
} from '@pksep/yui';
import BasePage from '@/components/BasePage/BasePage.vue';
import ModalRight from '@/UI/ModalRight.vue';
import ManualModeBlockDashboard from '@/views/Production/ManualMode/components/ManualModeBlockDashboard.vue';
import useCyclesApi from '@/api/cycles';
import useOperationsApi from '@/api/operations';
import useVariablesApi from '@/api/variables';
import OperationValueInput from './components/OperationValueInput.vue';
import { isDelayOperation } from '@/utils/operation';
import { useManualModeBlocksStore } from '@/stores/manual-mode-blocks';
import {
  DEFAULT_MANUAL_MODE_LAYOUT,
  MANUAL_MODE_GRID,
  REMOVED_MANUAL_MODE_WIDGET_IDS,
  createManualModeCustomLayoutId,
  getManualModeBlockLayoutId,
  getManualModeLayoutItemMeta,
  isManualModeWidgetId,
  normalizeManualModeLayoutItemBounds,
  normalizeSavedManualModeLayout,
  type ManualModeLayoutItem
} from '@/views/Production/ManualMode/manual-mode-layout';
import type { ICycle } from '@/stores/interfaces/cycle';
import type { IOperation } from '@/stores/interfaces/operation';
import {
  getVariableUnitLabel,
  type IVariable
} from '@/stores/interfaces/variable';
import type {
  ManualModeBlock,
  ManualModeBooleanIndicatorControl,
  ManualModeButtonMode,
  ManualModeButtonControl,
  ManualModeControl,
  ManualModeControlStyle,
  ManualModeControlType,
  ManualModeNumberInputControl,
  ManualModeSystemBinding,
  ManualModeToggleControl,
  ManualModeToggleMode,
  ManualModeWatchValueControl
} from '@/api/manual-mode-blocks';
import { showMessage } from '@/utils';
import { useRoute, useRouter } from 'vue-router';

defineOptions({ name: 'ManualModeEditorPage' });

type LayoutItem = ManualModeLayoutItem;
type InspectorSection = 'elements' | 'settings';

interface BlockDraft {
  name: string;
  description: string;
  controls: ManualModeControl[];
}

const HIDDEN_LAYOUT_ID_PATTERN =
  /\n?<!--manual-mode-hidden-layout-id:([^>]+)-->/;
const HIDDEN_LAYOUT_ID_REPLACE_PATTERN =
  /\n?<!--manual-mode-hidden-layout-id:[^>]+-->/g;
const DEFAULT_TOGGLE_REMOVED_REPLACE_PATTERN =
  /\n?<!--manual-mode-(?:hydraulic-)?default-toggle-removed-->/g;
const SUPPORT_WIDGET_ID = 'support';
const PROTECTED_SYSTEM_WIDGET_IDS = new Set(['alarm', 'timer']);
const LEGACY_TIME_WIDGET_IDS = new Set(['alarm', 'timer']);
const MANUAL_MODE_SYSTEM_BINDINGS: readonly ManualModeSystemBinding[] = [
  'support.enabled',
  'support.maxPressure',
  'support.minPressure',
  'settings.maxPressure',
  'settings.maxForce',
  'air.networkPressure',
  'air.pistonPressure',
  'air.rodPressure',
  'air.calculatedPressure',
  'air.setPressure',
  'air.quickSettings',
  'control.currentTime',
  'control.onlineStatus',
  'control.hydraulicPressure',
  'control.pressureChangeSpeed',
  'control.stop',
  'hydraulic.enabled',
  'bath.down',
  'bath.up',
  'rod.down',
  'rod.up',
  'alarm.time',
  'alarm.enabled',
  'alarm.soundEnabled',
  'timer.time',
  'timer.enabled',
  'timer.soundEnabled'
];

const decodeHiddenLayoutId = (value: string) => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

const getHiddenLayoutIdFromDescription = (description?: string | null) => {
  const match = description?.match(HIDDEN_LAYOUT_ID_PATTERN);
  const layoutId = match?.[1] ? decodeHiddenLayoutId(match[1]).trim() : '';

  return layoutId || null;
};

const stripHiddenLayoutIdMarker = (description?: string | null) =>
  (description ?? '').replace(HIDDEN_LAYOUT_ID_REPLACE_PATTERN, '').trim();

const stripDefaultToggleRemovedMarker = (description?: string | null) =>
  (description ?? '')
    .replace(DEFAULT_TOGGLE_REMOVED_REPLACE_PATTERN, '')
    .trim();

const stripDescriptionMarkers = (description?: string | null) =>
  stripDefaultToggleRemovedMarker(
    stripHiddenLayoutIdMarker(description)
  ).trim();

const appendHiddenLayoutIdMarker = (
  description: string | null | undefined,
  layoutId: string
) => {
  const cleanDescription = stripHiddenLayoutIdMarker(description);
  const marker = `<!--manual-mode-hidden-layout-id:${encodeURIComponent(
    layoutId
  )}-->`;

  return cleanDescription ? `${cleanDescription}\n${marker}` : marker;
};

const getEditorBlockLayoutId = (block: ManualModeBlock) =>
  getManualModeBlockLayoutId(block) ??
  getHiddenLayoutIdFromDescription(block.description) ??
  `saved-${block.id}`;

const isProtectedSystemWidget = (widgetId: string) =>
  PROTECTED_SYSTEM_WIDGET_IDS.has(widgetId);
const isLegacyTimeWidget = (widgetId: string) =>
  LEGACY_TIME_WIDGET_IDS.has(widgetId);
const isLegacyTimeSystemControl = (
  widgetId: string,
  control: ManualModeControl
) =>
  isLegacyTimeWidget(widgetId) &&
  Boolean(control.systemBinding?.startsWith(`${widgetId}.`));
const getEditableControls = (
  widgetId: string,
  controls: ManualModeControl[]
) =>
  isLegacyTimeWidget(widgetId)
    ? controls.filter(control => !isLegacyTimeSystemControl(widgetId, control))
    : controls;
const replaceEditableControls = (
  widgetId: string,
  currentControls: ManualModeControl[],
  nextControls: ManualModeControl[]
) =>
  isLegacyTimeWidget(widgetId)
    ? [
        ...currentControls.filter(control =>
          isLegacyTimeSystemControl(widgetId, control)
        ),
        ...nextControls.map(cloneControl)
      ]
    : nextControls.map(cloneControl);

const controlTypeLabels: Record<ManualModeControlType, string> = {
  numberInput: 'Числовое поле',
  watchValue: 'Показатель',
  booleanIndicator: 'Индикатор',
  button: 'Кнопка',
  toggle: 'Тумблер',
  heading: 'Заголовок'
};

const CONTROL_DRAG_GROUP_NAME = 'manual-mode-controls';
const controlPaletteDragGroup = {
  name: CONTROL_DRAG_GROUP_NAME,
  pull: 'clone',
  put: false
};

interface ControlPaletteItem {
  key: string;
  type: ManualModeControlType;
  label: string;
  span?: 1 | 2;
}

interface StyleBaseRow {
  key: string;
  name: string;
  isDefault: boolean;
  style?: ManualModeControlStyle;
}

const controlPaletteItems: ControlPaletteItem[] = [
  {
    key: 'numberInput',
    type: 'numberInput',
    label: controlTypeLabels.numberInput
  },
  {
    key: 'watchValue',
    type: 'watchValue',
    label: controlTypeLabels.watchValue
  },
  {
    key: 'booleanIndicator',
    type: 'booleanIndicator',
    label: controlTypeLabels.booleanIndicator
  },
  {
    key: 'button',
    type: 'button',
    label: controlTypeLabels.button
  },
  {
    key: 'heading',
    type: 'heading',
    label: controlTypeLabels.heading,
    span: 2
  },
  {
    key: 'toggle',
    type: 'toggle',
    label: controlTypeLabels.toggle,
    span: 2
  }
];

const toggleModeOptions: Array<{ key: ManualModeToggleMode; value: string }> = [
  { key: 'twoCycles', value: 'Два цикла' },
  { key: 'singleCycle', value: 'Один цикл' },
  { key: 'operation', value: 'Действие' },
  { key: 'writeVariable', value: 'Запись переменной' }
];

const toggleOperationFields: Array<{
  field: 'onOperationId' | 'offOperationId';
  label: string;
}> = [
  { field: 'onOperationId', label: 'Действие ВКЛ' },
  { field: 'offOperationId', label: 'Действие ВЫКЛ' }
];

const buttonModeOptions: Array<{ key: ManualModeButtonMode; value: string }> = [
  { key: 'cycle', value: 'Цикл' },
  { key: 'operation', value: 'Действие' },
  { key: 'writeVariable', value: 'Запись переменной' }
];

const defaultButtonColor = '#2563eb';
const defaultButtonTextColor = '#ffffff';
const buttonBackgroundPalette = [
  '#2563eb',
  '#0f766e',
  '#16a34a',
  '#f59e0b',
  '#dc2626',
  '#475569',
  '#111827'
];
const buttonTextPalette = [
  '#ffffff',
  '#111827',
  '#2563eb',
  '#0f766e',
  '#dc2626'
];

const ControlVariablePicker = defineComponent({
  name: 'ControlVariablePicker',
  props: {
    controls: {
      type: Array as () => ManualModeNumberInputControl[],
      required: true
    },
    target: {
      type: Object as () => ManualModeButtonControl | ManualModeToggleControl,
      required: true
    }
  },
  emits: ['toggle'],
  setup(props, { emit }) {
    return () =>
      h('div', { class: 'manual-builder__field' }, [
        h('div', { class: 'manual-builder__label' }, 'Передавать поля'),
        h(
          'div',
          { class: 'manual-builder__checks' },
          props.controls.length
            ? props.controls.map(control =>
                h('label', { class: 'manual-builder__check' }, [
                  h(YCheckbox, {
                    modelValue: (props.target.variableIds ?? []).includes(
                      control.variableId as number
                    ),
                    size: 'small',
                    onChange: () =>
                      emit('toggle', props.target, control.variableId as number)
                  }),
                  h('span', control.label)
                ])
              )
            : [
                h(
                  'span',
                  { class: 'manual-builder__hint' },
                  'Добавьте числовое поле, если команде нужны значения'
                )
              ]
        )
      ]);
  }
});

const blocksStore = useManualModeBlocksStore();
const route = useRoute();
const router = useRouter();
const variablesApi = useVariablesApi();
const cyclesApi = useCyclesApi();
const operationsApi = useOperationsApi();

const editorWorkspaceColumns = MANUAL_MODE_GRID.colNum * 2;
const isSaving = ref(false);
const savedEditorSnapshot = ref('');
const dashboardLayout = ref<LayoutItem[]>([]);
const editorConfigurationId = Number(route.params.configurationId);
const selectedConfigurationFilterValue = String(editorConfigurationId);
const selectedConfigurationName = computed<string>(
  () =>
    blocksStore.configurations.find(
      configuration => configuration.id === editorConfigurationId
    )?.name ?? ''
);
const selectedWidgetId = ref<string | null>(null);
const selectedControlId = ref<string | null>(null);
const delayExpandedIds = ref(new Set<string>());
const setDelayExpanded = (controlId: string, expanded: boolean) => {
  const nextIds = new Set(delayExpandedIds.value);

  if (expanded) nextIds.add(controlId);
  else nextIds.delete(controlId);

  delayExpandedIds.value = nextIds;
};
const preferredInspectorSection = ref<InspectorSection>('elements');
const inspectorAccordionVersion = ref(0);
const writeVariableFilterRef = ref<ComponentPublicInstance | null>(null);
let isWriteVariableFilterOpen = false;
let writeVariableFilterFrame: number | null = null;

const resetWriteVariableFilterPosition = () => {
  const root = writeVariableFilterRef.value?.$el;
  if (!(root instanceof HTMLElement)) return;

  const options = root.querySelector<HTMLElement>('.select-list-yui-kit__list');
  if (!options) return;

  ['left', 'right', 'top', 'width', 'max-height', 'margin'].forEach(property =>
    options.style.removeProperty(property)
  );
};

const positionWriteVariableFilter = () => {
  writeVariableFilterFrame = null;
  if (!isWriteVariableFilterOpen) return;

  const root = writeVariableFilterRef.value?.$el;
  if (!(root instanceof HTMLElement)) return;

  const trigger = root.querySelector<HTMLElement>(
    '.select-list-yui-kit__current'
  );
  const options = root.querySelector<HTMLElement>('.select-list-yui-kit__list');
  if (!trigger || !options) return;

  options.style.removeProperty('max-height');

  const viewportPadding = 12;
  const dropdownGap = 5;
  const triggerRect = trigger.getBoundingClientRect();
  const cssMaxHeight = Number.parseFloat(
    window.getComputedStyle(options).maxHeight
  );
  const preferredHeight = Math.min(
    options.scrollHeight,
    Number.isFinite(cssMaxHeight) ? cssMaxHeight : 390
  );
  const dropdownWidth = Math.min(
    Math.max(triggerRect.width, 334),
    window.innerWidth - viewportPadding * 2
  );
  const dropdownLeft = Math.min(
    Math.max(triggerRect.left, viewportPadding),
    window.innerWidth - dropdownWidth - viewportPadding
  );
  const spaceBelow = Math.max(
    window.innerHeight - triggerRect.bottom - viewportPadding - dropdownGap,
    0
  );
  const spaceAbove = Math.max(
    triggerRect.top - viewportPadding - dropdownGap,
    0
  );
  const shouldOpenUpward =
    spaceBelow < preferredHeight && spaceAbove > spaceBelow;
  const availableHeight = shouldOpenUpward ? spaceAbove : spaceBelow;
  const dropdownHeight = Math.min(preferredHeight, availableHeight);

  options.style.margin = '0';
  options.style.width = `${Math.floor(dropdownWidth)}px`;
  options.style.left = `${Math.floor(dropdownLeft)}px`;
  options.style.right = 'auto';
  options.style.maxHeight = `${Math.floor(dropdownHeight)}px`;
  options.style.top = `${Math.floor(
    shouldOpenUpward
      ? triggerRect.top - dropdownGap - dropdownHeight
      : triggerRect.bottom + dropdownGap
  )}px`;
};

const scheduleWriteVariableFilterPosition = () => {
  if (!isWriteVariableFilterOpen || writeVariableFilterFrame !== null) return;

  writeVariableFilterFrame = window.requestAnimationFrame(
    positionWriteVariableFilter
  );
};

const handleWriteVariableFilterOpen = (isOpen: boolean) => {
  isWriteVariableFilterOpen = isOpen;

  if (!isOpen) {
    if (writeVariableFilterFrame !== null) {
      window.cancelAnimationFrame(writeVariableFilterFrame);
      writeVariableFilterFrame = null;
    }
    resetWriteVariableFilterPosition();
    return;
  }

  void nextTick(scheduleWriteVariableFilterPosition);
};

const variables = ref<IVariable[]>([]);
const cycles = ref<ICycle[]>([]);
const operations = ref<IOperation[]>([]);
const blockDrafts = reactive<Record<string, BlockDraft>>({});
const hiddenBlockIds = ref<string[]>([]);
const lastLayoutByHiddenId = reactive(new Map<string, LayoutItem>());
const deletedBlockIds = reactive(new Set<number>());
const deletedLayoutIds = reactive(new Set<string>());
const blockIdByLayoutId = new Map<string, number>();
const UNDO_HISTORY_LIMIT = 10;
const undoHistory = ref<string[]>([]);
const lastUndoSnapshot = ref('');
const isUndoTrackingPaused = ref(false);
const isRestoringUndo = ref(false);
const styleBaseModal = reactive({
  show: false,
  open: false,
  selectedKey: null as string | null
});
const styleEditModal = reactive<{
  show: boolean;
  open: boolean;
  styleId: number | null;
  isSaving: boolean;
  form: {
    name: string;
    css: string;
  };
}>({
  show: false,
  open: false,
  styleId: null,
  isSaving: false,
  form: {
    name: '',
    css: ''
  }
});

const state = reactive({
  networkPressure: null as number | null,
  pistonPressure: 85 as number | null,
  rodPressure: 42 as number | null,
  calculatedPressure: 64 as number | null,
  setPressure: 72 as number | null,
  maxPressureSupport: 120,
  minPressureSupport: 20,
  isSupportEnabled: false,
  maxPressure: 200,
  maxForce: 50,
  toleranceValue: 5,
  upperLimitPressure: 210,
  upperLimitForce: 52,
  lowerLimitPressure: 10,
  lowerLimitForce: 5,
  isOnline: true,
  hydraulicPressure: 126,
  pressureChangeSpeed: 2.4,
  isHydraulic: false,
  alarmTime: new Date(),
  alarmEnabled: false,
  alarmSoundEnabled: true,
  timerTime: new Date(new Date().setHours(0, 0, 0, 0)),
  timerEnabled: false,
  timerSoundEnabled: true
});

const MAX_PRESSURE_TO_FORCE_RATIO = state.maxPressure / state.maxForce;

const roundManualValue = (value: number): number =>
  Number((Number.isFinite(value) ? value : 0).toFixed(3));

const updateMaxPressure = (value: number) => {
  const pressure = Number(value) || 0;
  state.maxPressure = pressure;
  state.maxForce = roundManualValue(pressure / MAX_PRESSURE_TO_FORCE_RATIO);
};

const updateMaxForce = (value: number) => {
  const force = Number(value) || 0;
  state.maxForce = force;
  state.maxPressure = roundManualValue(force * MAX_PRESSURE_TO_FORCE_RATIO);
};

const maxPressureModel = computed({
  get: () => state.maxPressure,
  set: updateMaxPressure
});

const maxForceModel = computed({
  get: () => state.maxForce,
  set: updateMaxForce
});

const getWidgetBaseLabel = (widgetId: string) =>
  getManualModeLayoutItemMeta(widgetId).label;

const getDraftTitle = (widgetId: string) =>
  blockDrafts[widgetId]?.name?.trim() || getWidgetBaseLabel(widgetId);

const variableOptions = computed(() => [
  { key: '', value: 'Не выбрано' },
  ...variables.value
    .filter(variable => !variable.readOnly)
    .map(variable => ({
      key: String(variable.id),
      value: variable.name
    }))
]);

const readableVariableOptions = computed(() => [
  { key: '', value: 'Не выбрано' },
  ...variables.value.map(variable => ({
    key: String(variable.id),
    value: variable.name
  }))
]);

const variableUnitMap = computed<Record<number, string>>(() =>
  variables.value.reduce<Record<number, string>>((units, variable) => {
    const unit = getVariableUnitLabel(variable.unit);
    if (unit) units[variable.id] = unit;
    return units;
  }, {})
);

const cycleOptions = computed(() => [
  { key: '', value: 'Не выбрано' },
  ...cycles.value.map(cycle => ({
    key: String(cycle.id),
    value: cycle.name
  }))
]);

const operationOptions = computed(() => [
  { key: '', value: 'Не выбрано' },
  ...operations.value
    .filter(operation => !isDelayOperation(operation))
    .map(operation => ({
      key: String(operation.id),
      value: operation.name
    }))
]);

const blockTitleMap = computed(() =>
  dashboardLayout.value.reduce<Record<string, string>>((titles, item) => {
    titles[item.i] = getDraftTitle(item.i);
    return titles;
  }, {})
);

const blockControlsMap = computed<Record<string, ManualModeControl[]>>(() =>
  Object.entries(blockDrafts).reduce<Record<string, ManualModeControl[]>>(
    (controlsByWidgetId, [widgetId, draft]) => {
      controlsByWidgetId[widgetId] = getEditableControls(
        widgetId,
        draft.controls
      );
      return controlsByWidgetId;
    },
    {}
  )
);

const controlStyles = computed(() => blocksStore.controlStyles);
const controlStyleMap = computed(() => blocksStore.controlStyleMap);
const styleBaseRows = computed<StyleBaseRow[]>(() => [
  {
    key: 'default',
    name: 'По умолчанию',
    isDefault: true
  },
  ...controlStyles.value.map(style => ({
    key: String(style.id),
    name: style.name,
    isDefault: false,
    style
  }))
]);
const selectedStyleBaseRow = computed(
  () =>
    styleBaseRows.value.find(row => row.key === styleBaseModal.selectedKey) ??
    null
);
const selectedStyleBaseUserStyle = computed(() =>
  styleBaseModal.selectedKey
    ? controlStyles.value.find(
        style => String(style.id) === styleBaseModal.selectedKey
      ) ?? null
    : null
);

const getControlStyleName = (styleId?: number) =>
  controlStyles.value.find(style => style.id === styleId)?.name ??
  'По умолчанию';

const activeLayoutIds = computed(
  () => new Set(dashboardLayout.value.map(item => item.i))
);

const hiddenWidgetOptions = computed<OptionsObject[]>(() =>
  hiddenBlockIds.value
    .filter(id => !activeLayoutIds.value.has(id))
    .map(id => ({
      key: id,
      value: getDraftTitle(id)
    }))
);

const excludedWidgetIds = computed(() =>
  Array.from(deletedLayoutIds).filter(id => !isProtectedSystemWidget(id))
);

const selectedDraft = computed(() =>
  selectedWidgetId.value ? blockDrafts[selectedWidgetId.value] : null
);

const selectedDraftDescriptionModel = computed({
  get: () => selectedDraft.value?.description ?? '',
  set: value => {
    if (!selectedDraft.value) return;

    selectedDraft.value.description = stripDescriptionMarkers(value);
  }
});

const selectedControlsModel = computed({
  get: () =>
    selectedDraft.value && selectedWidgetId.value
      ? getEditableControls(
          selectedWidgetId.value,
          selectedDraft.value.controls
        )
      : [],
  set: controls => {
    if (!selectedDraft.value || !selectedWidgetId.value) return;

    selectedDraft.value.controls = replaceEditableControls(
      selectedWidgetId.value,
      selectedDraft.value.controls,
      controls
    );
  }
});

const selectedControl = computed(() =>
  selectedControlsModel.value.find(
    control => control.id === selectedControlId.value
  )
);

const numberInputControls = computed(() =>
  selectedControlsModel.value.filter(
    (control): control is ManualModeNumberInputControl =>
      control.type === 'numberInput' &&
      !control.systemBinding &&
      control.variableId !== undefined
  )
);

const cloneControl = (control: ManualModeControl): ManualModeControl => ({
  ...control,
  ...('variableIds' in control
    ? { variableIds: [...(control.variableIds ?? [])] }
    : {})
});

const createControlId = (type: ManualModeControlType): string =>
  `${type}-${Date.now()}-${Math.random().toString(16).slice(2)}`;

const getFirstVariableId = () => variables.value[0]?.id ?? 0;
const getFirstCycleId = () => cycles.value[0]?.id ?? 0;
const getFirstOperationId = (): number =>
  operations.value.find(operation => !isDelayOperation(operation))?.id ?? 0;

const normalizeControlSpan = (span?: number): 1 | 2 | undefined =>
  span === 1 || span === 2 ? span : undefined;

const normalizeToggleSpan = (span?: number): 1 | 2 =>
  normalizeControlSpan(span) ?? 2;

const normalizeSystemBinding = (
  binding?: string
): ManualModeSystemBinding | undefined =>
  MANUAL_MODE_SYSTEM_BINDINGS.includes(binding as ManualModeSystemBinding)
    ? (binding as ManualModeSystemBinding)
    : undefined;

const createControl = (
  type: ManualModeControlType,
  options: { span?: 1 | 2 } = {}
): ManualModeControl => {
  const id = createControlId(type);

  if (type === 'numberInput') {
    return {
      id,
      type,
      label: 'Числовое поле',
      span: normalizeControlSpan(options.span) ?? 1,
      variableId: getFirstVariableId()
    };
  }

  if (type === 'watchValue') {
    return {
      id,
      type,
      label: 'Показатель',
      span: normalizeControlSpan(options.span) ?? 1,
      variableId: getFirstVariableId(),
      defaultValue: 0
    };
  }

  if (type === 'booleanIndicator') {
    return {
      id,
      type,
      label: 'Индикатор',
      span: normalizeControlSpan(options.span) ?? 1,
      variableId: getFirstVariableId(),
      defaultValue: false,
      text: ''
    };
  }

  if (type === 'button') {
    return {
      id,
      type,
      label: 'Запуск',
      mode: 'cycle',
      span: normalizeControlSpan(options.span) ?? 1,
      cycleId: getFirstCycleId(),
      variableIds: []
    };
  }

  if (type === 'heading') {
    return {
      id,
      type,
      label: 'Заголовок',
      span: normalizeControlSpan(options.span) ?? 2
    };
  }

  return {
    id,
    type,
    label: 'Тумблер',
    mode: 'twoCycles',
    span: normalizeToggleSpan(options.span),
    onCycleId: getFirstCycleId(),
    offCycleId: getFirstCycleId(),
    variableIds: [],
    defaultValue: false
  };
};

const createSystemSupportControls = (): ManualModeControl[] => [
  {
    id: 'support-enabled',
    type: 'toggle',
    label: 'Поддержание давления',
    mode: 'twoCycles',
    span: 2,
    systemBinding: 'support.enabled',
    variableIds: [],
    defaultValue: false
  },
  {
    id: 'support-max-heading',
    type: 'heading',
    label: 'Максимальное давление, усилие',
    span: 1
  },
  {
    id: 'support-min-heading',
    type: 'heading',
    label: 'Минимальное давление, усилие',
    span: 1
  },
  {
    id: 'support-max-pressure',
    type: 'numberInput',
    label: 'Максимальное давление, усилие',
    span: 1,
    systemBinding: 'support.maxPressure',
    defaultValue: state.maxPressureSupport,
    min: 0
  },
  {
    id: 'support-min-pressure',
    type: 'numberInput',
    label: 'Минимальное давление, усилие',
    span: 1,
    systemBinding: 'support.minPressure',
    defaultValue: state.minPressureSupport,
    min: 0
  }
];

const createSystemSettingsControls = (): ManualModeControl[] => [
  {
    id: 'settings-max-pressure-heading',
    type: 'heading',
    label: 'Значение максимального давления',
    span: 1
  },
  {
    id: 'settings-max-force-heading',
    type: 'heading',
    label: 'Значение максимального усилия в тоннах',
    span: 1
  },
  {
    id: 'settings-max-pressure',
    type: 'numberInput',
    label: 'Значение максимального давления',
    span: 1,
    systemBinding: 'settings.maxPressure',
    defaultValue: state.maxPressure,
    min: 0
  },
  {
    id: 'settings-max-force',
    type: 'numberInput',
    label: 'Значение максимального усилия в тоннах',
    span: 1,
    systemBinding: 'settings.maxForce',
    defaultValue: state.maxForce,
    min: 0
  }
];

const createSystemAirControls = (): ManualModeControl[] => [
  {
    id: 'air-network-heading',
    type: 'heading',
    label: 'Значение давления в сети',
    span: 2
  },
  {
    id: 'air-network-pressure',
    type: 'watchValue',
    label: 'Значение давления в сети',
    span: 2,
    systemBinding: 'air.networkPressure'
  },
  {
    id: 'air-regulator-heading',
    type: 'heading',
    label: 'Давление воздуха в рег.клапане',
    span: 2
  },
  {
    id: 'air-piston-heading',
    type: 'heading',
    label: 'факт. давление в поршн.полости',
    span: 1
  },
  {
    id: 'air-rod-heading',
    type: 'heading',
    label: 'факт. давление в штоковой полости',
    span: 1
  },
  {
    id: 'air-piston-pressure',
    type: 'watchValue',
    label: 'факт. давление в поршн.полости',
    span: 1,
    systemBinding: 'air.pistonPressure'
  },
  {
    id: 'air-rod-pressure',
    type: 'watchValue',
    label: 'факт. давление в штоковой полости',
    span: 1,
    systemBinding: 'air.rodPressure'
  },
  {
    id: 'air-calculated-heading',
    type: 'heading',
    label: 'расчетное значение',
    span: 1
  },
  {
    id: 'air-set-heading',
    type: 'heading',
    label: 'установленное значение',
    span: 1
  },
  {
    id: 'air-calculated-pressure',
    type: 'watchValue',
    label: 'расчетное значение',
    span: 1,
    systemBinding: 'air.calculatedPressure'
  },
  {
    id: 'air-set-pressure',
    type: 'watchValue',
    label: 'установленное значение',
    span: 1,
    systemBinding: 'air.setPressure'
  },
  {
    id: 'air-quick-settings',
    type: 'button',
    label: 'Меню быстрой настройки работы возд.кл.',
    span: 2,
    systemBinding: 'air.quickSettings',
    variableIds: []
  }
];

const createSystemControlControls = (): ManualModeControl[] => [
  {
    id: 'control-time-heading',
    type: 'heading',
    label: 'Реальное время',
    span: 2
  },
  {
    id: 'control-current-time',
    type: 'watchValue',
    label: 'Реальное время',
    span: 2,
    systemBinding: 'control.currentTime'
  },
  {
    id: 'control-online-status',
    type: 'watchValue',
    label: 'Статус связи',
    span: 2,
    systemBinding: 'control.onlineStatus'
  },
  {
    id: 'control-pressure-heading',
    type: 'heading',
    label: 'Текущее давление',
    span: 1
  },
  {
    id: 'control-speed-heading',
    type: 'heading',
    label: 'Текущая скорость изменения давления',
    span: 1
  },
  {
    id: 'control-hydraulic-pressure',
    type: 'watchValue',
    label: 'Текущее давление',
    span: 1,
    systemBinding: 'control.hydraulicPressure'
  },
  {
    id: 'control-pressure-speed',
    type: 'watchValue',
    label: 'Текущая скорость изменения давления',
    span: 1,
    systemBinding: 'control.pressureChangeSpeed'
  },
  {
    id: 'control-stop',
    type: 'button',
    label: 'АВАРИЯ',
    span: 2,
    systemBinding: 'control.stop',
    variableIds: []
  }
];

const createSystemHydraulicControls = (): ManualModeControl[] => [
  {
    id: 'hydraulic-enabled',
    type: 'toggle',
    label: 'Гидравлическая станция',
    mode: 'twoCycles',
    span: 2,
    systemBinding: 'hydraulic.enabled',
    variableIds: [],
    defaultValue: false
  }
];

const createSystemMoveControls = (
  widgetId: 'bath' | 'rod'
): ManualModeControl[] => {
  const downBinding: ManualModeSystemBinding =
    widgetId === 'bath' ? 'bath.down' : 'rod.down';
  const upBinding: ManualModeSystemBinding =
    widgetId === 'bath' ? 'bath.up' : 'rod.up';

  return [
    {
      id: `${widgetId}-down`,
      type: 'button',
      label: 'Вниз',
      span: 1,
      systemBinding: downBinding,
      variableIds: []
    },
    {
      id: `${widgetId}-up`,
      type: 'button',
      label: 'Вверх',
      span: 1,
      systemBinding: upBinding,
      variableIds: []
    }
  ];
};

const createDefaultSystemControls = (widgetId: string): ManualModeControl[] => {
  if (widgetId === SUPPORT_WIDGET_ID) return createSystemSupportControls();
  if (widgetId === 'settings') return createSystemSettingsControls();
  if (widgetId === 'air') return createSystemAirControls();
  if (widgetId === 'control') return createSystemControlControls();
  if (widgetId === 'hydraulic') return createSystemHydraulicControls();
  if (widgetId === 'bath' || widgetId === 'rod') {
    return createSystemMoveControls(widgetId);
  }

  return [];
};

const clonePaletteControl = (item: ControlPaletteItem): ManualModeControl =>
  createControl(item.type, { span: item.span });

const getVariableName = (variableId?: number) =>
  variables.value.find(variable => variable.id === variableId)?.name ??
  (variableId ? `Переменная ${variableId}` : 'Не выбрано');

const getCycleName = (cycleId?: number) =>
  cycles.value.find(cycle => cycle.id === cycleId)?.name ??
  (cycleId ? `Цикл ${cycleId}` : 'Не выбрано');

const getOperationName = (operationId?: number) =>
  operations.value.find(operation => operation.id === operationId)?.name ??
  (operationId ? `Действие ${operationId}` : 'Не выбрано');

const getControlSubtitle = (control: ManualModeControl): string => {
  if (control.type === 'heading') return 'Текстовый элемент';

  if (control.systemBinding) return 'Системный элемент блока';

  if (
    control.type === 'numberInput' ||
    control.type === 'watchValue' ||
    control.type === 'booleanIndicator'
  ) {
    return getVariableName(control.variableId);
  }

  if (control.type === 'button') {
    if (control.mode === 'operation')
      return getOperationName(control.operationId);
    if (control.mode === 'writeVariable')
      return `${getVariableName(control.variableId)} = ${control.value ?? 0}`;
    return getCycleName(control.cycleId);
  }

  if (control.mode === 'writeVariable')
    return getVariableName(control.variableId);
  if (control.mode === 'singleCycle') return getCycleName(control.cycleId);

  if (control.mode === 'operation') {
    return `${getOperationName(control.onOperationId)} / ${getOperationName(control.offOperationId)}`;
  }

  return `${getCycleName(control.onCycleId)} / ${getCycleName(control.offCycleId)}`;
};

const getDefaultBlockName = (widgetId: string) =>
  isManualModeWidgetId(widgetId) ? getWidgetBaseLabel(widgetId) : 'Новый блок';

const getDefaultBlockDescription = (widgetId: string) =>
  isManualModeWidgetId(widgetId) ? 'Системный блок ручного режима' : '';

const ensureDraft = (widgetId: string, block?: ManualModeBlock): BlockDraft => {
  const existingDraft = blockDrafts[widgetId];

  if (!block && existingDraft) return existingDraft;

  const blockDescription =
    block?.description !== undefined && block.description !== null
      ? stripDescriptionMarkers(block.description)
      : undefined;
  const savedControls = block?.controls ?? null;
  const defaultControls = createDefaultSystemControls(widgetId);
  const controls =
    savedControls && savedControls.length > 0
      ? savedControls.map(cloneControl)
      : existingDraft?.controls
        ? existingDraft.controls.map(cloneControl)
        : defaultControls.length > 0
          ? defaultControls.map(cloneControl)
          : [];

  blockDrafts[widgetId] = {
    name: block?.name ?? existingDraft?.name ?? getDefaultBlockName(widgetId),
    description:
      blockDescription ??
      existingDraft?.description ??
      getDefaultBlockDescription(widgetId),
    controls
  };

  return blockDrafts[widgetId];
};

const cloneLayoutItem = (item: LayoutItem): LayoutItem => ({
  x: item.x,
  y: item.y,
  w: item.w,
  h: item.h,
  i: item.i
});

const cloneBlockDraft = (draft: BlockDraft): BlockDraft => ({
  name: draft.name,
  description: draft.description,
  controls: draft.controls.map(cloneControl)
});

const cloneControlAsDuplicate = (
  control: ManualModeControl
): ManualModeControl => ({
  ...cloneControl(control),
  id: createControlId(control.type)
});

const createEditorUndoSnapshot = () =>
  JSON.stringify({
    dashboardLayout: dashboardLayout.value.map(cloneLayoutItem),
    blockDrafts: Object.fromEntries(
      Object.entries(blockDrafts).map(([widgetId, draft]) => [
        widgetId,
        cloneBlockDraft(draft)
      ])
    ),
    hiddenBlockIds: [...hiddenBlockIds.value],
    lastLayoutByHiddenId: Array.from(lastLayoutByHiddenId.entries()).map(
      ([widgetId, item]) => [widgetId, cloneLayoutItem(item)]
    ),
    deletedBlockIds: Array.from(deletedBlockIds),
    deletedLayoutIds: Array.from(deletedLayoutIds),
    blockIdByLayoutId: Array.from(blockIdByLayoutId.entries()),
    delayExpandedIds: Array.from(delayExpandedIds.value).sort(),
    selectedWidgetId: selectedWidgetId.value,
    selectedControlId: selectedControlId.value,
    preferredInspectorSection: preferredInspectorSection.value
  });

const clearUndoHistory = () => {
  undoHistory.value = [];
  lastUndoSnapshot.value = createEditorUndoSnapshot();
};

const restoreEditorUndoSnapshot = (snapshot: string) => {
  const parsed = JSON.parse(snapshot) as {
    dashboardLayout: LayoutItem[];
    blockDrafts: Record<string, BlockDraft>;
    hiddenBlockIds: string[];
    lastLayoutByHiddenId: Array<[string, LayoutItem]>;
    deletedBlockIds: number[];
    deletedLayoutIds: string[];
    blockIdByLayoutId: Array<[string, number]>;
    delayExpandedIds?: string[];
    selectedWidgetId: string | null;
    selectedControlId: string | null;
    preferredInspectorSection: InspectorSection;
  };

  dashboardLayout.value = parsed.dashboardLayout.map(cloneLayoutItem);

  Object.keys(blockDrafts).forEach(widgetId => {
    delete blockDrafts[widgetId];
  });
  Object.entries(parsed.blockDrafts).forEach(([widgetId, draft]) => {
    blockDrafts[widgetId] = cloneBlockDraft(draft);
  });

  hiddenBlockIds.value = [...parsed.hiddenBlockIds];

  lastLayoutByHiddenId.clear();
  parsed.lastLayoutByHiddenId.forEach(([widgetId, item]) => {
    lastLayoutByHiddenId.set(widgetId, cloneLayoutItem(item));
  });

  deletedBlockIds.clear();
  parsed.deletedBlockIds.forEach(blockId => deletedBlockIds.add(blockId));

  deletedLayoutIds.clear();
  parsed.deletedLayoutIds.forEach(layoutId => deletedLayoutIds.add(layoutId));

  blockIdByLayoutId.clear();
  parsed.blockIdByLayoutId.forEach(([layoutId, blockId]) => {
    blockIdByLayoutId.set(layoutId, blockId);
  });

  delayExpandedIds.value = new Set(parsed.delayExpandedIds ?? []);
  selectedWidgetId.value = parsed.selectedWidgetId;
  selectedControlId.value = parsed.selectedControlId;
  preferredInspectorSection.value = parsed.preferredInspectorSection;
  syncSelectedControl();
  inspectorAccordionVersion.value += 1;
};

watch(selectedControlId, id => {
  if (!id) return;
  const control = selectedControlsModel.value.find(c => c.id === id);
  if (
    control?.type === 'button' &&
    ((control.delayBefore ?? 0) > 0 || (control.delayAfter ?? 0) > 0)
  ) {
    setDelayExpanded(id, true);
  }
});

watch(
  createEditorUndoSnapshot,
  nextSnapshot => {
    if (isUndoTrackingPaused.value || isRestoringUndo.value) {
      lastUndoSnapshot.value = nextSnapshot;
      return;
    }

    const previousSnapshot = lastUndoSnapshot.value;
    if (!previousSnapshot || previousSnapshot === nextSnapshot) {
      lastUndoSnapshot.value = nextSnapshot;
      return;
    }

    undoHistory.value = [...undoHistory.value, previousSnapshot].slice(
      -UNDO_HISTORY_LIMIT
    );
    lastUndoSnapshot.value = nextSnapshot;
  },
  { flush: 'post' }
);

const normalizeEditorLayoutItem = (item: LayoutItem): LayoutItem => {
  const meta = getManualModeLayoutItemMeta(item.i);

  return normalizeManualModeLayoutItemBounds(
    item,
    {
      w: meta.cols,
      h: meta.minH
    },
    editorWorkspaceColumns
  );
};

const hasLayoutCollision = (a: LayoutItem, b: LayoutItem) =>
  !(
    a.x + a.w <= b.x ||
    b.x + b.w <= a.x ||
    a.y + a.h <= b.y ||
    b.y + b.h <= a.y
  );

const compactLayoutVertically = (items: LayoutItem[]): LayoutItem[] => {
  const placedItems: LayoutItem[] = [];
  const compactedById = new Map<string, LayoutItem>();

  items
    .map(normalizeEditorLayoutItem)
    .sort((a, b) => a.y - b.y || a.x - b.x || a.i.localeCompare(b.i))
    .forEach(item => {
      const compactedItem = cloneLayoutItem(item);

      while (compactedItem.y > 0) {
        const candidate = {
          ...compactedItem,
          y: compactedItem.y - 1
        };
        const hasCollision = placedItems.some(placedItem =>
          hasLayoutCollision(candidate, placedItem)
        );

        if (hasCollision) break;
        compactedItem.y = candidate.y;
      }

      placedItems.push(compactedItem);
      compactedById.set(compactedItem.i, compactedItem);
    });

  return items.map(item => compactedById.get(item.i) ?? cloneLayoutItem(item));
};

const findFreeLayoutPosition = (
  placedItems: LayoutItem[],
  cols: number,
  h: number
): { x: number; y: number } => {
  let y = 0;
  const maxOccupiedRow = placedItems.reduce(
    (max, item) => Math.max(max, item.y + item.h),
    0
  );

  while (y <= maxOccupiedRow + h) {
    for (let x = 0; x <= editorWorkspaceColumns - cols; x++) {
      const candidate = { x, y, w: cols, h, i: '__candidate__' };
      const hasCollision = placedItems.some(item =>
        hasLayoutCollision(candidate, item)
      );

      if (!hasCollision) return { x, y };
    }

    y++;
  }

  return { x: 0, y: maxOccupiedRow + 1 };
};

const createRestoredLayoutItem = (widgetId: string): LayoutItem => {
  const meta = getManualModeLayoutItemMeta(widgetId);
  const lastLayout = lastLayoutByHiddenId.get(widgetId);
  const normalizedItem = normalizeManualModeLayoutItemBounds(
    {
      i: widgetId,
      x: 0,
      y: 0,
      w: lastLayout?.w ?? meta.cols,
      h: lastLayout?.h ?? meta.minH
    },
    {
      w: meta.cols,
      h: meta.minH
    },
    editorWorkspaceColumns
  );
  const position = findFreeLayoutPosition(
    dashboardLayout.value,
    normalizedItem.w,
    normalizedItem.h
  );

  return {
    ...normalizedItem,
    x: position.x,
    y: position.y
  };
};

const addHiddenBlockId = (widgetId: string) => {
  if (hiddenBlockIds.value.includes(widgetId)) return;
  hiddenBlockIds.value = [...hiddenBlockIds.value, widgetId];
};

const removeHiddenBlockId = (widgetId: string) => {
  hiddenBlockIds.value = hiddenBlockIds.value.filter(id => id !== widgetId);
};

const selectVisibleWidgetAt = (preferredIndex: number) => {
  const nextWidget =
    dashboardLayout.value[preferredIndex] ??
    dashboardLayout.value[preferredIndex - 1] ??
    dashboardLayout.value[0] ??
    null;

  selectedWidgetId.value = nextWidget?.i ?? null;
  syncSelectedControl();
  openInspectorSection('elements');
};

const syncSelectedControl = () => {
  if (
    selectedControlId.value &&
    selectedControlsModel.value.some(
      control => control.id === selectedControlId.value
    )
  ) {
    return;
  }

  selectedControlId.value = selectedControlsModel.value[0]?.id ?? null;
};

const openInspectorSection = (section: InspectorSection) => {
  preferredInspectorSection.value = section;
  inspectorAccordionVersion.value += 1;
};

const findDuplicateBlockPosition = (
  placedItems: LayoutItem[],
  sourceItem: LayoutItem
) => {
  const candidatePositions = [
    { x: sourceItem.x + sourceItem.w, y: sourceItem.y },
    { x: sourceItem.x, y: sourceItem.y + sourceItem.h }
  ];

  const availableCandidate = candidatePositions.find(position => {
    const candidate = { ...sourceItem, ...position };

    return (
      candidate.x + candidate.w <= editorWorkspaceColumns &&
      !placedItems.some(item => hasLayoutCollision(candidate, item))
    );
  });

  if (availableCandidate) return availableCandidate;

  return findFreeLayoutPosition(placedItems, sourceItem.w, sourceItem.h);
};

const getDuplicateBlockName = (sourceName: string) => {
  const baseName = sourceName.trim() || 'Кастомный блок';
  const copyName = `${baseName} копия`;
  const existingNames = new Set(
    Object.values(blockDrafts).map(draft => draft.name.trim())
  );

  if (!existingNames.has(copyName)) return copyName;

  let index = 2;
  while (existingNames.has(`${copyName} ${index}`)) index++;

  return `${copyName} ${index}`;
};

const handleLayoutUserChange = (layout: LayoutItem[]) => {
  dashboardLayout.value = layout.map(cloneLayoutItem);
  dashboardLayout.value.forEach(item => {
    ensureDraft(item.i);
    deletedLayoutIds.delete(item.i);
  });
  hiddenBlockIds.value = hiddenBlockIds.value.filter(
    id => !dashboardLayout.value.some(item => item.i === id)
  );

  if (
    selectedWidgetId.value &&
    dashboardLayout.value.some(item => item.i === selectedWidgetId.value)
  ) {
    syncSelectedControl();
    openInspectorSection('elements');
    return;
  }

  selectedWidgetId.value = dashboardLayout.value[0]?.i ?? null;
  syncSelectedControl();
  openInspectorSection('elements');
};

const handleHideWidget = (widgetId: string) => {
  const index = dashboardLayout.value.findIndex(item => item.i === widgetId);
  const layoutItem = dashboardLayout.value[index];

  if (!layoutItem) return;

  ensureDraft(widgetId);
  lastLayoutByHiddenId.set(widgetId, cloneLayoutItem(layoutItem));
  deletedLayoutIds.delete(widgetId);
  dashboardLayout.value = compactLayoutVertically(
    dashboardLayout.value.filter(item => item.i !== widgetId)
  );
  addHiddenBlockId(widgetId);

  if (selectedWidgetId.value === widgetId) selectVisibleWidgetAt(index);
};

const restoreHiddenWidget = (widgetId: string) => {
  if (!hiddenBlockIds.value.includes(widgetId)) return;

  ensureDraft(widgetId);
  deletedLayoutIds.delete(widgetId);
  removeHiddenBlockId(widgetId);
  dashboardLayout.value = [
    ...dashboardLayout.value.map(cloneLayoutItem),
    createRestoredLayoutItem(widgetId)
  ];
  selectedWidgetId.value = widgetId;
  syncSelectedControl();
  openInspectorSection('elements');
};

const handleDeleteWidget = (widgetId: string) => {
  if (isProtectedSystemWidget(widgetId)) return;

  const index = dashboardLayout.value.findIndex(item => item.i === widgetId);

  if (index === -1) return;

  const savedBlockId = blockIdByLayoutId.get(widgetId);
  dashboardLayout.value = dashboardLayout.value
    .filter(item => item.i !== widgetId)
    .map(cloneLayoutItem);
  removeHiddenBlockId(widgetId);
  lastLayoutByHiddenId.delete(widgetId);
  deletedLayoutIds.add(widgetId);
  delete blockDrafts[widgetId];

  if (savedBlockId) {
    deletedBlockIds.add(savedBlockId);
    blockIdByLayoutId.delete(widgetId);
  }

  if (selectedWidgetId.value === widgetId) selectVisibleWidgetAt(index);
};

const selectWidget = (widgetId: string) => {
  ensureDraft(widgetId);
  selectedWidgetId.value = widgetId;
  syncSelectedControl();
  openInspectorSection('elements');
};

const handleCreateCustomBlock = (widgetId: string) => {
  ensureDraft(widgetId);
  deletedLayoutIds.delete(widgetId);
  selectedWidgetId.value = widgetId;
  selectedControlId.value = null;
  syncSelectedControl();
  openInspectorSection('elements');
};

const handleDuplicateWidget = (widgetId: string) => {
  const sourceItem = dashboardLayout.value.find(item => item.i === widgetId);
  if (!sourceItem) return;

  const sourceDraft = ensureDraft(widgetId);
  const duplicatedWidgetId = createManualModeCustomLayoutId();
  const position = findDuplicateBlockPosition(
    dashboardLayout.value.map(cloneLayoutItem),
    sourceItem
  );
  const duplicatedControls = sourceDraft.controls.map(cloneControlAsDuplicate);

  blockDrafts[duplicatedWidgetId] = {
    name: getDuplicateBlockName(sourceDraft.name),
    description: sourceDraft.description,
    controls: duplicatedControls
  };
  deletedLayoutIds.delete(duplicatedWidgetId);
  dashboardLayout.value = [
    ...dashboardLayout.value.map(cloneLayoutItem),
    {
      ...cloneLayoutItem(sourceItem),
      ...position,
      i: duplicatedWidgetId
    }
  ];
  selectedWidgetId.value = duplicatedWidgetId;
  selectedControlId.value = duplicatedControls[0]?.id ?? null;
  openInspectorSection('elements');
};

const selectControl = (controlId: string) => {
  selectedControlId.value = controlId;
  openInspectorSection('settings');
};

const isControlSpanSelected = (control: ManualModeControl, span: 1 | 2) => {
  const selectedSpan =
    control.type === 'toggle'
      ? normalizeToggleSpan(control.span)
      : normalizeControlSpan(control.span);

  return selectedSpan === span;
};

const setControlSpan = (control: ManualModeControl, span: 1 | 2) => {
  control.span = span;
  selectedControlId.value = control.id;
  openInspectorSection('settings');
};

const setControlStyleId = (
  control: ManualModeControl,
  value: string | number
) => {
  const parsed = Number(value);

  if (Number.isInteger(parsed) && parsed > 0) {
    control.styleId = parsed;
    return;
  }

  delete control.styleId;
};

const openStyleBaseModal = () => {
  styleBaseModal.selectedKey = null;
  styleBaseModal.show = true;
  styleBaseModal.open = true;
};

const closeStyleBaseModal = () => {
  styleBaseModal.open = false;
  styleBaseModal.show = false;
  styleBaseModal.selectedKey = null;
};

const openStyleEditModal = (style?: ManualModeControlStyle) => {
  styleEditModal.styleId = style?.id ?? null;
  styleEditModal.form.name = style?.name ?? '';
  styleEditModal.form.css = style?.css ?? '';
  styleEditModal.show = true;
  styleEditModal.open = true;
};

const closeStyleEditModal = () => {
  styleEditModal.open = false;
  styleEditModal.show = false;
  styleEditModal.isSaving = false;
};

const selectDefaultStylePreset = () => {
  if (selectedControl.value) {
    delete selectedControl.value.styleId;
  }

  closeStyleBaseModal();
};

const selectStylePreset = (style: ManualModeControlStyle) => {
  if (selectedControl.value) {
    selectedControl.value.styleId = style.id;
  }

  closeStyleBaseModal();
};

const selectStyleBaseRow = (row: StyleBaseRow) => {
  styleBaseModal.selectedKey =
    styleBaseModal.selectedKey === row.key ? null : row.key;
};

const confirmStyleBaseSelection = () => {
  const row = selectedStyleBaseRow.value;
  if (!row) return;

  if (row.isDefault) {
    selectDefaultStylePreset();
    return;
  }

  if (row.style) selectStylePreset(row.style);
};

const openSelectedStyleEditModal = () => {
  if (!selectedStyleBaseUserStyle.value) return;

  openStyleEditModal(selectedStyleBaseUserStyle.value);
};

const saveStylePreset = async () => {
  const name = styleEditModal.form.name.trim();

  if (!name) {
    showMessage('', 'Название стиля не может быть пустым', 'w');
    return;
  }

  styleEditModal.isSaving = true;

  try {
    const payload = {
      name,
      css: styleEditModal.form.css.trim()
    };
    const style =
      styleEditModal.styleId === null
        ? await blocksStore.createControlStyle(payload)
        : await blocksStore.updateControlStyle(styleEditModal.styleId, payload);

    if (selectedControl.value && styleEditModal.styleId === null) {
      selectedControl.value.styleId = style.id;
    }

    closeStyleEditModal();
  } catch (error) {
    showMessage(
      '',
      getErrorMessage(error, 'Не удалось сохранить стиль элемента'),
      'e'
    );
  } finally {
    styleEditModal.isSaving = false;
  }
};

const addControl = (item: ControlPaletteItem) => {
  if (!selectedDraft.value || !selectedWidgetId.value) return;

  const control = createControl(item.type, { span: item.span });
  selectedDraft.value.controls.push(control);
  selectedControlId.value = control.id;
  openInspectorSection('settings');
};

const removeControl = (controlId: string) => {
  if (!selectedDraft.value || !selectedWidgetId.value) return;

  selectedDraft.value.controls = selectedDraft.value.controls.filter(
    control => control.id !== controlId
  );
  syncSelectedControl();
};

const handleUpdateBlockControls = (payload: {
  widgetId: string;
  controls: ManualModeControl[];
}) => {
  const draft = ensureDraft(payload.widgetId);
  draft.controls = replaceEditableControls(
    payload.widgetId,
    draft.controls,
    payload.controls
  );
};

const handleDashboardSelectControl = (payload: {
  widgetId: string;
  controlId: string;
}) => {
  ensureDraft(payload.widgetId);
  selectedWidgetId.value = payload.widgetId;
  selectedControlId.value = payload.controlId;
  openInspectorSection('settings');
};

const handleDashboardDeleteControl = (payload: {
  widgetId: string;
  controlId: string;
}) => {
  const draft = ensureDraft(payload.widgetId);
  draft.controls = draft.controls.filter(
    control => control.id !== payload.controlId
  );
  selectedWidgetId.value = payload.widgetId;
  syncSelectedControl();
  openInspectorSection('elements');
};

const setControlNumberField = (
  control: ManualModeControl,
  field:
    | 'variableId'
    | 'cycleId'
    | 'operationId'
    | 'onCycleId'
    | 'offCycleId'
    | 'onOperationId'
    | 'offOperationId',
  value: string | number
): void => {
  if (control.type === 'heading') return;

  const parsed = Number(value);
  const numericValue = Number.isFinite(parsed) ? parsed : 0;

  if (field === 'variableId') {
    control.variableId = numericValue;
    return;
  }

  if (
    control.type === 'button' &&
    (field === 'cycleId' || field === 'operationId')
  ) {
    control[field] = numericValue;
  } else if (control.type === 'toggle' && field !== 'operationId') {
    control[field] = numericValue;
  }
};

const normalizeFiniteNumber = (value: unknown): number | undefined => {
  if (value === '' || value === null || value === undefined) return undefined;

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
};

const setValueControlDefaultValue = (
  control: ManualModeControl,
  value: string | number
) => {
  if (control.type !== 'numberInput' && control.type !== 'watchValue') return;

  control.defaultValue = normalizeFiniteNumber(value);
};

const setButtonMode = (control: ManualModeControl, value: string | number) => {
  if (control.type !== 'button') return;

  const mode = value as ManualModeButtonMode;
  control.mode = buttonModeOptions.some(option => option.key === mode)
    ? mode
    : 'cycle';

  if (control.mode === 'cycle' && !control.cycleId) {
    control.cycleId = getFirstCycleId();
  }

  if (control.mode === 'operation' && !control.operationId) {
    control.operationId = getFirstOperationId();
  }

  if (control.mode === 'writeVariable') {
    if (!control.variableId) control.variableId = getFirstVariableId();
    control.value = normalizeFiniteNumber(control.value) ?? 0;
    control.variableIds = [];
    control.delayBefore ??= 0;
    control.delayAfter ??= 0;
    control.valueAfterDelay ??= 0;
  }
};

const setButtonWriteValue = (
  control: ManualModeControl,
  value: string | number
) => {
  if (control.type !== 'button') return;

  control.value = normalizeFiniteNumber(value);
};

const isButtonDelayEnabled = (control: ManualModeControl): boolean =>
  control.type === 'button' &&
  (delayExpandedIds.value.has(control.id) ||
    (normalizeFiniteNumber(control.delayBefore) ?? 0) > 0 ||
    (normalizeFiniteNumber(control.delayAfter) ?? 0) > 0);

const setButtonDelayEnabled = (
  control: ManualModeControl,
  enabled: boolean
) => {
  if (control.type !== 'button') return;

  if (!enabled) {
    setDelayExpanded(control.id, false);
    control.delayBefore = 0;
    control.delayAfter = 0;
    control.valueAfterDelay = 0;
  } else {
    setDelayExpanded(control.id, true);
    control.delayBefore ??= 0;
    control.delayAfter ??= 0;
    control.valueAfterDelay ??= 0;
  }
};

const setButtonDelayField = (
  control: ManualModeControl,
  field: 'delayBefore' | 'delayAfter',
  value: string | number
) => {
  if (control.type !== 'button') return;

  control[field] = Math.max(normalizeFiniteNumber(value) ?? 0, 0);
};

const setButtonDelayValueAfter = (
  control: ManualModeControl,
  value: string | number
) => {
  if (control.type !== 'button') return;

  control.valueAfterDelay = normalizeFiniteNumber(value);
};

const setToggleWriteValue = (
  control: ManualModeControl,
  field: 'onValue' | 'offValue',
  value: string | number
) => {
  if (control.type !== 'toggle') return;

  control[field] = normalizeFiniteNumber(value);
};

const setToggleMode = (
  control: ManualModeControl,
  value: string | number
): void => {
  if (control.type !== 'toggle') return;

  control.mode =
    toggleModeOptions.find(option => option.key === value)?.key ?? 'twoCycles';

  if (control.mode === 'twoCycles') {
    if (!control.onCycleId) control.onCycleId = getFirstCycleId();
    if (!control.offCycleId) control.offCycleId = getFirstCycleId();
  }

  if (control.mode === 'singleCycle' && !control.cycleId) {
    control.cycleId = getFirstCycleId();
  }

  if (control.mode === 'operation') {
    if (!control.onOperationId) control.onOperationId = getFirstOperationId();
    if (!control.offOperationId) control.offOperationId = getFirstOperationId();
  }

  if (control.mode === 'writeVariable') {
    if (!control.variableId) control.variableId = getFirstVariableId();
    control.onValue = normalizeFiniteNumber(control.onValue) ?? 1;
    control.offValue = normalizeFiniteNumber(control.offValue) ?? 0;
    control.variableIds = [];
  }
};

const toggleControlVariable = (
  control: ManualModeButtonControl | ManualModeToggleControl,
  variableId: number
) => {
  const ids = new Set(control.variableIds ?? []);
  if (ids.has(variableId)) ids.delete(variableId);
  else ids.add(variableId);

  control.variableIds = Array.from(ids);
};

type ButtonColorField = 'color' | 'textColor';

const normalizeHexColor = (value: string | undefined, fallback: string) => {
  const color = value?.trim();

  return color && /^#[0-9a-fA-F]{6}$/.test(color) ? color : fallback;
};

const getButtonColor = (
  control: ManualModeButtonControl,
  field: ButtonColorField,
  fallback: string
) => normalizeHexColor(control[field], fallback);

const setButtonColor = (
  control: ManualModeButtonControl,
  field: ButtonColorField,
  color: string
) => {
  control[field] = normalizeHexColor(
    color,
    field === 'color' ? defaultButtonColor : defaultButtonTextColor
  );
};

const handleButtonColorInput = (
  control: ManualModeButtonControl,
  field: ButtonColorField,
  event: Event
) => {
  const input = event.target as HTMLInputElement | null;
  setButtonColor(control, field, input?.value ?? '');
};

const getButtonDelayPayload = (control: ManualModeButtonControl) => {
  const delayBefore = Math.max(
    normalizeFiniteNumber(control.delayBefore) ?? 0,
    0
  );
  const delayAfter = Math.max(
    normalizeFiniteNumber(control.delayAfter) ?? 0,
    0
  );
  const valueAfterDelay =
    delayAfter > 0 ? normalizeFiniteNumber(control.valueAfterDelay) : 0;

  return {
    delayBefore,
    delayAfter,
    valueAfterDelay: valueAfterDelay ?? 0
  };
};

const normalizeControlsForPayload = (
  controls: ManualModeControl[]
): ManualModeControl[] => {
  const inputVariableIds = new Set(
    controls
      .filter(
        (control): control is ManualModeNumberInputControl =>
          control.type === 'numberInput' && !control.systemBinding
      )
      .map(control => control.variableId)
      .filter((variableId): variableId is number => Boolean(variableId))
  );
  const normalizeLinkedVariableIds = (variableIds: number[] = []): number[] =>
    Array.from(new Set(variableIds)).filter(variableId =>
      inputVariableIds.has(variableId)
    );

  return controls.map(control => {
    const span = normalizeControlSpan(control.span);
    const spanPayload = span ? { span } : {};
    const stylePayload =
      control.styleId &&
      Number.isInteger(control.styleId) &&
      control.styleId > 0
        ? { styleId: control.styleId }
        : {};
    const systemBinding = normalizeSystemBinding(control.systemBinding);
    const systemBindingPayload = systemBinding ? { systemBinding } : {};
    const showUnitPayload = control.showUnit === true ? { showUnit: true } : {};

    if (control.type === 'heading') {
      return {
        id: control.id,
        type: control.type,
        label: control.label.trim(),
        ...stylePayload,
        ...systemBindingPayload,
        span: normalizeControlSpan(control.span) ?? 2
      };
    }

    if (control.type === 'numberInput') {
      const defaultValue = normalizeFiniteNumber(control.defaultValue);
      const min = normalizeFiniteNumber(control.min);
      const max = normalizeFiniteNumber(control.max);

      return {
        id: control.id,
        type: control.type,
        label: control.label.trim(),
        ...spanPayload,
        ...stylePayload,
        ...systemBindingPayload,
        variableId: systemBinding ? undefined : control.variableId,
        ...showUnitPayload,
        defaultValue,
        min,
        max
      };
    }

    if (control.type === 'watchValue') {
      const defaultValue = normalizeFiniteNumber(
        (control as ManualModeWatchValueControl).defaultValue
      );

      return {
        id: control.id,
        type: control.type,
        label: control.label.trim(),
        ...spanPayload,
        ...stylePayload,
        ...systemBindingPayload,
        variableId: systemBinding ? undefined : control.variableId,
        ...showUnitPayload,
        defaultValue
      };
    }

    if (control.type === 'booleanIndicator') {
      return {
        id: control.id,
        type: control.type,
        label: control.label.trim(),
        ...spanPayload,
        ...stylePayload,
        ...systemBindingPayload,
        variableId: systemBinding ? undefined : control.variableId,
        defaultValue:
          (control as ManualModeBooleanIndicatorControl).defaultValue === true,
        text:
          (control as ManualModeBooleanIndicatorControl).text?.trim() ||
          undefined
      };
    }

    if (control.type === 'button') {
      const mode = control.mode ?? 'cycle';

      if (systemBinding) {
        return {
          id: control.id,
          type: control.type,
          label: control.label.trim(),
          ...spanPayload,
          ...stylePayload,
          ...systemBindingPayload,
          color: control.color?.trim() || undefined,
          textColor: control.textColor?.trim() || undefined,
          variableIds: []
        };
      }

      if (mode === 'operation') {
        return {
          id: control.id,
          type: control.type,
          label: control.label.trim(),
          ...spanPayload,
          ...stylePayload,
          color: control.color?.trim() || undefined,
          textColor: control.textColor?.trim() || undefined,
          mode,
          operationId: control.operationId,
          variableIds: normalizeLinkedVariableIds(control.variableIds)
        };
      }

      if (mode === 'writeVariable') {
        return {
          id: control.id,
          type: control.type,
          label: control.label.trim(),
          ...spanPayload,
          ...stylePayload,
          color: control.color?.trim() || undefined,
          textColor: control.textColor?.trim() || undefined,
          mode,
          variableId: control.variableId,
          value: normalizeFiniteNumber(control.value),
          ...getButtonDelayPayload(control),
          variableIds: []
        };
      }

      return {
        id: control.id,
        type: control.type,
        label: control.label.trim(),
        ...spanPayload,
        ...stylePayload,
        color: control.color?.trim() || undefined,
        textColor: control.textColor?.trim() || undefined,
        mode: 'cycle',
        cycleId: control.cycleId,
        variableIds: normalizeLinkedVariableIds(control.variableIds)
      };
    }

    if (systemBinding) {
      return {
        id: control.id,
        type: control.type,
        label: control.label.trim(),
        mode: control.mode ?? 'twoCycles',
        span: normalizeToggleSpan(control.span),
        ...stylePayload,
        systemBinding,
        variableIds: [],
        defaultValue: control.defaultValue === true
      };
    }

    if (control.mode === 'writeVariable') {
      const onValue = normalizeFiniteNumber(control.onValue) ?? 1;
      const offValue = normalizeFiniteNumber(control.offValue) ?? 0;

      return {
        id: control.id,
        type: control.type,
        label: control.label.trim(),
        mode: control.mode,
        span: normalizeToggleSpan(control.span),
        ...stylePayload,
        variableId: control.variableId,
        onValue,
        offValue,
        defaultValue: control.defaultValue === true
      };
    }

    if (control.mode === 'singleCycle') {
      return {
        id: control.id,
        type: control.type,
        label: control.label.trim(),
        mode: control.mode,
        span: normalizeToggleSpan(control.span),
        ...stylePayload,
        cycleId: control.cycleId,
        variableIds: normalizeLinkedVariableIds(control.variableIds),
        defaultValue: control.defaultValue === true
      };
    }

    if (control.mode === 'operation') {
      return {
        id: control.id,
        type: control.type,
        label: control.label.trim(),
        mode: control.mode,
        span: normalizeToggleSpan(control.span),
        ...stylePayload,
        onOperationId: control.onOperationId,
        offOperationId: control.offOperationId,
        variableIds: normalizeLinkedVariableIds(control.variableIds),
        defaultValue: control.defaultValue === true
      };
    }

    return {
      id: control.id,
      type: control.type,
      label: control.label.trim(),
      mode: 'twoCycles',
      span: normalizeToggleSpan(control.span),
      ...stylePayload,
      onCycleId: control.onCycleId,
      offCycleId: control.offCycleId,
      variableIds: normalizeLinkedVariableIds(control.variableIds),
      defaultValue: control.defaultValue === true
    };
  });
};

const getPayloadDescription = (draft?: BlockDraft) => {
  const description = stripDescriptionMarkers(draft?.description).trim();
  return description || null;
};

const createEditorPayloadSnapshot = () =>
  JSON.stringify({
    active: dashboardLayout.value
      .map(item => {
        const draft = blockDrafts[item.i];

        return {
          i: item.i,
          name: draft?.name.trim() ?? '',
          description: getPayloadDescription(draft),
          layout: { ...item },
          controls: normalizeControlsForPayload(draft?.controls ?? [])
        };
      })
      .sort((a, b) => a.i.localeCompare(b.i)),
    hidden: hiddenBlockIds.value
      .map(widgetId => {
        const draft = blockDrafts[widgetId];

        return {
          i: widgetId,
          name: draft?.name.trim() ?? '',
          description: getPayloadDescription(draft),
          layout: null,
          controls: normalizeControlsForPayload(draft?.controls ?? [])
        };
      })
      .sort((a, b) => a.i.localeCompare(b.i)),
    deletedBlockIds: Array.from(deletedBlockIds).sort((a, b) => a - b),
    deletedLayoutIds: Array.from(deletedLayoutIds).sort()
  });

const createEditorDirtySnapshot = () =>
  JSON.stringify({
    payload: createEditorPayloadSnapshot(),
    delayExpandedIds: Array.from(delayExpandedIds.value).sort()
  });

const hasUnsavedChanges = computed(
  () =>
    Boolean(savedEditorSnapshot.value) &&
    createEditorDirtySnapshot() !== savedEditorSnapshot.value
);

const getErrorMessage = (error: unknown, fallback: string) => {
  if (error instanceof Error && error.message) return error.message;
  return fallback;
};

const validateControl = (
  control: ManualModeControl,
  blockName: string,
  heading: string
): boolean => {
  if (!control.label.trim()) {
    showMessage('', `В блоке "${blockName}" есть элемент без названия`, 'w');
    return false;
  }

  if (control.type === 'heading') return true;

  if (control.systemBinding) return true;

  if (
    (control.type === 'numberInput' ||
      control.type === 'watchValue' ||
      control.type === 'booleanIndicator') &&
    (!Number.isInteger(control.variableId) || control.variableId < 1)
  ) {
    showMessage('', `Выберите переменную для "${control.label}"`, 'w');
    return false;
  }

  if (control.type === 'numberInput') {
    const variable = variables.value.find(item => item.id === control.variableId);
    const min = Math.max(control.min ?? -Infinity, variable?.minValue ?? -Infinity);
    const max = Math.min(control.max ?? Infinity, variable?.maxValue ?? Infinity);
    const value = control.defaultValue;
    const field = heading || control.label;
    const label = `Блок «${blockName}», поле «${field}», переменная №${control.variableId}`;

    if ([value, control.min, control.max].some(item => item != null && !Number.isFinite(item))) {
      showMessage('', `${label}. Введите число или очистите поле.`, 'w');

      return false;
    }

    if (min > max) {
      showMessage('', `${label}. Минимум ${min} больше максимума ${max}.`, 'w');

      return false;
    }

    if (value != null && (value < min || value > max)) {
      const limit = value < min ? `меньше минимума ${min}` : `больше максимума ${max}`;
      showMessage('', `${label}. Значение по умолчанию ${value} ${limit}.`, 'w');

      return false;
    }
  }

  if (control.type === 'button') {
    const mode = control.mode ?? 'cycle';

    if (
      mode === 'cycle' &&
      (!Number.isInteger(control.cycleId) || control.cycleId < 1)
    ) {
      showMessage('', `Выберите цикл для кнопки "${control.label}"`, 'w');
      return false;
    }

    if (
      mode === 'operation' &&
      (!Number.isInteger(control.operationId) || control.operationId < 1)
    ) {
      showMessage('', `Выберите действие для кнопки "${control.label}"`, 'w');
      return false;
    }

    if (
      mode === 'writeVariable' &&
      (!Number.isInteger(control.variableId) || control.variableId < 1)
    ) {
      showMessage(
        '',
        `Выберите переменную записи для кнопки "${control.label}"`,
        'w'
      );
      return false;
    }

    const writeValue = normalizeFiniteNumber(control.value);

    if (mode === 'writeVariable' && writeValue === undefined) {
      showMessage(
        '',
        `Укажите значение записи для кнопки "${control.label}"`,
        'w'
      );
      return false;
    }

    if (mode === 'writeVariable') control.value = writeValue;

    const delayAfter = normalizeFiniteNumber(control.delayAfter);
    control.delayAfter = Math.max(delayAfter ?? 0, 0);
    control.delayBefore = Math.max(
      normalizeFiniteNumber(control.delayBefore) ?? 0,
      0
    );

    if (control.delayAfter > 0) {
      const valueAfterDelay = normalizeFiniteNumber(control.valueAfterDelay);
      if (valueAfterDelay === undefined) {
        showMessage(
          '',
          `Укажите значение «Установить после загрузки» для кнопки "${control.label}"`,
          'w'
        );
        return false;
      }
      control.valueAfterDelay = valueAfterDelay;
    } else {
      control.valueAfterDelay = 0;
    }

    return true;
  }

  if (control.type !== 'toggle') return true;

  if (
    control.mode === 'operation' &&
    (!Number.isInteger(control.onOperationId) ||
      control.onOperationId < 1 ||
      !Number.isInteger(control.offOperationId) ||
      control.offOperationId < 1)
  ) {
    showMessage(
      '',
      `Выберите действия для положений ВКЛ и ВЫКЛ тумблера "${control.label}"`,
      'w'
    );
    return false;
  }

  if (
    control.mode === 'twoCycles' &&
    (!Number.isInteger(control.onCycleId) ||
      control.onCycleId < 1 ||
      !Number.isInteger(control.offCycleId) ||
      control.offCycleId < 1)
  ) {
    showMessage('', `Выберите циклы для тумблера "${control.label}"`, 'w');
    return false;
  }

  if (
    control.mode === 'singleCycle' &&
    (!Number.isInteger(control.cycleId) || control.cycleId < 1)
  ) {
    showMessage('', `Выберите цикл для тумблера "${control.label}"`, 'w');
    return false;
  }

  if (
    control.mode === 'writeVariable' &&
    (!Number.isInteger(control.variableId) || control.variableId < 1)
  ) {
    showMessage(
      '',
      `Выберите переменную записи для тумблера "${control.label}"`,
      'w'
    );
    return false;
  }

  if (control.mode === 'writeVariable') {
    const onValue = normalizeFiniteNumber(control.onValue);
    const offValue = normalizeFiniteNumber(control.offValue);

    if (onValue === undefined || offValue === undefined) {
      showMessage(
        '',
        `Укажите значения записи для тумблера "${control.label}"`,
        'w'
      );
      return false;
    }

    control.onValue = onValue;
    control.offValue = offValue;
  }

  return true;
};

const validateBlockBeforeSave = (widgetId: string, isHidden = false) => {
  const draft = ensureDraft(widgetId);
  const blockName = draft?.name?.trim();

  if (!blockName) {
    showMessage('', 'Название блока не может быть пустым', 'w');
    if (isHidden) restoreHiddenWidget(widgetId);
    selectedWidgetId.value = widgetId;
    openInspectorSection('elements');
    return false;
  }

  let heading = '';
  for (const control of draft.controls) {
    if (control.type === 'heading') heading = control.label.trim();

    if (!validateControl(control, blockName, heading)) {
      if (isHidden) restoreHiddenWidget(widgetId);
      selectedWidgetId.value = widgetId;
      selectedControlId.value = control.id;
      openInspectorSection('settings');
      return false;
    }
  }

  return true;
};

const validateBeforeSave = () => {
  for (const item of dashboardLayout.value) {
    if (!validateBlockBeforeSave(item.i)) return false;
  }

  for (const widgetId of hiddenBlockIds.value) {
    if (!validateBlockBeforeSave(widgetId, true)) return false;
  }

  return true;
};

const loadLayout = async () => {
  isUndoTrackingPaused.value = true;

  try {
    const [blocks, variablesList, cyclesList, operationsList] =
      await Promise.all([
        blocksStore.fetchBlocks(editorConfigurationId),
        variablesApi.fetchVariables(),
        cyclesApi.fetchCycles(),
        operationsApi.fetchOperations(),
        blocksStore.fetchControlStyles()
      ]);
    const savedLayout = normalizeSavedManualModeLayout(
      blocks,
      editorWorkspaceColumns
    );

    variables.value = variablesList;
    cycles.value = cyclesList;
    operations.value = operationsList;
    blockIdByLayoutId.clear();
    Object.keys(blockDrafts).forEach(widgetId => {
      delete blockDrafts[widgetId];
    });
    hiddenBlockIds.value = [];
    lastLayoutByHiddenId.clear();
    deletedBlockIds.clear();
    deletedLayoutIds.clear();

    const nextHiddenBlockIds: string[] = [];

    blocks.forEach(block => {
      const activeLayoutId = getManualModeBlockLayoutId(block);
      const layoutId = activeLayoutId ?? getEditorBlockLayoutId(block);
      if (!layoutId || blockIdByLayoutId.has(layoutId)) return;

      if (REMOVED_MANUAL_MODE_WIDGET_IDS.has(layoutId)) {
        deletedBlockIds.add(block.id);
        deletedLayoutIds.add(layoutId);
        return;
      }

      blockIdByLayoutId.set(layoutId, block.id);
      ensureDraft(layoutId, block);

      if (block.layout && activeLayoutId) {
        lastLayoutByHiddenId.set(activeLayoutId, {
          x: block.layout.x,
          y: block.layout.y,
          w: block.layout.w,
          h: block.layout.h,
          i: activeLayoutId
        });
        return;
      }

      nextHiddenBlockIds.push(layoutId);
    });
    DEFAULT_MANUAL_MODE_LAYOUT.forEach(item => ensureDraft(item.i));

    dashboardLayout.value = blocks.length
      ? savedLayout
          .filter(item => !REMOVED_MANUAL_MODE_WIDGET_IDS.has(item.i))
          .map(cloneLayoutItem)
      : [];
    hiddenBlockIds.value = blocks.length ? nextHiddenBlockIds : [];

    if (blocks.length) {
      const representedLayoutIds = new Set([
        ...dashboardLayout.value.map(item => item.i),
        ...hiddenBlockIds.value
      ]);

      DEFAULT_MANUAL_MODE_LAYOUT.forEach(item => {
        if (
          !representedLayoutIds.has(item.i) &&
          !isProtectedSystemWidget(item.i)
        ) {
          deletedLayoutIds.add(item.i);
        }
      });
    }

    selectedWidgetId.value = dashboardLayout.value[0]?.i ?? null;
    syncSelectedControl();
    openInspectorSection('elements');
    savedEditorSnapshot.value = createEditorDirtySnapshot();
    clearUndoHistory();
  } catch (error) {
    showMessage(
      '',
      getErrorMessage(error, 'Не удалось загрузить блоки ручного режима'),
      'e'
    );
  } finally {
    await nextTick();
    isUndoTrackingPaused.value = false;
  }
};

const saveLayout = async (): Promise<void> => {
  if (isSaving.value) return;
  if (!validateBeforeSave()) return;

  isSaving.value = true;
  isUndoTrackingPaused.value = true;

  try {
    const blocks = blocksStore.allBlocks;
    const activeIds = new Set(dashboardLayout.value.map(item => item.i));
    const existingByLayoutId = new Map<string, ManualModeBlock>();
    const duplicateLayoutBlockIds = new Set<number>();

    blocks.forEach(block => {
      if (deletedBlockIds.has(block.id)) return;

      const layoutId = getEditorBlockLayoutId(block);
      if (!layoutId) return;

      const current = existingByLayoutId.get(layoutId);
      if (!current) {
        existingByLayoutId.set(layoutId, block);
        return;
      }

      const mappedId = blockIdByLayoutId.get(layoutId);
      if (mappedId === block.id && current.id !== block.id) {
        duplicateLayoutBlockIds.add(current.id);
        existingByLayoutId.set(layoutId, block);
        return;
      }

      duplicateLayoutBlockIds.add(block.id);
    });

    existingByLayoutId.forEach((block, layoutId) => {
      blockIdByLayoutId.set(layoutId, block.id);
    });

    for (const item of dashboardLayout.value) {
      const existing = existingByLayoutId.get(item.i);
      const draft = ensureDraft(item.i);
      const payload = {
        name: draft.name.trim(),
        description: getPayloadDescription(draft),
        layout: { ...item },
        controls: normalizeControlsForPayload(draft.controls)
      };

      if (existing) {
        await blocksStore.updateBlock(existing.id, payload);
      } else {
        const createdBlock = await blocksStore.createBlock({
          ...payload,
          configurationId: editorConfigurationId
        });
        blockIdByLayoutId.set(item.i, createdBlock.id);
      }
    }

    for (const widgetId of hiddenBlockIds.value) {
      if (activeIds.has(widgetId)) continue;

      const existing = existingByLayoutId.get(widgetId);
      const draft = ensureDraft(widgetId);
      const payload = {
        name: draft.name.trim(),
        description: appendHiddenLayoutIdMarker(
          getPayloadDescription(draft),
          widgetId
        ),
        layout: null,
        controls: normalizeControlsForPayload(draft.controls)
      };

      if (existing) {
        await blocksStore.updateBlock(existing.id, payload);
      } else {
        const createdBlock = await blocksStore.createBlock({
          ...payload,
          configurationId: editorConfigurationId
        });
        blockIdByLayoutId.set(widgetId, createdBlock.id);
      }
    }

    for (const block of blocks) {
      const layoutId = getEditorBlockLayoutId(block);
      if (!layoutId) continue;

      if (
        deletedBlockIds.has(block.id) ||
        duplicateLayoutBlockIds.has(block.id)
      ) {
        await blocksStore.deleteBlock(block.id);
        if (blockIdByLayoutId.get(layoutId) === block.id) {
          blockIdByLayoutId.delete(layoutId);
        }
      }
    }

    showMessage('', 'Панель ручного режима сохранена', 's');
    deletedBlockIds.clear();
    savedEditorSnapshot.value = createEditorDirtySnapshot();
    clearUndoHistory();
  } catch (error) {
    showMessage(
      '',
      getErrorMessage(error, 'Не удалось сохранить панель ручного режима'),
      'e'
    );
  } finally {
    isSaving.value = false;
    await nextTick();
    isUndoTrackingPaused.value = false;
  }
};

const isEditableTextShortcutTarget = (target: EventTarget | null) => {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;

  return Boolean(
    target.closest(
      'input, textarea, select, [contenteditable=""], [contenteditable="true"]'
    )
  );
};

const isManualBuilderShortcutTarget = (target: EventTarget | null) => {
  if (!(target instanceof HTMLElement)) return false;

  return Boolean(target.closest('.manual-builder__layout'));
};

const undoEditorChange = async () => {
  const snapshot = undoHistory.value[undoHistory.value.length - 1];
  if (!snapshot) return;

  undoHistory.value = undoHistory.value.slice(0, -1);
  isRestoringUndo.value = true;

  try {
    restoreEditorUndoSnapshot(snapshot);
    lastUndoSnapshot.value = createEditorUndoSnapshot();
  } finally {
    await nextTick();
    isRestoringUndo.value = false;
  }
};

const handleEditorKeyboardShortcut = (event: KeyboardEvent) => {
  if (event.defaultPrevented) return;
  if (!event.ctrlKey && !event.metaKey) return;

  const key = event.key.toLowerCase();

  if (key === 's') {
    event.preventDefault();

    if (!hasUnsavedChanges.value || isSaving.value) return;
    void saveLayout();
    return;
  }

  if (key !== 'z' || event.shiftKey) return;
  if (
    !isManualBuilderShortcutTarget(event.target) ||
    isEditableTextShortcutTarget(event.target)
  ) {
    return;
  }

  event.preventDefault();
  void undoEditorChange();
};

const handleStop = () => {};
const handleUp = () => {};
const handleDown = () => {};

const initializeEditor = async (): Promise<void> => {
  try {
    const configurationId = editorConfigurationId;
    const configurations = await blocksStore.fetchConfigurations();
    const configurationExists = configurations.some(
      configuration => configuration.id === configurationId
    );

    if (
      !Number.isInteger(configurationId) ||
      configurationId < 1 ||
      !configurationExists
    ) {
      showMessage('', 'Выберите существующую конфигурацию ручного режима', 'w');
      await router.replace({ name: 'manual-mode-configurations' });
      return;
    }

    await loadLayout();
  } catch (error) {
    showMessage(
      '',
      getErrorMessage(
        error,
        'Не удалось загрузить конфигурации ручного режима'
      ),
      'e'
    );
  }
};

onMounted(() => {
  window.addEventListener('keydown', handleEditorKeyboardShortcut);
  window.addEventListener('resize', scheduleWriteVariableFilterPosition);
  window.addEventListener('scroll', scheduleWriteVariableFilterPosition, true);
  void initializeEditor();
});
onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleEditorKeyboardShortcut);
  window.removeEventListener('resize', scheduleWriteVariableFilterPosition);
  window.removeEventListener(
    'scroll',
    scheduleWriteVariableFilterPosition,
    true
  );
  if (writeVariableFilterFrame !== null) {
    window.cancelAnimationFrame(writeVariableFilterFrame);
  }
});
</script>

<style scoped>
.manual-builder :deep(.base-page__content) {
  min-width: 0;
}

.manual-builder__layout {
  display: grid;
  grid-template-columns: minmax(720px, 1fr) 420px;
  gap: 12px;
  align-items: start;
}

.manual-builder__center,
.manual-builder__right {
  min-width: 0;
}

.manual-builder__right,
.manual-builder__center {
  display: flex;
  flex-direction: column;
  gap: var(--manual-builder-sidebar-gap, 12px);
}

.manual-builder__center {
  overflow-x: auto;
}

.manual-builder__right {
  height: calc(100vh - 126px);
  max-height: calc(100vh - 126px);
}

.manual-builder__right {
  overflow: hidden;
}

.manual-builder__panel {
  box-sizing: border-box;
  border: 1px solid #dbe4f0;
  border-radius: 6px;
  background: #fff;
}

.manual-builder__panel {
  padding: 12px;
}

.manual-builder__panel-head {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.manual-builder__panel-title {
  font-size: 15px;
  font-weight: 700;
  color: #1f2937;
}

.manual-builder__panel-note,
.manual-builder__hint {
  margin-top: 4px;
  font-size: 12px;
  color: #64748b;
}

.manual-builder__inspector-panel {
  display: flex;
  flex: 0 0 auto;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
}

.manual-builder__elements-panel {
  flex: 0 0 calc(40% - 9.6px);
}

.manual-builder__accordion-panel {
  --background: #fff;
  --padding: 0;
  --padding-bottom: 0;

  flex: 0 0 auto;
}

.manual-builder__accordion-panel[open] {
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  flex: 0 0 calc(30% - 7.2px);
  height: calc(30% - 7.2px);
  max-height: calc(30% - 7.2px);
  min-height: 0;
}

.manual-builder__accordion-panel.manual-builder__block-panel[open] {
  flex: 0 0 calc(30% - 7.2px);
  height: calc(30% - 7.2px);
  max-height: calc(30% - 7.2px);
}

.manual-builder__settings-panel {
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  flex: 0 0 calc(30% - 7.2px);
  height: calc(30% - 7.2px);
  max-height: calc(30% - 7.2px);
  min-height: 0;
  overflow: hidden;
}

.manual-builder__right:has(.manual-builder__block-panel:not([open]))
  .manual-builder__elements-panel,
.manual-builder__right:has(.manual-builder__block-panel:not([open]))
  .manual-builder__settings-panel {
  flex: 1 1 0;
  height: auto;
  max-height: none;
  min-height: 0;
}

.manual-builder__accordion-panel[open]
  > .manual-builder__panel-body.manual-builder__panel-scroll {
  align-self: stretch;
  min-height: 0;
  overflow-y: auto;
}

.manual-builder__settings-panel .manual-builder__settings-scroll {
  flex: 1 1 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-gutter: stable;
}

.manual-builder__settings-scroll > .manual-builder__field,
.manual-builder__settings-scroll > .manual-builder__grid-fields,
.manual-builder__settings-scroll > .manual-builder__check,
.manual-builder__settings-scroll > .manual-builder__color-fields,
.manual-builder__settings-scroll > .manual-builder__style-field {
  margin-top: 0;
}

.manual-builder__accordion-panel :deep(summary.accordion-yui-kit__summary) {
  display: flex;
  align-items: center;
  justify-content: space-between;
  grid-template-columns: none;
  gap: 12px;
  padding: 0;
  border-radius: 0;
  background: transparent;
  color: inherit;
}

.manual-builder__accordion-panel
  :deep(summary.accordion-yui-kit__summary:hover) {
  background: transparent;
  opacity: 1;
}

.manual-builder__accordion-panel
  :deep(summary.accordion-yui-kit__summary > svg) {
  flex: 0 0 auto;
  color: #64748b;
}

.manual-builder__accordion-panel
  :deep(summary.accordion-yui-kit__summary .manual-builder__panel-head) {
  flex: 1 1 auto;
  min-width: 0;
}

.manual-builder__panel-body {
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
}

.manual-builder__panel-body > .manual-builder__field:first-child,
.manual-builder__panel-body > .manual-builder__empty:first-child {
  margin-top: 0;
}

.manual-builder__panel-scroll {
  flex: 1 1 0;
  min-height: 0;
  margin-top: 10px;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-gutter: stable;
}

.manual-builder__control-list,
.manual-builder__checks {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.manual-builder__checks {
  margin-top: 10px;
}

.manual-builder__compact-row {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 42px;
  padding: 7px 9px;
  border: 1px solid #dbe4f0;
  border-radius: 6px;
  background: #fff;
  color: #1f2937;
  font: inherit;
  font-size: 12px;
  text-align: left;
  cursor: pointer;
  -webkit-user-select: none;
  user-select: none;
}

.manual-builder__control-row {
  justify-content: flex-start;
}

.manual-builder__compact-row--active,
.manual-builder__control-row--active {
  border-color: #2563eb;
  background: #eff6ff;
}

.manual-builder__control-text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding-left: 2px;
}

.manual-builder__control-text strong {
  font-size: 13px;
  font-weight: 700;
  line-height: 1.25;
}

.manual-builder__control-text small {
  font-size: 11px;
  color: #64748b;
}

.manual-builder__span-toggle {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 2px;
  padding: 2px;
  border: 1px solid #dbe4f0;
  border-radius: 6px;
  background: #f8fafc;
}

.manual-builder__span-button {
  width: 28px;
  min-width: 28px;
  height: 24px;
  padding: 0;
  border-radius: 4px;
  font-size: 12px;
  line-height: 1;
}

.manual-builder__span-button--active {
  font-weight: 700;
}

.manual-builder__field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 12px;
}

.manual-builder__label {
  font-size: 12px;
  font-weight: 700;
  color: #334155;
}

.manual-builder__variable-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.manual-builder__unit-check {
  min-height: 0;
  padding-left: 0;
  font-weight: 400;
}

.manual-builder__textarea {
  min-height: 74px;
}

.manual-builder__palette {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}

.manual-builder__palette-item {
  min-height: 34px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border: 1px solid #dbe4f0;
  border-radius: 6px;
  background: #fff;
  color: #1f2937;
  font: inherit;
  font-size: 12px;
  font-weight: 700;
  cursor: grab;
  -webkit-user-select: none;
  user-select: none;
}

.manual-builder__palette-item:active {
  cursor: grabbing;
}

.manual-builder__palette-item:hover {
  border-color: #2563eb;
  color: #2563eb;
}

.manual-builder__drag,
.manual-builder__icon-button {
  width: 28px;
  height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  border: none;
  background: transparent;
  color: #64748b;
}

.manual-builder__drag {
  cursor: grab;
  -webkit-user-select: none;
  user-select: none;
}

.manual-builder__drag:active {
  cursor: grabbing;
}

.manual-builder__icon-button {
  cursor: pointer;
}

.manual-builder__icon-button:hover {
  color: #dc2626;
}

.manual-builder__grid-fields {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px 12px;
}

.manual-builder__grid-fields > .manual-builder__field {
  min-width: 0;
  margin-top: 0;
}

.manual-builder__grid-fields > .manual-builder__field:only-child {
  grid-column: 1 / -1;
}

.manual-builder__filter {
  width: 100%;
}

.manual-builder__number-input {
  width: 128px;
  max-width: 100%;
}

.manual-builder__field:has(.manual-builder__number-input) {
  align-items: flex-start;
}

.manual-builder__color-fields {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.manual-builder__color-fields > .manual-builder__field {
  min-width: 0;
  margin-top: 0;
}

.manual-builder__color-field {
  padding: 10px;
  border: 1px solid #dbe4f0;
  border-radius: 6px;
  background: #f8fafc;
}

.manual-builder__color-control {
  display: grid;
  grid-template-columns: 44px minmax(0, 1fr);
  align-items: center;
  gap: 8px;
}

.manual-builder__color-preview {
  position: relative;
  display: block;
  width: 44px;
  height: 38px;
  overflow: hidden;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  box-shadow:
    inset 0 0 0 1px rgba(255, 255, 255, 0.55),
    0 1px 2px rgba(15, 23, 42, 0.08);
  cursor: pointer;
}

.manual-builder__color-preview input {
  position: absolute;
  inset: -6px;
  width: 56px;
  height: 50px;
  padding: 0;
  border: 0;
  cursor: pointer;
}

.manual-builder__color-presets {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 5px;
}

.manual-builder__color-swatch {
  width: 22px;
  height: 22px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  background: #fff;
  padding: 0;
  cursor: pointer;
}

.manual-builder__color-swatch--active {
  border-color: #2563eb;
  box-shadow:
    0 0 0 2px #fff,
    0 0 0 4px #bfdbfe;
}

.manual-builder__color-input {
  width: 100%;
  max-width: 100%;
}

.manual-builder__style-field {
  padding-top: 12px;
  border-top: 1px solid #e2e8f0;
}

.manual-builder__style-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 8px;
  align-items: center;
}

.manual-builder__style-trigger {
  width: 100%;
  min-width: 0;
  justify-content: space-between;
}

.manual-builder__check {
  display: inline-flex;
  align-items: center;
  min-height: 28px;
  padding-left: 8px;
  gap: 8px;
  font-size: 12px;
  color: #334155;
}

.manual-builder__settings-scroll .manual-builder__check {
  padding-left: 0;
}

.manual-builder__check span {
  padding-left: 2px;
}

.manual-builder__settings-scroll .manual-builder__check span {
  padding-left: 0;
}

.manual-builder__empty {
  margin-top: 10px;
  padding: 16px;
  border: 1px dashed #cbd5e1;
  color: #94a3b8;
  font-size: 13px;
  text-align: center;
  background: #f8fafc;
}

.manual-builder-style-modal {
  width: 666px;

  & :deep(.modal-yui-kit__modal-content) {
    width: 666px;
  }
}

.manual-builder-style-modal__main,
.manual-builder-style-modal__form {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.manual-builder-style-modal__table {
  height: min(360px, calc(100vh - 230px));
}

.manual-builder-style-modal__th {
  line-height: 100%;
  word-wrap: break-word;
  hyphens: auto;
  --th-vertical-padding: 18px;
  --th-horizontal-padding: 8px;
}

.manual-builder-style-modal__cell:first-child {
  width: 72px;
  text-align: center;
}

.manual-builder-style-modal__cell:nth-child(2) {
  width: auto;
}

.manual-builder-style-modal__td {
  hyphens: auto;
}

.manual-builder-style-modal__row {
  cursor: pointer;
  transition: background-color 0.15s;
}

.manual-builder-style-modal__row:hover {
  background-color: var(--primary-hover-light-color, #f0f4ff);
}

.manual-builder-style-modal__row_active {
  background-color: var(--primary-hover-light-color, #e8eeff) !important;
}

.manual-builder-style-modal__field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.manual-builder-style-modal__label {
  font-size: 14px;
  font-weight: 700;
  color: var(--text-color, #181818);
}

.manual-builder-style-modal__bottom {
  display: flex;
  justify-content: center;
  gap: 20px;
}

.manual-builder-style-modal__textarea {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas,
    'Liberation Mono', 'Courier New', monospace;
}

:deep(
    fieldset.manual-builder-style-modal__textarea textarea.input-yui-kit__input
  ) {
  height: 110px;
  color: #181818;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas,
    'Liberation Mono', 'Courier New', monospace;
}

@media (max-width: 1360px) {
  .manual-builder__layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .manual-builder__right {
    grid-column: 1 / -1;
    height: auto;
    max-height: none;
    overflow: visible;
  }

  .manual-builder__settings-panel {
    height: min(640px, calc(100vh - 160px));
    max-height: min(640px, calc(100vh - 160px));
  }

  .manual-builder__right > .manual-builder__inspector-panel,
  .manual-builder__right:has(.manual-builder__block-panel:not([open]))
    .manual-builder__elements-panel,
  .manual-builder__right:has(.manual-builder__block-panel:not([open]))
    .manual-builder__settings-panel {
    flex: 0 0 auto;
  }

  .manual-builder__elements-panel > .manual-builder__panel-body,
  .manual-builder__elements-panel .manual-builder__panel-scroll {
    flex: 0 0 auto;
  }
}
</style>
