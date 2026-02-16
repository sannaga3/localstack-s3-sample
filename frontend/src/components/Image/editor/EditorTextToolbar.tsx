import type { ReactElement } from "react";
import type { TextColor, TextWeight } from "../../../types/editorTypes";
import { Button } from "../../common/Button";

interface EditorTextToolbarProps {
  isActive: boolean;
  onToggle: () => void;
  textColor: TextColor;
  textWeight: TextWeight;
  textInput: string;
  onTextColorChange: (color: TextColor) => void;
  onTextWeightChange: (weight: TextWeight) => void;
  onTextInputChange: (value: string) => void;
}

/** テキスト描画ツールのUI部分 */
export const EditorTextToolbar = ({
  isActive,
  onToggle,
  textColor,
  textWeight,
  textInput,
  onTextColorChange,
  onTextWeightChange,
  onTextInputChange,
}: EditorTextToolbarProps): ReactElement => {
  return (
    <div className="space-y-1">
      {/* テキストモード切替 */}
      <div className="flex items-center gap-1">
        <Button
          type="button"
          size="sm"
          variant="primary"
          className="cursor-default"
        >
          テキスト
        </Button>
        {/* 文字色・太さ */}
        <select
          value={textColor}
          onChange={(event) =>
            onTextColorChange(event.target.value as TextColor)
          }
          className="border rounded px-1 py-1 text-xs"
        >
          <option value="black">黒</option>
          <option value="white">白</option>
        </select>
        <select
          value={textWeight}
          onChange={(event) =>
            onTextWeightChange(Number(event.target.value) as TextWeight)
          }
          className="border rounded px-1 py-1 text-xs"
        >
          <option value={1}>極細</option>
          <option value={2}>細</option>
          <option value={3}>中</option>
          <option value={4}>太</option>
          <option value={5}>極太</option>
        </select>
      </div>

      {/* テキスト入力欄は常に表示 */}
      <div className="flex items-center gap-1">
        <input
          type="text"
          value={textInput}
          onChange={(event) => onTextInputChange(event.target.value)}
          placeholder="テキストを入力"
          className="border rounded px-2 py-1 text-xs flex-1"
        />
        <Button
          type="button"
          size="sm"
          variant={isActive ? "primary" : "secondary"}
          onClick={onToggle}
        >
          配置
        </Button>
      </div>
    </div>
  );
};
