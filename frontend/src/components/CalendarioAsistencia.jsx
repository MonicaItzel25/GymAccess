// components/CalendarioAsistencia.jsx
// Calendario del mes actual que marca los días con accesos. Usa solo los
// accesos reales recibidos: no inventa asistencia.

const SEMANA = [
  ['L', 'lunes'], ['M', 'martes'], ['X', 'miércoles'], ['J', 'jueves'],
  ['V', 'viernes'], ['S', 'sábado'], ['D', 'domingo'],
];

function dosDigitos(numero) {
  return String(numero).padStart(2, '0');
}

export default function CalendarioAsistencia({ now, accesses }) {
  const year = now.getFullYear();
  const month = now.getMonth();
  const prefijo = `${year}-${dosDigitos(month + 1)}`;
  const diasDelMes = new Date(year, month + 1, 0).getDate();
  // Semana que empieza en lunes: 0 = lunes … 6 = domingo.
  const huecos = (new Date(year, month, 1).getDay() + 6) % 7;

  const porDia = new Map();
  for (const acceso of accesses) {
    const fecha = String(acceso.fecha).slice(0, 10);
    if (!fecha.startsWith(prefijo)) continue;
    const dia = Number(fecha.slice(8, 10));
    const actual = porDia.get(dia) ?? { autorizados: 0, rechazados: 0 };
    if (acceso.resultado === 'autorizado') actual.autorizados += 1;
    else actual.rechazados += 1;
    porDia.set(dia, actual);
  }
  const diasConAcceso = [...porDia.values()].filter((d) => d.autorizados > 0).length;
  const textoMes = now.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' });
  const nombreMes = textoMes.charAt(0).toUpperCase() + textoMes.slice(1);

  return (
    <section className="tarjeta panel-inicio calendario" aria-label="Asistencia del mes">
      <header>
        <h2>Asistencia</h2>
        <span className="calendario-mes">{nombreMes}</span>
      </header>
      <div className="calendario-semana" aria-hidden="true">
        {SEMANA.map(([letra]) => <span key={letra}>{letra}</span>)}
      </div>
      <ol className="calendario-dias">
        {Array.from({ length: huecos }, (_, i) => <li key={`h${i}`} className="vacio" aria-hidden="true" />)}
        {Array.from({ length: diasDelMes }, (_, i) => {
          const dia = i + 1;
          const datos = porDia.get(dia);
          const clases = [
            dia === now.getDate() ? 'hoy' : '',
            datos?.autorizados ? 'con-acceso' : '',
            datos && !datos.autorizados ? 'solo-rechazo' : '',
          ].filter(Boolean).join(' ');
          const total = datos ? datos.autorizados + datos.rechazados : 0;
          return (
            <li key={dia} className={clases || undefined} title={`${dia}: ${total} accesos`}>
              {dia}
              {total > 0 && <span className="solo-lectores">{`, ${total} accesos`}</span>}
            </li>
          );
        })}
      </ol>
      <p className="calendario-resumen">
        <strong>{diasConAcceso}</strong>
        {diasConAcceso === 1 ? ' día con accesos autorizados' : ' días con accesos autorizados'}
      </p>
    </section>
  );
}
