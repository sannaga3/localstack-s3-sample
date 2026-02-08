// カテゴリ関連の型定義

export interface CategoryResponse {
  id: number;
  category_name: string;
  created_at: string;
  updated_at: string;
}

export interface CategoryListResponse {
  categories: CategoryResponse[];
}

export interface CreateCategoryRequest {
  category_name: string;
}

export interface UpdateCategoryRequest {
  category_name: string;
}
