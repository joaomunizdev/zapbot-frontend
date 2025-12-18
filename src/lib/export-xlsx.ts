type TableRow = Record<string, unknown>;

function formatValue(value: unknown) {
  if (value === null || value === undefined) return "";
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

export function downloadInvalidItemsXlsx(items: TableRow[], fileName = "erros-importacao.xlsx") {
  if (!items.length) return;
  const columns = Array.from(new Set(items.flatMap((item) => Object.keys(item))));

  const styles = `
    table { border-collapse: collapse; width: 100%; font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: #0b1224; color: #e2e8f0; }
    th { background: #16a34a; color: #f8fafc; padding: 10px 8px; text-align: left; border: 1px solid #0f172a; font-weight: 600; }
    td { padding: 8px; border: 1px solid #1f2a44; }
    tr:nth-child(even) td { background: #0f172a; }
  `;

  const headerRow = columns.map((column) => `<th>${column}</th>`).join("");
  const bodyRows = items
    .map((item) => {
      const cells = columns.map((column) => `<td>${formatValue(item[column])}</td>`).join("");
      return `<tr>${cells}</tr>`;
    })
    .join("");

  const html = `
    <html>
      <head>
        <meta charset="UTF-8" />
        <style>${styles}</style>
      </head>
      <body>
        <table>
          <thead><tr>${headerRow}</tr></thead>
          <tbody>${bodyRows}</tbody>
        </table>
      </body>
    </html>
  `;

  const blob = new Blob([html], { type: "application/vnd.ms-excel" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
