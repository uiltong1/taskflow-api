# Taskflow API

## Propósito

API de estudo em NestJS para gerenciamento de tarefas (projeto fictício).
Serve para praticar a estrutura de uma aplicação NestJS real: módulos,
validação com Zod, persistência com Mongoose/MongoDB, testes com Vitest e
execução com Docker.

## Stack

- NestJS 12 (ESM, TypeScript estrito)
- MongoDB 8 via Mongoose
- Zod para validação (Standard Schema, sem class-validator)
- Vitest para testes unitários e e2e
- Docker e docker-compose (API + MongoDB + mongo-express)

## Convenções

- Imports relativos terminam em `.js` (projeto ESM).
- Testes unitários ficam ao lado do código (`*.spec.ts`); o teste e2e fica em `test/`.
- Commits seguem o padrão Conventional Commits (ver seção no README).
- Toda mudança relevante começa como uma proposta OpenSpec em
  `openspec/changes/<nome-da-mudança>/` e, quando concluída, é arquivada
  em `openspec/specs/`.

## Comandos

- `npm run start:dev` — API em modo desenvolvimento (precisa do MongoDB)
- `npm test` — testes unitários
- `npm run test:e2e` — teste e2e (precisa do MongoDB)
- `npm run build` — compila o TypeScript
- `docker compose up --build` — sobe API (porta 3000), MongoDB e
  mongo-express (porta 8081)
