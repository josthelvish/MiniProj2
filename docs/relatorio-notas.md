# MiniProj2 — Notas para o relatório

Registo das decisões técnicas e das atualizações feitas ao projeto base Animalec, pela ordem em que foram tomadas. Cada secção está redigida para poder ser usada diretamente no relatório.

---

## 1. Análise do projeto base

O projeto base Animalec é composto por uma API REST em Node.js/Express com persistência em MongoDB (através do ODM Mongoose 5.7) e por uma SPA em Vue.js 2.6 com Vuex, Vue Router e BootstrapVue, criada com o Vue CLI 4. O projeto foi desenvolvido entre 2019 e 2020. Antes de o replicar, analisou-se a compatibilidade das suas dependências com o ambiente de desenvolvimento atual: macOS, Node.js 26.12.1, npm 11.20.0 e Vue CLI 5.0.9 (instalado globalmente, usado para o Vue UI).

Esta análise identificou quatro problemas (P1 a P4) que impediam ou punham em risco a execução local do projeto, ou a sua publicação num repositório Git. Foram tratados antes da implementação das novas entidades:

| # | Problema | Componente | Tratado em |
|---|---|---|---|
| P1 | Credenciais em texto simples no código | Back-end | Secção 4 |
| P2 | Driver MongoDB desatualizado face ao servidor atual | Back-end | Secção 5 |
| P3 | Incompatibilidade do webpack 4 com o OpenSSL 3 (Node.js 17+) | Front-end | Secção 6 |
| P4 | Endereço da API apontado para um serviço que já não existe | Front-end | Secção 6 |
| P5 | Biblioteca JWT incompatível com o Node.js 25+ (`SlowBuffer` removido) | Back-end | Secção 9 |
| P6 | Links multimédia dos animais acedidos por posição | Front-end | Secção 11 |
| P7 | Constantes Vuex em falta (lista de utilizadores vazia) | Front-end | Secção 12 |
| P8 | API devolve o hash da password e as chaves dos tokens | Back-end / Front-end | Secção 15 |
| P9 | Sessão perdida ao recarregar a página | Front-end | Secção 16 |
| P10 | Tema (CSS) não carregado ao recarregar rotas com mais de um nível | Front-end | Secção 19.7 |

Três problemas só se manifestaram durante os testes: P5, no primeiro arranque da API, e P6 e P7, ao percorrer a área de administração do front-end. A análise revelou ainda duas fragilidades no código original que não impedem a execução e que, por isso, não foram corrigidas nesta fase. Estão descritas na secção 7.

## 2. Estrutura do repositório MiniProj2

O repositório MiniProj2 reúne num único local o back-end (API Express) e o front-end (SPA Vue.js), em pastas separadas, para que o projeto possa ser replicado e avaliado como um todo. Ficaram excluídos do repositório os artefactos da tarefa anterior que não fazem parte da aplicação (o protótipo HTML5 estático e o exemplo fornecido), as dependências instaladas (`node_modules`) e os ficheiros com credenciais. Um `.gitignore` na raiz do repositório aplica estas exclusões aos dois projetos.

## 3. Necessidade de alterar a API

A integração das entidades Patrocinador (Sponsor) e Especialista (Expert) não pode limitar-se ao front-end. A API original não disponibiliza endpoints para estas entidades e o schema Mongoose do Animal funciona em modo estrito, o que significa que qualquer campo não declarado, como a lista de patrocinadores de um animal, é descartado sem erro ao gravar. Foi, por isso, necessário estender também o back-end com os modelos, controladores, rotas e mensagens das novas entidades, seguindo a mesma organização em camadas do projeto original (`models`, `controllers`, `routes`, `messages`).

## 4. P1 — Credenciais em texto simples no código

**Problema.** O ficheiro `config/config.js` da API continha, em texto simples, a connection string da base de dados remota de testes, com utilizador e password, e as credenciais (endereço e *app password*) da conta Gmail usada pelo formulário de contactos.

**Causa.** No projeto original, toda a configuração estava concentrada num único ficheiro JavaScript versionado, sem distinguir parâmetros de funcionamento de dados sensíveis.

**Impacto.** Ao publicar o código num repositório Git, estas credenciais ficariam expostas a qualquer pessoa com acesso ao repositório e permaneceriam no histórico de versões, mesmo que fossem apagadas mais tarde. Além disso, a ligação à base de dados estava fixa no código, o que obrigava a editar código-fonte para mudar de ambiente (remoto ou local).

**Solução adotada.** Os valores sensíveis e dependentes do ambiente foram retirados do código e passaram a ser lidos de variáveis de ambiente: `MONGODB_URI`, `PORT`, `EMAIL_SERVICE`, `EMAIL_USER` e `EMAIL_PASS`. Estas variáveis são carregadas de um ficheiro `.env` local, excluído do Git pelo `.gitignore`. O repositório inclui um ficheiro `.env.example` com a lista de variáveis esperadas, sem valores sensíveis. O carregamento usa a função nativa `process.loadEnvFile` do Node.js (disponível a partir da versão 20.12). Na ausência do ficheiro, ou em versões anteriores do Node.js, a API usa valores por omissão seguros, com destaque para a ligação à base de dados local `mongodb://localhost:27017/test` pedida no enunciado.

**Alternativas consideradas.** A biblioteca `dotenv` é a solução mais comum para carregar ficheiros `.env`, mas acrescentaria uma dependência que a versão atual do Node.js torna desnecessária. Substituir diretamente os valores no `config.js` pelos da instalação local resolveria a ligação, mas manteria as credenciais de email no código versionado.

**Ficheiros alterados.** `config/config.js` (alterado), `.env.example` (novo), `.env` (novo, local e não versionado) e `.gitignore` na raiz (novo).

**Validação.** *(a preencher após o arranque da API: confirmar a ligação à base de dados local e que `.env` não aparece em `git status`)*

## 5. P2 — Driver MongoDB desatualizado (atualização do Mongoose)

**Problema.** A API usava o Mongoose 5.7.12, que inclui a versão 3.3 do driver oficial MongoDB para Node.js, para ligar a uma instância local de MongoDB instalada agora, numa versão muito mais recente.

**Causa.** O driver 3.3 foi lançado em 2019 e só suporta oficialmente versões do servidor MongoDB até à 4.2. As versões atuais do servidor introduziram alterações ao protocolo de comunicação e às opções de ligação.

**Impacto.** Risco de falha na ligação, de comportamento imprevisível em algumas operações, e de avisos de opções obsoletas sempre que a API arranca. As opções `reconnectTries` e `autoReconnect`, definidas em `init/db.js`, não se aplicam ao modo *unified topology* que o próprio projeto ativa (`useUnifiedTopology: true`).

**Solução adotada.** O Mongoose foi atualizado para a versão 5.13 (`^5.13.22`), a última da série 5, que inclui o driver 3.7 com melhor compatibilidade com os servidores atuais. As opções `reconnectTries` e `autoReconnect` foram retiradas da configuração da ligação.

**Alternativas consideradas.** As versões 6, 7 e 8 do Mongoose oferecem compatibilidade total com o servidor atual, mas deixaram de suportar *callbacks*. Todos os controladores do projeto base usam *callbacks*, pelo que esta atualização obrigaria a reescrever a camada de acesso a dados inteira, com um risco de regressões desproporcionado para o objetivo do trabalho. A atualização dentro da série 5 mantém a API de programação inalterada.

**Ficheiros alterados.** `package.json` (versão do Mongoose) e `init/db.js` (opções de ligação).

**Validação.** A API ligou-se com sucesso à base de dados local logo no primeiro arranque (mensagem "---Connected to DB"), com o Mongoose 5.13.23 e o driver MongoDB 3.7.4. As operações de leitura e escrita foram confirmadas pelos testes descritos na secção 10.

## 6. P3 e P4 — Front-end: compatibilidade com o Node.js atual e endereço da API

### P3 — Incompatibilidade do webpack 4 com o OpenSSL 3

**Problema.** O servidor de desenvolvimento do front-end (`vue-cli-service serve`) não arranca nas versões atuais do Node.js e termina com o erro `ERR_OSSL_EVP_UNSUPPORTED`.

**Causa.** O Vue CLI 4.0.5 usa o webpack 4, que calcula os *hashes* dos módulos com o algoritmo MD4 através do módulo `crypto` do Node.js. A partir do Node.js 17, o Node.js passou a incluir o OpenSSL 3, que deixou de disponibilizar o MD4 por omissão por ser considerado inseguro.

**Impacto.** Sem correção, o front-end não pode ser executado em nenhuma versão do Node.js com suporte ativo. A única alternativa seria instalar o Node.js 16, que já não recebe atualizações de segurança.

**Solução adotada.** Foi acrescentada ao `vue.config.js` uma correção mínima que redireciona os pedidos de *hash* MD4 para SHA-256 antes de o webpack ser carregado. A correção não altera o comportamento da aplicação: estes *hashes* servem apenas para identificar os módulos durante a compilação. Funciona em macOS, Linux e Windows, e não exige variáveis de ambiente nem flags na linha de comandos, pelo que a tarefa *serve* do Vue UI funciona sem configuração adicional. No mesmo ficheiro, a porta do servidor de desenvolvimento foi fixada na 8081, porque a API ocupa a 8080. Mais tarde, o endereço do servidor foi também fixado em `localhost`: por omissão, o Vue CLI 4 indica ao browser o IP do computador na rede local para o canal de recarregamento automático (sockjs). Quando o computador mudou de rede, o browser continuava a tentar esse IP antigo e registava sucessivos erros `ERR_CONNECTION_TIMED_OUT` em `/sockjs-node/info`, e a página deixava de se atualizar automaticamente quando o código mudava.

**Alternativas consideradas.**
- **Usar Node.js 16:** dispensa qualquer alteração, mas obriga a usar uma versão sem suporte e a gerir várias versões do Node.js na mesma máquina.
- **Definir `NODE_OPTIONS=--openssl-legacy-provider` no script `serve`:** tem o mesmo efeito, mas a sintaxe de variáveis de ambiente nos scripts npm não funciona em Windows.
- **Migrar para o Vue CLI 5 (webpack 5):** é a solução definitiva, mas implica atualizar várias dependências de compilação (loaders e ESLint), com risco de incompatibilidades que não estão relacionadas com os objetivos do trabalho. Fica como alternativa se a correção mínima se revelar insuficiente.

**Ficheiros alterados.** `vue.config.js`.

### P4 — Endereço da API apontado para um serviço que já não existe

**Problema.** O ficheiro `src/api/config.js` apontava para `https://fcawebbook2.herokuapp.com`, a instância da API publicada pelos autores no Heroku.

**Causa.** O Heroku descontinuou o seu plano gratuito em 2022, e a instância deixou de estar disponível.

**Impacto.** Todos os pedidos do front-end, incluindo o login, falhariam.

**Solução adotada.** O endereço passou a ser `http://localhost:8080`, onde corre a API local. Pode ser alterado sem mexer no código através da variável de ambiente `VUE_APP_API_URL` (por exemplo, num ficheiro `.env.local`), seguindo a convenção do Vue CLI.

**Ficheiros alterados.** `src/api/config.js`.

**Validação (P3 e P4).** A tarefa *serve* do Vue UI arrancou sem erros no Node.js 26.12.1, com a aplicação disponível em `http://localhost:8081`. O login com `admin` / `admin` funcionou e a lista de animais foi carregada a partir da API local, o que confirma a comunicação entre o front-end e o back-end.

## 7. Fragilidades do código original não tratadas nesta fase

A análise identificou duas fragilidades no back-end original que não impedem a execução e que, por isso, não foram corrigidas, para não alterar o comportamento do projeto base:

- **Erros da base de dados terminam o servidor.** Os controladores tratam os erros da base de dados com `if (error) throw error` dentro de *callbacks*. Uma exceção lançada nesse contexto não é apanhada pelo Express e termina o processo Node.js, deixando a API indisponível até ser reiniciada.
- **Token malformado termina o servidor.** A função `checkAuth` lê o conteúdo do token com `JWT.decode` e acede a `payload.pk` sem verificar se a descodificação foi bem-sucedida. Um header `Authorization` com um valor que não seja um JWT válido provoca uma exceção e termina o servidor.

- **A sanitização remove a pontuação dos textos.** As rotas de criação usam `sanitizeBody(...).whitelist(...)` com uma lista de caracteres permitidos que só inclui letras, algarismos e o espaço. Vírgulas, pontos, hífenes e outros sinais são removidos sem aviso antes de o texto ser gravado. Isto é visível nos dados existentes: por exemplo, "alimenta-se" fica gravado como "alimentase" e "tigre-siberiano" como "tigresiberiano".

- **A sessão não sobrevive a um recarregamento da página (front-end).** *(Corrigido depois: ver secção 16.)* No módulo de autenticação, o login guarda o token com `localStorage.STORAGE_ACCESS_TOKEN = ...`, o que cria uma chave chamada literalmente "STORAGE_ACCESS_TOKEN". A leitura, por sua vez, procura a chave definida na constante (`localStorage.getItem(STORAGE_ACCESS_TOKEN)`, isto é, "user_token"). Como as chaves não coincidem, o token não é encontrado quando a página é recarregada, e o utilizador tem de voltar a autenticar-se. O mesmo acontece com o perfil.
- **Os filtros das listagens são passados diretamente ao MongoDB.** Os controladores usam `Model.find(req.query)`, o que permite enviar operadores do MongoDB na query string (por exemplo, `?name[$ne]=x`). Combinado com a exposição de campos sensíveis (secção 15), isto permitiria filtrar utilizadores pelo valor desses campos. Depois da correção da secção 15, esses campos deixaram de ser devolvidos, mas a passagem direta da query string mantém-se, porque está fora do âmbito deste trabalho.
- **As rotas do front-end não estão protegidas.** As rotas definem uma regra de acesso em `meta.rule`, mas não existe nenhum *navigation guard* (`router.beforeEach`) que a aplique, e as rotas de administração nem sequer a definem. Qualquer utilizador pode abrir uma página de administração escrevendo o endereço. Os dados continuam protegidos, porque a API exige um token válido em todos os pedidos de gestão.

Nos controladores das novas entidades, os erros são devolvidos ao cliente como resposta HTTP, em vez de serem lançados, para não repetir as duas primeiras fragilidades. Quanto à sanitização, as novas rotas validam o tipo e o formato de cada campo (por exemplo, email, URL, data e grupo animal), mas não aplicam esta lista de caracteres aos textos livres, para não corromper nomes próprios, endereços e descrições.

## 8. Migração da base de dados para o ambiente local

**Objetivo.** Replicar localmente a base de dados de testes do projeto, alojada num cluster MongoDB Atlas, numa instância MongoDB local (`localhost:27017`, base de dados `test`), migrando todas as coleções, views e buckets.

**Levantamento da origem.** A base de dados remota `test` tinha 7 coleções: `animals`, `experts`, `questions`, `quizzes`, `sponsors`, `users` e `users_animalec`. Não tinha views nem buckets GridFS. A coleção `user_levels`, referida na configuração da API, não existe na origem; a rota `/users/levels` devolve, por isso, uma lista vazia, sem impacto no front-end, que define os níveis de utilizador diretamente na store. A coleção `users_animalec` não é usada pela API.

**Método.** A ligação ao Atlas foi testada com sucesso no Studio 3T. O único passo sem resultado ("feature compatibility version: n/a") deve-se à falta de privilégios de administrador do utilizador de testes, e não afeta a leitura dos dados. A funcionalidade *Copy Database* do Studio 3T não está disponível na edição gratuita (Community Edition), pelo que a migração foi feita em dois passos com as funcionalidades disponíveis nessa edição: exportação de todas as coleções no formato BSON (estrutura de pastas do `mongodump`, comprimida em gzip), que preserva os tipos de dados e os índices, e importação desse conjunto para a base de dados `test` local através da importação *BSON Folder*. Na importação, a pasta de origem tem de ser a pasta que contém a subpasta da base de dados, e não a própria subpasta, seguindo a estrutura do `mongodump`. Como alternativa gratuita equivalente, identificou-se a ferramenta oficial `mongorestore` (MongoDB Database Tools), que lê os mesmos ficheiros com a opção `--gzip`.

**Verificação.** Após a importação, as 7 coleções ficaram disponíveis na base de dados local e foram consultadas com sucesso no Studio 3T e através da API. A coleção `users` tem 11 documentos e a coleção `animals` tem 10, distribuídos pelos cinco grupos. *(a completar: número de documentos das restantes coleções)*

**Coleções `sponsors` e `experts` pré-existentes.** A base de dados remota é partilhada e já continha coleções `sponsors` e `experts`, criadas por terceiros com estruturas diferentes das definidas na Tarefa 3.1. Por exemplo, os especialistas usavam um campo `speciality` em texto livre e uma lista `associated_species`, em vez do grupo animal, e os patrocinadores guardavam a lista de animais no próprio documento, em vez de no animal. Continham ainda dados pessoais de terceiros. Para não misturar estes documentos com os da aplicação, e sem perder a evidência de que a migração foi completa, as duas coleções foram renomeadas na base de dados local para `sponsors_legacy` e `experts_legacy`. Os nomes `sponsors` e `experts` ficaram livres para as coleções das novas entidades, seguindo a convenção de nomes do projeto (`animals`, `quizzes`). A base de dados remota não foi alterada.

**Valores do grupo animal.** Uma consulta aos valores distintos do campo `group` na coleção `animals` (`db.animals.distinct("group")`) devolveu exatamente cinco valores: `anfibio`, `ave`, `mamifero`, `peixe` e `reptil`, sem acentos e em minúsculas. Coincidem com os valores do formulário de animais do front-end e com os definidos para o Especialista na Tarefa 3.1. A relação Especialista ↔ Animal, que compara estes valores, pode por isso ser implementada sem normalizar dados.

## 9. P5 — Biblioteca JWT incompatível com o Node.js 25+ (atualização do jsonwebtoken)

**Problema.** No primeiro arranque, a API ligou-se com sucesso à base de dados local ("---Connected to DB"), mas terminou logo a seguir com o erro `TypeError: Cannot read properties of undefined (reading 'prototype')` no módulo `buffer-equal-constant-time`.

**Causa.** A autenticação da API usa a biblioteca `jsonwebtoken` 8.5.1, que depende de `jws` 3.2.2, que depende de `jwa` 1.4.1, que por sua vez depende de `buffer-equal-constant-time` 1.0.1. Este último módulo acede a `SlowBuffer.prototype` quando é carregado. A API `SlowBuffer` estava descontinuada há vários anos e foi removida no Node.js 25. O erro não estava previsto na análise inicial porque só se manifesta quando o módulo é carregado, durante o arranque.

**Impacto.** A API não conseguia arrancar em nenhuma versão do Node.js a partir da 25, incluindo a versão usada no desenvolvimento (26.12.1).

**Solução adotada.** A biblioteca `jsonwebtoken` foi atualizada para a versão 9 (`^9.0.2`). A partir da versão 1.4.2 da biblioteca `jwa`, a comparação em tempo constante passou a usar a função nativa `crypto.timingSafeEqual` do Node.js, deixando de depender de `buffer-equal-constant-time`. Esta atualização corrige também vulnerabilidades de segurança conhecidas da versão 8 do `jsonwebtoken`. As alterações incompatíveis da versão 9 dizem respeito a chaves assimétricas (RSA/ECDSA) e ao algoritmo `none`, que o projeto não usa: os tokens são assinados com HMAC e uma chave secreta por utilizador. Por isso, as chamadas `sign`, `verify` e `decode` dos controladores de autenticação e de utilizadores funcionam sem alterações.

Aproveitou-se para ativar a opção `useCreateIndex` na ligação do Mongoose, que elimina o aviso de descontinuação `collection.ensureIndex is deprecated` emitido ao criar o índice único do nome de utilizador.

**Alternativas consideradas.** Usar o Node.js 22 LTS evitaria o erro sem alterar dependências, mas obrigaria a manter uma versão diferente do Node.js só para este projeto. Forçar apenas a atualização da dependência indireta `jwa` (com `npm update` ou `overrides`) também resolveria o arranque, mas manteria as vulnerabilidades conhecidas do `jsonwebtoken` 8.

**Ficheiros alterados.** `package.json` (versão do `jsonwebtoken`) e `init/db.js` (opção `useCreateIndex`).

**Validação.** Após a reinstalação das dependências ficaram instalados o `jsonwebtoken` 9.0.3 e o `jwa` 2.0.1, que já não depende de `buffer-equal-constant-time`. A API arrancou sem erros e sem o aviso do `ensureIndex`, e a autenticação foi validada com sucesso (secção 10).

## 10. Conta de administração e validação da API

**Problema.** O enunciado indica as credenciais `admin` / `admin` para testar a API e o front-end. O primeiro pedido de autenticação (`POST /auth`) devolveu `403 UsernamePasswordWrong`.

**Causa.** Uma consulta à coleção `users` da base de dados migrada mostrou que não existe nenhum utilizador com o nome `admin`. A coleção tem 11 contas, quatro delas do tipo administrador, todas criadas por terceiros na base de dados partilhada e com passwords desconhecidas.

**Solução adotada.** A conta `admin` foi criada através da própria API, com um pedido `POST /users` (a rota pública de registo) com `type: "admin"`, username `admin` e password `admin`. Ao usar a API em vez de inserir o documento diretamente na base de dados, a conta é criada com a mesma lógica do projeto: a password é cifrada com bcrypt e as chaves usadas para assinar e verificar os tokens JWT são geradas pelo modelo `User`. As contas de terceiros não foram alteradas.

**Alternativas consideradas.** Alterar a password de uma das contas de administrador existentes, ou inserir o documento à mão no Studio 3T com um hash gerado à parte. Ambas foram rejeitadas: a primeira altera dados de terceiros, e a segunda contorna a lógica de criação de utilizadores da aplicação.

**Validação da API.** Os testes foram feitos no Postman. Como a versão web do Postman envia os pedidos a partir dos servidores da Postman, sem acesso ao `localhost`, foi necessário usar o Postman Desktop Agent.

| Pedido | Resultado |
|---|---|
| `POST /users` (criação da conta `admin`) | 201, conta criada |
| `POST /auth` com `admin` / `admin` | 200, token JWT devolvido no header `Authorization` |
| `GET /animals` com o token no header `Authorization` | 200 `AnimalFound`, 10 animais (4 mamíferos, 2 aves, 2 peixes, 1 réptil, 1 anfíbio) |

Para os testes seguintes, um script *post-response* no pedido de autenticação guarda o token numa variável da coleção do Postman (`{{token}}`), usada pelos restantes pedidos.

## 11. P6 — Links multimédia dos animais acedidos por posição

**Problema.** No front-end, ao abrir a edição de um animal (Administração → Animais → Editar), a página ficava completamente em branco.

**Causa.** Cada animal tem uma lista de links multimédia (`links`), em que cada elemento indica o tipo (`types`: `photo`, `video` ou `sound`) e o endereço (`url`). Várias vistas do front-end assumiam que esta lista tinha sempre três elementos, por uma ordem fixa: `links[0]` para a foto, `links[1]` para o vídeo e `links[2]` para o som. Os animais da base de dados migrada só têm o link da foto. Ao desenhar o campo do vídeo, `animal.links[1]` não existe, o que provoca um erro na renderização do componente e deixa a página em branco.

**Impacto.** A suposição tinha consequências em três vistas:
- **Editar animal:** a página ficava em branco para qualquer animal sem os três links.
- **Adicionar animal:** o formulário enviava sempre os três links. Com o vídeo ou o som por preencher (campos opcionais no formulário), a API rejeitava o pedido com o código 406, porque valida cada `url` como endereço válido.
- **Página pública do animal:** o botão "Ver vídeo" usava `links[1]` e dava erro ao ser clicado num animal sem vídeo.

**Solução adotada.** Foi criado o módulo `src/utils/animal-links.js`, que identifica cada link pelo seu tipo e não pela posição. Disponibiliza três funções: `normalizeLinks`, que devolve sempre os três links pela ordem foto, vídeo e som, criando vazios os que faltam; `filledLinks`, que remove os links sem endereço antes do envio para a API; e `getLinkUrl`, que devolve o endereço de um tipo de link. As três vistas passaram a usar este módulo:
- **Editar animal:** normaliza os links ao abrir, envia só os links preenchidos ao gravar, trabalha sobre uma cópia do animal, para que a lista não seja alterada antes de gravar, e volta à lista de animais se a página for aberta sem dados carregados (por exemplo, depois de recarregar o browser).
- **Adicionar animal:** envia só os links preenchidos.
- **Página pública do animal:** obtém a foto e o vídeo pelo tipo, e só mostra o botão "Ver vídeo" quando o animal tem vídeo.

**Alternativas consideradas.** Completar os dados na base de dados, acrescentando links vazios a todos os animais, resolveria o sintoma na edição, mas não a causa. Os links vazios não passam na validação da API e qualquer animal novo sem vídeo ou som voltaria a provocar o problema.

**Ficheiros alterados.** `src/utils/animal-links.js` (novo), `src/views/animals/EditAnimal.vue`, `src/views/animals/AddAnimal.vue` e `src/views/Animal.vue`.

**Validação.** O projeto compila sem erros (`vue-cli-service build`). No browser, o formulário de edição passou a abrir para os animais migrados e a gravação foi bem-sucedida. A criação de um animal só com foto foi aceite pela API, e a página pública de um animal sem vídeo abre sem o botão "Ver vídeo".

## 12. P7 — Constantes Vuex em falta (lista de utilizadores vazia)

**Problema.** Na área de administração do front-end, a página "Gestão de Utilizadores" mostrava o cabeçalho da tabela, mas nenhuma linha. Não aparecia nenhuma mensagem de erro.

**Diagnóstico.** No separador Network das ferramentas de programador, o pedido `GET /users` terminava com sucesso (código 200) e devolvia os utilizadores. Na consola do browser aparecia o erro `[vuex] expects string as the type, but found undefined`, lançado em `user.module.js`. O problema estava, portanto, no front-end, entre a resposta da API e a store.

**Causa.** O módulo Vuex de utilizadores (`store/users/user.module.js`) importa a constante `SET_USERS` do ficheiro `user.constants.js` e usa-a como nome da mutation que guarda a lista de utilizadores na store. A constante nunca foi declarada nesse ficheiro, que parece ter sido criado a partir das constantes de outro módulo. O import resulta em `undefined`, a mutation fica registada com o nome "undefined", e a chamada `commit(SET_USERS, ...)` falha. A lista recebida da API nunca chega à store nem à vista. O compilador assinala imports inexistentes apenas como avisos, pelo que o projeto original compilava normalmente com este erro.

A mesma verificação revelou um segundo caso no módulo de autenticação: a constante `AUTH_INFO` estava escrita com uma gralha (`AUTH_IBFO`) em `auth.constants.js`. A ação correspondente não é usada em nenhuma vista e contém um token de 2019 escrito diretamente no código. É, portanto, código sem efeito na aplicação.

**Solução adotada.** Foi declarada a constante `SET_USERS = "setUsers"` em `user.constants.js`, seguindo a convenção de nomes das restantes mutations do projeto (por exemplo, `SET_ANIMALS = "setAnimals"`). Em `auth.constants.js`, foi corrigida a gralha de `AUTH_IBFO` para `AUTH_INFO`. Depois destas correções, a compilação deixou de emitir avisos de imports inexistentes. A ação `AUTH_INFO` foi mais tarde reaproveitada para validar a sessão guardada no browser (secção 16).

**Ficheiros alterados.** `src/store/users/user.constants.js` e `src/store/auth/auth.constants.js`.

**Validação.** O projeto compila sem avisos de imports inexistentes e a página "Gestão de Utilizadores" passou a listar todas as contas existentes.

## 13. Conclusão da Fase 1 — Ambiente replicado e validado

No final da Fase 1, o projeto base Animalec está replicado e a funcionar localmente:

| Componente | Estado |
|---|---|
| MongoDB local (`localhost:27017`, base de dados `test`) | 7 coleções migradas da base de dados remota (secção 8) |
| API (Node.js 26 / Express / Mongoose 5.13), porta 8080 | Arranque sem erros nem avisos; autenticação JWT e endpoints validados no Postman (secção 10) |
| Front-end (Vue 2.6 / Vue CLI 4), porta 8081 | Login, listagem e edição de animais e listagem de utilizadores validados no browser |

Para chegar a este estado foi necessário corrigir sete problemas (P1 a P7): três de compatibilidade com as versões atuais do Node.js e do MongoDB, um de segurança, um de configuração, e dois erros do código original que só se manifestaram com os dados reais. As alterações ao projeto base foram mínimas e localizadas: cada uma corrige um problema identificado, mantém a arquitetura e as convenções do projeto, e está descrita nas secções anteriores.

## 14. Fase 2 — Análise da arquitetura do projeto base

### 14.1 Back-end (API REST)

**Arranque.** O ficheiro `app.js` cria a aplicação Express e chama, por esta ordem, três módulos de inicialização da pasta `init/`. O `db.js` abre a ligação ao MongoDB com o Mongoose e guarda-a numa variável global (`global.mongoConnection`), usada depois por todos os modelos. O `middleware.js` configura o CORS, aberto a qualquer origem e com o header `Authorization` exposto ao browser, e o processamento de JSON, formulários e cookies. O `router.js` associa cada prefixo de URL ao respetivo ficheiro de rotas (`/animals`, `/auth`, `/users`, `/quizzes`, `/questions`, `/users/levels`, `/emails`). O servidor só começa a aceitar pedidos depois de a ligação à base de dados estar estabelecida.

**Organização em camadas.** Cada entidade é implementada em quatro ficheiros com o mesmo nome base:
- **`routes/<entidade>.routes.js`**: define os endpoints com o `express.Router`. Em cada rota, encadeia o middleware de autenticação (`AuthController.checkAuth`), as regras de validação e sanitização do `express-validator` (por exemplo, `body('name').isString()` ou `param('id').isMongoId()`) e a função do controlador.
- **`controllers/<entidade>.controller.js`**: implementa as operações. Verifica o resultado das validações (`validationResult`; responde 406 se houver erros), executa a operação com o Mongoose, no estilo de *callbacks*, e responde com uma mensagem da entidade.
- **`models/<entidade>.model.js`**: define o schema Mongoose e regista o modelo na ligação global, com o nome da coleção lido de `config.mongodb.collections`.
- **`messages/<entidade>.messages.js`**: define as respostas possíveis, divididas em `success` e `error`, cada uma com o código HTTP, um código textual (por exemplo, `AnimalFound` ou `AnimalNotFound`) e o tipo.

**Contrato das respostas.** Todas as respostas têm a forma `{ http, code, type, body }`, em que `body` contém os dados devolvidos (um documento ou uma lista). O front-end lê sempre os dados a partir de `res.body`.

**Endpoints de cada entidade.** As entidades de gestão seguem o mesmo conjunto de endpoints: `GET /` (listar, com filtros opcionais na query string), `POST /` (criar), `GET /:id`, `PUT /:id` (atualizar com `$set` do corpo do pedido), `DELETE /:id`, e `PUT /activate/:id` e `PUT /deactivate/:id` (ativar e desativar sem apagar).

**Relações entre entidades.** As relações são guardadas como listas de identificadores no documento que referencia, e resolvidas com `populate` quando necessário. Por exemplo, `quiz.questions` é uma lista de identificadores de perguntas, e `animal.comments[].user` e `animal.evaluation` guardam identificadores de utilizadores.

**Autenticação.** O `POST /auth` compara a password com o hash bcrypt guardado no utilizador. Se coincidir, devolve um token JWT no header `Authorization` da resposta (sem o prefixo "Bearer"). O token é assinado com a chave privada do próprio utilizador e contém a sua chave pública; a validade é de 15 000 segundos, cerca de quatro horas. Nos pedidos seguintes, o `checkAuth` lê a chave pública do token, procura o utilizador correspondente e verifica a assinatura com a chave privada desse utilizador. Este desenho permite invalidar todos os tokens de um utilizador mudando as suas chaves.

### 14.2 Front-end (SPA Vue.js)

**Arranque e estrutura.** O `main.js` cria a instância Vue com o router, a store, o BootstrapVue e o `vue-simple-alert`, usado nos alertas e confirmações. O `App.vue` contém apenas a barra de navegação (`NavBar`) e o `<router-view>`. O código está organizado em `api/` (pedidos HTTP), `store/` (estado), `router/` (rotas), `views/` (páginas, agrupadas por entidade nas páginas de administração) e `components/` (componentes reutilizáveis: `NavBar`, `HeaderPage` — o título com o divisor —, `AdminOptionBox` — os cartões do menu de administração —, `Animal` e `QuizBox`).

**Camada de pedidos HTTP (`src/api/`).** Existe um serviço por entidade (`animal.service.js`, `user.service.js`, etc.), que usa a API `fetch` do browser. Cada método envia o token no header `Authorization`, devolve o JSON da resposta quando o pedido tem sucesso e, caso contrário, lança um `Error` com uma mensagem em português obtida a partir do código HTTP (função `handleResponses`). O endereço base da API está centralizado em `api/config.js`.

**Gestão de estado (Vuex).** A store tem um módulo raiz e um módulo com *namespace* por entidade: `auth`, `animal`, `user`, `quiz` e `question`. O módulo raiz guarda os níveis de utilizador e a ação de envio de email. Cada módulo de entidade é composto por dois ficheiros:
- **`<entidade>.constants.js`**: os nomes das ações (`FETCH_`, `ADD_`, `EDIT_`, `REMOVE_`) e das mutations (`SET_<ENTIDADES>`, `SET_MESSAGE`), usados como identificadores em vez de texto literal.
- **`<entidade>.module.js`**: o estado (a lista da entidade e a última mensagem), os getters (`get<Entidades>`, `get<Entidade>ById`, `getMessage`), as ações e as mutations. Cada ação devolve uma `Promise`, chama o serviço com o token guardado no módulo `auth` (`rootState.auth.token`) e faz *commit* da lista recebida ou da mensagem de sucesso ou erro.

As vistas despacham as ações (`this.$store.dispatch("animal/fetchAnimals")`) e leem os dados com `mapGetters`.

**Rotas.** O router usa o modo *history* e define 24 rotas, com carregamento sob demanda (*lazy loading*) das vistas secundárias. As rotas de administração seguem uma convenção uniforme: `/admin/<entidades>` para a lista, `/admin/<entidades>/add` para criar e `/admin/<entidades>/:<entidade>Id` para editar, com os nomes `list<Entidades>`, `add<Entidade>` e `edit<Entidade>`.

**Padrão das vistas de administração.** Cada entidade tem três vistas. A vista de lista obtém os dados ao ser criada, mostra uma tabela com ordenação por nome, mostra os detalhes num alerta (VER) e remove com confirmação (REMOVER). A vista de criação tem um `data()` com a mesma estrutura do modelo, envia-o à ação `ADD_`, mostra a mensagem e volta à lista. A vista de edição obtém o registo da store através do parâmetro da rota e envia as alterações à ação `EDIT_`.

### 14.3 Implicações para as novas entidades

A integração de Patrocinadores e Especialistas vai replicar estes padrões em ambas as camadas:
- **Back-end:** para cada entidade, um modelo, um controlador, um ficheiro de rotas e um ficheiro de mensagens, o registo da coleção em `config.js` e da rota em `init/router.js`. É ainda acrescentado o campo `sponsors` ao modelo `Animal`.
- **Front-end:** para cada entidade, um serviço, um ficheiro de constantes e um módulo Vuex com *namespace* registado na store, três vistas de administração e três rotas com a convenção acima, e um cartão no menu de administração. É ainda criado um componente reutilizável para a associação de animais a patrocinadores.

As fragilidades identificadas (secção 7) não serão replicadas no código novo.

## 15. P8 — A API devolvia o hash da password e as chaves dos tokens

**Problema.** As respostas que incluem utilizadores — login (`POST /auth`), `GET /auth`, `GET /users`, `GET /users/:id` e `PUT /users/:id` — devolviam o documento completo de cada utilizador, incluindo o hash da password (`auth.password`) e as duas chaves usadas nos tokens JWT (`auth.public_key` e `auth.private_key`). O problema foi assinalado por um colega no fórum da unidade curricular e confirmado neste projeto.

**Causa.** Os controladores enviam diretamente os documentos Mongoose (`message.body = user`), sem selecionar campos, e o modelo `User` não define que campos devem ficar de fora quando o documento é convertido em JSON.

**Impacto.** É uma vulnerabilidade grave. Qualquer utilizador autenticado podia obter a chave privada de qualquer outro utilizador através do `GET /users`. Como os tokens são assinados com essa chave, isso permitia criar tokens válidos em nome de outra pessoa, incluindo um administrador. Os hashes das passwords ficavam também expostos a ataques de força bruta. No front-end, o perfil do utilizador, com estes campos incluídos, era ainda guardado no `localStorage` do browser.

**Solução adotada.** Foi definida no modelo `User` uma transformação `toJSON` que remove `auth.password`, `auth.public_key` e `auth.private_key` sempre que um utilizador é convertido em JSON. A correção fica num único ponto e aplica-se automaticamente a todas as respostas, atuais e futuras, sem alterar os controladores. Os campos continuam disponíveis no servidor (por exemplo, para assinar e verificar tokens), porque a transformação só afeta a serialização.

**Consequências tratadas.** A rota `PUT /users/:id` aplicava `$set` a todo o corpo do pedido, e as vistas de edição de utilizador e de perfil reenviam o utilizador completo. Sem os campos sensíveis no front-end, o objeto `auth` seria substituído por inteiro e a password e as chaves seriam apagadas, impedindo esse utilizador de voltar a entrar. A análise revelou ainda que este fluxo já tinha um erro: os dois campos de password dos formulários estavam ligados ao mesmo valor e vinham preenchidos com o hash. Uma password nova era gravada em texto simples, sem passar pelo bcrypt, e deixava também de ser possível entrar com ela. Foram feitas, por isso, as seguintes alterações complementares:
- **API (`PUT /users/:id`):** o objeto `auth` deixou de ser substituído por inteiro. Só o nome de utilizador e a password podem ser alterados, campo a campo. Uma password vazia mantém a atual, uma password nova é cifrada com bcrypt (o mesmo método usado na criação de contas), e as chaves dos tokens nunca são aceites do cliente.
- **Front-end (Editar utilizador e Editar perfil):** a password passou a ser opcional, com a indicação "deixa vazio para manter a atual". O campo de confirmação passou a ter um valor próprio, verificado antes do envio, e a password é limpa da memória depois de gravar.
- **Front-end (Editar utilizador), robustez:** nos testes, a página de edição de utilizador ficou em branco. A vista obtinha o utilizador da store e acedia diretamente a objetos aninhados (`location`, `gamification`, `auth`). Quando a store estava vazia (página aberta depois de recarregar o browser, situação que se tornou mais comum depois da correção da secção 16) ou quando o documento não tinha algum desses objetos, a renderização falhava, tal como acontecia na edição de animais (secção 11). A vista passou a voltar à lista de utilizadores quando o registo não está carregado. Passou também a trabalhar sobre uma cópia completada com a estrutura mínima que o formulário espera, e a converter a data de nascimento para o formato do campo de data (AAAA-MM-DD).

**Ficheiros alterados.** Back-end: `models/user.model.js` e `controllers/user.controller.js`. Front-end: `src/views/users/EditUser.vue` e `src/views/EditProfile.vue`.

**Validação.** Um teste do modelo, sem base de dados, confirmou que a conversão para JSON só mantém o nome de utilizador dentro de `auth`, e que as chaves continuam disponíveis em memória. O front-end compila sem erros. No browser, a conta `admin` foi editada com os campos de password vazios e o login seguinte funcionou, o que confirma que a password e as chaves se mantêm. Durante os testes ficou também demonstrado o risco descrito acima: uma edição gravada enquanto a API ainda executava o código anterior (o processo Node.js não recarrega alterações sem ser reiniciado) apagou a password e as chaves da conta, que teve de ser recriada.

## 16. P9 — Sessão perdida ao recarregar a página

**Problema.** Depois de iniciar sessão, qualquer recarregamento da página (F5) ou abertura de um separador novo terminava a sessão, obrigando a autenticar de novo.

**Causa.** No módulo Vuex de autenticação, a mutation de login guardava o token e o perfil com `localStorage.STORAGE_ACCESS_TOKEN = ...` e `localStorage.STORAGE_USER_PROFILE = ...`. Esta sintaxe usa o nome da constante como nome literal da chave ("STORAGE_ACCESS_TOKEN"). O estado inicial do módulo, por sua vez, lê os valores com `localStorage.getItem(STORAGE_ACCESS_TOKEN)`, ou seja, com o valor da constante ("user_token"). As chaves de escrita e de leitura não coincidiam, pelo que, ao recarregar, o token não era encontrado. O logout, que também usa o valor da constante, não chegava a apagar as chaves gravadas no login.

**Solução adotada.** A gravação passou a usar `localStorage.setItem(STORAGE_ACCESS_TOKEN, ...)` e `localStorage.setItem(STORAGE_USER_PROFILE, ...)`, com as mesmas chaves da leitura e do logout. Com a correção da secção 15, o perfil guardado no browser já não inclui o hash da password nem as chaves dos tokens.

**Consequências tratadas.** Com a sessão a persistir, surgiram dois problemas que antes ficavam escondidos, porque cada recarregamento terminava a sessão:
- **Os administradores não tinham forma de terminar a sessão.** O único botão de logout estava na página de Perfil, e o menu do cabeçalho só mostra o Perfil aos utilizadores normais (aos administradores mostra apenas "Admin"). Foi acrescentada ao cabeçalho uma opção "Logout", visível para qualquer utilizador autenticado, com a mesma confirmação usada na página de Perfil.
- **Um token inválido mantinha a interface em modo autenticado.** O front-end considera que há sessão sempre que existe um token guardado, sem verificar se a API ainda o aceita. Nos testes, depois de a conta `admin` ter sido recriada, o browser continuava com o token da conta antiga: a opção de login desaparecia do cabeçalho e todos os pedidos à API falhavam. A ação `AUTH_INFO` do módulo de autenticação, que não era usada e continha um token de 2019 escrito no código, foi reaproveitada para validar a sessão. Chama o `GET /auth` com o token guardado e, se a API o rejeitar (token expirado, ou conta removida ou alterada), termina a sessão local. O componente principal (`App.vue`) executa esta validação sempre que a aplicação arranca. Se a API não estiver disponível, a sessão local é mantida.

**Ficheiros alterados.** `src/store/auth/auth.module.js`, `src/components/NavBar.vue` e `src/App.vue`.

**Validação.** Com um token de uma conta entretanto removida guardado no browser, o arranque da aplicação terminou a sessão local e a opção de login voltou a aparecer. Depois do login, a sessão manteve-se após recarregar a página, e o logout pelo cabeçalho terminou-a corretamente.

## 17. Decisão: permissões nas novas entidades

O middleware de autenticação do projeto base (`checkAuth`) só confirma que o pedido traz um token válido: qualquer utilizador autenticado pode criar, alterar ou apagar registos. Para as novas entidades, foi decidido distinguir permissões de leitura e de escrita:
- **Leitura (`GET`):** basta estar autenticado (`checkAuth`). Os patrocinadores e especialistas de um animal podem ser mostrados a qualquer utilizador.
- **Escrita (`POST`, `PUT`, `DELETE`, ativar e desativar):** além do `checkAuth`, um novo middleware exige que o utilizador seja administrador (`type === "admin"`) e responde 403 caso contrário.

O tipo do utilizador é lido do documento que o `checkAuth` obtém da base de dados (`req.user`), e não do conteúdo do token. Assim, uma alteração de perfil tem efeito imediato, sem esperar que o token expire. A implementação é descrita na Fase 3.

## 18. Fase 3 — Back-end das novas entidades

### 18.1 Estrutura

As duas entidades foram implementadas na API seguindo a organização em camadas do projeto base (secção 14.1):

| Camada | Patrocinadores (SPONSORS) | Especialistas (EXPERTS) |
|---|---|---|
| Modelo | `models/sponsor.model.js` | `models/expert.model.js` |
| Controlador | `controllers/sponsor.controller.js` | `controllers/expert.controller.js` |
| Rotas | `routes/sponsor.routes.js` (`/sponsors`) | `routes/expert.routes.js` (`/experts`) |
| Mensagens | `messages/sponsor.messages.js` | `messages/expert.messages.js` |

Foram ainda alterados o `config/config.js` (nomes das coleções, lista dos grupos de animais e dos tipos de patrocinador, partilhadas pelos modelos e pelas validações), o `init/router.js` (registo das rotas), o `models/animal.model.js` (campo `sponsors`) e o `controllers/auth.controller.js` e `messages/auth.messages.js` (verificação de administrador).

### 18.2 Modelos de dados

Os modelos seguem a estrutura definida na Tarefa 3.1:
- **Patrocinador:** `name` (obrigatório), `type` (`empresa`, `ong` ou `particular`), `description`, `contact {email, phone}`, `location {city, district, country}`, `links {logo, website}`, `sponsorship {start_date, end_date, amount}` e `active`.
- **Especialista:** `name` e `group` (obrigatórios; o grupo é um dos cinco grupos de animais), `degree`, `institution`, `description`, `contact {email, phone}`, `location {city, district, country}`, `links {photo, website, orcid}` e `active`.
- **Animal:** foi acrescentado o campo `sponsors`, uma lista de identificadores de patrocinadores, à semelhança de `quiz.questions`.

As duas relações são representadas de formas diferentes, de acordo com as regras de negócio. A relação Patrocinador ↔ Animal é de muitos-para-muitos e é escolhida manualmente, pelo que é guardada no animal. A relação Especialista ↔ Animal é calculada: um especialista é especialista de todos os animais do seu grupo (`animal.group === expert.group`), pelo que não é guardada em nenhuma coleção e se mantém sempre atualizada quando são criados novos animais.

### 18.3 Endpoints

Ambas as entidades disponibilizam os mesmos endpoints das entidades do projeto base: `GET /`, `POST /`, `GET /:id`, `PUT /:id`, `DELETE /:id`, `PUT /activate/:id` e `PUT /deactivate/:id`. Foram acrescentados endpoints para as relações:
- **`GET /sponsors/:id/animals`:** animais patrocinados.
- **`PUT /sponsors/:id/animals`:** define a lista completa de animais patrocinados (corpo: `{ "animals": [ ... ] }`).
- **`GET /experts/:id/animals`:** animais do grupo do especialista.

**Decisão: endpoint próprio para a associação.** O plano inicial (Tarefa 3.1) previa que o front-end associasse patrocinadores alterando cada animal (`PUT /animals/:id`). Com o back-end disponível, optou-se por um endpoint dedicado que recebe a lista completa de animais e atualiza a associação numa única operação do lado do servidor. Os animais da lista recebem o patrocinador com `$addToSet`, que nunca insere um valor repetido, e os animais que deixaram de constar da lista perdem-no com `$pull`. A regra de negócio "um animal só pode ser patrocinado uma vez pelo mesmo patrocinador" fica assim garantida pela base de dados, mesmo que o pedido traga identificadores repetidos, e o front-end só precisa de um pedido em vez de um por animal. Ao apagar um patrocinador, a API retira também o seu identificador de todos os animais (`$pull`) e indica na resposta quantos animais foram atualizados, o que evita referências órfãs.

### 18.4 Permissões

Conforme decidido na secção 17, as rotas de leitura (`GET`) exigem apenas autenticação (`checkAuth`), e as rotas de escrita exigem também um utilizador administrador, através do novo middleware `checkAdmin`. Este middleware responde `403 AdminRequired` quando o utilizador autenticado não é administrador.

### 18.5 Validação dos dados

Cada rota de escrita valida os campos com o `express-validator`, devolvendo `406` com a lista de erros, como no projeto base:
- campos obrigatórios (nome; grupo no especialista);
- valores permitidos (tipo de patrocinador, grupo de animal);
- formatos (email, URL, data ISO 8601, montante não negativo e ORCID no formato `0000-0000-0000-000X`);
- regra de negócio: a data de fim do patrocínio não pode ser anterior à data de início.

Os campos opcionais podem ser enviados vazios, como acontece quando um formulário não é totalmente preenchido. Os modelos aplicam também restrições (`required` e `enum`), verificadas igualmente nas atualizações (`runValidators`). Ao contrário das rotas originais, os textos livres não passam pela lista de caracteres permitidos do projeto, que remove a pontuação (secção 7).

### 18.6 Diferenças intencionais em relação aos controladores originais

Os novos controladores mantêm o estilo do projeto (callbacks do Mongoose, mensagens por entidade, resposta `{ http, code, type, body }`), mas não replicam as fragilidades identificadas na secção 7:
- Os erros da base de dados são devolvidos como `500 DatabaseError`, em vez de serem lançados com `throw` (que termina o servidor).
- As listagens aceitam apenas filtros conhecidos (`active`, e `type` ou `group`), em vez de passarem a query string diretamente ao MongoDB.
- A criação e a atualização aceitam apenas os campos do modelo, em vez de `$set: req.body`.
- Cada resposta é construída a partir de uma cópia da mensagem. Os controladores originais alteram o objeto de mensagem partilhado (`message.body = ...`), que fica com os dados do último pedido.
- As listagens devolvem sempre `200` com uma lista, eventualmente vazia. O código `204` previsto nas mensagens originais não tem corpo e faria falhar a leitura da resposta no front-end.

### 18.7 Testes

**Validações e permissões (sem base de dados).** Um script de teste montou as rotas reais com a autenticação simulada e os controladores substituídos, e enviou 18 pedidos HTTP. Todos os pedidos tiveram o resultado esperado:
- leitura permitida a utilizadores normais (200) e escrita recusada (403);
- criação válida aceite e campos opcionais vazios aceites;
- rejeição (406) de: nome vazio, tipo inexistente, email inválido, datas invertidas, identificador inválido, grupo inexistente e ORCID mal formado;
- inexistência de associação manual no especialista (404).

**Integração com a base de dados.** Foi criada uma coleção Postman (`docs/postman/MiniProj2.postman_collection.json`) com 30 pedidos e testes automáticos, para executar por ordem com o *Collection Runner*. Cobre a autenticação (incluindo a ausência de campos sensíveis na resposta), o ciclo de vida completo de cada entidade, a associação de animais com identificadores repetidos (que não podem ficar duplicados), a relação calculada do especialista antes e depois de mudar de grupo, as permissões com um utilizador normal e sem token, e a remoção de um patrocinador com animais associados. A coleção foi executada no *Collection Runner* do Postman contra a API local e a base de dados MongoDB local, e todos os testes dos 30 pedidos passaram.

### 18.8 Semântica das atualizações, ativação e associações

**Atualização (`PUT /:id`).** Os controladores das novas entidades atualizam com `findOneAndUpdate` e `$set`, aplicado apenas aos campos do modelo presentes no pedido, e com `runValidators: true`. O comportamento tem duas camadas:
- **Campos de topo:** a atualização é parcial. Os campos que não são enviados mantêm o valor, o que aproxima a rota da semântica de um `PATCH`, apesar do verbo `PUT`.
- **Objetos aninhados** (`contact`, `location`, `links`, `sponsorship`): quando são enviados, são substituídos por inteiro, e não fundidos.

O front-end envia sempre o formulário completo, pelo que, na prática, cada edição substitui todos os campos editáveis.

A opção por `findOneAndUpdate` segue a convenção de todos os controladores do projeto base e faz a atualização numa única operação atómica na base de dados. A alternativa de um `PUT` estrito (`findById` e `save()`, com reposição dos campos não enviados) validaria o documento completo e executaria os *hooks* de `save`, mas exigiria duas operações. Os modelos das novas entidades não têm *hooks*, ao contrário do modelo `User`, onde esta diferença obrigou a cifrar explicitamente a password na atualização (secção 15). O verbo `PUT` foi mantido por coerência com o projeto base e com os serviços do front-end. Em termos de HTTP estrito, seria mais rigoroso expor esta operação como `PATCH`.

**Ativação e desativação.** Seguindo o padrão do livro, as duas entidades disponibilizam as rotas `PUT /activate/:id` e `PUT /deactivate/:id`, que só alteram o campo `active`. O campo `active` é também aceite pela rota de edição, e é por essa via que o front-end o altera: a caixa "Ativo" faz parte do formulário e é gravada com os restantes campos. As rotas específicas mantêm a API coerente com as restantes entidades e estão disponíveis para outros clientes. Desativar um registo não o remove das listagens da área de administração, que mostram o estado de cada registo; a API permite filtrar os registos ativos com `?active=true`.

**Associações.** As associações não passam pela edição da entidade:
- **Patrocinador ↔ Animal:** usa um endpoint próprio, `PUT /sponsors/:id/animals`, que substitui a lista completa de animais patrocinados. Tem semântica de `PUT` estrita e é idempotente: repetir o pedido produz o mesmo resultado. Na edição de um patrocinador, o front-end faz dois pedidos seguidos (dados do patrocinador e, depois, lista de animais). Os dois pedidos não são atómicos: se o segundo falhar, o utilizador é informado do erro e os dados do patrocinador ficam gravados sem a nova associação.
- **Especialista ↔ Animal:** não tem associação para gerir, porque é calculada pelo grupo.

**Correção: a rota de edição de animais permitia contornar as regras da associação.** A análise destas questões revelou que o `PUT /animals/:id` do projeto base, que aplica `$set` a todo o corpo do pedido, aceitava também o novo campo `sponsors`. Qualquer utilizador autenticado, mesmo sem ser administrador, podia assim alterar os patrocinadores de um animal, incluindo com valores repetidos ou identificadores inexistentes, contornando as permissões e a regra de unicidade garantidas pelo endpoint de associação. O controlador de animais passou a retirar os campos `sponsors` e `_id` antes da atualização. O endpoint de associação ficou, assim, como o único caminho para alterar a lista. A edição de animais no front-end não é afetada, porque reenvia a lista sem a alterar e esta é agora simplesmente ignorada. Um teste ao controlador, com o modelo substituído, confirmou que um pedido com `sponsors` (incluindo valores repetidos) e `_id` chega à base de dados apenas com os restantes campos. Ficheiro alterado: `backend/controllers/animal.controller.js`.

## 19. Fase 3 — Front-end das novas entidades

### 19.1 Visão geral

As duas entidades foram integradas na SPA seguindo os padrões identificados na análise da arquitetura (secção 14.2): uma camada de pedidos HTTP, módulos Vuex com *namespace*, rotas com a convenção `list`/`add`/`edit`, e vistas com a estrutura e o aspeto das existentes (`HeaderPage`, tabela escura, botões em contorno, alertas `vue-simple-alert`). O desenho visual segue os protótipos UI 01 a UI 06 e a semântica HTML5 validada no protótipo estático da Tarefa 3.1.

| Camada | Ficheiros novos | Ficheiros alterados |
|---|---|---|
| Pedidos HTTP | `src/api/http.js`, `src/api/sponsor.service.js`, `src/api/expert.service.js` | — |
| Estado (Vuex) | `src/store/sponsors/sponsor.constants.js` e `sponsor.module.js`, `src/store/experts/expert.constants.js` e `expert.module.js` | `src/store/index.js`, `src/store/animals/animal.module.js` |
| Componentes | `src/components/AssociatedAnimals.vue`, `SponsorForm.vue`, `ExpertForm.vue` | — |
| Vistas | `src/views/sponsors/` e `src/views/experts/` (`List`, `Add` e `Edit` de cada entidade) | `src/views/Admin.vue` |
| Rotas | — | `src/router/index.js` |
| Utilitários | `src/utils/domain.js`, `src/utils/format.js` | — |
| Estrutura base | — | `public/index.html`, `src/App.vue` |

### 19.2 Camada de pedidos HTTP

Os serviços originais repetem em cada método o mesmo código de `fetch`, cabeçalhos e tratamento de erros, e só traduzem o código 401 (os restantes erros aparecem como "Mensagem desconhecida"). Para as novas entidades foi criado um módulo comum, `src/api/http.js`, com uma função `request(método, caminho, token, corpo)` que envia o token no header `Authorization`, devolve o JSON da resposta e, em caso de erro, lança uma mensagem em português adequada ao código recebido. Destacam-se dois casos:
- **403:** "operação reservada a administradores", a resposta do novo middleware de permissões;
- **406:** lista os campos que falharam a validação da API, por exemplo "Dados inválidos: email, data de fim".

Os serviços `sponsor.service.js` e `expert.service.js` mantêm a forma dos serviços do projeto (um objeto com um método por operação), mas cada método reduz-se a uma chamada a `request`. Os serviços originais não foram alterados, para não mexer em código que funciona fora do âmbito do trabalho.

### 19.3 Estado (Vuex)

Cada entidade tem um módulo com *namespace* (`sponsor` e `expert`), registado na store e organizado como os existentes:
- **constantes:** `FETCH_`, `ADD_`, `EDIT_`, `REMOVE_` e `SET_<ENTIDADES>`/`SET_MESSAGE`;
- **getters:** `get<Entidades>`, `get<Entidade>ById` e `getMessage`;
- **ações:** devolvem uma `Promise` e usam o token de `rootState.auth.token`.

O módulo de patrocinadores tem ainda a ação `SET_SPONSOR_ANIMALS`, que chama o endpoint de associação e, em seguida, volta a carregar os animais na store, para que as contagens e listas reflitam a nova associação. A mensagem de remoção indica quantos animais deixaram de ter o patrocinador, a partir da resposta da API.

No módulo de animais foram acrescentados dois getters: `getAnimalsBySponsorId`, que devolve os animais cujo `sponsors` inclui o patrocinador, e `getAnimalsByGroup`, que devolve os animais de um grupo e implementa, do lado do cliente, a relação calculada Especialista ↔ Animal.

**Alteração ao plano da Tarefa 3.1.** O plano previa *mutations* no módulo de animais para acrescentar e retirar patrocinadores (`ADD_SPONSOR_TO_ANIMAL`, `REMOVE_SPONSOR_FROM_ANIMAL`), com a regra de unicidade garantida no front-end. Com o endpoint de associação do back-end (secção 18.3), a regra passou a ser garantida no servidor e essas *mutations* deixaram de ser necessárias: o front-end edita a lista localmente e envia-a completa.

### 19.4 Componentes

**`AssociatedAnimals.vue` (protótipo UI 02).** O componente mostra os animais associados como etiquetas (*chips*), com a fotografia, o nome, o grupo e um botão para remover. Disponibiliza também uma lista de seleção, agrupada por grupo animal, e o botão "Associar". Funciona com `v-model`: recebe a lista de identificadores e emite a lista atualizada, sem repetições. A lista de seleção só mostra os animais ainda não associados, o que torna impossível associar o mesmo animal duas vezes na interface. Esta regra é confirmada pela API. Em ecrãs pequenos, as etiquetas passam a uma lista vertical.

**`SponsorForm.vue` e `ExpertForm.vue`.** No projeto base, cada entidade tem duas vistas (Adicionar e Editar) com o formulário repetido. Para as novas entidades, e tal como no protótipo estático da Tarefa 3.1, o formulário foi extraído para um componente partilhado pelas duas vistas, o que evita duplicar cerca de 250 linhas por entidade e garante que os campos e as validações são iguais nos dois casos. O formulário recebe o registo a editar (ou nada, na criação), trabalha sobre uma cópia completada com a estrutura esperada, converte as datas para o formato dos campos de data e emite um evento `submit` com os dados. O formulário de patrocinador disponibiliza um *slot*, onde a vista de edição insere o componente de animais associados. O formulário de especialista mostra, na edição, a secção só de leitura "Animais do grupo", calculada a partir do grupo selecionado e atualizada quando este muda (protótipo UI 06).

### 19.5 Vistas e rotas

**Listas (`ListSponsors`, `ListExperts`).** Carregam a entidade e os animais, necessários para a coluna "Nº animais", e mostram uma tabela com ordenação por nome e as ações Editar, Ver e Remover, como as listas existentes. Em ecrãs pequenos, a tabela é substituída por cartões (protótipos UI 03 e UI 05, versão Mobile). O botão **Ver** mostra os detalhes num alerta, como em Animais e Utilizadores. Como esse alerta recebe HTML, todos os valores introduzidos pelos utilizadores são escapados antes de serem inseridos, o que impede a injeção de HTML ou de scripts (XSS). A confirmação de remoção de um patrocinador indica quantos animais vão deixar de o ter.

**Adicionar e Editar.** As vistas delegam o formulário nos componentes da secção 19.4. Na edição de um patrocinador, o botão "Atualizar" grava os dados e, depois, a lista de animais associados. A edição volta à lista quando o registo não está carregado na store (por exemplo, depois de recarregar o browser ou de abrir o endereço diretamente), em vez de mostrar uma página em branco, a mesma proteção aplicada nas secções 11 e 15.

**Rotas e menu.** Foram acrescentadas as rotas `/admin/sponsors`, `/admin/sponsors/add` e `/admin/sponsors/:sponsorId`, e as equivalentes `/admin/experts`, com os nomes `listSponsors`, `addSponsor`, `editSponsor`, `listExperts`, `addExpert` e `editExpert`. Ao contrário das rotas de animais do projeto base, a rota `/add` é declarada antes da rota com parâmetro. Na ordem original, o endereço `/admin/animals/add` escrito no browser é interpretado como a edição de um animal com o identificador "add". A Página de Administração ganhou uma terceira linha de cartões, com Patrocinadores (`fa-handshake`) e Especialistas (`fa-user-graduate`).

### 19.6 Semântica HTML5

As novas vistas seguem a semântica validada no protótipo estático:
- **Formulários:** secções em `<fieldset>` com `<legend>`, `<label for>` em todos os campos, tipos `email`, `tel`, `url`, `date` e `number`, `required` nos campos obrigatórios, `pattern` no ORCID e `min` na data de fim (a validação nativa do browser impede datas invertidas).
- **Tabelas:** `<caption>`, `<th scope>` e `aria-sort` na coluna ordenável.
- **Cartões Mobile:** `<article>`, um por registo.
- **Pré-visualizações e miniaturas:** `<figure>` com `<figcaption>`.
- **Navegação:** as ações de navegação são links com aspeto de botão (`<router-link>` gera `<a>`), em vez de botões que navegam.

Na estrutura base da aplicação, o documento passou a declarar `lang="pt-PT"` (em vez de "en") e o conteúdo das páginas passou a estar dentro de um elemento `<main>` no `App.vue`.

### 19.7 P10 — Tema não carregado ao recarregar rotas com mais de um nível

**Problema.** Durante os testes, ao abrir diretamente uma página como `/admin/experts`, ou ao recarregá-la, a aplicação aparecia sem nenhum estilo.

**Causa.** O `public/index.html` do projeto base carrega o tema com um caminho relativo (`href="css/animalec.css"`). Como o router usa o modo *history*, o endereço da página é o caminho da rota. Em `/admin/experts`, o browser resolve o caminho relativo para `/admin/css/animalec.css`, que não existe, e o servidor de desenvolvimento responde com a página da aplicação em vez da folha de estilos. O problema já existia no projeto original. Passava despercebido porque, antes da correção da secção 16, recarregar a página terminava a sessão e levava o utilizador de volta a páginas de primeiro nível.

**Solução adotada.** O caminho passou a ser absoluto, com a variável `BASE_URL` do Vue CLI (`<%= BASE_URL %>css/animalec.css`), como já acontecia com o ícone da aplicação no mesmo ficheiro.

**Ficheiros alterados.** `public/index.html`.

### 19.8 Testes

- **Qualidade do código:** todos os ficheiros novos passam no ESLint do projeto (regras `plugin:vue/essential` e Prettier), e a aplicação compila sem erros.
- **Teste ponta a ponta automatizado:** a versão compilada do front-end foi servida com uma API simulada, que reproduz o contrato da API real (formato `{ http, code, type, body }`, autenticação por token, endpoints das novas entidades e associação sem repetições), e percorrida num browser Chrome automatizado (Playwright). As 29 verificações passaram, sem erros de JavaScript na consola. Cobrem:
  - o login e os seis cartões da Página de Administração;
  - a criação de um patrocinador, com a validação nativa do nome e das datas;
  - a edição com o formulário preenchido;
  - a associação de três animais e a remoção de um, com os animais associados a desaparecerem da lista de seleção;
  - a contagem de animais na lista;
  - o alerta Ver, com o HTML introduzido pelo utilizador escapado;
  - a criação de um especialista, com a validação do grupo e do ORCID;
  - a secção "Animais do grupo" atualizada ao mudar de grupo;
  - a confirmação de remoção com o número de animais afetados;
  - o regresso à lista quando a edição é aberta sem dados carregados;
  - o carregamento do tema numa rota de dois níveis;
  - a versão Mobile com cartões.

Por fim, o front-end foi testado manualmente no browser com a API e a base de dados locais, cobrindo os fluxos descritos acima para as duas entidades, o recarregamento de páginas de administração e a vista em largura de telemóvel. Todos os fluxos funcionaram como esperado.

## 20. Fase 4 — Repositório MiniProj2

**Estrutura final.** As pastas do projeto foram renomeadas antes do primeiro commit, para que o histórico do repositório fique com os nomes definitivos: a pasta raiz passou a chamar-se `MiniProj2`, como exigido no enunciado, a pasta do back-end passou a `backend` e a do front-end passou a `frontend`. O código e a configuração não referem os nomes das pastas, pelo que a mudança não exigiu outras alterações. No Vue UI, os dois projetos tiveram de ser importados de novo com os caminhos novos.

```
MiniProj2/
├── README.md     instruções de instalação e arranque
├── .gitignore    exclui node_modules, ficheiros .env e ficheiros de sistema
├── backend/      API REST (Node.js / Express / MongoDB)
└── frontend/     SPA (Vue.js 2 / Vuex / Vue Router / BootstrapVue)
```

**README.** O `README.md` da raiz descreve, para quem clona o repositório:
- os pré-requisitos (Node.js 20.12 ou superior, MongoDB e, opcionalmente, o Vue CLI e o Studio 3T);
- a preparação da base de dados local `test`;
- a configuração por variáveis de ambiente (`.env.example`);
- a instalação e o arranque do back-end e do front-end, por linha de comandos ou pelo Vue UI;
- a criação da conta `admin` através da API, caso não exista;
- a utilização das novas páginas e o resumo dos endpoints das novas entidades, com as permissões;
- uma tabela de resolução dos problemas mais prováveis.

A connection string da base de dados remota não é reproduzida no README nem em nenhum ficheiro do repositório, porque contém credenciais (secção 4).

**Histórico.** Os commits foram organizados por componente: um com o back-end (projeto base, correções e API das novas entidades) e outro com o front-end (projeto base, correções e integração das novas entidades).

**Repositório:** https://github.com/josthelvish/MiniProj2
