<template>
  <slot
    ref="item"
    :handle-mouse-down="handleMouseDown"
    :handle-mouse-enter="handleMouseEnter"
    :handle-mouse-leave="handleMouseLeave"
  />

  <Teleport v-if="isTeleport" ref="teleport" :to="toTeleport">
    <Transition name="base-tooltip" @enter="handleOnEnterAnimate">
      <YScrollWrapperNew
        v-if="state.isShow"
        ref="hint"
        class="base-tooltip__hint"
        :data-testid="`${props.dataTestid}`"
        @mousedown="handleHintMouseDown"
        @mouseenter="handleHintMouseEnter"
        @mouseleave="handleHintMouseLeave"
      >
        <div
          class="base-tooltip__content"
          :data-testid="`${props.dataTestid}-Content`"
        >
          <slot name="hint" />
        </div>
      </YScrollWrapperNew>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import {
  IBaseTooltipProps,
  IBaseTooltipState,
  IBaseTooltipStyles
} from '@/UI/Tooltip/interface';
import changeStyleProperties from '@/utils/changeStyleProperties';
import { ScrollWrapper } from '@pksep/yui';
import { computed, reactive, useTemplateRef } from 'vue';

defineOptions({
  name: 'BaseTooltip'
});

const props = withDefaults(defineProps<IBaseTooltipProps>(), {
  isTeleport: true,
  dataTestid: 'BaseTooltip'
});

const state = reactive<IBaseTooltipState>({
  isShow: false,
  isMouseEnter: false,
  isMouseHintEnter: false,
  isMouseDownOnHint: false,
  timeout: {
    enter: null,
    leave: null
  },
  element: null
});

const toTeleport = computed(() => {
  const dialog = state.element?.closest('dialog');

  if (dialog) return dialog;

  return 'body';
});

const hintRef = useTemplateRef<InstanceType<typeof ScrollWrapper> | null>(
  'hint'
);

const handleMouseEnter = (element: HTMLElement | Event): void => {
  if (element instanceof Event) {
    if (element.target) {
      state.element = element.target as HTMLElement;
    } else {
      return;
    }
  } else {
    state.element = element;
  }

  state.isMouseEnter = true;

  // очищаем таймер если он уже есть, чтобы не было гонки
  if (state.timeout.enter) {
    clearTimeout(state.timeout.enter);
    state.timeout.enter = null;
  }

  // очищаем таймер, если вернулись на элемент, чтобы не скрывать подсказку
  if (state.timeout.leave) {
    clearTimeout(state.timeout.leave);
    state.timeout.leave = null;
  }

  state.timeout.enter = setTimeout(() => {
    // только если мышь ещё внутри — показываем подсказку
    if (state.isMouseEnter) {
      setPosition();
      state.isShow = true;
    }

    state.timeout.enter = null;
  }, 500);
};

/**
 * Если мышь наведена на подсказку, то очищаем таймер, чтобы не скрывать подсказку
 */
const handleHintMouseEnter = (): void => {
  state.isMouseHintEnter = true;

  if (state.isShow) {
    if (state.timeout.leave) {
      clearTimeout(state.timeout.leave);
      state.timeout.leave = null;
    }
  }
};

/**
 * Устанавливаем элемент, при клике, который будет расчитываться позиция подсказки
 * @param {HTMLElement | Event} element Элемент, относительно которого будет позиционироваться подсказка
 * @param {string} closest селектор для поиска ближайшего родителя
 *
 *
 * @example
 *  // Подсказа появится при клике на все элементы внутри строки и подсказка будет позиционироваться относительно ближайшей ячейки.
 * ```vue
 *  <template>
 *   <table>
 *    <BaseTooltip>
 *     <template #default="{ handleMouseDown }">
 *      <tr @mousedown="handleMouseDown($event, 'td')">
 *        <td>cell 1</td>
 *        <td>cell 2</td>
 *        <td>cell 3</td>
 *        <td>cell 4</td>
 *      </tr>
 *    </template>
 *    </BaseTooltip>
 *   </table>
 * </template>
 * ```
 */
const handleMouseDown = (
  element: HTMLElement | Event,
  closest?: string
): void => {
  if (element instanceof Event) {
    if (element.target) {
      const target = element.target as HTMLElement;

      // Если есть closest, то пытаемся найти ближайший элемент
      const closestElement = closest
        ? (target.closest(closest) as HTMLElement)
        : null;

      // Если closest элемент найден, то устанавливаем его как элемент отсчета
      if (closestElement) {
        state.element = closestElement;
      } else {
        // иначе устанавливаем целевой элемент как элемент отсчета
        state.element = target;
      }
    } else {
      return;
    }
  } else {
    // устанавливаем элемент отсчета переданный элемент
    state.element = element;
  }

  setPosition();
  state.isShow = true;
};

/**
 * При клике на подсказку, устанавливаем флаг, что мышь нажата на подсказке
 */
const handleHintMouseDown = (): void => {
  state.isMouseDownOnHint = true;

  // выставляем глобалный обработчик на поднятите мыши, потому что мышь может быть отпущена вне подсказки
  window.addEventListener('mouseup', widnowHandleHintMouseUp);
};

const handleMouseLeave = (): void => {
  // очищаем таймер, чтобы по истечению времени не показывалась подсказка
  if (state.timeout.enter) {
    clearTimeout(state.timeout.enter);
    state.timeout.enter = null;
  }

  state.isMouseEnter = false;

  hideHint();
};

const handleHintMouseLeave = (): void => {
  state.isMouseHintEnter = false;

  hideHint();
};

/**
 * Устанавливаем позицию в момент вставки подсказки в DOM
 */
const handleOnEnterAnimate = (): void => {
  setPosition();
};

/**
 * Скрываем подсказку по таймеру
 */
const hideHint = (): void => {
  // Если пользователь зажал мышь внутри подсказки, то не закрываем подсказку
  if (state.isMouseDownOnHint) return;

  state.timeout.leave = setTimeout(() => {
    if (!state.isMouseHintEnter && !state.isMouseEnter) {
      state.isShow = false;
    }
  }, 200);
};

/**
 * Обработчик для поднятие мыши, который убирает флаг, что мышь нажата на подсказке
 * и скрывает подсказку, если мышь не наведена на подсказку
 */
const widnowHandleHintMouseUp = (): void => {
  state.isMouseDownOnHint = false;
  hideHint();

  window.removeEventListener('mouseup', widnowHandleHintMouseUp);
};

/**
 * Устанавливаем позицию подсказки относительно элемента
 */
const setPosition = (): void => {
  if (state.element && hintRef.value) {
    const elementRect = state.element.getBoundingClientRect();
    const hintRect = hintRef.value.$el.getBoundingClientRect();

    // Получаем элемент без учета ширины скрола
    const slot = hintRef.value.$el.querySelector(
      '.scroll-wrapper__slot'
    ) as HTMLElement;
    if (!slot) return;
    const slotRect = slot.getBoundingClientRect();

    // Если элемент находится в теле прокручиваемого элемента,
    // то учитываем позицию относительно прокручиваемого элемента
    const scrolledElement = getScrolledParent(state.element);
    const scrolledElementRect = scrolledElement
      ? scrolledElement.getBoundingClientRect()
      : null;

    // Вычисляем позицию подсказки
    /**
     * [top] = [верхние положение элемент отсчета] + [величина вертикального скролла]  -
     * - [высота подсказки] - [отступ]
     */
    let top = elementRect.top + window.scrollY - hintRect.height - 26;

    /**
     * Если элемент находится в теле прокручиваемого элемента
     * [left] = [левое положение прокручиваемого элемента] + [величина горизонтального скролла] +
     * + [ширина прокручиваемого элемента] / 2 - [ширина подсказки] / 2
     *
     * Иначе
     * [left] = [левое положение элемент отсчета] + [величина горизонтального скролла] +
     * + [ширина элемент отсчета] / 2 - [ширина подсказки без скрола] / 2
     */
    let left =
      (scrolledElementRect?.left || elementRect.left) +
      window.scrollX +
      (scrolledElementRect?.width || elementRect.width) / 2 -
      slotRect.width / 2;

    const dialog = slot.closest('dialog');

    if (dialog) {
      const rectDialog = dialog.getBoundingClientRect();

      // выстявляем позиции от window отностиельно диалога
      top = elementRect.top - rectDialog.top - hintRect.height - 26;
      left = left - rectDialog.left;

      const dialogScrollTop = dialog.scrollTop;
      const dialogScrollLeft = dialog.scrollLeft;

      // Добавляем смещение относительно скролл диалога
      top += dialogScrollTop;
      left += dialogScrollLeft;
    }

    // Записываем стили для подсказки
    const settedStyles: Partial<Record<IBaseTooltipStyles, string>> = {
      '--tooltip-left': `${left}px`,
      '--tooltip-top': `${top}px`
    };

    // Смещаем подсказку, по translate(x, y)
    if (props.translateCss?.x)
      settedStyles['--tooltip-translate-x'] = props.translateCss.x;

    if (props.translateCss?.y)
      settedStyles['--tooltip-translate-y'] = props.translateCss.y;

    // Устанавливаем стили для подсказки
    changeStyleProperties<IBaseTooltipStyles>(settedStyles, hintRef.value.$el);

    // Проверяем и устанавливаем высоту подсказки, если она выходит за пределы экрана
    setHeight();
  }
};

/**
 * Функция проверяет и устанавливает высоту подсказки, если она выходит за пределы экрана
 * * используется только после того, как подсказка вставлена в DOM
 */
const setHeight = (): void => {
  if (hintRef.value) {
    const hintRect = hintRef.value.$el.getBoundingClientRect();
    const styles = getComputedStyle(hintRef.value.$el);
    const tooltipHeight = styles.getPropertyValue('--tooltip-height');

    // если высота подсказки близка к границе экрана или уходит за нее
    if (hintRect.y < 20) {
      // получаем смещение страницы
      const pageYOffset = window.pageYOffset;

      let shift = 20;
      let shiftPosition = shift;
      const absY = Math.abs(hintRect.y);

      // получаем смещение подсказки от верхней границы экрана
      if (hintRect.y > 0) {
        shift = shift - Math.min(Math.max(hintRect.y, pageYOffset), 20);
        shiftPosition = shift + pageYOffset + absY;
      } else {
        if (absY < pageYOffset) {
          shift = shift + absY;
          shiftPosition = shift + pageYOffset - absY;
        } else {
          shift += absY;
        }
      }

      // высота = изначальная высота - смещение
      // высоту округляем, чтобы избежать бага с просветами
      const heigth = Math.round(hintRect.height - shift);

      const settedStyles: Partial<Record<IBaseTooltipStyles, string>> = {
        '--tooltip-height': `${heigth}px`,
        '--tooltip-top': `${shiftPosition}px`
      };

      changeStyleProperties<IBaseTooltipStyles>(
        settedStyles,
        hintRef.value.$el
      );
    } else {
      // Если высота подсказки была задана, то сбрасываем ее
      if (tooltipHeight) {
        changeStyleProperties<IBaseTooltipStyles>(
          {
            '--tooltip-height': 'auto'
          },
          hintRef.value.$el
        );
      }
    }
  }
};

const getScrolledParent = (element: HTMLElement | null): HTMLElement | null => {
  if (element === document.body) return null;

  const parent = element.parentElement;
  if (parent) {
    if (parent && parent.scrollWidth > parent.clientWidth) {
      return parent;
    }
    return getScrolledParent(parent);
  }

  return null;
};

defineExpose({
  handleMouseEnter,
  handleMouseLeave,
  handleMouseDown
});
</script>

<style scoped>
.base-tooltip__hint {
  --tooltip-height: auto;
  --scroll-slot-border: transparent;

  position: absolute;
  z-index: 100;
  left: var(--tooltip-left);
  top: var(--tooltip-top);
  font-family: 'Inter Variable', Avenir, Helvetica, Arial, sans-serif;
  transform: translate(
    var(--tooltip-translate-x, 0),
    var(--tooltip-translate-y, 0)
  );
}

.base-tooltip__hint::after {
  content: '';
  position: absolute;
  z-index: 10;

  top: calc(100% - 1px);
  left: 50%;
  transform: translateX(-50%);

  width: 18px;
  height: 16px;

  clip-path: polygon(0 0, 100% 0, 50% 100%);

  background-color: var(
    --tooltip-background-color,
    var(--tooltip-background-color)
  );
}

.base-tooltip__content {
  height: var(--tooltip-height);
  scrollbar-width: none;
}

.base-tooltip__content::-webkit-scrollbar {
  display: none;
}

.base-tooltip-enter-active,
.base-tooltip-leave-active {
  transition: opacity 0.2s ease;
}
.base-tooltip-enter-from,
.base-tooltip-leave-to {
  opacity: 0;
}
.base-tooltip-enter-to,
.base-tooltip-leave-from {
  opacity: 1;
}
</style>
