# MiniProj2 — Animalec

Réplica local do projeto **Animalec** (livro *Desenvolvimento Avançado para a Web*, FCA), com a integração de duas novas entidades na área de administração:

- **Patrocinadores** (`sponsors`): um patrocinador pode patrocinar vários animais, e um animal pode ter vários patrocinadores (sem repetir o mesmo patrocinador no mesmo animal).
- **Especialistas** (`experts`): cada especialista pertence a um grupo animal (anfíbio, ave, mamífero, peixe ou réptil) e é especialista de todos os animais desse grupo.

O projeto base foi também atualizado para funcionar com as versões atuais do Node.js e do MongoDB, e foram corrigidos alguns erros e problemas de segurança do código original.

## Estrutura

```
MiniProj2/
├── backend/    API REST — Node.js, Express, MongoDB (Mongoose)   → http://localhost:8080
└── frontend/   SPA — Vue.js 2, Vuex, Vue Router, BootstrapVue     → http://localhost:8081
```

## Pré-requisitos

| Ferramenta | Versão | Notas |
|---|---|---|
| [Node.js](https://nodejs.org/) | 20.12 ou superior | Testado com Node.js 26. |
| npm | incluído no Node.js | |
| [MongoDB Community Server](https://www.mongodb.com/try/download/community) | 6 ou superior | A correr em `localhost:27017`. |
| [Vue CLI](https://cli.vuejs.org/) | 5 | Opcional, para usar o Vue UI: `npm install -g @vue/cli` |
| [Studio 3T](https://studio3t.com/) | — | Opcional, para importar os dados de teste. |


## 1. Base de dados

A API usa a base de dados **`test`** da instância MongoDB local (`mongodb://localhost:27017/test`).

1. Importe para a base de dados `test` local as coleções da base de dados de testes indicada no enunciado (`animals`, `users`, `quizzes`, `questions`, …). Com o Studio 3T Community Edition: exporte as coleções da origem em formato **BSON (mongodump folder)** e importe-as na ligação local com **Import Collections → BSON Folder**, selecionando a pasta que contém a subpasta `test`.
2. Se a base de dados de testes já tiver coleções `sponsors` ou `experts` criadas por terceiros, com outra estrutura, renomeie-as (por exemplo, para `sponsors_legacy` e `experts_legacy`) para não se misturarem com as da aplicação.

## 2. Back-end (API)

```bash
cd backend
npm install
cp .env.example .env      # opcional: ajustar a ligação ao MongoDB, a porta e o email
npm start
```

No arranque deve aparecer:

```
---Connected to DB
Your app is listening on 8080
```

A configuração é lida do ficheiro `.env`, que não é versionado (ver `.env.example`). Sem esse ficheiro, a API usa os valores por omissão: `mongodb://localhost:27017/test` e a porta `8080`. As credenciais de email só são necessárias para o formulário de contactos.

## 3. Front-end

```bash
cd frontend
npm install
npm run serve
```

A aplicação fica disponível em **http://localhost:8081**. O endereço da API está definido em `frontend/src/api/config.js` (`http://localhost:8080`) e pode ser alterado, sem mexer no código, com a variável `VUE_APP_API_URL` num ficheiro `frontend/.env.local`.

Se `npm install` falhar com um erro `ERESOLVE`, repita com `npm install --legacy-peer-deps`.

## Arranque com o Vue UI

Em alternativa aos comandos `npm start` e `npm run serve`:

1. Execute `vue ui` num terminal. O painel abre em `http://localhost:8000`.
2. **Importar** → pasta `backend` → **Tarefas → start → Executar tarefa**.
3. **Importar** → pasta `frontend` → **Tarefas → serve → Executar tarefa**.

## 4. Conta de administração

As credenciais de teste são **`admin` / `admin`**. Se a conta não existir na base de dados importada (o login devolve `403 UsernamePasswordWrong`), crie-a através da própria API, com a API em execução:

```bash
curl -X POST http://localhost:8080/users \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Administrador",
    "type": "admin",
    "birth_date": "1990-01-01",
    "description": "Conta de administracao local",
    "location": { "city": "Lisboa", "district": "Lisboa", "country": "Portugal" },
    "auth": { "username": "admin", "password": "admin" }
  }'
```

A API cifra a password e gera as chaves dos tokens. Depois, entre na aplicação com `admin` / `admin` e abra **ADMIN** no menu.

## Utilização

Na **Página de Administração** (`/admin`), os cartões **Patrocinadores** e **Especialistas** dão acesso à gestão das novas entidades:

- **Patrocinadores:** listar, adicionar, editar, ver e remover. Na edição, a secção *Animais patrocinados* permite associar e retirar animais; cada animal só pode ser associado uma vez. Ao remover um patrocinador, este é retirado automaticamente dos animais que patrocinava.
- **Especialistas:** listar, adicionar, editar, ver e remover. O grupo animal é obrigatório; na edição, a secção *Animais do grupo* mostra, só para consulta, os animais de que o especialista é especialista.

As listas mostram uma tabela em ecrãs largos e cartões em ecrãs pequenos.

## API das novas entidades

Todos os pedidos exigem o token devolvido por `POST /auth` no header `Authorization`. A leitura está disponível para qualquer utilizador autenticado; a escrita é reservada a administradores (`403 AdminRequired`).

| Método | Endpoint | Descrição |
|---|---|---|
| `GET` | `/sponsors` · `/experts` | Listar |
| `POST` | `/sponsors` · `/experts` | Criar |
| `GET` | `/sponsors/:id` · `/experts/:id` | Obter |
| `PUT` | `/sponsors/:id` · `/experts/:id` | Atualizar |
| `DELETE` | `/sponsors/:id` · `/experts/:id` | Remover |
| `PUT` | `/sponsors/activate/:id` · `/sponsors/deactivate/:id` | Ativar / desativar (idem para `/experts`) |
| `GET` | `/sponsors/:id/animals` | Animais patrocinados |
| `PUT` | `/sponsors/:id/animals` | Definir os animais patrocinados — corpo: `{ "animals": ["<_id>", ...] }` |
| `GET` | `/experts/:id/animals` | Animais do grupo do especialista |

As respostas seguem o formato do projeto base: `{ "http": 200, "code": "SponsorFound", "type": "success", "body": ... }`. Os dados inválidos são rejeitados com `406` e a lista dos campos em erro.

## Resolução de problemas

| Sintoma | Causa provável |
|---|---|
| A API termina com um erro `ECONNREFUSED` e sem "Connected to DB" | O MongoDB não está a correr (`brew services list`). |
| Login devolve `403 UsernamePasswordWrong` | A conta `admin` não existe — ver o passo 4. |
| Pedidos do Postman (versão web) falham com *Cloud Agent Error* | A versão web não chega ao `localhost`: usar o Postman Desktop Agent ou a aplicação para computador. |
| Alterações ao `backend` sem efeito | O processo Node.js não recarrega alterações: reinicie `npm start`. |
