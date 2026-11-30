// components/ConsentimientoCampo.jsx
// Casilla de aceptación expresa con enlace al aviso. El enlace abre otra
// pestaña para no perder lo capturado en el formulario.

export default function ConsentimientoCampo({ id, label, checked, onChange }) {
  return (
    <div className="campo">
      <label htmlFor={id}>
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
        />{' '}
        {label}
      </label>
      <a href="/aviso-privacidad" target="_blank" rel="noreferrer">Ver aviso de privacidad</a>
    </div>
  );
}
