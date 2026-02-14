// フロントエンド型定義

export interface Image {
  id: number;
  title: string;
  filename: string;
  file_size: number;
  s3_url: string;
  category_id: number;
  category_name?: string;
  uploaded_at: string;
}

export interface Category {
  id: number;
  category_name: string;
  created_at: string;
  updated_at: string;
}
