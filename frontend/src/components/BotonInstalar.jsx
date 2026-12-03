// components/BotonInstalar.jsx
// Ofrece instalar GymAccess como aplicación. Si el navegador permite instalar
// (evento beforeinstallprompt) lanza la instalación; si no, muestra cómo
// hacerlo desde el menú del navegador. No aparece si ya está instalada.

import { useEffect, useState } from 'react';
import { estaInstalada } from '../utils/pwa';

export default function BotonInstalar() {
  const [oferta, setOferta] = useState(null);
  const [instalada, setInstalada] = useState(() => estaInstalada());
  const [ayuda, setAyuda] = useState(false);

  useEffect(() => {
    const alOfrecer = (evento) => {
      evento.preventDefault();
      setOferta(evento);
    };
    const alInstalar = () => {
      setOferta(null);
      setInstalada(true);
    };
    window.addEventListener('beforeinstallprompt', alOfrecer);
    window.addEventListener('appinstalled', alInstalar);
    return () => {
      window.removeEventListener('beforeinstallprompt', alOfrecer);
      window.removeEventListener('appinstalled', alInstalar);
    };
  }, []);

  if (instalada) return null;

  async function instalar() {
    if (!oferta) {
      setAyuda((visible) => !visible);
      return;
    }
    oferta.prompt();
    await oferta.userChoice?.catch(() => null);
    setOferta(null);
  }

  return (
    <div className="instalar-aplicacion">
      <button
        type="button"
        className="boton-instalar secundario"
        onClick={instalar}
        aria-expanded={oferta ? undefined : ayuda}
      >
        Instalar aplicación
      </button>
      {ayuda && !oferta && (
        <p className="instalar-ayuda" role="status">
          Abre el menú del navegador (⋮) y elige «Instalar GymAccess», o usa el ícono de
          instalar de la barra de direcciones. Funciona en Chrome, Edge y Brave.
        </p>
      )}
    </div>
  );
}
