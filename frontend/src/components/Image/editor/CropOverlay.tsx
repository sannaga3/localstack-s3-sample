import type { ReactElement } from "react";
import type { CropArea } from "../../../types/editorTypes";

interface CropOverlayProps {
  cropArea: CropArea;
}

/** トリミング選択範囲を破線枠で表示するオーバーレイ */
export const CropOverlay = ({ cropArea }: CropOverlayProps): ReactElement => {
  return (
    <div
      className={
        "absolute border-2 border-dashed border-blue-500" +
        " bg-blue-200/20 pointer-events-none"
      }
      style={{
        left: cropArea.startX,
        top: cropArea.startY,
        width: cropArea.endX - cropArea.startX,
        height: cropArea.endY - cropArea.startY,
      }}
    />
  );
};
