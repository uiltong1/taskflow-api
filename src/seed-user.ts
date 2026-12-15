/**
 * Cria um usuário para login na API (coleção `users` do MongoDB).
 *
 * Uso local (modo desenvolvimento):
 *   npm run seed:user -- --email voce@exemplo.com --password senha123
 *
 * Uso com Docker (com a stack no ar — o script já vai compilado na imagem):
 *   docker compose exec app node dist/seed-user.js --email voce@exemplo.com --password senha123
 *
 * A senha é salva apenas como hash bcrypt, como no `POST /auth/register`.
 * Se o e-mail já existir, o script avisa e não cria duplicata.
 */
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';

// Schema simples, só para o seed (o schema do Nest em
// src/users/schemas/user.schema.ts usa decorators e não pode ser
// importado fora do contexto do Nest). Mantém os mesmos campos.
const seedUserSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
  },
  { timestamps: true },
);

function arg(name: string): string | undefined {
  const prefix = `--${name}=`;
  const found = process.argv.find((a) => a.startsWith(prefix));
  if (found) return found.slice(prefix.length);
  const idx = process.argv.indexOf(`--${name}`);
  return idx >= 0 ? process.argv[idx + 1] : undefined;
}

async function main(): Promise<void> {
  const email = arg('email')?.trim().toLowerCase();
  const password = arg('password');

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.error('Uso: npm run seed:user -- --email voce@exemplo.com --password senha123');
    process.exitCode = 1;
    return;
  }
  if (!password || password.length < 8) {
    console.error('A senha precisa ter no mínimo 8 caracteres.');
    process.exitCode = 1;
    return;
  }

  const uri = process.env.MONGODB_URI ?? 'mongodb://localhost:27017/taskflow';
  await mongoose.connect(uri);

  const UserModel = mongoose.models.User ?? mongoose.model('User', seedUserSchema);

  const existing = await UserModel.findOne({ email }).exec();
  if (existing) {
    console.log(`Usuário ${email} já existe. Nada foi criado.`);
    return;
  }

  const hash = await bcrypt.hash(password, 10);
  await UserModel.create({ email, password: hash });
  console.log(`Usuário ${email} criado com sucesso.`);
}

main()
  .catch((err: unknown) => {
    console.error('Falha ao criar o usuário:', err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
