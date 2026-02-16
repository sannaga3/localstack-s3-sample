import { useCallback, useState } from "react";
import type { CanvasSize, CropArea } from "../../types/editorTypes";

interface UseCropToolParams {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  scaleRef: React.RefObject<number>;
  maxWidth: number;
  maxHeight: number;
  onCanvasSizeChange: (size: CanvasSize) => void;
  onAfterCrop: () => void;
}

interface UseCropToolReturn {
  cropArea: CropArea | null;
  clearCropArea: () => void;
  handleMouseDown: (event: React.MouseEvent<HTMLCanvasElement>) => void;
  handleMouseMove: (event: React.MouseEvent<HTMLCanvasElement>) => void;
  handleMouseUp: () => void;
  executeCrop: () => void;
}

/**
 * トリミング機能
 */
export const useCropTool = ({
  canvasRef,
  scaleRef,
  maxWidth,
  maxHeight,
  onCanvasSizeChange,
  onAfterCrop,
}: UseCropToolParams): UseCropToolReturn => {
  const [cropArea, setCropArea] = useState<CropArea | null>(null);
  const [isCropping, setIsCropping] = useState(false);
  const [cropStart, setCropStart] = useState<{
    x: number;
    y: number;
  } | null>(null);

  // 選択範囲をクリアする
  const clearCropArea = useCallback(() => {
    setCropArea(null);
  }, []);

  // トリミング選択開始
  const handleMouseDown = useCallback(
    (event: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
      const posX = event.clientX - rect.left;
      const posY = event.clientY - rect.top;

      setCropStart({ x: posX, y: posY });
      setIsCropping(true);
      setCropArea(null);
    },
    [canvasRef],
  );

  // トリミング選択中
  const handleMouseMove = useCallback(
    (event: React.MouseEvent<HTMLCanvasElement>) => {
      if (!isCropping || !cropStart) return;
      const canvas = canvasRef.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
      const posX = event.clientX - rect.left;
      const posY = event.clientY - rect.top;

      setCropArea({
        startX: Math.min(cropStart.x, posX),
        startY: Math.min(cropStart.y, posY),
        endX: Math.max(cropStart.x, posX),
        endY: Math.max(cropStart.y, posY),
      });
    },
    [isCropping, cropStart, canvasRef],
  );

  // トリミング選択終了
  const handleMouseUp = useCallback(() => {
    setIsCropping(false);
  }, []);

  // トリミング実行
  const executeCrop = useCallback(() => {
    if (!cropArea) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const scale = scaleRef.current;
    const sourceX = cropArea.startX * scale;
    const sourceY = cropArea.startY * scale;
    const sourceW = (cropArea.endX - cropArea.startX) * scale;
    const sourceH = (cropArea.endY - cropArea.startY) * scale;

    if (sourceW <= 0 || sourceH <= 0) return;

    const imageData = ctx.getImageData(sourceX, sourceY, sourceW, sourceH);

    canvas.width = sourceW;
    canvas.height = sourceH;
    ctx.putImageData(imageData, 0, 0);

    // 表示サイズを再計算
    let displayWidth = sourceW;
    let displayHeight = sourceH;
    const ratio = sourceW / sourceH;

    if (displayWidth > maxWidth) {
      displayWidth = maxWidth;
      displayHeight = maxWidth / ratio;
    }
    if (displayHeight > maxHeight) {
      displayHeight = maxHeight;
      displayWidth = maxHeight * ratio;
    }

    scaleRef.current = sourceW / displayWidth;
    onCanvasSizeChange({ width: displayWidth, height: displayHeight });
    setCropArea(null);
    onAfterCrop();
  }, [
    cropArea,
    canvasRef,
    scaleRef,
    maxWidth,
    maxHeight,
    onCanvasSizeChange,
    onAfterCrop,
  ]);

  return {
    cropArea,
    clearCropArea,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    executeCrop,
  };
};
