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

Uma tarefa tem `title` (obrigatório), `description` (opcional) e
`completed` (padrão `false`). Rotas com `:id` validam o ObjectId do
MongoDB e retornam 404 quando a tarefa não existe.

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
  -H 'Content-Type: application/json' \
  -d '{"title": "Estudar NestJS", "description": "CRUD com Mongoose"}'

curl http://localhost:3000/tasks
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
