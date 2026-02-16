import { useCallback, useState } from "react";
import type { TextColor, TextWeight } from "../../types/editorTypes";
import { FONT_SIZE_MAP } from "../../types/editorTypes";

interface UseTextToolParams {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  scaleRef: React.RefObject<number>;
  onAfterDraw: () => void;
}

interface UseTextToolReturn {
  textColor: TextColor;
  textWeight: TextWeight;
  textInput: string;
  isPlacingText: boolean;
  setTextColor: (color: TextColor) => void;
  setTextWeight: (weight: TextWeight) => void;
  setTextInput: (value: string) => void;
  startPlacing: () => void;
  stopPlacing: () => void;
  handleCanvasClick: (event: React.MouseEvent<HTMLCanvasElement>) => void;
}

/**
 * テキスト色・太さ・入力値の状態とCanvas描画を管理
 */
export const useTextTool = ({
  canvasRef,
  scaleRef,
  onAfterDraw,
}: UseTextToolParams): UseTextToolReturn => {
  const [textColor, setTextColor] = useState<TextColor>("black");
  const [textWeight, setTextWeight] = useState<TextWeight>(3);
  const [textInput, setTextInput] = useState("");
  const [isPlacingText, setIsPlacingText] = useState(false);

  // テキスト配置モード開始
  const startPlacing = useCallback(() => {
    if (textInput.trim()) setIsPlacingText(true);
  }, [textInput]);

  // テキスト配置モード終了
  const stopPlacing = useCallback(() => {
    setIsPlacingText(false);
  }, []);

  // Canvasクリック時にテキストを描画する
  const handleCanvasClick = useCallback(
    (event: React.MouseEvent<HTMLCanvasElement>) => {
      if (!isPlacingText || !textInput.trim()) return;

      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const rect = canvas.getBoundingClientRect();
      const scale = scaleRef.current;
      const posX = (event.clientX - rect.left) * scale;
      const posY = (event.clientY - rect.top) * scale;

      const fontSize = FONT_SIZE_MAP[textWeight] * scale;
      ctx.font = `${fontSize}px sans-serif`;
      ctx.fillStyle = textColor;
      ctx.textBaseline = "top";
      ctx.fillText(textInput, posX, posY);

      onAfterDraw();
      setIsPlacingText(false);
      setTextInput("");
    },
    [
      isPlacingText,
      textInput,
      textColor,
      textWeight,
      canvasRef,
      scaleRef,
      onAfterDraw,
    ],
  );

  return {
    textColor,
    textWeight,
    textInput,
    isPlacingText,
    setTextColor,
    setTextWeight,
    setTextInput,
    startPlacing,
    stopPlacing,
    handleCanvasClick,
  };
};
