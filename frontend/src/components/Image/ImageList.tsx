// 画像一覧表示コンポーネント
import type { ReactElement } from "react";
import { useMemo, useState } from "react";
import type { Category, Image } from "../../types";
import { ImageDetail } from "./detail/ImageDetail";

interface ImageListProps {
  images: Image[];
  categories: Category[];
  onImageDeleted: () => void;
  onImageUpdated: () => void;
}

// 日付のみ（YYYY-MM-DD）を抽出するユーティリティ
const extractDate = (dateStr: string): string => {
  return dateStr.split(" ")[0] ?? dateStr;
};

export const ImageList = ({
  images,
  categories,
  onImageDeleted,
  onImageUpdated,
}: ImageListProps): ReactElement => {
  const [selectedImage, setSelectedImage] = useState<Image | null>(null);
  const [filterCategoryId, setFilterCategoryId] = useState<number | null>(null);
  const [groupByDate, setGroupByDate] = useState<boolean>(false);

  // カテゴリフィルタリング
  const filteredImages = useMemo(() => {
    if (!filterCategoryId) return images;
    return images.filter((image) => image.category_id === filterCategoryId);
  }, [images, filterCategoryId]);

  // 日付グルーピング
  const groupedImages = useMemo(() => {
    if (!groupByDate) return null;
    const groups: Record<string, Image[]> = {};
    filteredImages.forEach((image) => {
      const date = extractDate(image.uploaded_at);
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(image);
    });
    // 日付降順でソート
    return Object.entries(groups).sort(([dateA], [dateB]) =>
      dateB.localeCompare(dateA),
    );
  }, [filteredImages, groupByDate]);

  // 画像グリッド描画
  const renderImages = (imageList: Image[]) => (
    <div className="flex flex-wrap gap-5 w-full">
      {imageList.map((image) => (
        <div
          key={image.id}
          className="w-28 h-28 cursor-pointer group rounded-lg overflow-hidden shadow hover:shadow-md transition-shadow bg-white"
          onClick={() => setSelectedImage(image)}
        >
          <div className="aspect-square w-28 h-28 overflow-hidden">
            <img
              src={image.s3_url}
              alt={image.filename}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
            />
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div>
      {/* フィルタ・コントロール */}
      <div className="flex flex-wrap items-center gap-4 mb-4">
        <div>
          <select
            className="border rounded-md px-3 py-2 text-sm"
            value={filterCategoryId ?? ""}
            onChange={(event) =>
              setFilterCategoryId(
                event.target.value ? Number(event.target.value) : null,
              )
            }
          >
            <option value="">すべてのカテゴリ</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.category_name}
              </option>
            ))}
          </select>
        </div>
        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input
            type="checkbox"
            checked={groupByDate}
            onChange={(event) => setGroupByDate(event.target.checked)}
            className="rounded"
          />
          日付毎に表示
        </label>
        <span className="text-sm text-gray-500">{filteredImages.length}件</span>
      </div>

      {/* 画像表示 */}
      {filteredImages.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <p className="text-4xl mb-2">🖼️</p>
          <p>画像がありません</p>
        </div>
      ) : groupByDate && groupedImages ? (
        <div className="space-y-6">
          {groupedImages.map(([date, dateImages]) => (
            <div key={date}>
              <p className="text-sm font-semibold text-gray-700 mb-2">{date}</p>
              {renderImages(dateImages)}
            </div>
          ))}
        </div>
      ) : (
        renderImages(filteredImages)
      )}

      {/* 画像詳細モーダル */}
      {selectedImage && (
        <ImageDetail
          image={selectedImage}
          categories={categories}
          onClose={() => setSelectedImage(null)}
          onDeleted={() => {
            setSelectedImage(null);
            onImageDeleted();
          }}
          onUpdated={() => {
            setSelectedImage(null);
            onImageUpdated();
          }}
        />
      )}
    </div>
  );
};
