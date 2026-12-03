// database/sembrar-cuentas-demo.mjs
// Crea cuentas ficticias de demostración (2 recepcionistas, 7 entrenadores y
// 10 clientes con acceso) y genera un PDF con sus correos y contraseñas.
// Solo AGREGA datos: no borra ni modifica registros existentes; si un correo ya
// existe, lo omite. El PDF contiene contraseñas: se guarda fuera del
// repositorio y no debe subirse.
//
// Uso (desde backend/):
//   Pruebas:     node --env-file=.env.test ../database/sembrar-cuentas-demo.mjs <ruta.pdf>
//   Producción:  CONFIRMAR_PRODUCCION=si node --env-file=.env.production \
//                  ../database/sembrar-cuentas-demo.mjs <ruta.pdf>
// MODIFICA la base indicada: en producción, ejecutar solo con respaldo previo.

import { createWriteStream } from 'node:fs';
import { pathToFileURL } from 'node:url';
import bcrypt from '../backend/node_modules/bcrypt/bcrypt.js';
import PDFDocument from '../backend/node_modules/pdfkit/js/pdfkit.js';
import mysql from '../backend/node_modules/mysql2/promise.js';
import { buildSslOptions } from '../backend/src/config/runtime.js';
import { armarCuentas } from './cuentas-demo.lib.mjs';

const BASE_PRUEBAS = 'gym_db_pruebas';
const RONDAS_HASH = 10;

export function validarDestino(env) {
  if (!env.DB_NAME || !env.DB_HOST) throw new Error('Faltan DB_HOST o DB_NAME en el archivo de entorno.');
  if (env.DB_NAME !== BASE_PRUEBAS && env.CONFIRMAR_PRODUCCION !== 'si') {
    throw new Error(
      `El destino es «${env.DB_NAME}», no ${BASE_PRUEBAS}. Para sembrar en producción define CONFIRMAR_PRODUCCION=si.`
    );
  }
}

async function insertar(conexion, cuenta) {
  const [existe] = await conexion.query('SELECT 1 FROM usuarios WHERE correo = ?', [cuenta.correo]);
  if (existe.length) return false;
  const hash = await bcrypt.hash(cuenta.password, RONDAS_HASH);
  const [usuario] = await conexion.query(
    'INSERT INTO usuarios (nombre, correo, password, rol) VALUES (?, ?, ?, ?)',
    [`${cuenta.nombre} ${cuenta.apellido}`, cuenta.correo, hash, cuenta.rol]
  );
  if (cuenta.rol === 'entrenador') {
    await conexion.query(
      'INSERT INTO entrenadores (id_usuario, especialidad) VALUES (?, ?)',
      [usuario.insertId, cuenta.especialidad]
    );
  }
  if (cuenta.rol === 'cliente') {
    const [cliente] = await conexion.query('SELECT 1 FROM clientes WHERE correo = ?', [cuenta.correo]);
    if (!cliente.length) {
      await conexion.query(
        'INSERT INTO clientes (nombre, apellido, correo) VALUES (?, ?, ?)',
        [cuenta.nombre, cuenta.apellido, cuenta.correo]
      );
    }
  }
  return true;
}

function escribirPdf(ruta, creadas, omitidas) {
  const doc = new PDFDocument({ margin: 48, size: 'A4', info: { Title: 'Cuentas de demostración de GymAccess' } });
  doc.pipe(createWriteStream(ruta));
  doc.font('Helvetica-Bold').fontSize(18).text('GymAccess: cuentas de demostración');
  doc.moveDown(0.3).font('Helvetica').fontSize(10).fillColor('#b91c1c')
    .text('Documento confidencial: contiene contraseñas. No lo subas al repositorio ni lo compartas.');
  doc.fillColor('#000').moveDown(0.3)
    .text('Datos ficticios. Dirección: https://gymaccess-2pt1.onrender.com');
  const titulos = { recepcionista: 'Recepcionistas', entrenador: 'Entrenadores', cliente: 'Clientes' };
  for (const rol of ['recepcionista', 'entrenador', 'cliente']) {
    const grupo = creadas.filter((c) => c.rol === rol);
    if (!grupo.length) continue;
    doc.moveDown(0.8).font('Helvetica-Bold').fontSize(13).text(`${titulos[rol]} (${grupo.length})`);
    doc.moveDown(0.2);
    for (const c of grupo) {
      if (doc.y > 760) doc.addPage();
      const etiqueta = c.especialidad ? `${c.nombre} ${c.apellido}  (${c.especialidad})` : `${c.nombre} ${c.apellido}`;
      doc.font('Helvetica-Bold').fontSize(10).text(etiqueta);
      doc.font('Courier').fontSize(10).text(`Correo: ${c.correo}   Contraseña: ${c.password}`);
      doc.moveDown(0.25);
    }
  }
  if (omitidas.length) {
    doc.moveDown(0.8).font('Helvetica').fontSize(9).fillColor('#555')
      .text(`Ya existían y se omitieron (su contraseña no se cambió): ${omitidas.map((c) => c.correo).join(', ')}`);
  }
  doc.end();
}

async function main(env, rutaPdf) {
  validarDestino(env);
  if (!rutaPdf) throw new Error('Indica la ruta del PDF de salida.');
  const conexion = await mysql.createConnection({
    host: env.DB_HOST, port: Number(env.DB_PORT), user: env.DB_USER,
    password: env.DB_PASSWORD, database: env.DB_NAME, ssl: buildSslOptions(env),
  });
  const creadas = [];
  const omitidas = [];
  try {
    await conexion.beginTransaction();
    for (const cuenta of armarCuentas()) {
      (await insertar(conexion, cuenta) ? creadas : omitidas).push(cuenta);
    }
    await conexion.commit();
  } catch (error) {
    await conexion.rollback();
    throw error;
  } finally {
    await conexion.end();
  }
  escribirPdf(rutaPdf, creadas, omitidas);
  console.log(`Base: ${env.DB_NAME}. Cuentas creadas: ${creadas.length}. Omitidas por existir: ${omitidas.length}.`);
  console.log(`PDF: ${rutaPdf}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.env, process.argv[2]).catch((error) => {
    console.error(`No se pudo sembrar: ${error.message}`);
    process.exitCode = 1;
  });
}
