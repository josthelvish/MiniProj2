// Valores de domínio partilhados pelas vistas (os mesmos que a API valida).

export const ANIMAL_GROUPS = [
  { value: "anfibio", label: "Anfíbio" },
  { value: "ave", label: "Ave" },
  { value: "mamifero", label: "Mamífero" },
  { value: "peixe", label: "Peixe" },
  { value: "reptil", label: "Réptil" }
];

export const SPONSOR_TYPES = [
  { value: "empresa", label: "Empresa" },
  { value: "ong", label: "ONG" },
  { value: "particular", label: "Particular" }
];

function labelOf(list, value) {
  const item = list.find(entry => entry.value === value);
  return item ? item.label : value || "—";
}

export const groupLabel = value => labelOf(ANIMAL_GROUPS, value);
export const sponsorTypeLabel = value => labelOf(SPONSOR_TYPES, value);
