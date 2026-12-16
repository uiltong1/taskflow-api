# ai

## Purpose

Assistente de IA do Taskflow: um endpoint de chat que entende linguagem
natural e opera sobre as tarefas usando tool calling, protegido por JWT.

## ADDED Requirements

### Requirement: Chat com o assistente

A API SHALL expor `POST /ai/chat`, protegido pelo `JwtAuthGuard`, que
recebe uma mensagem em linguagem natural e responde com o texto final do
assistente e a lista de ações executadas.

#### Scenario: Pergunta sobre as tarefas do dia

- **WHEN** um `POST /ai/chat` é enviado com um token Bearer válido e o corpo `{"message": "o que eu tenho pra hoje?"}`
- **THEN** a resposta é 200 e o corpo contém `reply` (texto) e `actions` (lista, possivelmente vazia)

#### Scenario: Acesso sem token

- **WHEN** um `POST /ai/chat` é enviado sem o cabeçalho `Authorization`
- **THEN** a resposta é 401

### Requirement: Validação dos dados de chat

O corpo de `POST /ai/chat` SHALL ser validado com Zod, no mesmo padrão
dos DTOs de tarefas, e SHALL responder 400 quando os dados forem
inválidos.

#### Scenario: Mensagem vazia

- **WHEN** um `POST /ai/chat` é enviado com `{"message": ""}`
- **THEN** a resposta é 400

#### Scenario: Mensagem longa demais

- **WHEN** um `POST /ai/chat` é enviado com `message` acima de 2000 caracteres
- **THEN** a resposta é 400

#### Scenario: Histórico acima do limite

- **WHEN** um `POST /ai/chat` é enviado com `history` com mais de 10 itens
- **THEN** a resposta é 400

### Requirement: Ferramentas de tarefas

O assistente SHALL poder chamar cinco ferramentas, todas reutilizando o
`TasksService` existente: `list_tasks` (com filtro opcional
`completed`), `get_task` (por id), `create_task` (`title` obrigatório,
`description` opcional), `complete_task` (por id) e `delete_task`
(por id).

#### Scenario: Criar tarefa por linguagem natural

- **WHEN** o usuário envia `{"message": "cria uma tarefa pra revisar o PR amanhã"}`
- **THEN** o assistente chama `create_task`, a tarefa é criada no banco e a resposta inclui a ação executada

#### Scenario: Listar tarefas por linguagem natural

- **WHEN** o usuário envia `{"message": "quais tarefas eu ainda não concluí?"}`
- **THEN** o assistente chama `list_tasks` com o filtro de não concluídas e a resposta resume as tarefas encontradas

### Requirement: Limite de iterações do loop de tools

O loop de tool calling SHALL ter no máximo 5 iterações; ao atingir o
limite, a API SHALL devolver a última resposta do modelo.

#### Scenario: Limite atingido

- **WHEN** o modelo chama ferramentas 5 vezes sem produzir uma resposta final
- **THEN** a resposta é 200 com o último texto do modelo e a lista das 5 ações executadas

### Requirement: Configuração do modelo por ambiente

O modelo SHALL ser configurado pelas variáveis de ambiente
`OPENAI_API_KEY` (obrigatória em runtime) e `OPENAI_MODEL` (opcional,
padrão `gpt-4o-mini`), documentadas no `.env.example` sem valor real.

#### Scenario: Chave ausente

- **WHEN** um `POST /ai/chat` é enviado sem `OPENAI_API_KEY` configurada
- **THEN** a resposta é 503 com mensagem clara, sem expor a chave em logs ou na resposta

### Requirement: Chave nunca exposta

A API SHALL nunca incluir a chave do provedor em respostas, logs ou
arquivos versionados.

#### Scenario: Resposta de erro

- **WHEN** qualquer erro acontece durante o chat
- **THEN** a resposta e os logs não contêm a `OPENAI_API_KEY` nem parte dela
