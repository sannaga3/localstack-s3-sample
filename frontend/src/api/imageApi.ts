// 画像API通信
import type { Image } from "../types";
import apiClient from "./apiClient";

interface ImageListResponse {
  images: Image[];
}

// 画像一覧取得
export const getImages = async (categoryId?: number): Promise<Image[]> => {
  const params = categoryId ? { category_id: categoryId } : {};
  const response = await apiClient.get<ImageListResponse>("/images", {
    params,
  });
  return response.data.images;
};

// 画像アップロード
export const uploadImage = async (
  file: File,
  title: string,
  categoryId: number,
  onProgress?: (progress: number) => void,
): Promise<Image> => {
  const formData = new FormData();
  formData.append("image", file);
  formData.append("title", title);
  formData.append("category_id", String(categoryId));

  const response = await apiClient.post<Image>("/images", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress: (progressEvent) => {
      if (onProgress && progressEvent.total) {
        const percent = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total,
        );
        onProgress(percent);
      }
    },
  });
  return response.data;
};

// 画像情報更新（メタデータのみ）
export const updateImage = async (
  id: number,
  data: { title?: string; category_id?: number },
): Promise<Image> => {
  const response = await apiClient.put<Image>(`/images/${id}`, data);
  return response.data;
};

// 画像情報更新（画像ファイル付き）
export const updateImageWithFile = async (
  id: number,
  file: File,
  title: string,
  categoryId: number,
): Promise<Image> => {
  const formData = new FormData();
  formData.append("image", file);
  formData.append("title", title);
  formData.append("category_id", String(categoryId));

  const response = await apiClient.put<Image>(`/images/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

// 画像削除
export const deleteImage = async (id: number): Promise<void> => {
  await apiClient.delete(`/images/${id}`);
};
