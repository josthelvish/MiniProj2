import API_URL from "./config.js";

// Pedido à API com o token no header Authorization, como nos restantes serviços do projeto.
// Devolve o JSON da resposta ({ http, code, type, body }); em caso de erro, lança um Error
// com uma mensagem em português (os serviços originais só tratavam o código 401).
export async function request(method, path, token, body) {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: token
    },
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  let data = null;
  try {
    data = await response.json();
  } catch (error) {
    data = null;
  }

  if (response.ok) return data;
  throw Error(errorMessage(response.status, data));
}

const MESSAGES = {
  401: "Não está autorizado a executar esta ação! Volte a iniciar sessão.",
  403: "Esta operação está reservada a administradores.",
  404: "O registo não foi encontrado.",
  500: "Ocorreu um erro no servidor. Tente novamente."
};

// Nomes dos campos usados nas mensagens de validação (código 406)
const FIELD_NAMES = {
  name: "nome",
  type: "tipo",
  group: "grupo animal",
  "contact.email": "email",
  "links.logo": "logótipo",
  "links.website": "website",
  "links.photo": "foto",
  "links.orcid": "ORCID",
  "sponsorship.start_date": "data de início",
  "sponsorship.end_date": "data de fim",
  "sponsorship.amount": "montante",
  animals: "animais"
};

function errorMessage(status, data) {
  if (status === 406 && Array.isArray(data)) {
    const fields = data.map(error => FIELD_NAMES[error.param] || error.param);
    return `Dados inválidos: ${Array.from(new Set(fields)).join(", ")}.`;
  }
  return MESSAGES[status] || `Erro inesperado (${status}).`;
}
