import { expect, test } from 'bun:test';
import * as XLSX from 'xlsx';
import * as XLSXStyle from 'xlsx-js-style';
import {
  buildReportHtml,
  collectReportRows,
  getReportCutoff
} from '../src/utils/report-export';
import { buildReportWorkbook } from '../src/utils/report-workbook';
test('collects rows beyond the first screen, including a shorter final page', async () => {
  const requested = [];
  const rows = await collectReportRows(async (page, limit) => {
    requested.push(page);
    return {
      count: 205,
      rows: Array.from(
        { length: Math.min(limit, 205 - (page - 1) * limit) },
        (_, index) => ({ id: (page - 1) * limit + index + 1 })
      )
    };
  });
  expect(requested).toEqual([1, 2]);
  expect(rows).toHaveLength(205);
  expect(rows.at(-1)?.id).toBe(205);
});
test('supports a server which caps each page at a smaller size', async () => {
  const rows = await collectReportRows(async page => ({
    count: 125,
    rows: Array.from(
      { length: Math.min(50, 125 - (page - 1) * 50) },
      (_, index) => ({ id: (page - 1) * 50 + index + 1 })
    )
  }));
  expect(rows).toHaveLength(125);
});
test('rejects a partially downloaded report instead of silently exporting it', async () => {
  await expect(
    collectReportRows(async page => ({
      count: 2,
      rows: page === 1 ? [{ id: 1 }] : []
    }))
  ).rejects.toThrow('полный отчёт');
});
test('rejects overlapping pages and changing counts', async () => {
  await expect(
    collectReportRows(async () => ({
      count: 2,
      rows: [{ id: 1 }]
    }))
  ).rejects.toThrow('полный отчёт');
  await expect(
    collectReportRows(async page => ({
      count: page === 1 ? 2 : 3,
      rows: [{ id: page }]
    }))
  ).rejects.toThrow('полный отчёт');
});
test('propagates a failed later request instead of returning a partial file', async () => {
  await expect(
    collectReportRows(async page => {
      if (page === 2) throw new Error('Сервис недоступен');
      return { count: 2, rows: [{ id: 1 }] };
    })
  ).rejects.toThrow('Сервис недоступен');
});
test('freezes an open or future date range while respecting an earlier end date', () => {
  const now = new Date('2026-11-23T08:00:00.000Z');
  expect(getReportCutoff(undefined, now)).toBe(now.toISOString());
  expect(getReportCutoff('2026-12-01T00:00:00.000Z', now)).toBe(
    now.toISOString()
  );
  expect(getReportCutoff('2026-11-01T23:59:59.999Z', now)).toBe(
    '2026-11-01T23:59:59.999Z'
  );
});
const report = {
  title: 'Отчёт <script>alert(1)</script>',
  description: ['Пользователь: <img src=x onerror=alert(1)>'],
  sections: [
    {
      name: 'События',
      columns: ['Было', 'Стало', 'Объект'],
      rows: [
        [0, '=HYPERLINK("https://example.invalid")', 'Блок «Насос» & панель']
      ]
    }
  ]
};
test('Excel preserves zero, names and formula-looking text as plain string cells', () => {
  const workbook = buildReportWorkbook(report);
  const restored = XLSX.read(
    XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' }),
    { type: 'buffer' }
  );
  const sheet = restored.Sheets.Отчёт;
  expect(sheet.A6.v).toBe(0);
  expect(sheet.B6.v).toBe('=HYPERLINK("https://example.invalid")');
  expect(sheet.B6.t).toBe('s');
  expect(sheet.B6.f).toBeUndefined();
  expect(sheet.C6.v).toBe('Блок «Насос» & панель');
});

test('Excel contains every section on one sheet in the same order as print', () => {
  const fullReport = {
    title: 'Отчёты: ручной режим',
    description: ['Период: 20.11.2026 - 23.11.2026', 'Пользователь: Иванов'],
    sections: [
      {
        name: 'Сеансы пользователей',
        columns: ['Вход', 'Пользователь'],
        rows: [['20.11.2026, 10:00:00', 'Иванов']]
      },
      {
        name: 'События сеансов',
        columns: ['№', 'Объект', 'Было', 'Стало'],
        rows: [[1, 'Панель «Пресс» / Блок «Насос»', 0, 1]]
      },
      {
        name: 'События вне сеансов',
        columns: ['№', 'Объект', 'Было', 'Стало'],
        rows: Array.from({ length: 215 }, (_, index) => [
          index + 1,
          `Параметр ${index + 1}`,
          index,
          index + 1
        ])
      }
    ]
  };
  const workbook = buildReportWorkbook(fullReport);
  const values = XLSX.utils.sheet_to_json(workbook.Sheets.Отчёт, { header: 1 });
  const headings = values
    .map(row => row[0])
    .filter(value =>
      fullReport.sections.some(section => section.name === value)
    );

  expect(workbook.SheetNames).toEqual(['Отчёт']);
  expect(headings).toEqual(fullReport.sections.map(section => section.name));
  expect(values.filter(row => row[0] === fullReport.title)).toHaveLength(1);
  expect(
    values.filter(row => row[0] === fullReport.description[0])
  ).toHaveLength(1);
  expect(values.filter(row => typeof row[0] === 'number')).toHaveLength(216);
  expect(values.at(-1)).toEqual([215, 'Параметр 215', 214, 215]);
  expect(workbook.Sheets.Отчёт['!merges']).toContainEqual({
    s: { r: 6, c: 0 },
    e: { r: 6, c: 1 }
  });
});

test('the actual styled XLSX keeps wrapped text, borders and enough row height', () => {
  const description =
    'Длинное название панели и блока с подробным описанием '.repeat(5);
  const workbook = buildReportWorkbook({
    ...report,
    sections: [
      { name: 'События', columns: ['№', 'Описание'], rows: [[0, description]] }
    ]
  });
  const file = XLSXStyle.write(workbook, { type: 'buffer', bookType: 'xlsx' });
  const restored = XLSX.read(file, {
    type: 'buffer',
    bookFiles: true,
    cellStyles: true
  });
  const styles = Buffer.from(restored.files['xl/styles.xml'].content).toString(
    'utf8'
  );

  expect(restored.Sheets.Отчёт.B6.v).toBe(description);
  expect(restored.Sheets.Отчёт.A6.v).toBe(0);
  expect(restored.Sheets.Отчёт['!rows'][5].hpt).toBeGreaterThan(60);
  expect(styles).toMatch(/wrapText="(?:true|1)"/);
  expect(styles).toContain('style="thin"');
  expect(styles).toContain('F0F4FC');
});
test('print output escapes user content and keeps zero values', () => {
  const html = buildReportHtml(report);
  expect(html).not.toContain('<script>alert(1)</script>');
  expect(html).not.toContain('<img src=x');
  expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
  expect(html).toContain('<td>0</td>');
  expect(html).toContain('Блок «Насос» &amp; панель');
});
test('empty reports still contain their headings and explain the absence of rows', async () => {
  const rows = await collectReportRows(async () => ({ rows: [], count: 0 }));
  const empty = {
    ...report,
    sections: [{ ...report.sections[0], rows: [] }]
  };
  expect(rows).toEqual([]);
  const workbook = buildReportWorkbook(empty);

  expect(workbook.SheetNames).toEqual(['Отчёт']);
  expect(workbook.Sheets.Отчёт.A6.v).toBe('Нет записей за выбранный период');
  expect(buildReportHtml(empty)).toContain('Нет записей за выбранный период');
});

test('поиск без переменных сохраняет пустую таблицу с графиком в обоих форматах', () => {
  const empty = { ...report, sections: [{
    name: 'Значения переменных', columns: ['Переменная', 'Было', 'Стало'], rows: [], sparkPaths: []
  }] };
  const csv = XLSX.utils.sheet_to_csv(buildReportWorkbook(empty).Sheets.Отчёт);
  expect(csv).toContain('Переменная,Было,Стало,График');
  expect(csv).not.toContain('Нет записей');
  expect(buildReportHtml(empty)).toContain('<th>График</th>');
  expect(buildReportHtml(empty)).not.toContain('Нет записей');
});
