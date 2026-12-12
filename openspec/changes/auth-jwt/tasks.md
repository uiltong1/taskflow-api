# Tasks: Autenticação JWT

## 1. Dependências

- [x] Instalar `@nestjs/jwt`, `@nestjs/passport`, `passport`,
  `passport-jwt` e `bcrypt` (mais `@types/passport-jwt` e
  `@types/bcrypt` como dependências de desenvolvimento).
- [x] Adicionar `JWT_SECRET` ao `.env.example` (sem valor real) e ao
  `docker-compose.yml` (lido do `.env`).

## 2. Módulo de usuários

- [x] Criar o schema Mongoose `User` em `src/users/schemas/user.schema.ts`:
  `email` (obrigatório, único, em minúsculas), `password` (obrigatório,
  hash bcrypt) e `timestamps: true`.
- [x] Criar `UsersModule` com `MongooseModule.forFeature([User])` e um
  `UsersService` com `create` e `findByEmail`.

## 3. Validação (Zod)

- [x] Criar `registerSchema` e `loginSchema` em
  `src/auth/dto/auth.dto.ts`, no padrão de `src/tasks/dto/tasks.dto.ts`:
  `email` válido e `password` com no mínimo 8 caracteres.

## 4. AuthModule

- [x] Criar `AuthModule` com `JwtModule` (segredo de `JWT_SECRET`,
  expiração de 1 hora) e `PassportModule`.
- [x] Criar `AuthService` com `register` (hash bcrypt antes de salvar,
  nunca devolver o hash) e `login` (comparar a senha com bcrypt e
  assinar o JWT com `sub` e `email`).
- [x] Criar `AuthController` com `POST /auth/register` (201) e
  `POST /auth/login` (200 com `{ access_token }`).
- [x] Criar a estratégia JWT (`JwtStrategy`) e o `JwtAuthGuard`.
- [x] Registrar `AuthModule` e `UsersModule` no `AppModule`.

## 5. Proteger as rotas de tarefas

- [x] Aplicar o `JwtAuthGuard` em `TasksController` (todas as rotas de
  `/tasks`).
- [x] Confirmar que requisições sem token ou com token inválido recebem
  401.

## 6. Testes

- [x] Testes unitários do `AuthService`: registro com hash, login com
  token, rejeição de credenciais inválidas.
- [x] Testes unitários dos schemas Zod de autenticação.
- [x] Testes do guard/estratégia JWT: token válido libera, token ausente
  ou inválido bloqueia com 401.
- [x] Atualizar os testes de `TasksController` e o teste e2e de tarefas
  para enviar um token válido; cobrir o 401 sem token no e2e.

## 7. Documentação, validação e arquivo

- [x] Atualizar o README com as rotas de autenticação, o uso do token
  Bearer e a variável `JWT_SECRET`.
- [ ] Rodar `npm test`, `npm run test:e2e`, `npm run build` e
  `npm run lint`.
- [ ] Rodar `npx @fission-ai/openspec validate` e, ao concluir, arquivar
  com `npx @fission-ai/openspec archive auth-jwt`.
- [ ] Commitar no padrão Conventional Commits (`feat: ...`).
