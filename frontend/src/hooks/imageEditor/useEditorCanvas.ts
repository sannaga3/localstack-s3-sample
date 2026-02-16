import { useCallback, useEffect, useRef, useState } from "react";
import type { CanvasSize } from "../../types/editorTypes";

interface UseEditorCanvasParams {
  imageSrc: string;
  maxWidth: number;
  maxHeight: number;
  onInitialized: (imageData: ImageData) => void;
}

interface UseEditorCanvasReturn {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  scaleRef: React.RefObject<number>;
  canvasSize: CanvasSize;
  setCanvasSize: (size: CanvasSize) => void;
  getCanvasImageData: () => ImageData | null;
  restoreCanvas: (imageData: ImageData) => void;
}

/**
 * 画像読込み、表示サイズ計算、スケール管理
 */
export const useEditorCanvas = ({
  imageSrc,
  maxWidth,
  maxHeight,
  onInitialized,
}: UseEditorCanvasParams): UseEditorCanvasReturn => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scaleRef = useRef(1);
  const [canvasSize, setCanvasSize] = useState<CanvasSize>({
    width: 0,
    height: 0,
  });

  // Canvasの現在状態をImageDataとして取得
  const getCanvasImageData = useCallback((): ImageData | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    return ctx.getImageData(0, 0, canvas.width, canvas.height);
  }, []);

  // Canvasの状態を復元
  const restoreCanvas = useCallback((imageData: ImageData) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    canvas.width = imageData.width;
    canvas.height = imageData.height;
    ctx.putImageData(imageData, 0, 0);
  }, []);

  // 表示サイズを計算
  const calcDisplaySize = useCallback(
    (naturalWidth: number, naturalHeight: number): CanvasSize => {
      let displayWidth = naturalWidth;
      let displayHeight = naturalHeight;
      const ratio = naturalWidth / naturalHeight;

      if (displayWidth > maxWidth) {
        displayWidth = maxWidth;
        displayHeight = maxWidth / ratio;
      }
      if (displayHeight > maxHeight) {
        displayHeight = maxHeight;
        displayWidth = maxHeight * ratio;
      }
      return { width: displayWidth, height: displayHeight };
    },
    [maxWidth, maxHeight],
  );

  // 画像読み込みと初期描画
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;

      const displaySize = calcDisplaySize(img.naturalWidth, img.naturalHeight);
      scaleRef.current = img.naturalWidth / displaySize.width;
      setCanvasSize(displaySize);

      ctx.drawImage(img, 0, 0);

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      onInitialized(imageData);
    };
    img.src = imageSrc;
  }, [imageSrc, calcDisplaySize]); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    canvasRef,
    scaleRef,
    canvasSize,
    setCanvasSize,
    getCanvasImageData,
    restoreCanvas,
  };
};
