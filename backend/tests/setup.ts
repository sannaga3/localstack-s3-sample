import { PrismaClient } from '@prisma/client';
import { afterAll, beforeEach } from 'vitest';

const prisma = new PrismaClient();

beforeEach(async () => {
  try {
    await prisma.$executeRawUnsafe('SET FOREIGN_KEY_CHECKS = 0;');

    // 削除だけでなく、AUTO_INCREMENTを1に戻す
    await prisma.$executeRawUnsafe('TRUNCATE TABLE images;');
    await prisma.$executeRawUnsafe('TRUNCATE TABLE categories;');

    await prisma.$executeRawUnsafe('SET FOREIGN_KEY_CHECKS = 1;');
  } catch (error) {
    console.error('Error during test database cleanup:', error);
  }
});

afterAll(async () => {
  await prisma.$disconnect();
});
