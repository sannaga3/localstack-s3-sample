// 画像詳細モーダルコンポーネント
import { zodResolver } from "@hookform/resolvers/zod";
import type { ReactElement } from "react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { deleteImage, updateImage } from "../../api/imageApi";
import type { Category, Image } from "../../types";
import { Button } from "../common/Button";
import { Modal } from "../common/Modal";

// 画像更新バリデーションスキーマ
const updateSchema = z.object({
  title: z.string().min(1, "タイトルを入力してください"),
  category_id: z.number().min(1, "カテゴリを選択してください"),
});

type UpdateFormData = z.infer<typeof updateSchema>;

interface ImageDetailProps {
  image: Image;
  categories: Category[];
  onClose: () => void;
  onDeleted: () => void;
  onUpdated: () => void;
}

// ファイルサイズを読みやすい形式に変換する
const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export const ImageDetail = ({
  image,
  categories,
  onClose,
  onDeleted,
  onUpdated,
}: ImageDetailProps): ReactElement => {
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UpdateFormData>({
    resolver: zodResolver(updateSchema),
    defaultValues: {
      title: image.title,
      category_id: image.category_id,
    },
  });

  // 画像情報更新処理
  const onSubmitUpdate = async (data: UpdateFormData) => {
    setIsUpdating(true);
    setError(null);
    try {
      await updateImage(image.id, {
        title: data.title,
        category_id: data.category_id,
      });
      onUpdated();
    } catch (err) {
      console.error("画像更新エラー:", err);
      setError("画像情報の更新に失敗しました");
    } finally {
      setIsUpdating(false);
    }
  };

  // 画像削除処理
  const handleDelete = async () => {
    setIsDeleting(true);
    setError(null);
    try {
      await deleteImage(image.id);
      onDeleted();
    } catch (err) {
      console.error("画像削除エラー:", err);
      setError("画像の削除に失敗しました");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Modal isOpen onClose={onClose} title="画像詳細">
      <div className="flex flex-col items-center gap-4">
        {/* 画像表示（ウィンドウサイズの縦横60%） */}
        <img
          src={image.s3_url}
          alt={image.filename}
          className="max-w-[60vw] max-h-[60vh] object-contain rounded"
        />

        {/* 画像情報 / 編集フォーム */}
        {isEditing ? (
          <form
            onSubmit={handleSubmit(onSubmitUpdate)}
            className="w-full max-w-md space-y-3"
          >
            <div>
              <label
                htmlFor="edit-title"
                className="block text-sm font-medium text-gray-700"
              >
                タイトル
              </label>
              <input
                id="edit-title"
                type="text"
                className="w-full border rounded-md px-3 py-2 text-sm mt-1"
                {...register("title")}
              />
              {errors.title && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.title.message}
                </p>
              )}
            </div>
            <div>
              <label
                htmlFor="edit-category"
                className="block text-sm font-medium text-gray-700"
              >
                カテゴリ
              </label>
              <select
                id="edit-category"
                className="w-full border rounded-md px-3 py-2 text-sm mt-1"
                {...register("category_id", {
                  setValueAs: (value: string) => Number(value),
                })}
              >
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
            <div className="flex gap-2">
              <Button type="submit" isLoading={isUpdating}>
                保存
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setIsEditing(false)}
              >
                キャンセル
              </Button>
            </div>
          </form>
        ) : (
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
        )}

        {/* エラー表示 */}
        {error && <p className="text-red-500 text-sm">{error}</p>}

        {/* アクションボタン */}
        {!isEditing && (
          <div className="flex gap-2">
            <Button onClick={() => setIsEditing(true)}>編集</Button>
            <Button variant="danger" onClick={() => setShowDeleteConfirm(true)}>
              削除
            </Button>
          </div>
        )}
      </div>

      {/* 削除確認ダイアログ */}
      {showDeleteConfirm && (
        <Modal
          isOpen
          onClose={() => setShowDeleteConfirm(false)}
          title="画像の削除"
        >
          <p className="mb-4">「{image.filename}」を削除しますか？</p>
          <div className="flex gap-2 justify-end">
            <Button
              variant="secondary"
              onClick={() => setShowDeleteConfirm(false)}
            >
              キャンセル
            </Button>
            <Button
              variant="danger"
              isLoading={isDeleting}
              onClick={handleDelete}
            >
              削除
            </Button>
          </div>
        </Modal>
      )}
    </Modal>
  );
};
