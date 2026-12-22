# Taskflow API

API de estudo em NestJS com CRUD de tarefas, persistida em MongoDB.

## Endpoints

| Método | Rota          | Descrição              |
| ------ | ------------- | ---------------------- |
| GET    | `/tasks`      | Lista todas as tarefas |
| GET    | `/tasks/:id`  | Busca uma tarefa       |
| POST   | `/tasks`      | Cria uma tarefa        |
| PATCH  | `/tasks/:id`  | Atualiza uma tarefa    |
| DELETE | `/tasks/:id`  | Remove uma tarefa      |
| POST   | `/ai/chat`    | Conversa com o assistente de IA |

Uma tarefa tem `title` (obrigatório), `description` (opcional) e
`completed` (padrão `false`). Rotas com `:id` validam o ObjectId do
MongoDB e retornam 404 quando a tarefa não existe. Todas as rotas de
`/tasks` exigem autenticação (veja abaixo).

## Autenticação

| Método | Rota             | Descrição                          |
| ------ | ---------------- | ---------------------------------- |
| POST   | `/auth/register` | Cadastra um usuário (201)          |
| POST   | `/auth/login`    | Faz login e devolve um token (200) |

Cadastre um usuário e faça login para obter o token JWT (válido por
1 hora). Depois envie o token no cabeçalho `Authorization` em todas as
requisições para `/tasks`:

```bash
curl -X POST http://localhost:3000/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"email": "ana@exemplo.com", "password": "senha123"}'

TOKEN=$(curl -s -X POST http://localhost:3000/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email": "ana@exemplo.com", "password": "senha123"}' \
  | python3 -c 'import sys, json; print(json.load(sys.stdin)["access_token"])')

curl http://localhost:3000/tasks \
  -H "Authorization: Bearer $TOKEN"
```

Sem um token Bearer válido, as rotas de `/tasks` respondem 401. O token
é assinado com o segredo da variável `JWT_SECRET` — defina um valor
forte no `.env` (nunca commite o valor real). As senhas são guardadas
apenas como hash bcrypt e nunca aparecem nas respostas.

### Criar um usuário pelo terminal (seed)

Se preferir não usar o `POST /auth/register`, dá para criar o usuário
direto no banco com o script `seed:user` (a senha precisa ter no
mínimo 8 caracteres; se o e-mail já existir, nada é criado):

```bash
# Local
npm run seed:user -- --email voce@exemplo.com --password senha123

# Com Docker (com a stack no ar — o script já vai compilado na imagem)
docker compose exec app node dist/seed-user.js --email voce@exemplo.com --password senha123
```

Depois é só fazer login com esse e-mail e senha no `POST /auth/login`.

## Assistente de IA

O endpoint `POST /ai/chat` recebe uma mensagem em linguagem natural e
devolve a resposta do assistente com a lista de ações executadas. O
assistente usa tool calling (pacote oficial `@nestjs/ai`) e pode listar,
buscar, criar, concluir e remover tarefas. Também exige um token Bearer
válido, como as rotas de `/tasks`.

```bash
curl -X POST http://localhost:3000/ai/chat \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"message": "cria uma tarefa pra revisar o PR amanhã"}'
```

Resposta:

```json
{
  "reply": "Tarefa criada: revisar o PR.",
  "actions": [{ "tool": "create_task", "summary": "tarefa \"revisar o PR\" criada" }]
}
```

O corpo aceita `message` (obrigatória, 1 a 2000 caracteres) e `history`
(opcional, até 10 mensagens anteriores com `role` `user` ou `assistant`).
O loop de ferramentas tem no máximo 5 iterações por requisição.

O modelo é configurado pelas variáveis de ambiente `OPENAI_API_KEY`
(obrigatória) e `OPENAI_MODEL` (opcional, padrão `gpt-4o-mini`), no
`.env`. Sem a chave, o endpoint responde 503. A chave nunca é logada
nem commitada. Cada chamada consome tokens do provedor; em volume de
estudo o custo é baixo, mas não é gratuito.

## Rodar com Docker (recomendado)

```bash
cp .env.example .env   # opcional — os padrões já funcionam
docker compose up --build
```

- API: http://localhost:3000
- MongoDB: `localhost:27017` (banco `taskflow`, dados no volume `mongo_data`)
- mongo-express (interface web do MongoDB): http://localhost:8081
  — login padrão `admin` / `admin` (veja `MONGO_EXPRESS_USERNAME` e
  `MONGO_EXPRESS_PASSWORD` no `.env`)

## Rodar localmente (sem Docker)

Precisa de um MongoDB acessível. Com o MongoDB rodando em
`localhost:27017`:

```bash
npm install
npm run start:dev
```

Para apontar para outro banco, defina `MONGODB_URI`
(padrão: `mongodb://localhost:27017/taskflow`).

## Testes

```bash
npm test          # testes unitários (Vitest)
npm run test:e2e  # teste e2e (precisa do MongoDB)
npm run build     # compila o TypeScript
```

## Exemplo

```bash
curl -X POST http://localhost:3000/tasks \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"title": "Estudar NestJS", "description": "CRUD com Mongoose"}'

curl http://localhost:3000/tasks \
  -H "Authorization: Bearer $TOKEN"
```

## Commits

Os commits seguem o padrão [Conventional Commits](https://www.conventionalcommits.org/):

```
<tipo>: <descrição curta no imperativo>
```

Tipos usados no projeto:

| Tipo | Quando usar |
| --- | --- |
| `feat` | Nova funcionalidade |
| `fix` | Correção de bug |
| `test` | Adição ou ajuste de testes |
| `docs` | Mudança só em documentação |
| `chore` | Configuração, dependências, build |
| `refactor` | Refatoração sem mudar comportamento |

Exemplos: `feat: add tasks CRUD module with Mongoose`, `fix: return 404 for missing task`, `docs: add commit conventions to README`.

## OpenSpec

Mudanças relevantes são propostas e acompanhadas com OpenSpec
(`openspec/`): o contexto do projeto está em `openspec/project.md` e as
especificações em `openspec/specs/`.

```bash
npx @fission-ai/openspec change new <nome-da-mudanca>  # propor uma mudança
npx @fission-ai/openspec validate <nome-da-mudanca>    # validar a proposta
npx @fission-ai/openspec archive <nome-da-mudanca>     # arquivar após concluir
```

## Arquivos de agentes

Instruções para agentes de código estão em `AGENTS.md` (e `CLAUDE.md`
aponta para ele), e as skills do NestJS ficam em `.agents/skills/` e
`.claude/skills/`. Elas são instaladas/atualizadas com:

```bash
npx @nestjs/skills add --agent all
```
