// 画像関連の型定義

export interface ImageResponse {
  id: number;
  title: string;
  filename: string;
  file_size: number;
  s3_url: string;
  category_id: number;
  category_name?: string;
  uploaded_at: string;
}

export interface ImageListResponse {
  images: ImageResponse[];
}

export interface UpdateImageRequest {
  title?: string;
  category_id?: number;
}
