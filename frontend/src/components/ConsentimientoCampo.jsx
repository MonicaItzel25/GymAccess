// components/ConsentimientoCampo.jsx
// Casilla de aceptación expresa con enlace al aviso. El enlace abre otra
// pestaña para no perder lo capturado en el formulario.

export default function ConsentimientoCampo({ id, label, checked, onChange }) {
  return (
    <div className="campo consentimiento">
      <label className="opcion" htmlFor={id}>
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span>{label}</span>
      </label>
      <a href="/aviso-privacidad" target="_blank" rel="noreferrer">Ver aviso de privacidad</a>
    </div>
  );
}
