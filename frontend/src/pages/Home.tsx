// ホームページ（画像一覧・アップロード）
import type { ReactElement } from "react";
import { useCallback, useEffect, useState } from "react";
import { getCategories } from "../api/categoryApi";
import { getImages } from "../api/imageApi";
import { Button } from "../components/common/Button";
import { Modal } from "../components/common/Modal";
import { ImageList } from "../components/Image/ImageList";
import { ImageUpload } from "../components/Image/upload/ImageUpload";
import type { Category, Image } from "../types";

export const Home = (): ReactElement => {
  const [images, setImages] = useState<Image[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);

  // データ取得処理
  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [imagesData, categoriesData] = await Promise.all([
        getImages(),
        getCategories(),
      ]);
      setImages(imagesData);
      setCategories(categoriesData);
    } catch (err) {
      console.error("データ取得エラー:", err);
      setError("データの取得に失敗しました");
    } finally {
      setIsLoading(false);
    }
  }, []);

  // アップロード完了処理
  const handleUploadComplete = useCallback(() => {
    setShowUploadModal(false);
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">読み込み中...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500">{error}</p>
        <button
          onClick={fetchData}
          className="mt-4 text-blue-600 hover:underline"
        >
          再読み込み
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold">画像一覧</h2>
        <Button onClick={() => setShowUploadModal(true)}>
          📤 画像をアップロード
        </Button>
      </div>

      <ImageList
        images={images}
        categories={categories}
        onImageDeleted={fetchData}
        onImageUpdated={fetchData}
      />

      {/* アップロードモーダル */}
      {showUploadModal && (
        <Modal
          isOpen
          onClose={() => setShowUploadModal(false)}
          title="画像アップロード"
        >
          <ImageUpload
            categories={categories}
            onUploadComplete={handleUploadComplete}
          />
        </Modal>
      )}
    </div>
  );
};
