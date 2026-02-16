import type { ReactElement } from "react";
import type { CanvasSize, CropArea } from "../../../types/editorTypes";
import { CropOverlay } from "./CropOverlay";

interface EditorCanvasAreaProps {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  canvasSize: CanvasSize;
  cursorStyle: string;
  cropArea: CropArea | null;
  showCropOverlay: boolean;
  onMouseDown: (event: React.MouseEvent<HTMLCanvasElement>) => void;
  onMouseMove: (event: React.MouseEvent<HTMLCanvasElement>) => void;
  onMouseUp: () => void;
}

/** Canvas表示エリア（オーバーレイ付き） */
export const EditorCanvasArea = ({
  canvasRef,
  canvasSize,
  cursorStyle,
  cropArea,
  showCropOverlay,
  onMouseDown,
  onMouseMove,
  onMouseUp,
}: EditorCanvasAreaProps): ReactElement => {
  return (
    <div
      className="relative inline-block border rounded"
      style={{
        width: canvasSize.width,
        height: canvasSize.height,
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          width: canvasSize.width,
          height: canvasSize.height,
          cursor: cursorStyle,
        }}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
      />
      {cropArea && showCropOverlay && <CropOverlay cropArea={cropArea} />}
    </div>
  );
};
