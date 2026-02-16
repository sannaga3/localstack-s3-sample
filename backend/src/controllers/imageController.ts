// 画像コントローラ

import { Request, Response } from 'express';
import prisma from '../services/prismaClient';
import { deleteFromS3, uploadToS3 } from '../services/s3Service';
import { formatDateTime } from '../utils/date';

// 画像一覧を取得する（カテゴリIDでフィルタリング可能）
export const getImages = async (req: Request, res: Response): Promise<void> => {
  try {
    const { category_id } = req.query;

    const whereClause = category_id ? { categoryId: Number(category_id) } : {};

    const images = await prisma.image.findMany({
      where: whereClause,
      include: { category: true },
      orderBy: { uploadedAt: 'desc' },
    });

    const imagesResponse = images.map((image) => ({
      id: image.id,
      title: image.title,
      filename: image.filename,
      file_size: image.fileSize,
      s3_url: image.s3Url,
      category_id: image.categoryId,
      category_name: image.category.name,
      uploaded_at: formatDateTime(image.uploadedAt),
    }));

    res.status(200).json({ images: imagesResponse });
  } catch (error) {
    console.error('画像一覧取得エラー:', error);
    res.status(500).json({ error: '画像一覧の取得に失敗しました' });
  }
};

// 画像詳細を取得する
export const getImageById = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { id } = req.params;

    const image = await prisma.image.findUnique({
      where: { id: Number(id) },
      include: { category: true },
    });

    if (!image) {
      res.status(404).json({ error: '画像が見つかりません' });
      return;
    }

    res.status(200).json({
      id: image.id,
      filename: image.filename,
      file_size: image.fileSize,
      s3_url: image.s3Url,
      category_id: image.categoryId,
      category_name: image.category.name,
      uploaded_at: formatDateTime(image.uploadedAt),
    });
  } catch (error) {
    console.error('画像詳細取得エラー:', error);
    res.status(500).json({ error: '画像の取得に失敗しました' });
  }
};

// 画像をアップロードする
export const uploadImage = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const file = req.file;
    const { title, category_id } = req.body;

    if (!file) {
      res.status(400).json({ error: '画像ファイルは必須です' });
      return;
    }

    if (!title || !title.trim()) {
      res.status(400).json({ error: 'タイトルは必須です' });
      return;
    }

    if (!category_id) {
      res.status(400).json({ error: 'カテゴリIDは必須です' });
      return;
    }

    // カテゴリ存在チェック
    const category = await prisma.category.findUnique({
      where: { id: Number(category_id) },
    });

    if (!category) {
      res.status(404).json({ error: 'カテゴリが見つかりません' });
      return;
    }

    // ファイルサイズチェック（5MB上限）
    const maxFileSize = 5 * 1024 * 1024;
    if (file.size > maxFileSize) {
      res.status(400).json({ error: 'ファイルサイズは5MB以下にしてください' });
      return;
    }

    // 同名ファイルが既に存在する場合は (2), (3), ... を付与
    const base = file.originalname.replace(/(\.[^.]*)$/, '');
    const ext = file.originalname.replace(/^.*(\.[^.]*)$/, '$1');
    let filename = file.originalname;
    let count = 1;
    // DB上で同名ファイル数をカウント
    while (await prisma.image.findFirst({ where: { filename } })) {
      count++;
      filename = `${base}(${count})${ext}`;
    }

    // S3にアップロードする
    const s3Url = await uploadToS3(filename, file.buffer, file.mimetype);

    // DBに画像情報を保存する
    const now = new Date();
    const image = await prisma.image.create({
      data: {
        title: title.trim(),
        filename,
        fileSize: file.size,
        s3Url,
        categoryId: Number(category_id),
        createdAt: now,
        uploadedAt: now,
      },
    });

    res.status(201).json({
      id: image.id,
      title: image.title,
      filename: image.filename,
      file_size: image.fileSize,
      s3_url: image.s3Url,
      category_id: image.categoryId,
      uploaded_at: formatDateTime(image.uploadedAt),
    });
  } catch (error) {
    console.error('画像アップロードエラー:', error);
    res.status(500).json({ error: '画像のアップロードに失敗しました' });
  }
};

// 画像情報を更新する（タイトル・カテゴリ・画像ファイル）
export const updateImage = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { id } = req.params;
    const { title, category_id } = req.body;
    const file = req.file;

    // 存在チェック
    const existing = await prisma.image.findUnique({
      where: { id: Number(id) },
    });

    if (!existing) {
      res.status(404).json({ error: '画像が見つかりません' });
      return;
    }

    // カテゴリ存在チェック
    if (category_id) {
      const category = await prisma.category.findUnique({
        where: { id: Number(category_id) },
      });

      if (!category) {
        res.status(404).json({ error: 'カテゴリが見つかりません' });
        return;
      }
    }

    const updateData: {
      title?: string;
      categoryId?: number;
      filename?: string;
      fileSize?: number;
      s3Url?: string;
    } = {};
    if (title && title.trim()) updateData.title = title.trim();
    if (category_id) updateData.categoryId = Number(category_id);

    // 画像ファイルが送信された場合、S3を上書きする（ファイル名は変更しない）
    if (file) {
      // S3上で同名ファイルを上書き
      const s3Url = await uploadToS3(
        existing.filename,
        file.buffer,
        file.mimetype,
      );
      updateData.fileSize = file.size;
      updateData.s3Url = s3Url;
    }

    const image = await prisma.image.update({
      where: { id: Number(id) },
      data: { ...updateData, updatedAt: new Date() },
      include: { category: true },
    });

    res.status(200).json({
      id: image.id,
      title: image.title,
      filename: image.filename,
      file_size: image.fileSize,
      s3_url: image.s3Url,
      category_id: image.categoryId,
      category_name: image.category.name,
      uploaded_at: formatDateTime(image.uploadedAt),
    });
  } catch (error) {
    console.error('画像更新エラー:', error);
    res.status(500).json({ error: '画像の更新に失敗しました' });
  }
};

// 画像を削除する
export const deleteImage = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { id } = req.params;

    // 存在チェック
    const image = await prisma.image.findUnique({
      where: { id: Number(id) },
    });

    if (!image) {
      res.status(404).json({ error: '画像が見つかりません' });
      return;
    }

    // S3から画像を削除する
    try {
      await deleteFromS3(image.filename);
    } catch (s3Error) {
      console.error(`S3画像削除エラー (${image.filename}):`, s3Error);
    }

    // DBから画像を削除する
    await prisma.image.delete({
      where: { id: Number(id) },
    });

    res.status(200).json({ message: 'Image deleted successfully' });
  } catch (error) {
    console.error('画像削除エラー:', error);
    res.status(500).json({ error: '画像の削除に失敗しました' });
  }
};
