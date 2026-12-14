import * as XLSX from 'xlsx';
import { invoke } from '@tauri-apps/api/core';
import { isDesktopApp } from './desktop';
import { reportCellText, type ReportCell, type ReportDocument, type ReportSection } from './report-export';

interface ReportCellStyle {
  font: {
    name: string;
    sz: number;
    bold?: boolean;
    color: { rgb: string };
  };
  alignment: { vertical: 'top'; horizontal: 'left'; wrapText: boolean };
  fill?: { patternType: 'solid'; fgColor: { rgb: string } };
  border?: Record<
    'top' | 'bottom' | 'left' | 'right',
    { style: 'thin'; color: { rgb: string } }
  >;
}

interface ReportColumnSpan {
  start: number;
  end: number;
}

const REPORT_COLUMN_WIDTHS: Record<string, number> = {
  '№': 6,
  'Дата и время': 23,
  Пользователь: 30,
  Сеанс: 12,
  Источник: 16,
  Событие: 24,
  Действие: 30,
  Описание: 56,
  Объект: 46,
  Было: 18,
  Стало: 18,
  Результат: 18,
  'Начало сеанса': 23,
  'Конец сеанса': 23,
  Режим: 18,
  Состояние: 19,
  Графики: 48
};

const getWrappedLineCount = (value: ReportCell, width: number): number => {
  const charactersPerLine = Math.max(1, Math.floor((width - 2) / 1.2));

  return reportCellText(value)
    .split(/\r\n?|\n/)
    .reduce(
      (lines, line) =>
        lines + Math.max(1, Math.ceil(line.length / charactersPerLine)),
      0
    );
};

interface WorksheetChart {
  row: number;
  column: number;
  path: string;
}

export const buildReportWorkbook = (report: ReportDocument, charts: WorksheetChart[] = []): XLSX.WorkBook => {
  const workbook = XLSX.utils.book_new();
  const sheet: XLSX.WorkSheet = {};
  const sections = report.sections.map(section => ({
    ...section,
    columns: section.sparkPaths ? [...section.columns, 'График'] : section.columns
  }));
  const widestSection = sections.reduce<ReportSection | undefined>(
    (widest, section) =>
      !widest || section.columns.length > widest.columns.length
        ? section
        : widest,
    undefined
  );
  const columnCount = Math.max(1, widestSection?.columns.length ?? 1);
  const widths = Array.from({ length: columnCount }, (_, index) => {
    const column = widestSection?.columns[index] ?? '';

    return REPORT_COLUMN_WIDTHS[column] ?? 26;
  });
  const merges: XLSX.Range[] = [];
  const rowHeights: XLSX.RowInfo[] = [];
  const baseStyle: ReportCellStyle = {
    font: { name: 'Arial', sz: 11, color: { rgb: '111111' } },
    alignment: { vertical: 'top', horizontal: 'left', wrapText: true }
  };
  const border = { style: 'thin' as const, color: { rgb: 'CCCCCC' } };
  const tableStyle: ReportCellStyle = {
    ...baseStyle,
    border: { top: border, bottom: border, left: border, right: border }
  };
  const fullWidth: ReportColumnSpan[] = [{ start: 0, end: columnCount - 1 }];
  let nextRow = 0;

  const appendRow = (
    values: readonly ReportCell[],
    spans: readonly ReportColumnSpan[],
    style: ReportCellStyle,
    minimumHeight = 24
  ): void => {
    const row = nextRow++;
    let lines = 1;

    spans.forEach((span, index) => {
      const value = values[index] ?? '';
      const width = widths
        .slice(span.start, span.end + 1)
        .reduce((total, item) => total + item, 0);

      lines = Math.max(lines, getWrappedLineCount(value, width));

      for (let column = span.start; column <= span.end; column++) {
        const cell = column === span.start ? value : '';
        const cellValue = typeof cell === 'object' ? cell.value : cell;

        sheet[XLSX.utils.encode_cell({ r: row, c: column })] = {
          v: cellValue,
          t: typeof cellValue === 'number' ? 'n' : 's',
          z: typeof cell === 'object' ? cell.numberFormat : undefined,
          s: style
        };
      }

      if (span.end > span.start) {
        merges.push({
          s: { r: row, c: span.start },
          e: { r: row, c: span.end }
        });
      }
    });

    rowHeights.push({
      hpt: Math.max(minimumHeight, lines * (style.font.sz + 4) + 10)
    });
  };

  appendRow(
    [report.title],
    fullWidth,
    { ...baseStyle, font: { ...baseStyle.font, sz: 20, bold: true } },
    38
  );
  report.description.forEach(line => appendRow([line], fullWidth, baseStyle));

  for (const section of sections) {
    rowHeights.push({ hpt: 14 });
    nextRow += 1;
    appendRow(
      [section.name],
      fullWidth,
      { ...baseStyle, font: { ...baseStyle.font, sz: 14, bold: true } },
      32
    );

    const spans = section.columns.map((_, index) => ({
      start: Math.floor((index * columnCount) / section.columns.length),
      end: Math.floor(((index + 1) * columnCount) / section.columns.length) - 1
    }));

    appendRow(section.columns, spans, {
      ...tableStyle,
      font: { ...baseStyle.font, bold: true },
      fill: { patternType: 'solid', fgColor: { rgb: 'F0F4FC' } }
    });

    if (section.rows.length) {
      section.rows.forEach((row, index) => {
        const path = section.sparkPaths?.[index];
        if (path) charts.push({ row: nextRow, column: spans[spans.length - 1].start, path });
        appendRow(row, spans, tableStyle);
      });
    } else if (!section.sparkPaths) {
      appendRow(['Нет записей за выбранный период'], fullWidth, tableStyle);
    }
  }

  sheet['!ref'] = XLSX.utils.encode_range({
    s: { r: 0, c: 0 },
    e: { r: nextRow - 1, c: columnCount - 1 }
  });
  sheet['!merges'] = merges;
  sheet['!cols'] = widths.map(wch => ({ wch }));
  sheet['!rows'] = rowHeights;
  sheet['!margins'] = {
    left: 0.4,
    right: 0.4,
    top: 0.4,
    bottom: 0.4,
    header: 0,
    footer: 0
  };
  XLSX.utils.book_append_sheet(workbook, sheet, 'Отчёт');

  return workbook;
};

export const downloadReport = async (
  report: ReportDocument,
  fileName: string
): Promise<string | null> => {
  const { write } = await import('xlsx-js-style');
  const charts: WorksheetChart[] = [];
  const workbook = buildReportWorkbook(report, charts);
  const raw: ArrayBuffer = write(workbook, { type: 'array', bookType: 'xlsx', compression: true });
  const bytes = charts.length ? await addCharts(raw, charts) : new Uint8Array(raw);

  if (isDesktopApp()) {
    try {
      return await invoke<string>('save_report_workbook', bytes, {
        headers: { 'x-report-name': encodeURIComponent(fileName) }
      });
    } catch (error) {
      if (error instanceof Error) throw error;
      throw new Error(typeof error === 'string' ? error : 'Не удалось сохранить файл Excel');
    }
  }

  const file = new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName + '.xlsx';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout((): void => URL.revokeObjectURL(url), 1000);

  return null;
};

async function addCharts(raw: ArrayBuffer, charts: WorksheetChart[]): Promise<Uint8Array> {
  const { default: ExcelJS } = await import('exceljs');
  const illustrated = new ExcelJS.Workbook();
  await illustrated.xlsx.load(raw);
  const sheet = illustrated.worksheets[0];
  const images = new Map<string, number>();
  const canvas = document.createElement('canvas');
  canvas.width = 200;
  canvas.height = 48;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Не удалось подготовить графики для Excel.');
  ctx.scale(2, 2);
  ctx.strokeStyle = '#286acf';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const { path, row, column } of charts) {
    let id = images.get(path);
    if (id === undefined) {
      ctx.clearRect(0, 0, 100, 24);
      ctx.stroke(new Path2D(path));
      id = illustrated.addImage({ base64: canvas.toDataURL('image/png'), extension: 'png' });
      images.set(path, id);
    }
    sheet.addImage(id, { tl: { col: column + 0.03, row: row + 0.05 }, ext: { width: 100, height: 24 }, editAs: 'oneCell' });
  }

  return new Uint8Array(await illustrated.xlsx.writeBuffer());
}
