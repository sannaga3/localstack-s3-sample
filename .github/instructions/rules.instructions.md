# コーディング規約

## 基本ルール

- 変数名は1文字で定義せずに、英語でわかりやすい名前を付ける（例：`userName`, `imageUrl`）
- コメントは日本語で記載する
- 関数・メソッドは単一責任の原則に従い、1つの機能に絞る
- 再利用可能なコードは関数やコンポーネントとして切り出す
- 不要なコードやコメントは削除する
- セミコロンスタイル：行末にセミコロンを付与
- 文字列はシングルクォート(`'`)で囲う
- ダブルクォート(`"`)はJSX属性やJSON内でのみ使用する
- インデントは2スペース
- タブ文字は使用しない
- CSSはtailwindcssを使用し、クラス名でスタイルを記述
- 1行の最大文字数は80文字以内を推奨
- 1ファイルは200行以内を推奨
- 超える場合は適切に分割する
- ファイルの末尾に改行を必ず入れる

## 命名規則

- 変数名・関数名：camelCase（例：`userName`, `fetchData`）
- コンポーネント名：PascalCase（例：`ImageUploader`, `UserProfile`）
- 定数：UPPER_SNAKE_CASE（例：`API_ENDPOINT`, `MAX_FILE_SIZE`）
- ファイル名：kebab-case（例：`image-uploader.tsx`, `user-profile.tsx`）
- TypeScript型・インターフェース：PascalCase（例：`User`, `ImageData`）

## TypeScript型指定

- `any`型の使用は原則禁止（やむを得ない場合はコメントで理由を記載）
- 関数の引数と戻り値には型を明示する
- 型推論が効く場合でも、パブリックAPIには型を明示する
- interfaceとtypeの使い分け：
  - オブジェクト構造の定義：`interface`を優先
  - ユニオン型やプリミティブ型：`type`を使用

## インポート順序

1. React関連
2. サードパーティライブラリ
3. プロジェクト内の絶対パス
4. プロジェクト内の相対パス

例：

```typescript
import React, { useState, useEffect } from "react";
import { S3Client } from "@aws-sdk/client-s3";
import { ImageUploader } from "@/components/ImageUploader";
import { fetchImages } from "./services/api";
import "./App.css";
```

## コンポーネント実装

- 1ファイル1コンポーネントを原則とする
- Propsは基本的にtypeで型定義する（拡張が必要な場合のみinterfaceで定義）
- デフォルトエクスポートよりも名前付きエクスポートを優先する
- 条件付きレンダリングは三項演算子または`&&`演算子を使用する
- `useEffect` の依存配列は常に正確に記述すること。
- setState関数は必要に応じて更新用関数を使用する
- setStateが複雑になる場合、useReducerの使用を検討する
- コンポーネント内で関数を定義する場合、必要に応じて`useCallback`を使用してメモ化する

## CORS対応

- S3バケットのCORS設定を必ず行う（localstack.md参照）
- React側でaxiosでCORSエラーが出たらS3側の設定を再確認
- 必要に応じてバックエンドAPI経由でS3操作を行う

## 非同期処理

- `async/await`を使用する
- Promiseの`.then()`チェーンは原則使用しない
- エラーハンドリングは`try-catch`で実装する

## コメント

- 複雑なロジックには必ずコメントを記載する
  - 例：`// TODO: エラーハンドリング強化`
- JSDocスタイルで関数の説明を記載する

## ESLint/Prettier

- ESLintとPrettierの設定に従う
- コミット前に必ず`npm run lint`と`npm run format`を実行する
- 自動修正コマンド：
  ```sh
  npx eslint . --fix
  npx prettier --write .
  ```
