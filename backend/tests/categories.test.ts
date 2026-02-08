import { PrismaClient } from '@prisma/client';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import app from '../src/index';

const prisma = new PrismaClient();

describe('Category API', () => {
  beforeEach(async () => {
    await prisma.category.deleteMany();
  });

  describe('GET /api/categories', () => {
    it('カテゴリ一覧を取得できる', async () => {
      await prisma.category.create({
        data: { category_name: '風景' },
      });

      const response = await request(app).get('/api/categories').expect(200);

      expect(response.body.categories).toHaveLength(1);
      expect(response.body.categories[0].category_name).toBe('風景');
    });

    it('カテゴリが空の場合、空配列を返す', async () => {
      const response = await request(app).get('/api/categories').expect(200);

      expect(response.body.categories).toHaveLength(0);
    });
  });

  describe('POST /api/categories', () => {
    it('新しいカテゴリを作成できる', async () => {
      const response = await request(app)
        .post('/api/categories')
        .send({ category_name: '自然' })
        .expect(201);

      expect(response.body.category_name).toBe('自然');
      expect(response.body.id).toBeDefined();
    });

    it('重複したカテゴリ名でエラーになる', async () => {
      await prisma.category.create({
        data: { category_name: '風景' },
      });

      await request(app)
        .post('/api/categories')
        .send({ category_name: '風景' })
        .expect(400);
    });

    it('カテゴリ名が空の場合エラーになる', async () => {
      await request(app)
        .post('/api/categories')
        .send({ category_name: '' })
        .expect(400);
    });
  });

  describe('PUT /api/categories/:id', () => {
    it('カテゴリを更新できる', async () => {
      const category = await prisma.category.create({
        data: { category_name: '風景' },
      });

      const response = await request(app)
        .put(`/api/categories/${category.id}`)
        .send({ category_name: '自然風景' })
        .expect(200);

      expect(response.body.category_name).toBe('自然風景');
    });

    it('存在しないカテゴリIDで404エラー', async () => {
      await request(app)
        .put('/api/categories/9999')
        .send({ category_name: '更新' })
        .expect(404);
    });
  });

  describe('DELETE /api/categories/:id', () => {
    it('カテゴリを削除できる', async () => {
      const category = await prisma.category.create({
        data: { category_name: '風景' },
      });

      await request(app).delete(`/api/categories/${category.id}`).expect(200);

      const deletedCategory = await prisma.category.findUnique({
        where: { id: category.id },
      });
      expect(deletedCategory).toBeNull();
    });

    it('存在しないカテゴリIDで404エラー', async () => {
      await request(app).delete('/api/categories/9999').expect(404);
    });

    it('カテゴリ削除時に関連画像も削除される', async () => {
      const category = await prisma.category.create({
        data: { category_name: '風景' },
      });

      await prisma.image.create({
        data: {
          filename: 'test.jpg',
          fileSize: 1024,
          s3Url: 'http://localhost:4566/test.jpg',
          categoryId: category.id,
          uploadedAt: new Date(),
        },
      });

      await request(app).delete(`/api/categories/${category.id}`).expect(200);

      const images = await prisma.image.findMany({
        where: { categoryId: category.id },
      });
      expect(images).toHaveLength(0);
    });
  });
});
