// Premier compte d'une installation : node dist/scripts/create-developer.js <identifiant>
import 'dotenv/config';
import { HashService } from '../services/hash-service.js';
import { db } from '../services/prisma-service.js';
import { TokenService } from '../services/token-service.js';
import { UserRepositoryPrisma } from '../domains/user/user-repository-prisma.js';

const username = process.argv[2];
const users = new UserRepositoryPrisma();
if (!username || (await users.findByUsername(username))) {
  throw new Error('Donnez un identifiant qui n’existe pas encore.');
}
const password = new TokenService().temporaryPassword();
await users.create({
  username,
  role: 'developer',
  passwordHash: await new HashService().hash(password),
  mustChangePassword: true,
});
await db.close();
console.log(`Compte ${username} créé. Mot de passe provisoire : ${password}`);
