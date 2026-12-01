// services/reportDocx.service.js
// Documento Word de un reporte (US-S4-07). Se genera completo en memoria antes
// de responder; por encima del límite se rechaza sin recortar. ES Modules.

import {
  Document, HeadingLevel, Packer, PageOrientation, Paragraph, Table, TableCell,
  TableRow, WidthType,
} from 'docx';
import { ErrorServicio } from '../utils/errorServicio.js';
import { TIME_ZONE } from './notificacion.service.js';

export const MAX_ROWS = 5000;
export const EMPTY_MESSAGE = 'No hay resultados para los criterios seleccionados.';

const money = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });
const capital = (text) => text.charAt(0).toUpperCase() + text.slice(1);

function cellText(column, row) {
  const value = row[column.clave];
  if (value === null || value === undefined || value === '') return column.vacio;
  return column.formato === 'dinero' ? money.format(value) : String(value);
}

const line = (text) => new Paragraph({ text });

/** El formato se define una vez en la tabla para gastar menos memoria. */
function table(columns, rows) {
  const row = (texts, options = {}) => new TableRow({
    ...options,
    children: texts.map((text) => new TableCell({
      children: [new Paragraph({ text, style: options.tableHeader ? 'TableHead' : 'TableText' })],
    })),
  });
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    margins: { top: 60, bottom: 60, left: 90, right: 90 },
    rows: [
      row(columns.map((c) => c.titulo), { tableHeader: true }),
      ...rows.map((data) => row(columns.map((c) => cellText(c, data)))),
    ],
  });
}

/** Resumen: importes por estado en pagos; conteos en los operativos. */
function summary(report) {
  const lines = [`Registros: ${report.resultados.length}`];
  for (const [state, total] of Object.entries(report.totales_por_estado ?? {})) {
    lines.push(`${capital(state)}: ${money.format(total)}`);
  }
  for (const [name, groups] of Object.entries(report.conteos ?? {})) {
    if (name === 'total') continue;
    for (const [value, count] of Object.entries(groups)) lines.push(`${capital(value)}: ${count}`);
  }
  return lines.map(line);
}

export async function toDocx(report, now = new Date()) {
  if (report.resultados.length > MAX_ROWS) {
    throw new ErrorServicio(
      `El reporte supera ${MAX_ROWS} registros. Reduce el periodo o agrega filtros.`, 413
    );
  }
  const generated = now.toLocaleString('es-MX', { timeZone: TIME_ZONE });
  const filters = report.etiquetas_filtros ?? report.filtros;
  const document = new Document({
    creator: 'GymAccess',
    title: report.titulo,
    styles: {
      default: { document: { run: { font: 'Calibri' } } },
      paragraphStyles: [
        { id: 'TableText', name: 'Texto de tabla', run: { size: 18 } },
        { id: 'TableHead', name: 'Encabezado de tabla', run: { size: 18, bold: true } },
      ],
    },
    sections: [{
      properties: { page: { size: { orientation: PageOrientation.LANDSCAPE } } },
      children: [
        new Paragraph({ text: 'GymAccess', heading: HeadingLevel.TITLE }),
        new Paragraph({ text: report.titulo, heading: HeadingLevel.HEADING_1 }),
        line(`Fecha de generación: ${generated}`),
        line(report.periodo
          ? `Periodo: ${report.periodo.desde} a ${report.periodo.hasta}`
          : 'Fotografía del saldo actual'),
        line(`Filtros aplicados: ${filters.length > 0 ? filters.join('; ') : 'ninguno'}`),
        new Paragraph({ text: 'Resumen', heading: HeadingLevel.HEADING_2 }),
        ...summary(report),
        new Paragraph({ text: 'Resultados', heading: HeadingLevel.HEADING_2 }),
        report.resultados.length > 0
          ? table(report.columnas, report.resultados)
          : line(EMPTY_MESSAGE),
      ],
    }],
  });
  return Packer.toBuffer(document);
}
