## 概要

画像管理アプリ（LocalStackの勉強用）

## 技術スタック

- **フロントエンド**: React 19, Vite, TypeScript, TailwindCSS, React Hook Form + Zod
- **バックエンド**: Express, TypeScript, Prisma
- **データベース**: MySQL 8.x
- **ストレージ**: LocalStack S3

## セットアップ手順

### 1. LocalStackの起動

```sh
cd localstack
docker compose up -d
```

### 2. LocalStackの設定

LocalStackのS3バケット作成やCORS設定などの手順は `.github/docs/localstack.md` を参照

主な設定項目：

- awscli・awslocalのインストール
- S3バケットの作成
- S3バケットのCORS設定

簡易版：

```sh
# 仮想環境を作成・有効化（初回のみ）
python -m venv .venv
source .venv/bin/activate

# awscli、awscli-localをインストール（初回のみ）
pip install awscli
pip install awscli-local

# S3バケット作成
awslocal s3 mb s3://imgapp-bucket

# CORS設定（詳細は localstack.md を参照）
awslocal s3api put-bucket-cors \
  --bucket imgapp-bucket \
  --cors-configuration file://cors-config.json
```

### 3. バックエンドの起動

```sh
docker compose up -d
cd backend
npm install
npx prisma migrate dev
npm run dev
```

### 4. フロントエンドの起動

```sh
cd frontend
npm install
npm run dev
```

## テスト実行

### バックエンドテスト

```sh
cd backend

# テスト用DB準備（初回のみ）
npx dotenv -e .env.test -- npx prisma migrate deploy

# テスト実行
npm test
```

### フロントエンドテスト

```sh
cd frontend
npm test
```

## ディレクトリ構成

詳細は `.github/instructions/` 配下の各ファイルを参照

- `backend/` - Express + TypeScript + Prismaのバックエンド
- `frontend/` - React + Viteのフロントエンド
- `localstack/` - LocalStack設定ファイル
- `.github/docs/` - ドキュメント
- `.github/instructions/` - 実装ガイド・コーディング規約
- `.github/tasks/` - タスク管理
