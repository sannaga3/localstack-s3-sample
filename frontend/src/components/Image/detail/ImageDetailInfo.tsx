import type { ReactElement } from "react";
import type { Image } from "../../../types";

interface ImageDetailInfoProps {
  image: Image;
}

// ファイルサイズを読みやすい形式に変換する
const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export const ImageDetailInfo = ({
  image,
}: ImageDetailInfoProps): ReactElement => {
  return (
    <div className="w-full max-w-md space-y-2 text-sm">
      <div className="flex justify-between">
        <span className="text-gray-500">タイトル</span>
        <span>{image.title}</span>
      </div>
      <div className="flex justify-between">
        <span className="text-gray-500">ファイル名</span>
        <span>{image.filename}</span>
      </div>
      <div className="flex justify-between">
        <span className="text-gray-500">ファイルサイズ</span>
        <span>{formatFileSize(image.file_size)}</span>
      </div>
      <div className="flex justify-between">
        <span className="text-gray-500">カテゴリ</span>
        <span>{image.category_name}</span>
      </div>
      <div className="flex justify-between">
        <span className="text-gray-500">アップロード日時</span>
        <span>{image.uploaded_at}</span>
      </div>
    </div>
  );
};
