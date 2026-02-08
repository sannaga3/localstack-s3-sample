## データベース作成・マイグレーション手順

imgappデータベースはdockerコンテナ起動時に自動作成されます。
テスト用DBは手動で作成する必要があります。

### 権限付与とテスト用DB作成

MySQLにrootユーザーで接続し、下記コマンドでDBとユーザー権限を作成します。

```sql
-- 各文を1つずつrootユーザーで実行
CREATE USER IF NOT EXISTS 'imguser'@'%' IDENTIFIED BY 'imgpass';
-- imguser にすべてのデータベースに対する全権限を与える
-- (Prismaのシャドウ・データベースは名前が自動作成されるため)
GRANT ALL PRIVILEGES ON *.* TO 'imguser'@'%';
CREATE DATABASE IF NOT EXISTS imgapp_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
FLUSH PRIVILEGES;
```

#### テスト用DBマイグレーション実行

（NODE_ENV=testで環境変数を切り替え）

```sh
DATABASE_URL='mysql://imguser:imgpass@localhost:3306/imgapp_test' npx prisma migrate dev
```

#### DBマイグレーション実行

```sh
npx prisma migrate dev
```

詳細・注意点はlocalstack.mdも参照してください。

DBスキーマ変更後は、毎回上記コマンドでマイグレーション実行を行ってください。

## データベース設計

### Prismaスキーマ定義

**Prisma ORMを使用してデータベース操作を行います。**

```prisma
model Category {
  id            Int      @id @default(autoincrement())
  category_name String   @db.VarChar(100) @unique @map("category_name")
  createdAt     DateTime @default(now()) @db.DateTime(0) @map("created_at")
  updatedAt     DateTime @updatedAt @db.DateTime(0) @map("updated_at")
  images        Image[]

  @@map("categories")
}

model Image {
  id         Int      @id @default(autoincrement())
  filename   String   @db.VarChar(255)
  fileSize   Int      @map("file_size")
  s3Url      String   @map("s3_url") @db.VarChar(500)
  categoryId Int      @map("category_id")
  createdAt  DateTime @default(now()) @db.DateTime(0) @map("created_at")
  updatedAt  DateTime @updatedAt @db.DateTime(0) @map("updated_at")
  category   Category @relation(fields: [categoryId], references: [id], onDelete: Cascade)

  @@map("images")
}
```

### categoriesテーブル

| カラム名      | 型                 | 説明                 |
| ------------- | ------------------ | -------------------- |
| id            | INT AUTO_INCREMENT | 主キー               |
| category_name | VARCHAR(100)       | カテゴリ名（UNIQUE） |
| created_at    | TIMESTAMP          | レコード作成日時     |
| updated_at    | TIMESTAMP          | レコード更新日時     |

### imagesテーブル

| カラム名    | 型                 | 説明                     |
| ----------- | ------------------ | ------------------------ |
| id          | INT AUTO_INCREMENT | 主キー                   |
| filename    | VARCHAR(255)       | ファイル名               |
| file_size   | INT                | ファイルサイズ（バイト） |
| s3_url      | VARCHAR(500)       | S3上のURL                |
| category_id | INT                | カテゴリID（外部キー）   |
| uploaded_at | DATETIME           | アップロード日時         |
| created_at  | TIMESTAMP          | レコード作成日時         |
| updated_at  | TIMESTAMP          | レコード更新日時         |
