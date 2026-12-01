// middlewares/security.js
// Protecciones web y límite de solicitudes sin dependencias nuevas
// (Sprint 6, FR-005 y FR-006). ES Modules.

const HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(self), microphone=(), geolocation=()',
  // Sin restringir scripts: el reconocimiento facial se ejecuta en el navegador.
  'Content-Security-Policy': "frame-ancestors 'none'; object-src 'none'; base-uri 'self'",
};

export function securityHeaders({ production = false } = {}) {
  return (req, res, next) => {
    res.set(HEADERS);
    if (production) {
      res.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    next();
  };
}

/** Dirección del visitante detrás del proxy del proveedor. */
function clientAddress(req) {
  return req.headers['cf-connecting-ip'] || req.ip || 'desconocida';
}

/** Máximo de solicitudes por dirección en una ventana; en memoria. */
export function rateLimit({ max, windowMs = 60000, now = Date.now }) {
  const windows = new Map();
  let nextSweep = 0;

  function limiter(req, res, next) {
    const time = now();
    if (time >= nextSweep) {
      for (const [key, entry] of windows) if (entry.end <= time) windows.delete(key);
      nextSweep = time + windowMs;
    }
    const key = clientAddress(req);
    let entry = windows.get(key);
    if (!entry || entry.end <= time) {
      entry = { count: 0, end: time + windowMs };
      windows.set(key, entry);
    }
    entry.count += 1;
    if (entry.count <= max) return next();
    res.set('Retry-After', String(Math.ceil((entry.end - time) / 1000)));
    return res.status(429).json({ ok: false, message: 'Demasiadas solicitudes; espera un momento' });
  }

  limiter.size = () => windows.size;
  return limiter;
}
