// services/reportPdf.service.js
// Factura de pagos en PDF con el formato de la plantilla de factura del
// proyecto: franja lateral, título en color de marca, datos del destinatario,
// tabla con líneas finas, totales y recuadro de total. Se genera completa en
// memoria; por encima del límite se rechaza sin recortar. ES Modules.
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

/** Columnas de la tabla: ancho relativo para repartir el ancho útil. */
const COLUMNAS = [
  { clave: 'fecha_pago', titulo: 'FECHA', peso: 13, alinear: 'left' },
  { clave: 'cliente', titulo: 'CLIENTE', peso: 26, alinear: 'left' },
  { clave: 'id_membresia', titulo: 'MEMBRESÍA', peso: 16, alinear: 'center' },
  { clave: 'metodo_pago', titulo: 'MÉTODO', peso: 16, alinear: 'left' },
  { clave: 'estado', titulo: 'ESTADO', peso: 14, alinear: 'left' },
  { clave: 'monto', titulo: 'MONTO', peso: 15, alinear: 'right', dinero: true },
];

function medidas() {
  const total = COLUMNAS.reduce((suma, c) => suma + c.peso, 0);
  let x = MARGEN.izq;
  return COLUMNAS.map((c) => {
    const ancho = (c.peso / total) * ANCHO;
    const medida = { ...c, x, ancho };
    x += ancho;
    return medida;
  });
}

const valorDe = (columna, fila) => {
  const valor = fila[columna.clave];
  if (valor === null || valor === undefined || valor === '') return '—';
  return columna.dinero ? dinero.format(valor) : String(valor);
};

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

function encabezado(doc, report, generado) {
  doc.image(LOGO, MARGEN.izq, 50, { width: 150 });

  doc.fillColor(COLOR.marca).font('Helvetica-Bold').fontSize(25)
    .text('FACTURA DE PAGOS', MARGEN.izq, 62, { width: ANCHO - 6, align: 'right' });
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
    .text(`PERIODO ${report.periodo.desde} A ${report.periodo.hasta}`, MARGEN.izq, 226);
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

function totales(doc, report, y) {
  const x = MARGEN.izq;
  doc.moveTo(x, y).lineTo(x + ANCHO, y).lineWidth(1.1).strokeColor(COLOR.linea).stroke();

  // Izquierda: resumen y notas.
  doc.fillColor(COLOR.tinta).font('Helvetica-Bold').fontSize(10.5).text('Resumen', x, y + 16);
  const filtros = report.etiquetas_filtros ?? [];
  doc.fillColor(COLOR.suave).font('Helvetica').fontSize(9)
    .text(`Pagos registrados: ${report.resultados.length}`, x, y + 32, { width: 220 })
    .text(`Filtros aplicados: ${filtros.length > 0 ? filtros.join('; ') : 'ninguno'}`, x, y + 46, { width: 220 });

  doc.fillColor(COLOR.tinta).font('Helvetica-Bold').fontSize(10.5).text('Notas', x, y + 92);
  doc.fillColor(COLOR.suave).font('Helvetica').fontSize(9)
    .text('Documento informativo generado por GymAccess. No es un comprobante fiscal. '
      + 'Los importes se muestran separados por estado.', x, y + 108, { width: 220 });

  // Derecha: importes por estado y recuadro de total pagado.
  const etiquetaX = x + ANCHO - 190;
  let fila = y + 16;
  for (const [estado, importe] of Object.entries(report.totales_por_estado ?? {})) {
    doc.fillColor(COLOR.tinta).font('Helvetica').fontSize(10)
      .text(mayuscula(estado), etiquetaX, fila, { width: 90 })
      .text(dinero.format(importe), etiquetaX + 90, fila, { width: 100, align: 'right' });
    fila += 18;
  }
  const pagado = report.totales_por_estado?.pagado ?? 0;
  const barraY = fila + 14;
  doc.rect(etiquetaX - 12, barraY, 202, 32).fill(COLOR.marca);
  doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(10.5)
    .text('TOTAL PAGADO', etiquetaX, barraY + 11, { width: 100, lineBreak: false })
    .text(dinero.format(pagado), etiquetaX + 80, barraY + 11, { width: 96, align: 'right', lineBreak: false });
}

/**
 * Genera la factura de pagos. `compress: false` solo se usa en pruebas para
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
      info: { Title: 'Factura de pagos', Author: 'GymAccess', Creator: 'GymAccess' },
    });
    const partes = [];
    doc.on('data', (parte) => partes.push(parte));
    doc.on('end', () => resolve(Buffer.concat(partes)));
    doc.on('error', reject);

    const cols = medidas();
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
