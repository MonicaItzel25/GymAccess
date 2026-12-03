// services/reportPdf.service.js
// Reportes en PDF con el formato de la plantilla de factura del proyecto:
// franja lateral, título en color de marca, datos del destinatario, tabla con
// líneas finas, totales y recuadro de total. Sirve para los cinco reportes
// (pagos, adeudos, clientes, membresías y accesos): las columnas salen de la
// definición del reporte. Se genera completo en memoria; por encima del límite
// se rechaza sin recortar. ES Modules.
//
// Es un documento informativo del gimnasio: no es un comprobante fiscal.

import { readFileSync } from 'node:fs';
import PDFDocument from 'pdfkit';
import { ErrorServicio } from '../utils/errorServicio.js';
import { MAX_ROWS } from './reportDocx.service.js';
import { TIME_ZONE } from './notificacion.service.js';

const LOGO = readFileSync(new URL('../content/factura/logo.png', import.meta.url));

const COLOR = {
  fondo: '#ffffff',
  tinta: '#1f2933',
  suave: '#52606d',
  marca: '#f05a24',
  linea: '#1f2933',
  fila: '#d9dde3',
};
const PAGINA = { ancho: 595.28, alto: 841.89 };
const MARGEN = { izq: 58, der: 56 };
const ANCHO = PAGINA.ancho - MARGEN.izq - MARGEN.der;
const FILA = 21;
const LIMITE_Y = 742; // por debajo se abre otra página
const ESPACIO_TOTALES = 190;

const dinero = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });
const mayuscula = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1);

/** Ancho relativo de cada columna; las no listadas reciben 16. */
const PESOS = {
  fecha_pago: 14, fecha: 14, hora: 11, fecha_registro: 16, fecha_inicio: 16, fecha_fin: 16,
  cliente: 26, estado: 14, monto: 15, id_membresia: 16, motivo_rechazo: 22,
};
const CENTRADAS = ['id_membresia', 'hora'];

/** Columnas de la tabla a partir de la definición del reporte. */
function medidas(columnas) {
  const base = columnas.map((c) => ({
    ...c,
    titulo: c.titulo.toUpperCase(),
    peso: PESOS[c.clave] ?? 16,
    dinero: c.formato === 'dinero',
    alinear: c.formato === 'dinero' ? 'right' : (CENTRADAS.includes(c.clave) ? 'center' : 'left'),
  }));
  const total = base.reduce((suma, c) => suma + c.peso, 0);
  let x = MARGEN.izq;
  return base.map((c) => {
    const ancho = (c.peso / total) * ANCHO;
    const medida = { ...c, x, ancho };
    x += ancho;
    return medida;
  });
}

const valorDe = (columna, fila) => {
  const valor = fila[columna.clave];
  if (valor === null || valor === undefined || valor === '') return columna.vacio ?? '—';
  return columna.dinero ? dinero.format(valor) : String(valor);
};

/** Suma importes en centavos para no acumular error decimal. */
const sumar = (filas, clave) => filas.reduce((total, f) => total + Math.round(Number(f[clave]) * 100), 0) / 100;

/** Fondo y adornos de cada página, como la plantilla de factura. */
function decorar(doc) {
  doc.rect(0, 0, PAGINA.ancho, PAGINA.alto).fill(COLOR.fondo);
  doc.rect(0, 0, 9, PAGINA.alto).fill(COLOR.tinta);
  // Pestaña superior derecha con borde inclinado.
  doc.polygon([PAGINA.ancho - 34, 36], [PAGINA.ancho, 36], [PAGINA.ancho, 196], [PAGINA.ancho - 34, 150])
    .fill(COLOR.marca);
  // Pestaña inferior izquierda.
  doc.polygon([9, 668], [44, 716], [44, PAGINA.alto], [9, PAGINA.alto]).fill(COLOR.marca);
}

/** El reporte de pagos conserva el nombre de factura; los demás usan su título. */
function tituloDe(report) {
  return report.tipo === 'pagos' || !report.tipo ? 'FACTURA DE PAGOS' : report.titulo.toUpperCase();
}

function encabezado(doc, report, generado) {
  doc.image(LOGO, MARGEN.izq, 50, { width: 150 });

  // El título se achica hasta caber a la derecha del logotipo, en una sola línea.
  const titulo = tituloDe(report);
  const anchoTitulo = ANCHO - 164;
  let tamano = 25;
  doc.font('Helvetica-Bold');
  while (tamano > 13 && doc.fontSize(tamano).widthOfString(titulo) > anchoTitulo) tamano -= 1;
  doc.fillColor(COLOR.marca).font('Helvetica-Bold').fontSize(tamano)
    .text(titulo, MARGEN.izq + 158, 62, { width: anchoTitulo, align: 'right', lineBreak: false });
  doc.fillColor(COLOR.tinta).font('Helvetica-Bold').fontSize(10.5)
    .text(generado, MARGEN.izq, 98, { width: ANCHO - 6, align: 'right' });

  doc.fillColor(COLOR.suave).font('Helvetica').fontSize(9.5)
    .text('PARA:', MARGEN.izq, 150, { width: ANCHO - 6, align: 'right' });
  doc.fillColor(COLOR.tinta).font('Helvetica-Bold').fontSize(16)
    .text('Administración del gimnasio', MARGEN.izq, 164, { width: ANCHO - 6, align: 'right' });
  doc.fillColor(COLOR.tinta).font('Helvetica').fontSize(10)
    .text('Gimnasio Vida Fitness', MARGEN.izq, 192, { width: ANCHO - 6, align: 'right' })
    .fillColor(COLOR.suave)
    .text('Proyecto académico GymAccess', MARGEN.izq, 206, { width: ANCHO - 6, align: 'right' });

  doc.fillColor(COLOR.tinta).font('Helvetica-Bold').fontSize(11)
    .text(report.periodo
      ? `PERIODO ${report.periodo.desde} A ${report.periodo.hasta}`
      : 'FOTOGRAFÍA DEL SALDO ACTUAL', MARGEN.izq, 226);
}

function encabezadoTabla(doc, cols, y) {
  doc.moveTo(MARGEN.izq, y).lineTo(MARGEN.izq + ANCHO, y).lineWidth(1.1).strokeColor(COLOR.linea).stroke();
  doc.fillColor(COLOR.tinta).font('Helvetica-Bold').fontSize(8.5);
  for (const c of cols) {
    doc.text(c.titulo, c.x + 4, y + 8, { width: c.ancho - 8, align: c.alinear, lineBreak: false });
  }
  const abajo = y + 26;
  doc.moveTo(MARGEN.izq, abajo).lineTo(MARGEN.izq + ANCHO, abajo).lineWidth(0.6).strokeColor(COLOR.linea).stroke();
  return abajo + 4;
}

/** Importes o conteos del bloque derecho y recuadro de total según el reporte. */
function resumenDerecho(report) {
  const filas = report.resultados;
  if (report.totales_por_estado) {
    return {
      lineas: Object.entries(report.totales_por_estado).map(([k, v]) => [mayuscula(k), dinero.format(v)]),
      caja: ['TOTAL PAGADO', dinero.format(report.totales_por_estado.pagado ?? 0)],
    };
  }
  if (report.tipo === 'adeudos') {
    return {
      lineas: [
        ['Precio', dinero.format(sumar(filas, 'precio_acordado'))],
        ['Pagado', dinero.format(sumar(filas, 'total_pagado'))],
      ],
      caja: ['TOTAL ADEUDO', dinero.format(sumar(filas, 'adeudo'))],
    };
  }
  const lineas = [];
  for (const [nombre, grupos] of Object.entries(report.conteos ?? {})) {
    if (nombre === 'total') continue;
    for (const [valor, cantidad] of Object.entries(grupos)) lineas.push([mayuscula(valor), String(cantidad)]);
  }
  return { lineas, caja: ['REGISTROS', String(filas.length)] };
}

function totales(doc, report, y) {
  const x = MARGEN.izq;
  doc.moveTo(x, y).lineTo(x + ANCHO, y).lineWidth(1.1).strokeColor(COLOR.linea).stroke();

  // Izquierda: resumen y notas.
  doc.fillColor(COLOR.tinta).font('Helvetica-Bold').fontSize(10.5).text('Resumen', x, y + 16);
  const filtros = report.etiquetas_filtros ?? [];
  const etiquetaRegistros = report.tipo === 'pagos' || !report.tipo ? 'Pagos registrados' : 'Registros';
  doc.fillColor(COLOR.suave).font('Helvetica').fontSize(9)
    .text(`${etiquetaRegistros}: ${report.resultados.length}`, x, y + 32, { width: 220 })
    .text(`Filtros aplicados: ${filtros.length > 0 ? filtros.join('; ') : 'ninguno'}`, x, y + 46, { width: 220 });

  doc.fillColor(COLOR.tinta).font('Helvetica-Bold').fontSize(10.5).text('Notas', x, y + 92);
  doc.fillColor(COLOR.suave).font('Helvetica').fontSize(9)
    .text('Documento informativo generado por GymAccess. No es un comprobante fiscal.',
      x, y + 108, { width: 220 });

  // Derecha: importes o conteos y recuadro de total.
  const { lineas, caja } = resumenDerecho(report);
  const etiquetaX = x + ANCHO - 190;
  let fila = y + 16;
  for (const [etiqueta, valor] of lineas) {
    doc.fillColor(COLOR.tinta).font('Helvetica').fontSize(10)
      .text(etiqueta, etiquetaX, fila, { width: 90 })
      .text(valor, etiquetaX + 90, fila, { width: 100, align: 'right' });
    fila += 18;
  }
  const barraY = fila + 14;
  doc.rect(etiquetaX - 12, barraY, 202, 32).fill(COLOR.marca);
  doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(10.5)
    .text(caja[0], etiquetaX, barraY + 11, { width: 100, lineBreak: false })
    .text(caja[1], etiquetaX + 80, barraY + 11, { width: 96, align: 'right', lineBreak: false });
}

/**
 * Genera el PDF de un reporte. `compress: false` solo se usa en pruebas para
 * poder revisar el contenido.
 */
export async function toPdf(report, now = new Date(), { compress = true } = {}) {
  if (report.resultados.length > MAX_ROWS) {
    throw new ErrorServicio(
      `El reporte supera ${MAX_ROWS} registros. Reduce el periodo o agrega filtros.`, 413
    );
  }
  const generado = mayuscula(now.toLocaleDateString('es-MX', {
    timeZone: TIME_ZONE, day: 'numeric', month: 'long', year: 'numeric',
  }));

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margin: 0,
      compress,
      info: { Title: report.titulo ?? 'Reporte', Author: 'GymAccess', Creator: 'GymAccess' },
    });
    const partes = [];
    doc.on('data', (parte) => partes.push(parte));
    doc.on('end', () => resolve(Buffer.concat(partes)));
    doc.on('error', reject);

    const cols = medidas(report.columnas);
    decorar(doc);
    encabezado(doc, report, generado);
    let y = encabezadoTabla(doc, cols, 262);

    if (report.resultados.length === 0) {
      doc.fillColor(COLOR.suave).font('Helvetica').fontSize(10)
        .text('No hay resultados para los criterios seleccionados.', MARGEN.izq + 4, y + 10);
      y += 40;
    }

    for (const fila of report.resultados) {
      if (y + FILA > LIMITE_Y) {
        doc.addPage();
        decorar(doc);
        y = encabezadoTabla(doc, cols, 56);
      }
      doc.fillColor(COLOR.tinta).font('Helvetica').fontSize(9);
      for (const c of cols) {
        const texto = valorDe(c, fila);
        const negrita = c.dinero ? 'Helvetica-Bold' : 'Helvetica';
        doc.font(negrita).text(texto, c.x + 4, y + 6, {
          width: c.ancho - 8, align: c.alinear, lineBreak: false, ellipsis: true,
        });
      }
      doc.moveTo(MARGEN.izq, y + FILA - 2).lineTo(MARGEN.izq + ANCHO, y + FILA - 2)
        .lineWidth(0.4).strokeColor(COLOR.fila).stroke();
      y += FILA;
    }

    if (y + ESPACIO_TOTALES > PAGINA.alto - 40) {
      doc.addPage();
      decorar(doc);
      y = 56;
    }
    totales(doc, report, y + 10);
    doc.end();
  });
}
