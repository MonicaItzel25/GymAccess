// services/aviso.service.js
// Aviso de privacidad versionado (Sprint 5, D-04): un archivo `vN.md` por
// versión; el de número mayor es el vigente. ES Modules.

import fs from 'node:fs';

const folder = new URL('../content/aviso-privacidad/', import.meta.url);
let cached = null;

/** Aviso vigente: `{ version, fecha, texto }`. */
export function getNotice() {
  if (!cached) {
    const [latest] = fs.readdirSync(folder)
      .map((file) => ({ file, number: Number(file.match(/^v(\d+)\.md$/)?.[1]) }))
      .filter((entry) => entry.number > 0)
      .sort((a, b) => b.number - a.number);
    const [first, ...rest] = fs.readFileSync(new URL(latest.file, folder), 'utf8')
      .replace(/\r\n/g, '\n')
      .split('\n');
    cached = {
      version: `v${latest.number}`,
      fecha: first.replace('Vigente desde:', '').trim(),
      texto: rest.join('\n').trim(),
    };
  }
  return cached;
}
