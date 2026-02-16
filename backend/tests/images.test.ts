import { PrismaClient } from '@prisma/client';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import app from '../src/index';

// S3サービスをモック
vi.mock('../src/services/s3Service', () => ({
  uploadToS3: vi.fn(async (filename: string) => {
    return `http://localhost:4566/test-bucket/${filename}`;
  }),
  deleteFromS3: vi.fn(async () => {
    return;
  }),
}));

const prisma = new PrismaClient();

describe('Image API', () => {
  let categoryId: number;

  beforeEach(async () => {
    await prisma.image.deleteMany();
    await prisma.category.deleteMany();

    const category = await prisma.category.create({
      data: { name: '風景' },
    });
    categoryId = category.id;
  });

  describe('GET /api/images', () => {
    it('画像一覧を取得できる', async () => {
      await prisma.image.create({
        data: {
          filename: 'test.jpg',
          fileSize: 1024,
          s3Url: 'http://localhost:4566/test.jpg',
          categoryId,
          uploadedAt: new Date(),
        },
      });

      const response = await request(app).get('/api/images').expect(200);

      expect(response.body.images).toHaveLength(1);
      expect(response.body.images[0].filename).toBe('test.jpg');
    });

    it('カテゴリIDでフィルタリングできる', async () => {
      // 1. まず「風景」カテゴリを作成し、そのIDを確実に取得する
      const category1 = await prisma.category.findUnique({
        where: { id: categoryId },
      });

      // 2. 「動物」カテゴリを作成
      const category2 = await prisma.category.create({
        data: { name: '動物' },
      });

      let date = new Date();

      // 3. 1つ目の画像を作成（category1.id を指定）
      await prisma.image.create({
        data: {
          filename: 'landscape.jpg',
          fileSize: 1024,
          s3Url: 'http://localhost:4566/landscape.jpg',
          categoryId: category1!.id,
          createdAt: date,
          uploadedAt: date,
        },
      });

      date = new Date();

      // 4. 2つ目の画像を作成（category2.id を指定）
      await prisma.image.create({
        data: {
          filename: 'animal.jpg',
          fileSize: 2048,
          s3Url: 'http://localhost:4566/animal.jpg',
          categoryId: category2.id,
          createdAt: date,
          uploadedAt: date,
        },
      });

      // 5. クエリパラメータにも作成した category1.id を渡す
      const response = await request(app)
        .get('/api/images')
        .query({ category_id: category1!.id })
        .expect(200);

      expect(response.body.images).toHaveLength(1);
      expect(response.body.images[0].filename).toBe('landscape.jpg');
    });
  });

  describe('GET /api/images/:id', () => {
    it('画像詳細を取得できる', async () => {
      const image = await prisma.image.create({
        data: {
          filename: 'test.jpg',
          fileSize: 1024,
          s3Url: 'http://localhost:4566/test.jpg',
          categoryId,
          createdAt: new Date(),
          uploadedAt: new Date(),
        },
      });

      const response = await request(app)
        .get(`/api/images/${image.id}`)
        .expect(200);

      expect(response.body.filename).toBe('test.jpg');
      expect(response.body.category_name).toBe('風景');
    });

    it('存在しない画像IDで404エラー', async () => {
      await request(app).get('/api/images/9999').expect(404);
    });
  });

  describe('POST /api/images', () => {
    it('画像をアップロードできる', async () => {
      const response = await request(app)
        .post('/api/images')
        .attach('image', Buffer.from('fake image'), 'test.jpg')
        .field('category_id', categoryId.toString())
        .field('title', 'テスト画像')
        .expect(201);

      expect(response.body.filename).toBe('test.jpg');
      expect(response.body.s3_url).toBeDefined();
    });

    it('ファイルがない場合エラー', async () => {
      await request(app)
        .post('/api/images')
        .field('category_id', categoryId.toString())
        .expect(400);
    });

    it('カテゴリIDがない場合エラー', async () => {
      await request(app)
        .post('/api/images')
        .attach('image', Buffer.from('fake image'), 'test.jpg')
        .expect(400);
    });
  });

  describe('PUT /api/images/:id', () => {
    it('画像情報を更新できる', async () => {
      const image = await prisma.image.create({
        data: {
          filename: 'test.jpg',
          fileSize: 1024,
          s3Url: 'http://localhost:4566/test.jpg',
          categoryId,
          uploadedAt: new Date(),
        },
      });

      const category2 = await prisma.category.create({
        data: { name: '動物' },
      });

      const response = await request(app)
        .put(`/api/images/${image.id}`)
        .send({
          title: '更新済み画像',
          category_id: category2.id,
        })
        .expect(200);

      expect(response.body.title).toBe('更新済み画像');
      expect(response.body.category_id).toBe(category2.id);
    });

    it('存在しない画像IDで404エラー', async () => {
      await request(app)
        .put('/api/images/9999')
        .send({ filename: 'updated.jpg' })
        .expect(404);
    });
  });

  describe('DELETE /api/images/:id', () => {
    it('画像を削除できる', async () => {
      const image = await prisma.image.create({
        data: {
          filename: 'test.jpg',
          fileSize: 1024,
          s3Url: 'http://localhost:4566/test.jpg',
          categoryId,
          uploadedAt: new Date(),
        },
      });

      await request(app).delete(`/api/images/${image.id}`).expect(200);

      const deletedImage = await prisma.image.findUnique({
        where: { id: image.id },
      });
      expect(deletedImage).toBeNull();
    });

    it('存在しない画像IDで404エラー', async () => {
      await request(app).delete('/api/images/9999').expect(404);
    });
  });
});
