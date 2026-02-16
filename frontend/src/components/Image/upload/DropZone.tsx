import { ALLOWED_TYPES, MAX_FILE_SIZE } from "@/constants";
import type { ReactElement } from "react";
import { useCallback, useState } from "react";
import { Button } from "../../common/Button";
import { ImageEditor } from "../editor/ImageEditor";

interface DropZoneProps {
  selectedFile: File | null;
  preview: string | null;
  onFileSelect: (file: File) => void;
  onEditedImage: (blob: Blob) => void;
  onError: (message: string) => void;
}

/** ファイル選択・D&D・画像エディタ付きドロップゾーン */
export const DropZone = ({
  selectedFile,
  preview,
  onFileSelect,
  onEditedImage,
  onError,
}: DropZoneProps): ReactElement => {
  const [isDragOver, setIsDragOver] = useState(false);

  const validateAndSelect = useCallback(
    (file: File) => {
      if (!ALLOWED_TYPES.includes(file.type)) {
        onError("JPEG, PNG形式のみアップロード可能です");
        return;
      }
      if (file.size > MAX_FILE_SIZE) {
        onError("ファイルサイズは5MB以下にしてください");
        return;
      }
      onFileSelect(file);
    },
    [onFileSelect, onError],
  );

  const handleDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      setIsDragOver(false);
      const file = event.dataTransfer.files[0];
      if (file) validateAndSelect(file);
    },
    [validateAndSelect],
  );

  const handleInputChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file) validateAndSelect(file);
    },
    [validateAndSelect],
  );

  // 画像選択済みの場合：エディタ（プレビュー）とツールバーを表示
  if (preview) {
    return (
      <div className="space-y-2">
        <input
          id="file-input"
          type="file"
          accept="image/jpeg,image/png"
          onChange={handleInputChange}
          className="hidden"
        />
        <ImageEditor imageSrc={preview} onEditedImage={onEditedImage} />
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            onClick={() => document.getElementById("file-input")?.click()}
          >
            ファイル選択
          </Button>
          <p className="text-sm text-gray-600">
            {selectedFile?.name}({Math.round((selectedFile?.size ?? 0) / 1024)}
            KB)
          </p>
        </div>
      </div>
    );
  }

  // 未選択時：D&Dエリアを表示
  return (
    <div
      className={`border-2 border-dashed rounded-lg p-8
        text-center cursor-pointer transition-colors
        ${
          isDragOver
            ? "border-blue-500 bg-blue-50"
            : "border-gray-300 hover:border-gray-400"
        }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => document.getElementById("file-input")?.click()}
    >
      <input
        id="file-input"
        type="file"
        accept="image/jpeg,image/png"
        onChange={handleInputChange}
        className="hidden"
      />
      <div className="space-y-2">
        <p className="text-4xl">📁</p>
        <p className="text-gray-600">ここにファイルをドラッグ&ドロップ</p>
        <p className="text-sm text-gray-400">
          またはクリックしてファイルを選択
        </p>
        <p className="text-xs text-gray-400">JPEG, PNG（5MB以下）</p>
      </div>
    </div>
  );
};
