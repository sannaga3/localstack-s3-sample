# データベース設計ガイド

## 技術スタック

- MySQL 8.x
- Prisma ORM

## Prismaスキーマ

```prisma
// prisma/schema.prisma
generator client {
  provider      = "prisma-client-js"
  binaryTargets = ["native", "linux-arm64-openssl-3.0.x"]
}

datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}

model Category {
  id         Int      @id @default(autoincrement())
  name       String   @map("category_name") @db.VarChar(255)
  created_at DateTime @default(now())
  updated_at DateTime @updatedAt
  images     Image[]

  @@map("categories")
}

model Image {
  id          Int      @id @default(autoincrement())
  title       String   @db.VarChar(255)
  filename    String   @db.VarChar(255)
  s3_url      String   @db.VarChar(500)
  category_id Int
  created_at  DateTime @default(now())
  updated_at  DateTime @updatedAt
  category    Category @relation(fields: [category_id], references: [id], onDelete: Cascade)

  @@index([category_id])
  @@map("images")
}
```

## テーブル構成

### categoriesテーブル

| カラム名      | 型           | 制約               | 説明       |
| ------------- | ------------ | ------------------ | ---------- |
| id            | INT          | PK, AUTO_INCREMENT | カテゴリID |
| category_name | VARCHAR(255) | NOT NULL           | カテゴリ名 |
| created_at    | DATETIME     | DEFAULT NOW()      | 作成日時   |
| updated_at    | DATETIME     | ON UPDATE          | 更新日時   |

### imagesテーブル

| カラム名    | 型           | 制約               | 説明                   |
| ----------- | ------------ | ------------------ | ---------------------- |
| id          | INT          | PK, AUTO_INCREMENT | 画像ID                 |
| title       | VARCHAR(255) | NOT NULL           | 画像タイトル           |
| filename    | VARCHAR(255) | NOT NULL           | ファイル名（変更不可） |
| s3_url      | VARCHAR(500) | NOT NULL           | S3上のURL              |
| category_id | INT          | FK → categories.id | カテゴリID             |
| created_at  | DATETIME     | DEFAULT NOW()      | 作成日時               |
| updated_at  | DATETIME     | ON UPDATE          | 更新日時               |

## リレーション

- categories 1:N images（1つのカテゴリに複数の画像）
- カテゴリ削除時は関連画像もカスケード削除

## マイグレーション手順

```sh
# マイグレーション作成・実行
npx prisma migrate dev --name <migration_name>

# Prisma Client再生成
npx prisma generate

# Dockerコンテナ内で実行する場合
docker exec -it backend-imgapp npx prisma migrate dev --name <migration_name>
docker exec -it backend-imgapp npx prisma generate
```

## 接続情報

```env
# 開発環境（Docker Compose）
DATABASE_URL=mysql://imguser:imgpass@mysql:3306/imgapp

# ローカル直接接続
DATABASE_URL=mysql://imguser:imgpass@localhost:3306/imgapp
```
