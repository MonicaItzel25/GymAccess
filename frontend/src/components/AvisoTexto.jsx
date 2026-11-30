// components/AvisoTexto.jsx
// Muestra el texto del aviso de privacidad (títulos, listas y párrafos).

export default function AvisoTexto({ notice }) {
  const blocks = notice.texto.split('\n\n');
  return (
    <div className="aviso-texto">
      <p className="etiqueta">{`Versión ${notice.version}, vigente desde ${notice.fecha}`}</p>
      {blocks.map((block, index) => {
        const key = `${index}-${block.slice(0, 20)}`;
        if (block.startsWith('## ')) return <h2 key={key}>{block.slice(3)}</h2>;
        if (block.startsWith('# ')) return <h1 key={key}>{block.slice(2)}</h1>;
        if (block.startsWith('- ')) {
          return (
            <ul key={key}>
              {block.split('\n').map((line) => <li key={line}>{line.slice(2)}</li>)}
            </ul>
          );
        }
        return <p key={key}>{block}</p>;
      })}
    </div>
  );
}
