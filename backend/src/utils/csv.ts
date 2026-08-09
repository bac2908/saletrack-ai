import type { Response } from 'express';

type CsvValue = boolean | Date | null | number | string | undefined;

export interface CsvColumn<T> {
  header: string;
  value: (row: T) => CsvValue;
}

function serializeValue(value: CsvValue) {
  const text = value instanceof Date ? value.toISOString() : value === null || value === undefined ? '' : String(value);
  const injectionSafeText = /^\s*[=+\-@]/.test(text) || /^[\t\r\n]/.test(text) ? `'${text}` : text;
  return `"${injectionSafeText.replaceAll('"', '""')}"`;
}

export function createCsv<T>(rows: T[], columns: CsvColumn<T>[]) {
  const header = columns.map((column) => serializeValue(column.header)).join(',');
  const body = rows.map((row) => columns.map((column) => serializeValue(column.value(row))).join(',')).join('\r\n');

  return `\uFEFF${header}${body ? `\r\n${body}` : ''}\r\n`;
}

export function sendCsv(res: Response, csv: string, filename: string) {
  res
    .status(200)
    .set({
      'Cache-Control': 'no-store',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Type': 'text/csv; charset=utf-8',
    })
    .send(csv);
}

export function datedFilename(prefix: string, now = new Date()) {
  return `${prefix}-${now.toISOString().slice(0, 10)}.csv`;
}
