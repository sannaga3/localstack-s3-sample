import type { ReactElement } from "react";
import { Button } from "../../common/Button";

interface EditorHistoryControlsProps {
  canUndo: boolean;
  canRedo: boolean;
  canReset: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onReset: () => void;
}

/** アンドゥ・リドゥ・リセットボタン群 */
export const EditorHistoryControls = ({
  canUndo,
  canRedo,
  canReset,
  onUndo,
  onRedo,
  onReset,
}: EditorHistoryControlsProps): ReactElement => {
  return (
    <div className="flex items-center gap-1">
      <Button
        type="button"
        size="sm"
        variant="secondary"
        onClick={onUndo}
        disabled={!canUndo}
        title="元に戻す"
      >
        ↩
      </Button>
      <Button
        type="button"
        size="sm"
        variant="secondary"
        onClick={onRedo}
        disabled={!canRedo}
        title="やり直す"
      >
        ↪
      </Button>
      <Button
        type="button"
        size="sm"
        variant="secondary"
        onClick={onReset}
        disabled={!canReset}
        title="リセット"
      >
        リセット
      </Button>
    </div>
  );
};
