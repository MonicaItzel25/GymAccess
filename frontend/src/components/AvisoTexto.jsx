// components/AvisoTexto.jsx
// Presenta el aviso de privacidad como documento: encabezado con versión,
// índice y secciones numeradas. El texto llega del servidor y no se modifica.

/** Separa el texto en título, introducción y secciones (`## `). */
function parseNotice(text) {
  const doc = { title: 'Aviso de privacidad', intro: [], sections: [] };
  for (const block of text.split('\n\n')) {
    if (block.startsWith('## ')) {
      doc.sections.push({ title: block.slice(3), blocks: [] });
    } else if (block.startsWith('# ')) {
      doc.title = block.slice(2);
    } else {
      (doc.sections.at(-1)?.blocks ?? doc.intro).push(block);
    }
  }
  return doc;
}

function Block({ text }) {
  if (!text.startsWith('- ')) return <p>{text}</p>;
  return (
    <ul>
      {text.split('\n').map((line) => {
        const item = line.slice(2);
        // «Etiqueta: detalle» resalta la etiqueta.
        const colon = item.indexOf(': ');
        return (
          <li key={item}>
            {colon > 0 ? <><strong>{item.slice(0, colon + 1)}</strong>{item.slice(colon + 1)}</> : item}
          </li>
        );
      })}
    </ul>
  );
}

export default function AvisoTexto({ notice }) {
  const { title, intro, sections } = parseNotice(notice.texto);
  return (
    <article className="aviso-texto">
      <header className="aviso-encabezado">
        <div className="aviso-marca">
          <img src="/img/logo-gymaccess-icono.png" alt="" aria-hidden="true" />
          <span>GymAccess</span>
        </div>
        <h1>{title}</h1>
        <p className="aviso-version">{`Versión ${notice.version}, vigente desde ${notice.fecha}`}</p>
        {intro.map((block) => (
          block.startsWith('- ')
            ? <Block key={block} text={block} />
            : <p key={block} className="aviso-nota">{block}</p>
        ))}
      </header>

      {sections.length > 0 && (
        <nav className="aviso-indice" aria-label="Contenido del aviso">
          <p>Contenido</p>
          <ol>
            {sections.map((section, index) => (
              <li key={section.title}>
                <a href={`#aviso-seccion-${index + 1}`}>{section.title}</a>
              </li>
            ))}
          </ol>
        </nav>
      )}

      {sections.map((section, index) => (
        <section key={section.title} id={`aviso-seccion-${index + 1}`} className="aviso-seccion">
          <h2>
            <span aria-hidden="true">{index + 1}</span>
            {section.title}
          </h2>
          {section.blocks.map((block) => <Block key={block} text={block} />)}
        </section>
      ))}
    </article>
  );
}
