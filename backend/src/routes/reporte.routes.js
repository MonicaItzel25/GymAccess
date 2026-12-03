// routes/reporte.routes.js
// Reportes y exportación a PDF y Word (Sprint 4): solo administrador. ES Modules.

import { Router } from 'express';
import { autenticar } from '../middlewares/auth.js';
import { autorizar } from '../middlewares/authorize.js';
import { validar } from '../validators/validar.js';
import { RULES } from '../validators/reporte.validators.js';
import { build } from '../services/reporte.service.js';
import { toDocx } from '../services/reportDocx.service.js';
import { toPdf } from '../services/reportPdf.service.js';
import { todayInZone } from '../services/notificacion.service.js';
import { enviarOk, envolverControlador } from '../utils/response.js';

const PDF_TYPE = 'application/pdf';
const DOCX_TYPE = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

const router = Router();
router.use(autenticar);
router.use(autorizar('administrador'));

/** Registra la consulta y su descarga con la misma validación. */
function register(path, kind) {
  router.get(path, RULES[kind], validar, envolverControlador(async (req, res) => {
    const { etiquetas_filtros: _labels, ...report } = await build(kind, req.query);
    return enviarOk(res, report);
  }));
  // PDF con el formato de factura; el de pagos conserva su nombre de factura.
  router.get(`${path}/pdf`, RULES[kind], validar, envolverControlador(async (req, res) => {
    const report = await build(kind, req.query);
    const buffer = await toPdf(report);
    // El nombre no incluye datos personales ni valores de los filtros.
    const range = report.periodo
      ? `${report.periodo.desde}-${report.periodo.hasta}`
      : todayInZone();
    const base = kind === 'pagos' ? 'factura-pagos' : `reporte-${kind}`;
    res.set({
      'Content-Type': PDF_TYPE,
      'Content-Disposition': `attachment; filename="${base}-${range}.pdf"`,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    return res.send(buffer);
  }));
  router.get(`${path}/docx`, RULES[kind], validar, envolverControlador(async (req, res) => {
    const report = await build(kind, req.query);
    const buffer = await toDocx(report);
    // El nombre no incluye datos personales ni valores de los filtros.
    const range = report.periodo
      ? `${report.periodo.desde}-${report.periodo.hasta}`
      : todayInZone();
    res.set({
      'Content-Type': DOCX_TYPE,
      'Content-Disposition': `attachment; filename="reporte-${kind}-${range}.docx"`,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    return res.send(buffer);
  }));
}

register('/financieros/pagos', 'pagos');
register('/financieros/adeudos', 'adeudos');
register('/operativos/clientes', 'clientes');
register('/operativos/membresias', 'membresias');
register('/operativos/accesos', 'accesos');

export default router;
