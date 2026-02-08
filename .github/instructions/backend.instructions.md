# バックエンド実装方法に関する指示書

## Express + TypeScript 実装方針

- Express + TypeScriptでAPIサーバーを構築する
- `/backend`配下に実装する
- Prisma ORMを使用してMySQL（8系）に接続する
- RESTful APIの設計に従う

## ディレクトリ構造

```
project-root/
├── frontend/
├── backend/
│   ├── src/                # ソースコード
│   │   ├── index.ts        # エントリーポイント
│   │   ├── routes/         # APIルーティング
│   │   │   ├── images.ts       # 画像関連API
│   │   │   └── categories.ts   # カテゴリ関連API
│   │   ├── controllers/    # コントローラ（ビジネスロジック）
│   │   ├── services/       # S3操作やDB操作のサービス層
│   │   └── types/          # TypeScript型定義
│   ├── prisma/             # Prismaスキーマファイル
│   ├── tests/              # テストコード（API・サービス層）
│   └── ...
└── ...
```

## セットアップ手順

- Expressとその他ライブラリのインストール：
  ```sh
  cd backend
  npm init -y
  npm install express cors @prisma/client
  npm install -D typescript @types/express @types/cors @types/node ts-node nodemon prisma
  npx tsc --init
  npx prisma init
  ```

## CORS設定（必須）

- フロントエンド（React）からのリクエストを許可するため、CORSミドルウェアを設定する
- 設定例（`src/index.ts`または`src/app.ts`）：

```typescript
import express from "express";
import cors from "cors";

const app = express();

// CORS設定
app.use(
  cors({
    origin: "http://localhost:5173", // Reactアプリのポート
    credentials: true,
  }),
);

app.use(express.json());
```

## テスト設定

### テストツール構成

- **Vitest**: 高速なユニット・統合テストフレームワーク
- **Supertest**: HTTP APIテスト

### テストディレクトリ

- `backend/tests/` 配下にAPI・サービス層のテストコードを配置します。
  - 例: `backend/tests/categories.test.ts`, `backend/tests/images.test.ts`, `backend/tests/services/s3.test.ts`, `backend/tests/setup.ts`

### セットアップ

````sh
cd backend
npm install -D vitest @vitest/ui supertest @types/supertest
      ```

### Vitest設定 (vitest.config.ts)

```typescript
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    setupFiles: './tests/setup.ts',
  },
});
````

### テストセットアップファイル (tests/setup.ts)

```typescript
import { beforeAll, afterAll } from "vitest";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

beforeAll(async () => {
  // テストDB初期化
  await prisma.$executeRaw`TRUNCATE TABLE images`;
  await prisma.$executeRaw`TRUNCATE TABLE categories`;
});

afterAll(async () => {
  await prisma.$disconnect();
});
```

### APIテスト例 (tests/categories.test.ts)

```typescript
import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import app from "../src/index"; // Expressアプリをエクスポート
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

describe("Category API", () => {
  beforeEach(async () => {
    await prisma.category.deleteMany();
  });

  describe("GET /api/categories", () => {
    it("カテゴリ一覧を取得できる", async () => {
      await prisma.category.create({
        data: { category_name: "風景" },
      });

      const response = await request(app).get("/api/categories").expect(200);

      expect(response.body.categories).toHaveLength(1);
      expect(response.body.categories[0].category_name).toBe("風景");
    });
  });

  describe("POST /api/categories", () => {
    it("新しいカテゴリを作成できる", async () => {
      const response = await request(app)
        .post("/api/categories")
        .send({ category_name: "自然" })
        .expect(201);

      expect(response.body.category_name).toBe("自然");
      expect(response.body.id).toBeDefined();
    });

    it("重複したカテゴリ名でエラーになる", async () => {
      await prisma.category.create({
        data: { category_name: "風景" },
      });

      await request(app)
        .post("/api/categories")
        .send({ category_name: "風景" })
        .expect(400);
    });
  });

  describe("DELETE /api/categories/:id", () => {
    it("カテゴリを削除できる", async () => {
      const category = await prisma.category.create({
        data: { category_name: "風景" },
      });

      await request(app).delete(`/api/categories/${category.id}`).expect(200);

      const deletedCategory = await prisma.category.findUnique({
        where: { id: category.id },
      });
      expect(deletedCategory).toBeNull();
    });
  });
});
```

### サービス層テスト例 (tests/services/s3.test.ts)

```typescript
import { describe, it, expect, vi } from "vitest";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { uploadToS3 } from "../../src/services/s3Service";

vi.mock("@aws-sdk/client-s3");

describe("S3 Service", () => {
  it("S3にファイルをアップロードできる", async () => {
    const mockSend = vi.fn().mockResolvedValue({});
    vi.mocked(S3Client).mockImplementation(
      () =>
        ({
          send: mockSend,
        }) as any,
    );

    const fileBuffer = Buffer.from("test image");
    await uploadToS3("test.jpg", fileBuffer);

    expect(mockSend).toHaveBeenCalledWith(expect.any(PutObjectCommand));
  });
});
```

## API仕様

### GET /api/images

画像一覧を取得（オプション：カテゴリIDでフィルタリング）

**クエリパラメータ**

- `category_id`（オプション）：指定したカテゴリの画像のみ取得

**レスポンス**

```json
{
  "images": [
    {
      "id": 1,
      "filename": "sample.jpg",
      "file_size": 102400,
      "s3_url": "http://localhost:4566/your-bucket-name/sample.jpg",
      "category_id": 1,
      "category_name": "風景",
      "uploaded_at": "2026-02-07T12:00:00Z"
    }
  ]
}
```

### GET /api/images/:id

指定画像の詳細を取得

**レスポンス**

```json
{
  "id": 1,
  "filename": "sample.jpg",
  "file_size": 102400,
  "s3_url": "http://localhost:4566/your-bucket-name/sample.jpg",
  "category_id": 1,
  "category_name": "風景",
  "uploaded_at": "2026-02-07T12:00:00Z"
}
```

### DELETE /api/images/:id

指定画像を削除

**レスポンス**

````json
{
  "message": "Image deleted successfully"
}

## S3連携実装

- AWS SDK for JavaScript v3 (`@aws-sdk/client-s3`) を使用する
- LocalStack用にエンドポイントURLは `http://localhost:4566` を指定する
- S3クライアントの設定例：

  ```typescript
  import { S3Client } from "@aws-sdk/client-s3";

  const s3Client = new S3Client({
    endpoint: "http://localhost:4566",
    region: "us-east-1",
    credentials: {
      accessKeyId: "test",
      secretAccessKey: "test",
    },
    forcePathStyle: true,
  });
````

## 画像アップロード処理

- `PutObjectCommand` を使用してS3にアップロードする
- アップロード後、S3のURLと画像情報をPrismaでDBに保存する
- エラーハンドリングを必ず実装する

## エラーハンドリング

- try-catchブロックで例外を捕捉する
- 適切なHTTPステータスコードを返す（200, 201, 400, 404, 500など）
- エラーレスポンス例：
  ```json
  {
    "error": "エラーメッセージ"
  }
  ```

## 環境変数管理

- `.env`ファイルで環境変数を管理する
- 例：
  ```
  DATABASE_URL="mysql://imguser:imgpass@localhost:3306/imgapp"
  PORT=3001
  S3_ENDPOINT=http://localhost:4566
  S3_BUCKET_NAME=your-bucket-name
  ```

## テスト設定

### テストツール構成

- **Vitest**: 高速なユニット・統合テストフレームワーク
- **Supertest**: HTTP APIテスト

### セットアップ

```sh
cd backend
npm install -D vitest @vitest/ui supertest @types/supertest
```

### Vitest設定 (vitest.config.ts)

```typescript
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    setupFiles: "./src/tests/setup.ts",
  },
});
```

### テストセットアップファイル (src/tests/setup.ts)

```typescript
import { beforeAll, afterAll } from "vitest";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

beforeAll(async () => {
  // テストDB初期化
  await prisma.$executeRaw`TRUNCATE TABLE images`;
  await prisma.$executeRaw`TRUNCATE TABLE categories`;
});

afterAll(async () => {
  await prisma.$disconnect();
});
```

### APIテスト例 (src/tests/categories.test.ts)

```typescript
import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import app from "../index"; // Expressアプリをエクスポート
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

describe("Category API", () => {
  beforeEach(async () => {
    await prisma.category.deleteMany();
  });

  describe("GET /api/categories", () => {
    it("カテゴリ一覧を取得できる", async () => {
      await prisma.category.create({
        data: { category_name: "風景" },
      });

      const response = await request(app).get("/api/categories").expect(200);

      expect(response.body.categories).toHaveLength(1);
      expect(response.body.categories[0].category_name).toBe("風景");
    });
  });

  describe("POST /api/categories", () => {
    it("新しいカテゴリを作成できる", async () => {
      const response = await request(app)
        .post("/api/categories")
        .send({ category_name: "自然" })
        .expect(201);

      expect(response.body.category_name).toBe("自然");
      expect(response.body.id).toBeDefined();
    });

    it("重複したカテゴリ名でエラーになる", async () => {
      await prisma.category.create({
        data: { category_name: "風景" },
      });

      await request(app)
        .post("/api/categories")
        .send({ category_name: "風景" })
        .expect(400);
    });
  });

  describe("DELETE /api/categories/:id", () => {
    it("カテゴリを削除できる", async () => {
      const category = await prisma.category.create({
        data: { category_name: "風景" },
      });

      await request(app).delete(`/api/categories/${category.id}`).expect(200);

      const deletedCategory = await prisma.category.findUnique({
        where: { id: category.id },
      });
      expect(deletedCategory).toBeNull();
    });
  });
});
```

### サービス層テスト例 (src/tests/services/s3.test.ts)

```typescript
import { describe, it, expect, vi } from "vitest";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { uploadToS3 } from "../services/s3Service";

vi.mock("@aws-sdk/client-s3");

describe("S3 Service", () => {
  it("S3にファイルをアップロードできる", async () => {
    const mockSend = vi.fn().mockResolvedValue({});
    vi.mocked(S3Client).mockImplementation(
      () =>
        ({
          send: mockSend,
        }) as any,
    );

    const fileBuffer = Buffer.from("test image");
    await uploadToS3("test.jpg", fileBuffer);

    expect(mockSend).toHaveBeenCalledWith(expect.any(PutObjectCommand));
  });
});
```

### テスト実行コマンド

```sh
# テスト実行
npm run test

# ウォッチモード
npm run test:watch

# カバレッジ表示
npm run test:coverage

# UI表示
npm run test:ui
```

### package.json スクリプト追加

```json
{
  "scripts": {
    "dev": "ts-node src/index.ts",
    "test": "vitest",
    "test:watch": "vitest --watch",
    "test:coverage": "vitest --coverage",
    "test:ui": "vitest --ui"
  }
}
```

### テスト用環境変数 (.env.test)

```
DATABASE_URL="mysql://imguser:imgpass@localhost:3306/imgapp_test"
PORT=3002
S3_ENDPOINT=http://localhost:4566
S3_BUCKET_NAME=test-bucket
```
