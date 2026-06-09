import type { ManualModeBlock } from '@/api/manual-mode-blocks';

export interface ManualModeLayoutItem {
  x: number;
  y: number;
  w: number;
  h: number;
  i: string;
}

export type ManualModeWidgetId =
  | 'support'
  | 'air'
  | 'settings'
  | 'control'
  | 'hydraulic'
  | 'bath'
  | 'rod'
  | 'alarm'
  | 'timer';

export interface ManualModeWidgetMeta<TId extends string = ManualModeWidgetId> {
  id: TId;
  label: string;
  width: number;
  cols: number;
  minH: number;
}

export const MANUAL_MODE_GRID = {
  gapX: 8,
  gapY: 2,
  baseColWidth: 10,
  rowHeight: 10,
  narrowWidgetCols: 17,
  wideWidgetCols: 28,
  colNum: 62
} as const;

const toFiniteInteger = (value: unknown, fallback: number) => {
  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? Math.round(numericValue) : fallback;
};

const normalizeManualModeMaxColumns = (value?: number) =>
  Math.max(
    MANUAL_MODE_GRID.narrowWidgetCols,
    toFiniteInteger(value, MANUAL_MODE_GRID.colNum)
  );

export const clampManualModeWidgetWidth = (
  value: unknown,
  fallback = MANUAL_MODE_GRID.narrowWidgetCols,
  maxColumns = MANUAL_MODE_GRID.colNum
) =>
  Math.min(
    normalizeManualModeMaxColumns(maxColumns),
    Math.max(
      MANUAL_MODE_GRID.narrowWidgetCols,
      toFiniteInteger(value, fallback)
    )
  );

export const clampManualModeWidgetHeight = (value: unknown, minH: number) =>
  Math.max(toFiniteInteger(value, minH), minH);

export const clampManualModeWidgetX = (
  value: unknown,
  width: number,
  maxColumns = MANUAL_MODE_GRID.colNum
) =>
  Math.min(
    Math.max(0, normalizeManualModeMaxColumns(maxColumns) - width),
    Math.max(0, toFiniteInteger(value, 0))
  );

export const normalizeManualModeLayoutItemBounds = (
  item: Omit<Partial<ManualModeLayoutItem>, 'i'> &
    Pick<ManualModeLayoutItem, 'i'>,
  fallback: Pick<ManualModeLayoutItem, 'w' | 'h'>,
  maxColumns = MANUAL_MODE_GRID.colNum
): ManualModeLayoutItem => {
  const w = clampManualModeWidgetWidth(item.w, fallback.w, maxColumns);
  const h = clampManualModeWidgetHeight(item.h, fallback.h);

  return {
    i: item.i,
    x: clampManualModeWidgetX(item.x, w, maxColumns),
    y: Math.max(0, toFiniteInteger(item.y, 0)),
    w,
    h
  };
};

export const MANUAL_MODE_WIDGETS: ManualModeWidgetMeta[] = [
  {
    id: 'support',
    label: 'Режим Поддержания Давления',
    width: 300,
    cols: MANUAL_MODE_GRID.narrowWidgetCols,
    minH: 6
  },
  {
    id: 'air',
    label: 'Давление Воздуха',
    width: 500,
    cols: MANUAL_MODE_GRID.wideWidgetCols,
    minH: 8
  },
  {
    id: 'settings',
    label: 'Выставление Максимального Давления',
    width: 300,
    cols: MANUAL_MODE_GRID.narrowWidgetCols,
    minH: 7
  },
  {
    id: 'control',
    label: 'Пульт Управления',
    width: 500,
    cols: MANUAL_MODE_GRID.wideWidgetCols,
    minH: 11
  },
  {
    id: 'hydraulic',
    label: 'Гидравлическая Станция',
    width: 300,
    cols: MANUAL_MODE_GRID.narrowWidgetCols,
    minH: 6
  },
  {
    id: 'bath',
    label: 'Управление Ванной',
    width: 300,
    cols: MANUAL_MODE_GRID.narrowWidgetCols,
    minH: 3
  },
  {
    id: 'rod',
    label: 'Управление Штоком',
    width: 300,
    cols: MANUAL_MODE_GRID.narrowWidgetCols,
    minH: 3
  },
  {
    id: 'alarm',
    label: 'Будильник',
    width: 300,
    cols: MANUAL_MODE_GRID.narrowWidgetCols,
    minH: 4
  },
  {
    id: 'timer',
    label: 'Таймер',
    width: 300,
    cols: MANUAL_MODE_GRID.narrowWidgetCols,
    minH: 4
  }
];

export const MANUAL_MODE_WIDGET_COLUMNS: ManualModeWidgetId[][] = [
  ['support', 'settings'],
  ['air', 'control'],
  ['hydraulic', 'bath', 'rod', 'alarm', 'timer']
];

export const MANUAL_MODE_WIDGET_ORDER = MANUAL_MODE_WIDGET_COLUMNS.flat();

export const DEFAULT_MANUAL_MODE_LAYOUT: ManualModeLayoutItem[] = [
  { x: 0, y: 0, w: 17, h: 8, i: 'support' },
  { x: 0, y: 8, w: 17, h: 7, i: 'settings' },
  { x: 17, y: 0, w: 28, h: 10, i: 'air' },
  { x: 17, y: 10, w: 28, h: 13, i: 'control' },
  { x: 45, y: 0, w: 17, h: 6, i: 'hydraulic' },
  { x: 45, y: 6, w: 17, h: 5, i: 'bath' },
  { x: 45, y: 11, w: 17, h: 5, i: 'rod' },
  { x: 45, y: 16, w: 17, h: 6, i: 'alarm' },
  { x: 45, y: 22, w: 17, h: 6, i: 'timer' }
];

export const MANUAL_MODE_WIDGET_LABELS = MANUAL_MODE_WIDGETS.reduce<
  Record<string, string>
>((labels, widget) => {
  labels[widget.id] = widget.label;
  return labels;
}, {});

export const MANUAL_MODE_WIDGET_IDS = new Set(
  MANUAL_MODE_WIDGETS.map(widget => widget.id)
);

export const MANUAL_MODE_CUSTOM_BLOCK_DEFAULTS = {
  label: 'Кастомный блок',
  width: 300,
  cols: MANUAL_MODE_GRID.narrowWidgetCols,
  minH: 6
} as const;

export const cloneManualModeLayout = (
  layout: ManualModeLayoutItem[]
): ManualModeLayoutItem[] => layout.map(item => ({ ...item }));

export const getDefaultManualModeLayout = (): ManualModeLayoutItem[] =>
  cloneManualModeLayout(DEFAULT_MANUAL_MODE_LAYOUT);

export const getManualModeWidgetMeta = (id: string) =>
  MANUAL_MODE_WIDGETS.find(widget => widget.id === id);

export const getManualModeLayoutItemMeta = (
  id: string
): ManualModeWidgetMeta<string> =>
  getManualModeWidgetMeta(id) ?? {
    id,
    label: MANUAL_MODE_CUSTOM_BLOCK_DEFAULTS.label,
    width: MANUAL_MODE_CUSTOM_BLOCK_DEFAULTS.width,
    cols: MANUAL_MODE_CUSTOM_BLOCK_DEFAULTS.cols,
    minH: MANUAL_MODE_CUSTOM_BLOCK_DEFAULTS.minH
  };

export const createManualModeCustomLayoutId = (): string =>
  `custom-${Date.now()}-${Math.random().toString(16).slice(2)}`;

export const isManualModeWidgetId = (
  id?: string | null
): id is ManualModeWidgetId =>
  Boolean(id && MANUAL_MODE_WIDGET_IDS.has(id as ManualModeWidgetId));

export const getManualModeBlockLayoutId = (
  block: Pick<ManualModeBlock, 'layout'>
): string | null => {
  const layoutId = block.layout?.i;
  if (typeof layoutId !== 'string') return null;

  const normalizedId = layoutId.trim();
  return normalizedId ? normalizedId : null;
};

export const getManualModeBlockWidgetId = (
  block: Pick<ManualModeBlock, 'layout'>
): ManualModeWidgetId | null => {
  const layoutId = getManualModeBlockLayoutId(block);
  return isManualModeWidgetId(layoutId) ? layoutId : null;
};

export const normalizeSavedManualModeLayout = (
  blocks: ManualModeBlock[],
  maxColumns = MANUAL_MODE_GRID.colNum
): ManualModeLayoutItem[] =>
  Array.from(
    blocks
      .reduce((byLayoutId, block) => {
        const layoutId = getManualModeBlockLayoutId(block);
        if (!layoutId || !block.layout || byLayoutId.has(layoutId)) {
          return byLayoutId;
        }

        const meta = getManualModeLayoutItemMeta(layoutId);

        byLayoutId.set(
          layoutId,
          normalizeManualModeLayoutItemBounds(
            {
              x: block.layout.x,
              y: block.layout.y,
              w: block.layout.w,
              h: block.layout.h,
              i: layoutId
            },
            {
              w: meta.cols,
              h: meta.minH
            },
            maxColumns
          )
        );

        return byLayoutId;
      }, new Map<string, ManualModeLayoutItem>())
      .values()
  );

export const normalizeManualModeBlockTitles = (
  blocks: ManualModeBlock[]
): Record<string, string> =>
  blocks.reduce<Record<string, string>>((titles, block) => {
    const layoutId = getManualModeBlockLayoutId(block);
    if (!layoutId || titles[layoutId]) return titles;

    titles[layoutId] = block.name;
    return titles;
  }, {});
