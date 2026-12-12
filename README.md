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
