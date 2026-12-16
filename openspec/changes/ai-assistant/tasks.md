# Tasks: Assistente de IA com tool calling

## 1. Dependências

- [x] Instalar `@nestjs/ai` (pacote oficial do NestJS para modelos de
  linguagem, ferramentas e agentes) e o provedor do modelo escolhido.
- [x] Adicionar `OPENAI_API_KEY` e `OPENAI_MODEL` ao `.env.example`
  (sem valor real) e ao `docker-compose.yml` (lidos do `.env`).

## 2. Validação (Zod)

- [x] Criar `chatSchema` em `src/ai/dto/ai.dto.ts`, no padrão de
  `src/tasks/dto/tasks.dto.ts`: `message` (string, min 1, max 2000) e
  `history` (opcional, até 10 itens com `role` `user` ou `assistant` e
  `content` não vazio).

## 3. Ferramentas

- [x] Definir as cinco ferramentas em `src/ai/tools/task-tools.ts`,
  reutilizando o `TasksService` existente: `list_tasks` (filtro opcional
  `completed`), `get_task` (por id), `create_task` (`title` obrigatório,
  `description` opcional), `complete_task` (por id) e `delete_task`
  (por id).
- [x] Cada ferramenta valida seus argumentos com Zod e devolve um
  resultado curto em texto ou JSON para o modelo.

## 4. AiModule

- [x] Criar `AiModule` com o agente configurado via `@nestjs/ai`,
  modelo lido de `OPENAI_MODEL` (padrão `gpt-4o-mini`) e chave de
  `OPENAI_API_KEY`.
- [x] Criar `AiService` com o método `chat`: monta as mensagens (system
  prompt + histórico + mensagem), executa o loop de tool calling com no
  máximo 5 iterações e devolve o texto final com a lista de ações.
- [x] Criar `AiController` com `POST /ai/chat` (201 ou 200 com
  `{ reply, actions }`), protegido por `JwtAuthGuard`.
- [x] Sem `OPENAI_API_KEY` configurada, responder 503 com mensagem
  clara, sem vazar a chave em logs ou respostas.
- [x] Registrar `AiModule` no `AppModule`.

## 5. Testes

- [x] Testes unitários do `AiService` com cliente de modelo falso:
  loop de tools, criação, listagem e conclusão de tarefa via
  ferramenta, limite de 5 iterações e erro 503 sem chave.
- [x] Testes unitários do schema Zod de chat (mensagem vazia, mensagem
  longa demais, histórico acima do limite).
- [x] Testes do `AiController`: 401 sem token e 200 com token válido e
  cliente falso.
- [ ] O teste e2e com o modelo real não roda neste ambiente (sem chave
  e sem MongoDB); registrar como não verificado.

## 6. Documentação, validação e arquivo

- [x] Atualizar o README com o endpoint `/ai/chat`, as variáveis
  `OPENAI_API_KEY` e `OPENAI_MODEL` e um exemplo de curl.
- [x] Rodar `npm test`, `npm run build` e `npm run lint` (72 testes
  passando, 0 warnings e 0 erros). `npm run test:e2e` não roda neste
  ambiente (sem MongoDB); o `beforeAll` expira aguardando a conexão.
- [x] Rodar `npx @fission-ai/openspec validate` (válido).
- [ ] Ao concluir (após o merge do PR), arquivar com
  `npx @fission-ai/openspec archive ai-assistant`.
- [x] Commitar no padrão Conventional Commits (`feat: ...`) — 4 commits
  na branch `feat/ai-assistant` (chore, feat, test, docs).
