// components/BotonInstalar.jsx
// Ofrece instalar GymAccess como aplicación cuando el navegador lo permite
// (evento beforeinstallprompt). No aparece si ya está instalada.

import { useEffect, useState } from 'react';
import { estaInstalada } from '../utils/pwa';

export default function BotonInstalar() {
  const [oferta, setOferta] = useState(null);
  const [instalada, setInstalada] = useState(() => estaInstalada());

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

  if (!oferta || instalada) return null;

  async function instalar() {
    oferta.prompt();
    await oferta.userChoice?.catch(() => null);
    setOferta(null);
  }

  return (
    <button type="button" className="boton-instalar secundario" onClick={instalar}>
      Instalar aplicación
    </button>
  );
}
