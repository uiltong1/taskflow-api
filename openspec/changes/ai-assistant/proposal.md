# Change: Assistente de IA com tool calling

## Why

Hoje a API só responde a comandos estruturados: criar, listar, alterar e
remover tarefas por endpoints REST. Para o projeto se aproximar do que o
mercado pede em 2026, ele precisa de um assistente que entenda linguagem
natural e opere sobre as tarefas usando ferramentas: o usuário escreve
"cria uma tarefa pra revisar o PR amanhã de manhã" e a API cria a tarefa
sozinha. É também o próximo passo natural de aprendizado do projeto:
agentes com tool calling, o pacote de IA oficial do NestJS (`@nestjs/ai`),
e o mesmo padrão de validação com Zod e proteção com JWT já usado nas
outras rotas.

## What Changes

- Novo `AiModule` com `POST /ai/chat`, protegido pelo `JwtAuthGuard`
  existente: sem um token Bearer válido, a resposta é 401.
- O corpo da requisição é validado com Zod, no padrão dos outros DTOs:
  `message` (obrigatório, 1 a 2000 caracteres) e `history` (opcional,
  até 10 mensagens anteriores com `role` `user` ou `assistant`).
- O assistente é construído com `@nestjs/ai` (pacote oficial do NestJS
  para modelos de linguagem, ferramentas e agentes) e usa o modelo
  configurado por ambiente, com `OPENAI_API_KEY` e `OPENAI_MODEL`
  (padrão `gpt-4o-mini`).
- O modelo pode chamar cinco ferramentas, todas reutilizando o
  `TasksService` existente: `list_tasks` (com filtro opcional
  `completed`), `get_task` (por id), `create_task` (`title`
  obrigatório, `description` opcional), `complete_task` (por id) e
  `delete_task` (por id).
- O loop de tool calling tem no máximo 5 iterações; depois disso a API
  devolve a última resposta do modelo. A resposta inclui o texto final
  do assistente e a lista de ações executadas (ferramenta chamada e
  resumo do resultado).
- Sem chave configurada (`OPENAI_API_KEY` ausente), o endpoint responde
  503 com mensagem clara. A chave nunca é logada nem versionada.
- `OPENAI_API_KEY` e `OPENAI_MODEL` documentados no `.env.example`
  (sem valor real) e no `docker-compose.yml` (lidos do `.env`).

## Impact

- **Não quebra nada:** nenhuma rota existente muda; o CRUD de tarefas
  continua igual e o `JwtAuthGuard` já protege `/tasks`.
- Novos arquivos em `src/ai/` (módulo, serviço, controller, DTO e
  definição das ferramentas) e nova spec em `openspec/specs/ai/`.
- Afeta `AppModule` (registro do `AiModule`) e o README (nova seção da
  IA, variáveis de ambiente e exemplo de uso).
- Custo de uso: cada chamada ao `/ai/chat` consome tokens do provedor
  configurado; em volume de estudo o custo é baixo, mas não é gratuito.

## Out of Scope

- Histórico de conversa persistido em banco (o histórico vai só na
  requisição, opcional).
- Streaming da resposta (a resposta vem completa, não em fluxo).
- Papéis e permissões (o assistente opera sobre as tarefas globais,
  como o CRUD atual).
- Vincular tarefas a um usuário (as tarefas continuam globais).
- Outros provedores de modelo além do configurado por ambiente.
- Memória de longo prazo ou RAG sobre documentos.
