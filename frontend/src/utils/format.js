// Funções de apresentação partilhadas pelas vistas.

// Escapa texto antes de o inserir em HTML (por exemplo, nos alertas "VER", que recebem HTML).
export function escapeHtml(text) {
  return String(text == null ? "" : text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Data ISO (2025-01-01T00:00:00.000Z) para o formato de um campo <input type="date">.
export function toDateInput(value) {
  return value ? String(value).substring(0, 10) : "";
}

// Data ISO para apresentação (dd/mm/aaaa).
export function formatDate(value) {
  const date = toDateInput(value);
  if (!date) return "—";
  const [year, month, day] = date.split("-");
  return `${day}/${month}/${year}`;
}
