// カテゴリ一覧表示コンポーネント
import type { ReactElement } from "react";
import { useState } from "react";
import { deleteCategory, updateCategory } from "../../api/categoryApi";
import type { Category } from "../../types";
import { Button } from "../common/Button";
import { Modal } from "../common/Modal";

interface CategoryListProps {
  categories: Category[];
  onCategoryDeleted: () => void;
  onCategoryUpdated: () => void;
}

export const CategoryList = ({
  categories,
  onCategoryDeleted,
  onCategoryUpdated,
}: CategoryListProps): ReactElement => {
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [editTarget, setEditTarget] = useState<Category | null>(null);
  const [editName, setEditName] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // カテゴリ削除処理
  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setError(null);
    try {
      await deleteCategory(deleteTarget.id);
      setDeleteTarget(null);
      onCategoryDeleted();
    } catch (err) {
      console.error("カテゴリ削除エラー:", err);
      setError("カテゴリの削除に失敗しました");
    } finally {
      setIsDeleting(false);
    }
  };

  // 編集開始処理
  const startEdit = (category: Category) => {
    setEditTarget(category);
    setEditName(category.category_name);
  };

  // カテゴリ更新処理
  const handleUpdate = async () => {
    if (!editTarget || !editName.trim()) return;
    setIsUpdating(true);
    setError(null);
    try {
      await updateCategory(editTarget.id, editName.trim());
      setEditTarget(null);
      setEditName("");
      onCategoryUpdated();
    } catch (err) {
      console.error("カテゴリ更新エラー:", err);
      setError("カテゴリの更新に失敗しました");
    } finally {
      setIsUpdating(false);
    }
  };

  if (categories.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>カテゴリがありません</p>
      </div>
    );
  }

  return (
    <div>
      <ul className="space-y-2">
        {categories.map((category) => (
          <li
            key={category.id}
            className="flex items-center justify-between bg-white rounded-lg shadow px-4 py-3"
          >
            {editTarget?.id === category.id ? (
              <>
                <input
                  type="text"
                  value={editName}
                  onChange={(event) => setEditName(event.target.value)}
                  className="flex-1 border rounded-md px-3 py-1 text-sm mr-2"
                />
                <div className="flex gap-2">
                  <Button isLoading={isUpdating} onClick={handleUpdate}>
                    保存
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => setEditTarget(null)}
                  >
                    キャンセル
                  </Button>
                </div>
              </>
            ) : (
              <>
                <div>
                  <span className="font-medium">{category.category_name}</span>
                  <span className="text-xs text-gray-400 ml-2">
                    作成日: {category.created_at}
                  </span>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    onClick={() => startEdit(category)}
                  >
                    編集
                  </Button>
                  <Button
                    variant="danger"
                    onClick={() => setDeleteTarget(category)}
                  >
                    削除
                  </Button>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>

      {error && <p className="text-red-500 text-sm mt-2">{error}</p>}

      {/* 削除確認ダイアログ */}
      {deleteTarget && (
        <Modal
          isOpen
          onClose={() => setDeleteTarget(null)}
          title="カテゴリの削除"
        >
          <p className="mb-4">
            {deleteTarget.category_name}
            の画像が全て削除されますが、実行しますか？
          </p>
          <div className="flex gap-2 justify-end">
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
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
    </div>
  );
};
