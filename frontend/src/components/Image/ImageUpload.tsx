// 画像アップロードコンポーネント（ドラッグ&ドロップ対応）
import { ALLOWED_TYPES, MAX_FILE_SIZE } from "@/constants";
import { zodResolver } from "@hookform/resolvers/zod";
import type { ReactElement } from "react";
import { useCallback, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { uploadImage } from "../../api/imageApi";
import type { Category } from "../../types";
import { Button } from "../common/Button";
import { ImageEditor } from "./editor/ImageEditor";

const uploadSchema = z.object({
  title: z.string().min(1, "タイトルを入力してください"),
  category_id: z.number().min(1, "カテゴリを選択してください"),
});

type UploadFormData = z.infer<typeof uploadSchema>;

interface ImageUploadProps {
  categories: Category[];
  onUploadComplete: () => void;
}

export const ImageUpload = ({
  categories,
  onUploadComplete,
}: ImageUploadProps): ReactElement => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [progress, setProgress] = useState<number>(0);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const editedBlobRef = useRef<Blob | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<UploadFormData>({
    resolver: zodResolver(uploadSchema),
  });

  // ファイル選択のバリデーション
  const validateFile = useCallback((file: File): string | null => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      return "JPEG, PNG形式のみアップロード可能です";
    }
    if (file.size > MAX_FILE_SIZE) {
      return "ファイルサイズは5MB以下にしてください";
    }
    return null;
  }, []);

  // ファイル選択処理
  const handleFileSelect = useCallback(
    (file: File) => {
      const validationError = validateFile(file);
      if (validationError) {
        setError(validationError);
        return;
      }
      setError(null);
      setSelectedFile(file);
      // プレビュー生成
      const reader = new FileReader();
      reader.onload = (event) => {
        setPreview(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    },
    [validateFile],
  );

  // ドラッグ&ドロップ処理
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
      if (file) {
        handleFileSelect(file);
      }
    },
    [handleFileSelect],
  );

  // ファイル入力変更処理
  const handleInputChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file) {
        handleFileSelect(file);
      }
    },
    [handleFileSelect],
  );

  const onSubmit = async (data: UploadFormData) => {
    if (!selectedFile) {
      setError("画像ファイルを選択してください");
      return;
    }

    setIsUploading(true);
    setError(null);
    setProgress(0);

    try {
      // 編集済み画像がある場合はそちらを使用
      const fileToUpload = editedBlobRef.current
        ? new File([editedBlobRef.current], selectedFile.name, {
            type: selectedFile.type,
          })
        : selectedFile;

      await uploadImage(
        fileToUpload,
        data.title,
        data.category_id,
        setProgress,
      );
      // 成功後にフォームをリセット
      setSelectedFile(null);
      setPreview(null);
      setProgress(0);
      editedBlobRef.current = null;
      reset();
      onUploadComplete();
    } catch (err) {
      console.error("アップロードエラー:", err);
      setError("画像のアップロードに失敗しました");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* ドラッグ&ドロップエリア */}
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
          {preview ? (
            <div className="space-y-2">
              <ImageEditor
                imageSrc={preview}
                onEditedImage={(blob: Blob) => {
                  editedBlobRef.current = blob;
                }}
              />
              <p className="text-sm text-gray-600">
                {selectedFile?.name}(
                {Math.round((selectedFile?.size ?? 0) / 1024)}KB)
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-4xl">📁</p>
              <p className="text-gray-600">ここにファイルをドラッグ&ドロップ</p>
              <p className="text-sm text-gray-400">
                またはクリックしてファイルを選択
              </p>
              <p className="text-xs text-gray-400">JPEG, PNG（5MB以下）</p>
            </div>
          )}
        </div>

        {/* タイトル入力 */}
        <div>
          <label
            htmlFor="title-input"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            タイトル
          </label>
          <input
            id="title-input"
            type="text"
            placeholder="画像のタイトルを入力"
            className="w-full border rounded-md px-3 py-2 text-sm"
            {...register("title")}
          />
          {errors.title && (
            <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>
          )}
        </div>

        {/* カテゴリ選択 */}
        <div>
          <label
            htmlFor="category-select"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            カテゴリ
          </label>
          <select
            id="category-select"
            className="w-full border rounded-md px-3 py-2 text-sm"
            defaultValue=""
            {...register("category_id", {
              setValueAs: (value: string) => Number(value),
            })}
          >
            <option value="" disabled>
              カテゴリを選択
            </option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.category_name}
              </option>
            ))}
          </select>
          {errors.category_id && (
            <p className="text-red-500 text-xs mt-1">
              {errors.category_id.message}
            </p>
          )}
        </div>

        {/* 進捗バー */}
        {isUploading && (
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}

        {/* エラー表示 */}
        {error && <p className="text-red-500 text-sm">{error}</p>}

        {/* 送信ボタン */}
        <Button type="submit" isLoading={isUploading} disabled={!selectedFile}>
          アップロード
        </Button>
      </form>
    </div>
  );
};
