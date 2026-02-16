import type { ReactElement } from "react";
import type {
  CropArea,
  TextColor,
  TextWeight,
} from "../../../types/editorTypes";
import { EditorCropToolbar } from "./EditorCropToolbar";
import { EditorHistoryControls } from "./EditorHistoryControls";
import { EditorTextToolbar } from "./EditorTextToolbar";

interface EditorToolbarProps {
  // 履歴操作
  canUndo: boolean;
  canRedo: boolean;
  canReset: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onReset: () => void;
  // テキストツール
  isTextActive: boolean;
  onToggleText: () => void;
  textColor: TextColor;
  textWeight: TextWeight;
  textInput: string;
  onTextColorChange: (color: TextColor) => void;
  onTextWeightChange: (weight: TextWeight) => void;
  onTextInputChange: (value: string) => void;
  // トリミングツール
  cropArea: CropArea | null;
  onCropExecute: () => void;
}

export const EditorToolbar = ({
  canUndo,
  canRedo,
  canReset,
  onUndo,
  onRedo,
  onReset,
  isTextActive,
  onToggleText,
  textColor,
  textWeight,
  textInput,
  onTextColorChange,
  onTextWeightChange,
  onTextInputChange,
  cropArea,
  onCropExecute,
}: EditorToolbarProps): ReactElement => {
  return (
    <div className="space-y-2">
      <EditorHistoryControls
        canUndo={canUndo}
        canRedo={canRedo}
        canReset={canReset}
        onUndo={onUndo}
        onRedo={onRedo}
        onReset={onReset}
      />
      <div className="flex items-start gap-3 flex-wrap">
        <EditorTextToolbar
          isActive={isTextActive}
          onToggle={onToggleText}
          textColor={textColor}
          textWeight={textWeight}
          textInput={textInput}
          onTextColorChange={onTextColorChange}
          onTextWeightChange={onTextWeightChange}
          onTextInputChange={onTextInputChange}
        />
        <EditorCropToolbar cropArea={cropArea} onExecute={onCropExecute} />
      </div>
    </div>
  );
};
