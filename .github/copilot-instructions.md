# LocalStack S3 + React + MySQLアプリ 指示書

## 技術スタック

- **フロントエンド**: React (Vite + TypeScript), TailwindCSS, React Hook Form + Zod
- **バックエンド**: Express + TypeScript, Prisma ORM
- **データベース**: MySQL 8.x
- **ストレージ**: LocalStack S3
- **開発環境**: Docker Compose

## ファイル構成概要

本プロジェクトでは以下のファイル構成で指示書やドキュメントを管理しています。
コーディング時には下記の各ファイルを参照すること。

- copilot-instructions.md
  - 全ての主となるファイル、.github配下の他ディレクトリの内容を箇条書きでまとめています
- .github/instructions/
  - frontend.instructions.md : フロントエンド実装方法に関するファイル
  - backend.instructions.md : バックエンド実装方法に関するファイル
  - db.instructions.md : データベース設計に関するファイル（Prismaスキーマ定義）
  - rules.instructions.md: コーディング規約に関するファイル
- .github/docs/
  - localstack.md : LocalStackの実行手順をまとめたファイル
  - app.md : アプリの機能に関するファイル
- .github/tasks/
  - frontend.tasks.md : フロントエンド作業項目・進捗管理ファイル
  - backend.tasks.md : バックエンド作業項目・進捗管理ファイル

## 実装手順

1. LocalStackセットアップ

S3バケット作成やCORS設定など、ローカルAWS環境を先に準備
docker-compose.ymlでlocalstackとmysqlを起動

2. Backend実装

Express + TypeScript + PrismaでAPIサーバー構築
S3連携やDB連携、APIルーティングを実装
docker-compose.ymlでbackendサービスを追加・起動

3. Frontend実装

Vite + TypeScriptでReactアプリ作成
axiosでバックエンドAPIと通信
S3画像アップロードUIやカテゴリ管理UIを実装

## 実装手順の注意事項

- アプリ作成時（backendディレクトリ作成時）に、必ずDockerfileも一緒に作成してください。
  - Dockerfileがなければ、最小限のNode.js/TypeScript用Dockerfileを用意して下さい。
- 実装時は必ずコーディング規約に関するファイル（rules.instructions.md）を参照し、ルールに従ってください。

## 実装手順詳細

### 1. LocalStackセットアップ

- LocalStackはbrewでインストール済みのため、インストール手順は不要
- awscliのインストール（未導入の場合）
  ```sh
  pip install awscli
  ```
- awslocalのインストール（LocalStack用CLI）
  ```sh
  pip install awscli-local
  ```
- docker-compose.ymlを使用してLocalStack、MySQL、Backendを起動
  例：

  ```yaml
  version: "3.8"
  services:
    localstack:
      image: localstack/localstack
      container_name: localstack-s3
      ports:
        - "4566:4566"
      environment:
        - SERVICES=s3
        - DEBUG=1
      volumes:
        - "./localstack-data:/tmp/localstack"
      networks:
        - imgapp-net

    mysql:
      image: mysql:8
      container_name: mysql-imgapp
      ports:
        - "3306:3306"
      environment:
        - MYSQL_ROOT_PASSWORD=root
        - MYSQL_DATABASE=imgapp
        - MYSQL_USER=imguser
        - MYSQL_PASSWORD=imgpass
      volumes:
        - "./mysql-data:/var/lib/mysql"
      healthcheck:
        test: ["CMD", "mysqladmin", "ping", "-h", "localhost"]
        timeout: 20s
        retries: 10
      networks:
        - imgapp-net

    backend:
      build:
        context: ./backend
        dockerfile: Dockerfile
      container_name: backend-imgapp
      ports:
        - "3001:3001"
      environment:
        - DATABASE_URL=mysql://imguser:imgpass@mysql:3306/imgapp
        - S3_ENDPOINT=http://localstack:4566
        - S3_BUCKET_NAME=your-bucket-name
        - PORT=3001
      depends_on:
        mysql:
          condition: service_healthy
        localstack:
          condition: service_started
      volumes:
        - ./backend:/app
        - /app/node_modules
      command: npm run dev
      networks:
        - imgapp-net
  ```

※ LocalStackのS3や各種サービスの設定手順は、`docs/localstack.md` にまとめて記載する

````
起動コマンド：
```sh
docker-compose up -d
````

### 2. S3バケット作成

- awslocalでバケット作成例：
  ```sh
  awslocal s3 mb s3://your-bucket-name
  ```
- バケット名やリージョンは任意指定可能

### 3. Reactアプリセットアップ

- Vite + TypeScriptでプロジェクト作成
  ```sh
  cd frontend
  npm create vite@latest . -- --template react-ts
  npm install
  ```
- 必要なライブラリのインストール
  ```sh
  npm install axios react-hook-form @hookform/resolvers zod
  npm install -D tailwindcss postcss autoprefixer
  npx tailwindcss init -p
  ```

### 4. バックエンドセットアップ

- Express + TypeScript + Prismaでバックエンド構築
  ```sh
  cd backend
  npm init -y
  npm install express cors @prisma/client @aws-sdk/client-s3
  npm install -D typescript @types/express @types/cors @types/node ts-node nodemon prisma
  npx tsc --init
  npx prisma init
  ```
- Prismaマイグレーション実行
  ```sh
  npx prisma migrate dev --name init
  npx prisma generate
  ```

### 5. S3連携実装

- バックエンドでS3操作を実装（AWS SDK v3使用）
- 画像アップロード後、メタデータをMySQLに保存
- フロントエンドはaxiosでバックエンドAPIを呼び出す

### 6. コーディングルール

- ESLint設定ファイル `.eslintrc.json` をプロジェクト直下に作成
- EditorConfig設定ファイル `.editorconfig` を作成
- ルール：
  - 文末はセミコロン必須
  - 文字列はシングルクォートで囲う
  - インデント2スペース
- EditorConfig設定例：
  ```ini
  root = true

  [*]
  indent_style = space
  indent_size = 2
  end_of_line = lf
  charset = utf-8
  trim_trailing_whitespace = true
  insert_final_newline = true
  quote_type = single
  semicolon = true
  ```
- ルール適用方法：
  - VSCodeや各種エディタでEditorConfigプラグインを有効化
  - ESLintは `npx eslint . --fix` で適用

### 7. 動作確認・トラブルシューティング

- LocalStackのS3バケットが作成されているか確認
- Reactアプリから画像アップロード・取得ができるか確認
- エラー時はLocalStackログやブラウザコンソールを確認

---

## 補足

- 各ツール・ライブラリのバージョンは最新推奨
- 詳細な実装方法は `.github/instructions/` 配下の各ファイルを参照
- LocalStackのS3設定手順は `.github/docs/localstack.md` を参照
- アプリの機能仕様は `.github/docs/app.md` を参照
- フロントエンド・バックエンドの作業タスクは `.github/tasks/` 配下の各mdファイルで管理
- テスト方針・サンプルは instructions.md 各ファイルの「テスト設定」セクションを参照
- データベース設計・Prismaスキーマは `.github/instructions/db.instructions.md` を参照
- テスト用のmocksディレクトリを作成予定はないが、必要であれば各プロジェクトのtests/mocksやsrc/tests/mocks配下に作成
