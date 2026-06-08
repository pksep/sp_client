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

export interface ManualModeWidgetMeta {
  id: ManualModeWidgetId;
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

export const cloneManualModeLayout = (
  layout: ManualModeLayoutItem[]
): ManualModeLayoutItem[] => layout.map(item => ({ ...item }));

export const getDefaultManualModeLayout = (): ManualModeLayoutItem[] =>
  cloneManualModeLayout(DEFAULT_MANUAL_MODE_LAYOUT);

export const getManualModeWidgetMeta = (id: string) =>
  MANUAL_MODE_WIDGETS.find(widget => widget.id === id);

export const isManualModeWidgetId = (
  id?: string | null
): id is ManualModeWidgetId =>
  Boolean(id && MANUAL_MODE_WIDGET_IDS.has(id as ManualModeWidgetId));

export const getManualModeBlockWidgetId = (
  block: Pick<ManualModeBlock, 'layout'>
): ManualModeWidgetId | null =>
  isManualModeWidgetId(block.layout?.i) ? block.layout.i : null;

export const normalizeSavedManualModeLayout = (
  blocks: ManualModeBlock[]
): ManualModeLayoutItem[] =>
  Array.from(
    blocks
      .reduce((byWidget, block) => {
        const widgetId = getManualModeBlockWidgetId(block);
        if (!widgetId || !block.layout || byWidget.has(widgetId)) {
          return byWidget;
        }

        const meta = getManualModeWidgetMeta(widgetId);

        byWidget.set(widgetId, {
          x: Number(block.layout.x) || 0,
          y: Number(block.layout.y) || 0,
          w: Number(block.layout.w) || meta?.cols || 17,
          h: Number(block.layout.h) || meta?.minH || 6,
          i: widgetId
        });

        return byWidget;
      }, new Map<string, ManualModeLayoutItem>())
      .values()
  );

export const normalizeManualModeBlockTitles = (
  blocks: ManualModeBlock[]
): Record<string, string> =>
  blocks.reduce<Record<string, string>>((titles, block) => {
    const widgetId = getManualModeBlockWidgetId(block);
    if (!widgetId || titles[widgetId]) return titles;

    titles[widgetId] = block.name;
    return titles;
  }, {});
