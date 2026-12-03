// components/PiePagina.jsx
// Pie de página con el aviso de privacidad, visible con o sin sesión. El enlace
// abre otra pestaña para no perder lo que se esté capturando.

import BotonInstalar from './BotonInstalar';

export default function PiePagina() {
  return (
    <footer className="pie-pagina">
      <span>© 2026 Gimnasio Vida Fitness · Proyecto académico GymAccess</span>
      <a href="/aviso-privacidad" target="_blank" rel="noreferrer">Aviso de privacidad</a>
      <BotonInstalar />
    </footer>
  );
}
