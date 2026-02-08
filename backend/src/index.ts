// エントリーポイント

import cors from 'cors';
import express from 'express';
import categoryRoutes from './routes/categories';
import imageRoutes from './routes/images';

const app = express();

// CORS設定
app.use(
  cors({
    origin: 'http://localhost:5173', // Viteのデフォルトポート
    credentials: true,
  }),
);

// JSONパース
app.use(express.json());

// ルーティング設定
app.use('/api/categories', categoryRoutes);
app.use('/api/images', imageRoutes);

// ヘルスチェック
app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

const PORT = process.env.PORT || 3001;

// テスト（vitest）実行時以外のみ listen する
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

// テスト用にappをエクスポートする
export default app;
