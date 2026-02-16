import type { ReactElement } from "react";
import type { CropArea } from "../../../types/editorTypes";
import { Button } from "../../common/Button";

interface EditorCropToolbarProps {
  cropArea: CropArea | null;
  onExecute: () => void;
}

/** トリミング操作のツールバー（範囲指定後に実行ボタン活性化） */
export const EditorCropToolbar = ({
  cropArea,
  onExecute,
}: EditorCropToolbarProps): ReactElement => {
  return (
    <div className="flex items-center gap-1">
      <Button
        type="button"
        size="sm"
        variant="primary"
        onClick={onExecute}
        disabled={!cropArea}
        className="bg-green-600 hover:bg-green-700 disabled:bg-green-300"
      >
        トリミング
      </Button>
      {!cropArea && (
        <span className="text-xs text-gray-400">
          画像上で範囲を選択してください
        </span>
      )}
    </div>
  );
};
