import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('DATABASE_URL no está configurada.');
  process.exit(1);
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

try {
  await prisma.$connect();
  await prisma.$queryRaw`SELECT 1`;
  console.log('Conexión Prisma/PostgreSQL verificada con SELECT 1.');
} catch (error) {
  const code = error && typeof error === 'object' && 'code' in error ? ` (${error.code})` : '';
  console.error(`No se pudo verificar la conexión Prisma/PostgreSQL${code}.`);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}