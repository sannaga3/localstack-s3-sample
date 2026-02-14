// カテゴリAPI通信
import type { Category } from "../types";
import apiClient from "./apiClient";

interface CategoryListResponse {
  categories: Category[];
}

// カテゴリ一覧取得
export const getCategories = async (): Promise<Category[]> => {
  const response = await apiClient.get<CategoryListResponse>("/categories");
  return response.data.categories;
};

// カテゴリ作成
export const createCategory = async (
  categoryName: string,
): Promise<Category> => {
  const response = await apiClient.post<Category>("/categories", {
    category_name: categoryName,
  });
  return response.data;
};

// カテゴリ更新
export const updateCategory = async (
  id: number,
  categoryName: string,
): Promise<Category> => {
  const response = await apiClient.put<Category>(`/categories/${id}`, {
    category_name: categoryName,
  });
  return response.data;
};

// カテゴリ削除
export const deleteCategory = async (id: number): Promise<void> => {
  await apiClient.delete(`/categories/${id}`);
};
