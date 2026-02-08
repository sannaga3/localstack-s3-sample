// カテゴリコントローラ

import { Request, Response } from 'express';
import prisma from '../services/prismaClient';
import { deleteFromS3 } from '../services/s3Service';
import { formatDateTime } from '../utils/date';

// カテゴリ一覧を取得する
export const getCategories = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { createdAt: 'desc' },
    });

    const categoriesResponse = categories.map((category) => ({
      id: category.id,
      category_name: category.category_name,
      created_at: formatDateTime(category.createdAt),
      updated_at: formatDateTime(category.updatedAt),
    }));

    res.status(200).json({ categories: categoriesResponse });
  } catch (error) {
    console.error('カテゴリ一覧取得エラー:', error);
    res.status(500).json({ error: 'カテゴリ一覧の取得に失敗しました' });
  }
};

// カテゴリを作成する
export const createCategory = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { category_name } = req.body;

    if (!category_name) {
      res.status(400).json({ error: 'カテゴリ名は必須です' });
      return;
    }

    // 重複チェック
    const existing = await prisma.category.findUnique({
      where: { category_name: category_name },
    });

    if (existing) {
      res.status(400).json({ error: 'このカテゴリ名は既に存在します' });
      return;
    }

    const category = await prisma.category.create({
      data: { category_name: category_name },
    });

    const date = formatDateTime(new Date());

    res.status(201).json({
      id: category.id,
      category_name: category.category_name,
      created_at: date,
      updated_at: date,
    });
  } catch (error) {
    console.error('カテゴリ作成エラー:', error);
    res.status(500).json({ error: 'カテゴリの作成に失敗しました' });
  }
};

// カテゴリを更新する
export const updateCategory = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { id } = req.params;
    const { category_name } = req.body;

    if (!category_name) {
      res.status(400).json({ error: 'カテゴリ名は必須です' });
      return;
    }

    // 存在チェック
    const existing = await prisma.category.findUnique({
      where: { id: Number(id) },
    });

    if (!existing) {
      res.status(404).json({ error: 'カテゴリが見つかりません' });
      return;
    }

    // 重複チェック
    const duplicate = await prisma.category.findUnique({
      where: { category_name },
    });

    if (duplicate && duplicate.id !== Number(id)) {
      res.status(400).json({ error: 'このカテゴリ名は既に存在します' });
      return;
    }

    const category = await prisma.category.update({
      where: { id: Number(id) },
      data: { category_name },
    });

    res.status(200).json({
      id: category.id,
      category_name: category.category_name,
      updated_at: formatDateTime(category.updatedAt),
    });
  } catch (error) {
    console.error('カテゴリ更新エラー:', error);
    res.status(500).json({ error: 'カテゴリの更新に失敗しました' });
  }
};

// カテゴリを削除する（関連する画像もカスケード削除）
export const deleteCategory = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { id } = req.params;

    // 存在チェック
    const existing = await prisma.category.findUnique({
      where: { id: Number(id) },
      include: { images: true },
    });

    if (!existing) {
      res.status(404).json({ error: 'カテゴリが見つかりません' });
      return;
    }

    // S3から関連画像を削除する
    for (const image of existing.images) {
      try {
        await deleteFromS3(image.filename);
      } catch (s3Error) {
        console.error(`S3画像削除エラー (${image.filename}):`, s3Error);
      }
    }

    // カスケード削除（Prismaスキーマで onDelete: Cascade 設定済み）
    await prisma.category.delete({
      where: { id: Number(id) },
    });

    res.status(200).json({
      message: 'Category and related images deleted successfully',
    });
  } catch (error) {
    console.error('カテゴリ削除エラー:', error);
    res.status(500).json({ error: 'カテゴリの削除に失敗しました' });
  }
};
