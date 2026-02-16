import type { ReactElement } from "react";
import { useRef, useState } from "react";
import { deleteImage, updateImage, uploadImage } from "../../api/imageApi";
import type { Category, Image } from "../../types";
import { Button } from "../common/Button";
import { Modal } from "../common/Modal";
import type { UpdateFormData } from "./detail/ImageDetailEditForm";
import { ImageDetailEditForm } from "./detail/ImageDetailEditForm";
import { ImageDetailInfo } from "./detail/ImageDetailInfo";
import { ImageEditor } from "./editor/ImageEditor";

interface ImageDetailProps {
  image: Image;
  categories: Category[];
  onClose: () => void;
  onDeleted: () => void;
  onUpdated: () => void;
}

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
  const editedBlobRef = useRef<Blob | null>(null);

  // 画像情報更新処理（編集画像がある場合は画像も更新）
  const handleUpdate = async (data: UpdateFormData) => {
    setIsUpdating(true);
    setError(null);
    try {
      // 画像が編集されている場合は新しい画像をアップロードして更新
      if (editedBlobRef.current) {
        const editedFile = new File([editedBlobRef.current], image.filename, {
          type: "image/jpeg",
        });
        await uploadImage(editedFile, data.title, data.category_id);
      } else {
        await updateImage(image.id, {
          title: data.title,
          category_id: data.category_id,
        });
      }
      onUpdated();
    } catch (err) {
      console.error("画像更新エラー:", err);
      setError("画像情報の更新に失敗しました");
    } finally {
      setIsUpdating(false);
    }
  };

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
        {isEditing ? (
          <ImageEditor
            imageSrc={image.s3_url}
            onEditedImage={(blob: Blob) => {
              editedBlobRef.current = blob;
            }}
          />
        ) : (
          <img
            src={image.s3_url}
            alt={image.filename}
            className="max-w-[60vw] max-h-[60vh] object-contain rounded"
          />
        )}

        {/* 画像情報 / 編集フォーム */}
        {isEditing ? (
          <ImageDetailEditForm
            defaultTitle={image.title}
            defaultCategoryId={image.category_id}
            categories={categories}
            isUpdating={isUpdating}
            onSubmit={handleUpdate}
            onCancel={() => {
              setIsEditing(false);
              editedBlobRef.current = null;
            }}
          />
        ) : (
          <ImageDetailInfo image={image} />
        )}

        {error && <p className="text-red-500 text-sm">{error}</p>}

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
