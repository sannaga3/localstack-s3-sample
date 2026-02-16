// 画像詳細モーダルコンポーネント（親）
import type { ReactElement } from "react";
import { useRef, useState } from "react";
import {
  deleteImage,
  updateImage,
  updateImageWithFile,
} from "../../../api/imageApi";
import type { Category, Image } from "../../../types";
import { Button } from "../../common/Button";
import { Modal } from "../../common/Modal";
import { ImageEditor } from "../editor/ImageEditor";
import { DeleteConfirmDialog } from "./DeleteConfirmDialog";
import type { UpdateFormData } from "./ImageDetailEditForm";
import { ImageDetailEditForm } from "./ImageDetailEditForm";
import { ImageDetailInfo } from "./ImageDetailInfo";

interface ImageDetailProps {
  image: Image;
  categories: Category[];
  onClose: () => void;
  onDeleted: () => void;
  onUpdated: () => void;
}

/** 画像詳細モーダル（閲覧・編集・削除） */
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
      if (editedBlobRef.current) {
        // 編集済み画像がある場合は画像ファイルごと更新する
        const editedFile = new File([editedBlobRef.current], image.filename, {
          type: "image/jpeg",
        });
        await updateImageWithFile(
          image.id,
          editedFile,
          data.title,
          data.category_id,
        );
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
        {/* 画像表示：編集モードではエディタ、閲覧モードでは画像 */}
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

        {/* エラー表示 */}
        {error && <p className="text-red-500 text-sm">{error}</p>}

        {/* アクションボタン（閲覧モード時のみ） */}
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
        <DeleteConfirmDialog
          filename={image.filename}
          isDeleting={isDeleting}
          onConfirm={handleDelete}
          onCancel={() => setShowDeleteConfirm(false)}
        />
      )}
    </Modal>
  );
};
