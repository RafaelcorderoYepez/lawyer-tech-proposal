/** Renderiza Markdown simple (encabezados, tablas, listas, citas, código) como texto enriquecido. */
export function MarkdownView({ markdown }: { markdown: string }) {
  const lines = markdown.split("\n");
  const blocks: React.ReactNode[] = [];
  let i = 0;
  let key = 0;

  const inline = (text: string): React.ReactNode[] =>
    text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).filter(Boolean).map((part, idx) => {
      if (part.startsWith("**") && part.endsWith("**"))
        return (
          <strong key={idx} className="font-semibold text-slate-900">
            {part.slice(2, -2)}
          </strong>
        );
      if (part.startsWith("`") && part.endsWith("`"))
        return (
          <code key={idx} className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[0.8em] text-slate-700">
            {part.slice(1, -1)}
          </code>
        );
      return <span key={idx}>{part}</span>;
    });

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) {
      i++;
      continue;
    }

    // Bloque de código
    if (line.trim().startsWith("```")) {
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) code.push(lines[i++]);
      i++;
      blocks.push(
        <pre
          key={key++}
          className="overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] leading-relaxed text-slate-700"
        >
          {code.join("\n")}
        </pre>,
      );
      continue;
    }

    // Tabla
    if (line.trim().startsWith("|")) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        const raw = lines[i].trim();
        if (!/^\|[\s\-|:]+\|$/.test(raw)) rows.push(raw.split("|").slice(1, -1).map((c) => c.trim()));
        i++;
      }
      const [head, ...body] = rows;
      blocks.push(
        <div key={key++} className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full border-collapse text-sm">
            <thead className="bg-slate-50">
              <tr>
                {head?.map((c, ci) => (
                  <th key={ci} className="border-b border-slate-200 px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {inline(c)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {body.map((r, ri) => (
                <tr key={ri} className="odd:bg-white even:bg-slate-50/50">
                  {r.map((c, ci) => (
                    <td key={ci} className="border-b border-slate-100 px-3 py-2 text-slate-700">
                      {inline(c)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }

    // Listas
    if (/^\s*[-*] /.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*] /.test(lines[i])) items.push(lines[i++].trim().slice(2));
      blocks.push(
        <ul key={key++} className="list-disc space-y-1 pl-5 text-sm text-slate-700">
          {items.map((it, idx) => (
            <li key={idx}>{inline(it)}</li>
          ))}
        </ul>,
      );
      continue;
    }

    // Cita destacada
    if (line.startsWith("> ")) {
      blocks.push(
        <div key={key++} className="rounded-lg border-l-4 border-[#0284C7] bg-sky-50 px-4 py-3 text-sm text-slate-700">
          {inline(line.slice(2))}
        </div>,
      );
      i++;
      continue;
    }

    if (line.startsWith("### ")) {
      blocks.push(
        <h4 key={key++} className="pt-1 text-sm font-semibold text-slate-900">
          {inline(line.slice(4))}
        </h4>,
      );
      i++;
      continue;
    }
    if (line.startsWith("## ")) {
      blocks.push(
        <h3 key={key++} className="border-b border-slate-200 pb-1 pt-2 text-base font-semibold text-[#0047AB]">
          {inline(line.slice(3))}
        </h3>,
      );
      i++;
      continue;
    }
    if (line.startsWith("# ")) {
      blocks.push(
        <h2 key={key++} className="text-xl font-bold tracking-tight text-slate-900">
          {inline(line.slice(2))}
        </h2>,
      );
      i++;
      continue;
    }

    blocks.push(
      <p key={key++} className="text-sm leading-relaxed text-slate-700">
        {inline(line)}
      </p>,
    );
    i++;
  }

  return <div className="space-y-3">{blocks}</div>;
}
