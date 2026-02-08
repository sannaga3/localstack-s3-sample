// 画像APIルーティング

import { Router } from 'express';
import multer from 'multer';
import {
  getImages,
  getImageById,
  uploadImage,
  updateImage,
  deleteImage,
} from '../controllers/imageController';

const router = Router();

// multer設定（メモリストレージ）
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB上限
  },
  fileFilter: (_req, file, cb) => {
    // JPEG, PNGのみ許可
    const allowedTypes = ['image/jpeg', 'image/png'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('JPEG, PNG形式のみアップロード可能です'));
    }
  },
});

// 画像一覧取得（カテゴリIDでフィルタリング可能）
router.get('/', getImages);

// 画像詳細取得
router.get('/:id', getImageById);

// 画像アップロード
router.post('/', upload.single('image'), uploadImage);

// 画像情報更新（ファイル名・カテゴリ）
router.put('/:id', updateImage);

// 画像削除
router.delete('/:id', deleteImage);

export default router;
