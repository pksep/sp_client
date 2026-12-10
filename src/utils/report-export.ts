import * as XLSX from 'xlsx';

export type ReportCell = string | number;

export interface ReportSection {
  name: string;
  sparkPaths?: readonly string[];
  columns: readonly string[];
  rows: readonly (readonly ReportCell[])[];
}

export interface ReportDocument {
  title: string;
  chartImages?: readonly string[];
  description: readonly string[];
  sections: readonly ReportSection[];
}

export interface ReportPage<T> {
  rows: T[];
  count: number;
}

const incompleteReport = (): Error =>
  new Error('Не удалось получить полный отчёт. Повторите выгрузку.');

export const collectReportRows = async <T extends { id: number }>(
  fetchPage: (page: number, limit: number) => Promise<ReportPage<T>>
): Promise<T[]> => {
  const result: T[] = [];
  const ids = new Set<number>();
  let expected: number | null = null;
  let page = 1;

  while (expected === null || result.length < expected) {
    const response = await fetchPage(page, 200);

    if (
      !Number.isSafeInteger(response.count) ||
      response.count < 0 ||
      !Array.isArray(response.rows)
    ) {
      throw incompleteReport();
    }
    if (expected !== null && expected !== response.count)
      throw incompleteReport();

    expected = response.count;

    for (const row of response.rows) {
      if (!Number.isSafeInteger(row.id) || ids.has(row.id))
        throw incompleteReport();

      ids.add(row.id);
      result.push(row);
    }

    if (result.length > expected) throw incompleteReport();
    if (result.length === expected) return result;
    if (!response.rows.length) throw incompleteReport();

    page += 1;
  }

  return result;
};

export const getReportCutoff = (dateTo?: string, now = new Date()): string => {
  const selectedEnd = dateTo ? new Date(dateTo).getTime() : now.getTime();

  if (!Number.isFinite(selectedEnd))
    throw new Error('Укажите корректный период отчёта.');

  return new Date(Math.min(selectedEnd, now.getTime())).toISOString();
};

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

  return String(value)
    .split(/\r\n?|\n/)
    .reduce(
      (lines, line) =>
        lines + Math.max(1, Math.ceil(line.length / charactersPerLine)),
      0
    );
};

export const buildReportWorkbook = (report: ReportDocument): XLSX.WorkBook => {
  const workbook = XLSX.utils.book_new();
  const sheet: XLSX.WorkSheet = {};
  const widestSection = report.sections.reduce<ReportSection | undefined>(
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
        const cellValue = column === span.start ? value : '';

        sheet[XLSX.utils.encode_cell({ r: row, c: column })] = {
          v: cellValue,
          t: typeof cellValue === 'number' ? 'n' : 's',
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

  for (const section of report.sections) {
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
      section.rows.forEach(row => appendRow(row, spans, tableStyle));
    } else {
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
): Promise<void> => {
  const { writeFile } = await import('xlsx-js-style');

  writeFile(buildReportWorkbook(report), `${fileName}.xlsx`, {
    compression: true
  });
};

const escapeHtml = (value: ReportCell): string =>
  String(value).replace(
    /[&<>"']/g,
    character =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      })[character] ?? character
  );

export const buildReportHtml = (report: ReportDocument): string => `
  <style>
    @page { size: A4 landscape; margin: 10mm; }
    body { font: 12px Arial, sans-serif; color: #111; }
    h1 { font-size: 20px; }
    h2 { font-size: 15px; margin-top: 20px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { border: 1px solid #ccc; padding: 5px; text-align: left; vertical-align: top; overflow-wrap: anywhere; white-space: pre-wrap; }
    thead { display: table-header-group; }
    tr, .report-chart { break-inside: avoid; }
    .report-chart { display: block; width: 100%; margin: 8px 0; }
    .alarm-type { color: #a52032; font-weight: bold; }
  </style>
  <h1>${escapeHtml(report.title)}</h1>
  ${report.description.map(line => `<p>${escapeHtml(line)}</p>`).join('')}
  ${(report.chartImages ?? []).map(src => `<img class="report-chart" alt="Шкала отчёта" src="${escapeHtml(src)}" />`).join('')}
  ${report.sections
    .map(
      section => `
    <h2>${escapeHtml(section.name)}</h2>
    <table>
      <thead><tr>${section.columns.map(column => `<th>${escapeHtml(column)}</th>`).join('')}${section.sparkPaths ? '<th>График</th>' : ''}</tr></thead>
      <tbody>${
        section.rows.length
          ? section.rows
              .map((row, rowIndex) => {
                const cells = section.columns
                  .map(
                    (column, index) =>
                      `<td${column === 'Тип' && row[index] === 'Авария' ? ' class="alarm-type"' : ''}>${escapeHtml(row[index] ?? '')}</td>`
                  )
                  .join('');
                const path = section.sparkPaths?.[rowIndex];
                const chart = path
                  ? `<svg width="100" height="24" viewBox="0 0 100 24"><path d="${escapeHtml(path)}" fill="none" stroke="#286acf" stroke-width="2" stroke-linecap="round"/></svg>`
                  : '';
                return `<tr>${cells}${section.sparkPaths ? '<td>' + chart + '</td>' : ''}</tr>`;
              })
              .join('')
          : `<tr><td colspan="${section.columns.length}">Нет записей за выбранный период</td></tr>`
      }
      </tbody>
    </table>`
    )
    .join('')}
`;

export const printReport = async (report: ReportDocument): Promise<void> => {
  const { default: printJS } = await import('print-js');

  await new Promise<void>((resolve, reject) => {
    printJS({
      printable: buildReportHtml(report),
      type: 'raw-html',
      documentTitle: report.title,
      onPrintDialogClose: resolve,
      onLoadingEnd: resolve,
      onError: (error: unknown): void => reject(error)
    });
  });
};
