// components/PanelInicio.jsx
// Tarjeta de panel del inicio: título, enlace opcional y contenido.

import { Link } from 'react-router-dom';

export default function PanelInicio({ title, to, link, className = '', children }) {
  return (
    <section className={`tarjeta panel-inicio ${className}`} aria-label={title}>
      <header>
        <h2>{title}</h2>
        {to && <Link to={to}>{link}</Link>}
      </header>
      {children}
    </section>
  );
}
