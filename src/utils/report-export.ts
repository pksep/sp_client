export type ReportCell = string | number | { value: number; text: string; numberFormat: string };

export function reportCellText(cell: ReportCell): string {
  return typeof cell === 'object' ? cell.text : String(cell);
}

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

export async function downloadReport(report: ReportDocument, fileName: string): Promise<string> {
  const workbook = await import('./report-workbook');
  const saved = await workbook.downloadReport(report, fileName);

  return saved ? `Отчёт сохранён. ${saved}` : `Файл «${fileName}.xlsx» передан в загрузки браузера.`;
}

const escapeHtml = (value: ReportCell): string =>
  reportCellText(value).replace(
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
          : section.sparkPaths ? '' : `<tr><td colspan="${section.columns.length}">Нет записей за выбранный период</td></tr>`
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
