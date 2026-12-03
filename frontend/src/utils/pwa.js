// utils/pwa.js
// Apoyo de la aplicación instalable (PWA): registro del service worker y
// detección de si se puede ofrecer la instalación.

/** Registra el service worker solo en producción y en navegadores compatibles. */
export function registrarServiceWorker(entorno = {}) {
  const {
    produccion = import.meta.env.PROD,
    navegador = typeof navigator === 'undefined' ? undefined : navigator,
    ventana = typeof window === 'undefined' ? undefined : window,
  } = entorno;
  if (!produccion || !navegador || !ventana || !('serviceWorker' in navegador)) return false;

  const registrar = () => {
    navegador.serviceWorker.register('/sw.js').catch(() => {
      // Sin service worker la aplicación sigue funcionando; solo no es instalable.
    });
  };
  if (ventana.document?.readyState === 'complete') registrar();
  else ventana.addEventListener('load', registrar, { once: true });
  return true;
}

/** Indica si la aplicación ya se abrió como app instalada. */
export function estaInstalada(ventana = window) {
  return Boolean(
    ventana.matchMedia?.('(display-mode: standalone)').matches || ventana.navigator?.standalone
  );
}
