# フロントエンド実装ガイド

## 技術スタック

- React 19 + TypeScript (Vite)
- TailwindCSS
- React Hook Form + Zod (バリデーション)
- Axios (API通信)
- Vitest + React Testing Library (テスト)

## ディレクトリ構成

```
frontend/
├── src/
│   ├── api/
│   │   ├── apiClient.ts         # axios共通設定
│   │   ├── imageApi.ts          # 画像API通信
│   │   └── categoryApi.ts       # カテゴリAPI通信
│   ├── components/
│   │   ├── Image/
│   │   │   ├── ImageList.tsx             # 画像一覧表示
│   │   │   ├── ImageUpload.tsx           # 画像アップロード
│   │   │   ├── ImageDetail.tsx           # 画像詳細モーダル
│   │   │   ├── upload/
│   │   │   │   ├── DropZone.tsx          # ドラッグ&ドロップエリア
│   │   │   │   ├── ImageUpload.tsx       # アップロードUI本体
│   │   │   │   └── UploadForm.tsx        # アップロードフォーム
│   │   │   ├── detail/
│   │   │   │   ├── DeleteConfirmDialog.tsx   # 削除確認ダイアログ
│   │   │   │   ├── ImageDetail.tsx           # 詳細モーダル本体（親）
│   │   │   │   ├── ImageDetailEditForm.tsx   # 編集フォーム
│   │   │   │   └── ImageDetailInfo.tsx       # 情報表示
│   │   │   └── editor/
│   │   │       ├── CropOverlay.tsx           # クロップ範囲オーバーレイ
│   │   │       ├── EditorCanvasArea.tsx      # キャンバス描画領域
│   │   │       ├── EditorCropToolbar.tsx     # クロップツールバー
│   │   │       ├── EditorHistoryControls.tsx # アンドゥ・リドゥ
│   │   │       ├── EditorTextToolbar.tsx     # テキストツールバー
│   │   │       ├── EditorToolbar.tsx         # 編集ツールバー統合
│   │   │       └── ImageEditor.tsx           # 画像編集メインコンポーネント
│   │   ├── Category/
│   │   │   ├── CategoryForm.tsx              # カテゴリ追加フォーム
│   │   │   └── CategoryList.tsx              # カテゴリ一覧（編集・削除）
│   │   ├── common/
│   │   │   ├── Button.tsx
│   │   │   └── Modal.tsx
│   │   └── layout/
│   │       ├── Footer.tsx
│   │       ├── Header.tsx
│   │       └── Layout.tsx
│   ├── pages/
│   │   ├── Home.tsx                          # ホーム（画像一覧）
│   │   └── CategoryPage.tsx                  # カテゴリ管理ページ
│   ├── types/
│   │   ├── index.ts                          # 型定義
│   │   └── editorTypes.ts                    # 画像編集用型
│   ├── hooks/
│   │   ├── imageEditor/
│   │   │   ├── index.ts                # imageEditor用フック集約
│   │   │   ├── useCropTool.ts          # クロップツール用フック
│   │   │   ├── useEditorCanvas.ts      # キャンバス操作用フック
│   │   │   ├── useEditorHistory.ts     # 履歴管理フック
│   │   │   └── useTextTool.ts          # テキストツール用フック
│   ├── tests/
│   │   ├── setup.ts                          # テストセットアップ
│   │   ├── mocks/
│   │   │   ├── handlers.ts                   # MSWモックハンドラー
│   │   │   └── server.ts                     # MSWサーバー
│   │   └── pages/
│   │       ├── Home.test.tsx                 # ホームページテスト
│   │       └── CategoryPage.test.tsx         # カテゴリページテスト
│   ├── App.tsx
│   └── main.tsx
├── package.json
├── vite.config.ts
├── vitest.config.ts
└── tsconfig.json
```

## 型定義

```typescript
// src/types/index.ts
export interface Image {
  id: number;
  title: string;
  filename: string;
  s3_url: string;
  category_id: number;
  category_name: string;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: number;
  name: string;
  created_at: string;
  updated_at: string;
}
```

## API通信

### apiClient（共通設定）

```typescript
// src/api/apiClient.ts
import axios from "axios";

const apiClient = axios.create({
  baseURL: "http://localhost:3001/api",
  headers: { "Content-Type": "application/json" },
});

export default apiClient;
```

### API関数例

```typescript
// src/api/imageApi.ts
export const getImages = async (categoryId?: number): Promise<Image[]> => {
  const params = categoryId ? { category_id: categoryId } : {};
  const response = await apiClient.get<ImageListResponse>("/images", {
    params,
  });
  return response.data.images;
};
```

## フォームバリデーション（Zod）

```typescript
const schema = z.object({
  title: z.string().min(1, "タイトルは必須です"),
  file: z.instanceof(File, { message: "ファイルを選択してください" }),
  categoryId: z.number().min(1, "カテゴリを選択してください"),
});
```

## テスト

- Vitest + React Testing Library + MSW を使用
- テストファイルは `src/tests/` 配下に配置
- MSWでAPIモックを定義し、実際のAPI通信をシミュレート

```typescript
// テスト例
describe('Home', () => {
  it('画像アップロードボタンを表示する', async () => {
    render(<Home />);
    expect(await screen.findByText('📤 画像をアップロード')).toBeInTheDocument();
  });
});
```

## 画像編集機能

### 画像編集コンポーネント（ImageEditor）

画像編集には HTML5 Canvas を使用し、以下の機能を提供します：

#### 1. 切り抜き（クロップ）

- マウスドラッグで矩形範囲を選択
- 「切り抜き」ボタンで選択範囲を切り出し
- 切り抜き後は元画像を置き換え

```typescript
const handleCrop = () => {
  if (!cropArea) return;
  const canvas = document.createElement("canvas");
  canvas.width = cropArea.width;
  canvas.height = cropArea.height;
  const ctx = canvas.getContext("2d");
  ctx?.drawImage(
    imageRef.current!,
    cropArea.x,
    cropArea.y,
    cropArea.width,
    cropArea.height,
    0,
    0,
    cropArea.width,
    cropArea.height,
  );
  canvas.toBlob((blob) => {
    if (blob) onEditedImage(blob);
  }, "image/jpeg");
};
```

#### 2. テキスト追加

- テキスト内容、フォントサイズ、色を指定
- 「配置」ボタンをクリック後、キャンバス上をクリックして配置
- 配置後、「配置」ボタンは非活性化

## 開発サーバー

```sh
cd frontend
npm run dev
# http://localhost:5173 で起動
```
