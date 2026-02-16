// 削除確認ダイアログコンポーネント
import type { ReactElement } from "react";
import { Button } from "../../common/Button";
import { Modal } from "../../common/Modal";

interface DeleteConfirmDialogProps {
  filename: string;
  isDeleting: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/** 画像削除の確認ダイアログ */
export const DeleteConfirmDialog = ({
  filename,
  isDeleting,
  onConfirm,
  onCancel,
}: DeleteConfirmDialogProps): ReactElement => {
  return (
    <Modal isOpen onClose={onCancel} title="画像の削除">
      <p className="mb-4">「{filename}」を削除しますか？</p>
      <div className="flex gap-2 justify-end">
        <Button variant="secondary" onClick={onCancel}>
          キャンセル
        </Button>
        <Button variant="danger" isLoading={isDeleting} onClick={onConfirm}>
          削除
        </Button>
      </div>
    </Modal>
  );
};
