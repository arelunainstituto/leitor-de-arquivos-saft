/**
 * Utilidades para exportação de dados
 */

interface ExportOptions {
  filename?: string;
  delimiter?: string;
}

/**
 * Exporta dados para CSV
 */
export function exportToCSV<T extends Record<string, any>>(
  data: T[],
  columns: { key: keyof T; label: string }[],
  options: ExportOptions = {}
) {
  const { filename = "export.csv", delimiter = "," } = options;

  // Cabeçalho
  const header = columns.map((col) => col.label).join(delimiter);

  // Linhas
  const rows = data.map((row) =>
    columns
      .map((col) => {
        const value = row[col.key];
        // Escapar valores com vírgulas ou aspas
        if (typeof value === "string" && (value.includes(delimiter) || value.includes('"'))) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value;
      })
      .join(delimiter)
  );

  const csv = [header, ...rows].join("\n");

  // Download
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Exporta dados para JSON
 */
export function exportToJSON<T>(data: T, options: ExportOptions = {}) {
  const { filename = "export.json" } = options;

  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: "application/json;charset=utf-8;" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Gera PDF simples (placeholder - em produção usaria jsPDF ou similar)
 */
export function exportToPDF<T extends Record<string, any>>(
  data: T[],
  columns: { key: keyof T; label: string }[],
  options: ExportOptions = {}
) {
  const { filename = "export.pdf" } = options;

  // Por enquanto, converte para HTML e imprime
  // Em produção, usaria jsPDF ou pdfmake
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>${filename}</title>
      <style>
        body { font-family: Arial, sans-serif; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #4f46e5; color: white; }
        tr:nth-child(even) { background-color: #f9fafb; }
      </style>
    </head>
    <body>
      <h1>${filename.replace(".pdf", "")}</h1>
      <table>
        <thead>
          <tr>
            ${columns.map((col) => `<th>${col.label}</th>`).join("")}
          </tr>
        </thead>
        <tbody>
          ${data
            .map(
              (row) => `
            <tr>
              ${columns.map((col) => `<td>${row[col.key]}</td>`).join("")}
            </tr>
          `
            )
            .join("")}
        </tbody>
      </table>
    </body>
    </html>
  `;

  const printWindow = window.open("", "", "width=800,height=600");
  if (printWindow) {
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  }
}
