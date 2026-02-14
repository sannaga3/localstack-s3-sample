// MSWハンドラー定義
import { http, HttpResponse } from "msw";

export const handlers = [
  // カテゴリ一覧取得
  http.get("http://localhost:3001/api/categories", () => {
    return HttpResponse.json({
      categories: [
        {
          id: 1,
          category_name: "風景",
          created_at: "2026-02-07 12:00:00",
          updated_at: "2026-02-07 12:00:00",
        },
        {
          id: 2,
          category_name: "人物",
          created_at: "2026-02-07 13:00:00",
          updated_at: "2026-02-07 13:00:00",
        },
      ],
    });
  }),

  // 画像一覧取得
  http.get("http://localhost:3001/api/images", () => {
    return HttpResponse.json({
      images: [
        {
          id: 1,
          title: "サンプル画像",
          filename: "sample.jpg",
          file_size: 102400,
          s3_url: "http://localhost:4566/bucket/sample.jpg",
          category_id: 1,
          category_name: "風景",
          uploaded_at: "2026-02-07 12:00:00",
        },
      ],
    });
  }),

  // カテゴリ作成
  http.post("http://localhost:3001/api/categories", () => {
    return HttpResponse.json(
      {
        id: 3,
        category_name: "食べ物",
        created_at: "2026-02-07 14:00:00",
        updated_at: "2026-02-07 14:00:00",
      },
      { status: 201 },
    );
  }),

  // 画像アップロード
  http.post("http://localhost:3001/api/images", () => {
    return HttpResponse.json(
      {
        id: 2,
        title: "アップロードされた画像",
        filename: "uploaded.jpg",
        file_size: 204800,
        s3_url: "http://localhost:4566/bucket/uploaded.jpg",
        category_id: 1,
        uploaded_at: "2026-02-09 10:00:00",
      },
      { status: 201 },
    );
  }),

  // 画像削除
  http.delete("http://localhost:3001/api/images/:id", () => {
    return HttpResponse.json({
      message: "画像を削除しました",
    });
  }),

  // カテゴリ削除
  http.delete("http://localhost:3001/api/categories/:id", () => {
    return HttpResponse.json({
      message: "カテゴリを削除しました",
    });
  }),
];
