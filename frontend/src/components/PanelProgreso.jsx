// components/PanelProgreso.jsx
// Panel de progreso con barras que se llenan al aparecer. Cada barra muestra una
// proporción calculada con datos reales; sin datos se indica y queda vacía.

/** Porcentaje entero seguro: 0 cuando no hay base para calcular. */
export function porcentaje(parte, total) {
  if (!total || total <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((parte / total) * 100)));
}

export default function PanelProgreso({ titulo, items }) {
  return (
    <section className="tarjeta panel-inicio panel-progreso" aria-label={titulo}>
      <header>
        <h2>{titulo}</h2>
      </header>
      <ul className="progreso-lista">
        {items.map((item) => (
          <li key={item.etiqueta}>
            <div className="progreso-cabecera">
              <span>{item.etiqueta}</span>
              <strong>{item.texto}</strong>
            </div>
            <div
              className="progreso-barra"
              role="progressbar"
              aria-label={item.etiqueta}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={item.porcentaje}
            >
              <span style={{ '--avance': item.porcentaje / 100 }} />
            </div>
            <small>{item.nota}</small>
          </li>
        ))}
      </ul>
    </section>
  );
}
