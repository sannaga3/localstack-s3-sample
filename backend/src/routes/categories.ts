// カテゴリAPIルーティング

import { Router } from 'express';
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/categoryController';

const router = Router();

// カテゴリ一覧取得
router.get('/', getCategories);

// カテゴリ作成
router.post('/', createCategory);

// カテゴリ更新
router.put('/:id', updateCategory);

// カテゴリ削除（カスケード削除）
router.delete('/:id', deleteCategory);

export default router;
