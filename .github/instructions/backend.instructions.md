# バックエンド実装ガイド

## 技術スタック

- Express + TypeScript
- Prisma ORM (MySQL)
- AWS SDK v3 (@aws-sdk/client-s3)
- Multer (ファイルアップロード)
- Docker (開発環境)

## ディレクトリ構成

```
backend/
├── src/
│   ├── controllers/
│   │   ├── imageController.ts    # 画像CRUD
│   │   └── categoryController.ts # カテゴリCRUD
│   ├── routes/
│   │   ├── images.ts             # 画像ルーティング
│   │   └── categories.ts        # カテゴリルーティング
│   ├── services/
│   │   └── s3Service.ts          # S3操作
│   ├── types/
│   │   └── image.ts              # 型定義
│   └── index.ts                  # エントリーポイント
├── prisma/
│   └── schema.prisma             # Prismaスキーマ
├── Dockerfile
├── package.json
└── tsconfig.json
```

## APIエンドポイント

### 画像API

| メソッド | パス               | 説明                                      |
| -------- | ------------------ | ----------------------------------------- |
| GET      | /api/images        | 画像一覧取得（?category_id=でフィルタ可） |
| POST     | /api/images/upload | 画像アップロード（multipart/form-data）   |
| PUT      | /api/images/:id    | 画像情報更新（title, category_id）        |
| DELETE   | /api/images/:id    | 画像削除（S3+DB）                         |

### カテゴリAPI

| メソッド | パス                | 説明             |
| -------- | ------------------- | ---------------- |
| GET      | /api/categories     | カテゴリ一覧取得 |
| POST     | /api/categories     | カテゴリ作成     |
| PUT      | /api/categories/:id | カテゴリ更新     |
| DELETE   | /api/categories/:id | カテゴリ削除     |

### コントローラ実装例

```typescript
// src/controllers/categoryController.ts
export const getAllCategories = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { created_at: "desc" },
    });
    res.json({ categories });
  } catch (error) {
    res.status(500).json({ error: "カテゴリ一覧の取得に失敗しました" });
  }
};
```

## S3連携

### S3クライアント設定

```typescript
// src/services/s3Service.ts
const s3Client = new S3Client({
  region: process.env.AWS_DEFAULT_REGION || "ap-northeast-1",
  endpoint: process.env.S3_ENDPOINT || "http://localstack:4566",
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || "dummy",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "dummy",
  },
});
```

### S3 URL生成（ローカル環境対応）

- S3クライアントは `http://localstack:4566`（Docker内部通信）を使用
- DB保存用URLは `http://localhost:4566`（ブラウザからアクセス可能）に変換

```typescript
const s3Endpoint = process.env.S3_ENDPOINT || "http://localstack:4566";
const publicUrl = s3Endpoint.includes("localstack")
  ? s3Endpoint.replace("localstack", "localhost")
  : s3Endpoint;
return `${publicUrl}/${bucketName}/${filename}`;
```

## CORS設定

```typescript
// src/index.ts
app.use(
  cors({
    origin: ["http://localhost:5173"],
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
```

## 環境変数

```env
DATABASE_URL=mysql://imguser:imgpass@mysql:3306/imgapp
PORT=3001
S3_ENDPOINT=http://localstack:4566
S3_BUCKET_NAME=imgapp-bucket
AWS_ACCESS_KEY_ID=dummy
AWS_SECRET_ACCESS_KEY=dummy
AWS_DEFAULT_REGION=ap-northeast-1
```

## Prisma

### binaryTargets（Mac + Docker Linux対応）

```prisma
generator client {
  provider      = "prisma-client-js"
  binaryTargets = ["native", "linux-arm64-openssl-3.0.x"]
}
```

### マイグレーション

```sh
npx prisma migrate dev --name <migration_name>
npx prisma generate
```

## Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx prisma generate
RUN npm run build
EXPOSE 3001
CMD ["npm", "run", "dev"]
```

## テスト設定

### テスト環境

- Vitest + Supertest を使用
- テストファイルは `tests/` 配下に配置
- テスト用データベースは `.env.test` で設定（`imgapp_test`）

### S3サービスのモック

```typescript
// tests/images.test.ts
import { vi } from "vitest";

vi.mock("../src/services/s3Service", () => ({
  uploadToS3: vi.fn(async (filename: string) => {
    return `http://localhost:4566/test-bucket/${filename}`;
  }),
  deleteFromS3: vi.fn(async () => {
    return;
  }),
}));
```

### テスト用データベースのマイグレーション

```sh
npx dotenv -e .env.test -- npx prisma migrate deploy
```

### テスト実行

```sh
npm test
```

## 画像更新の仕様

### 新規アップロード時

- 同名ファイルが存在する場合、`(2)`, `(3)`, ... を付与して一意なファイル名を生成
- 例：`image.jpg` → `image(2).jpg` → `image(3).jpg`

### 更新時

- ファイル名は変更せず、既存ファイルを上書き
- S3上の同名ファイルを上書きアップロード
- DBには更新日時のみ記録
