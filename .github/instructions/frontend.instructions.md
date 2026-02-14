# 実装方法に関する指示書

# ディレクトリ構成

- `/frontend` : React（Vite+TypeScript+tailwindcss）アプリ
- `/backend` : Node.js（Express+Prisma）APIサーバー

同一リポジトリ内でフロントエンド・バックエンドを分離して管理します。

## React + TypeScript 実装方針

- Vite + TypeScript (react-ts) テンプレートを使用する
- 関数コンポーネントとHooksを優先的に使用する
- クラスコンポーネントは使用しない

## S3連携実装

```typescript
const s3Client = new S3Client({
  endpoint: "http://localhost:4566",
  region: "us-east-1",
  credentials: {
    accessKeyId: "test",
    secretAccessKey: "test",
  },
});
```

## CORS対応（フロントエンド側）

- LocalStack側でS3バケットのCORS設定を必ず行う（localstack.md参照）
- バックエンドAPI側でCORSミドルウェアを設定する（backend.instructions.md参照）
- React側ではaxiosを使用してバックエンドAPIにリクエストを送る
- axiosのインストール：
  ```sh
  cd frontend
  npm install axios
  ```
- axios設定例：

  ```typescript
  import axios from "axios";

  const apiClient = axios.create({
    baseURL: "http://localhost:3001/api",
    withCredentials: true,
  });

  export default apiClient;
  ```

## 画像アップロード処理

- `PutObjectCommand` を使用してS3にアップロードする
- アップロード後、S3のURLと画像情報（ファイル名・サイズ・カテゴリIDなど）をDB（MySQL）に保存する
- エラーハンドリングを必ず実装する

## MySQL連携実装

- バックエンドAPIを経由してMySQLにアクセスする
- **Prisma ORMを使用してデータベース操作を行う**
- 画像データはbase64形式でテキストカラム（TEXT型またはLONGTEXT型）に保存する
- 接続情報：
  - ホスト: localhost
  - ポート: 3306
  - データベース: imgapp
  - ユーザー: imguser
  - パスワード: imgpass

## Prisma設定

- Prismaのインストール：
  ```sh
  npm install prisma @prisma/client
  npx prisma init
  ```
- `schema.prisma`でデータモデルを定義する
- マイグレーション実行：
  ```sh
  npx prisma migrate dev --name init
  ```
- Prisma Clientの生成：
  ```sh
  npx prisma generate
  ```

## ディレクトリ構成

```
  project-root/
  ├── frontend/
  │   ├── public/                  # 静的ファイル（favicon等）
  │   ├── src/
  │   │   ├── api/                 # APIクライアント・API通信ロジック
  │   │   ├── assets/              # 画像・フォント等のアセット(不要であれば作成しない)
  │   │   ├── components/          # 再利用可能なReactコンポーネント
  │   │   ├── constants/           # 定数定義(不要であれば作成しない)
  │   │   ├── features/            # ドメインごとの機能・状態管理
  │   │   ├── hooks/               # カスタムフック(不要であれば作成しない)
  │   │   ├── pages/               # 画面単位のコンポーネント
  │   │   ├── routes/              # ルーティング設定
  │   │   ├── services/            # API通信やS3操作のロジック
  │   │   ├── types/               # TypeScript型定義
  │   │   ├── utils/               # 汎用ユーティリティ関数
  │   │   ├── App.tsx              # ルートコンポーネント
  │   │   └── main.tsx             # エントリーポイント
  │   ├── index.html               # HTMLテンプレート
  │   ├── tailwind.config.js       # tailwindcss設定
  │   ├── postcss.config.js        # postcss設定
  │   ├── tsconfig.json            # TypeScript設定
  │   └── vite.config.ts           # Vite設定
  ├── backend/
```

ディレクトリ詳細

```
frontend/
└── src/
    ├── api/
    │   ├── apiClient.ts             # APIクライアント設定
    │   ├── imageApi.ts              # 画像API通信
    │   └── categoryApi.ts           # カテゴリAPI通信
    ├── assets/
    ├── components/
    │   ├── Image/
    │   │   ├── ImageUpload.tsx      # 画像アップロード
    │   │   ├── ImageList.tsx        # 画像一覧表示
    │   │   └── ImageDetail.tsx      # 画像詳細表示
    │   ├── Category/
    │   │   ├── CategorySelect.tsx   # カテゴリ選択
    │   │   ├── CategoryList.tsx     # カテゴリ一覧表示
    │   │   └── CategoryForm.tsx     # カテゴリ追加・編集フォーム
    │   ├── layout/
    │   │   ├── Layout.tsx           # 共通レイアウト
    │   │   ├── Header.tsx           # ヘッダー
    │   │   └── Footer.tsx           # フッター
    │   └── common/
    │       ├── Button.tsx           # ボタン
    │       └── Modal.tsx            # モーダル
    ├── constants/
    ├── features/
    ├── hooks/
    ├── pages/
    │   ├── Home.tsx                 # ホームページ(画像一覧)
    │   └── CategoryPage.tsx         # カテゴリ別ページ
    ├── routes/
    ├── services/
    ├── types/
    └─── utils/
```

## CSSセットアップ

- tailwindcssを使用する（frontend配下でセットアップ）
- インストール例：
  ```sh
  cd frontend
  npm install -D tailwindcss postcss autoprefixer
  npx tailwindcss init -p
  ```
- tailwind.config.jsとpostcss.config.jsを設定

## 状態管理

- 小規模アプリのため、useState/useContextを使用する

## エラーハンドリング

- try-catchブロックで例外を捕捉する
- ユーザーにわかりやすいエラーメッセージを表示する
- コンソールにエラーログを出力する

## テスト設定

### テストツール構成

- **Vitest**: 高速なユニット・統合テストフレームワーク
- **React Testing Library**: Reactコンポーネントテスト
- **MSW (Mock Service Worker)**: APIモック

### セットアップ

```sh
cd frontend
npm install -D vitest @vitest/ui @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom msw
```

### Vitest設定 (vite.config.ts)

```typescript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./src/tests/setup.ts",
    css: true,
  },
});
```

### テストセットアップファイル (src/tests/setup.ts)

```typescript
import "@testing-library/jest-dom";
import { afterAll, afterEach, beforeAll } from "vitest";
import { server } from "./mocks/server";

// MSWサーバーの起動・停止
beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
```

### MSW設定 (src/tests/mocks/server.ts)

```typescript
import { setupServer } from "msw/node";
import { handlers } from "./handlers";

export const server = setupServer(...handlers);
```

### MSWハンドラー例 (src/tests/mocks/handlers.ts)

```typescript
import { http, HttpResponse } from "msw";

export const handlers = [
  http.get("http://localhost:3001/api/categories", () => {
    return HttpResponse.json({
      categories: [
        { id: 1, category_name: "風景", created_at: "2026-02-07T12:00:00Z" },
      ],
    });
  }),
  http.get("http://localhost:3001/api/images", () => {
    return HttpResponse.json({
      images: [
        {
          id: 1,
          filename: "sample.jpg",
          file_size: 102400,
          s3_url: "http://localhost:4566/imgapp-bucket/sample.jpg",
          category_id: 1,
          category_name: "風景",
        },
      ],
    });
  }),
];
```

### コンポーネントテスト例

```typescript
import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import userEvent from '@testing-library/user-event';
import ImageList from '../components/Image/ImageList';

describe('ImageList', () => {
  it('画像一覧を表示する', async () => {
    render(<ImageList />);

    await waitFor(() => {
      expect(screen.getByText('sample.jpg')).toBeInTheDocument();
    });
  });

  it('画像をクリックすると詳細が表示される', async () => {
    const user = userEvent.setup();
    render(<ImageList />);

    const image = await screen.findByText('sample.jpg');
    await user.click(image);

    expect(screen.getByText('画像詳細')).toBeInTheDocument();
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
    "test": "vitest",
    "test:watch": "vitest --watch",
    "test:coverage": "vitest --coverage",
    "test:ui": "vitest --ui"
  }
}
```
