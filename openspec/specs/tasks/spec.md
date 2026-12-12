# tasks

## Purpose

CRUD de tarefas da API Taskflow, persistido no MongoDB.

## Requirements

### Requirement: Criar tarefa

A API SHALL criar uma tarefa com `title` (obrigatório), `description`
(opcional) e `completed` (padrão `false`), respondendo com status 201 e a
tarefa criada.

#### Scenario: Criação válida

- **WHEN** um `POST /tasks` é enviado com `{"title": "Estudar NestJS"}`
- **THEN** a resposta é 201 e o corpo contém a tarefa com `completed: false`

#### Scenario: Título ausente ou inválido

- **WHEN** um `POST /tasks` é enviado sem `title` ou com `title` vazio
- **THEN** a resposta é 400

### Requirement: Listar tarefas

A API SHALL listar todas as tarefas em `GET /tasks`, ordenadas da mais
recente para a mais antiga.

#### Scenario: Lista com tarefas

- **WHEN** um `GET /tasks` é enviado com tarefas cadastradas
- **THEN** a resposta é 200 e o corpo é uma lista ordenada da mais recente para a mais antiga

### Requirement: Buscar tarefa por id

A API SHALL retornar a tarefa em `GET /tasks/:id` quando ela existe e
responder 404 quando não existe. O `:id` SHALL ser um ObjectId válido do
MongoDB; caso contrário a resposta SHALL ser 400.

#### Scenario: Tarefa encontrada

- **WHEN** um `GET /tasks/:id` é enviado com o id de uma tarefa existente
- **THEN** a resposta é 200 e o corpo contém a tarefa

#### Scenario: Tarefa inexistente

- **WHEN** um `GET /tasks/:id` é enviado com um ObjectId válido sem tarefa correspondente
- **THEN** a resposta é 404

#### Scenario: Id inválido

- **WHEN** um `GET /tasks/:id` é enviado com um id que não é um ObjectId
- **THEN** a resposta é 400

### Requirement: Atualizar tarefa

A API SHALL atualizar parcialmente uma tarefa em `PATCH /tasks/:id`
(`title`, `description` e/ou `completed`), responder 404 quando ela não
existe e 400 quando o corpo está vazio ou o id é inválido.

#### Scenario: Atualização parcial

- **WHEN** um `PATCH /tasks/:id` é enviado com `{"completed": true}`
- **THEN** a resposta é 200 e a tarefa retorna com `completed: true` e os demais campos inalterados

#### Scenario: Corpo vazio

- **WHEN** um `PATCH /tasks/:id` é enviado com corpo vazio `{}`
- **THEN** a resposta é 400

### Requirement: Remover tarefa

A API SHALL remover uma tarefa em `DELETE /tasks/:id`, responder 204 (sem
corpo) quando ela existe e 404 quando não existe.

#### Scenario: Remoção bem-sucedida

- **WHEN** um `DELETE /tasks/:id` é enviado com o id de uma tarefa existente
- **THEN** a resposta é 204 sem corpo e a tarefa deixa de existir

#### Scenario: Tarefa inexistente

- **WHEN** um `DELETE /tasks/:id` é enviado com um ObjectId válido sem tarefa correspondente
- **THEN** a resposta é 404

### Requirement: Timestamps

Toda tarefa SHALL registrar `createdAt` e `updatedAt`, atualizados
automaticamente pelo Mongoose.

#### Scenario: Timestamps presentes

- **WHEN** uma tarefa é criada
- **THEN** a resposta contém `createdAt` e `updatedAt` preenchidos
