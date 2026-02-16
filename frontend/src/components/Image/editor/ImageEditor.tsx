import type { ReactElement } from "react";
import { useState } from "react";
import { useCropTool } from "../../../hooks/imageEditor/useCropTool";
import { useEditorCanvas } from "../../../hooks/imageEditor/useEditorCanvas";
import { useEditorHistory } from "../../../hooks/imageEditor/useEditorHistory";
import { useTextTool } from "../../../hooks/imageEditor/useTextTool";
import { EXPORT_QUALITY } from "../../../types/editorTypes";
import { EditorCanvasArea } from "./EditorCanvasArea";
import { EditorToolbar } from "./EditorToolbar";

export interface ImageEditorProps {
  imageSrc: string;
  onEditedImage: (blob: Blob) => void;
  maxWidth?: number;
  maxHeight?: number;
}

/** 画像エディタ（テキスト・トリミング・履歴管理） */
export const ImageEditor = ({
  imageSrc,
  onEditedImage,
  maxWidth = 600,
  maxHeight = 400,
}: ImageEditorProps): ReactElement => {
  // テキストモードのON/OFF（トリミングは常時有効）
  const [isTextMode, setIsTextMode] = useState(false);
  const history = useEditorHistory();

  const canvas = useEditorCanvas({
    imageSrc,
    maxWidth,
    maxHeight,
    onInitialized: history.initHistory,
  });

  // 編集画像をBlobとしてエクスポート
  const exportImage = () => {
    const canvasElement = canvas.canvasRef.current;
    if (!canvasElement) return;
    canvasElement.toBlob(
      (blob) => {
        if (blob) onEditedImage(blob);
      },
      "image/jpeg",
      EXPORT_QUALITY,
    );
  };

  // 編集後の共通処理（履歴保存 + エクスポート）
  const afterEdit = () => {
    const imageData = canvas.getCanvasImageData();
    if (imageData) history.saveToHistory(imageData);
    exportImage();
  };

  const textTool = useTextTool({
    canvasRef: canvas.canvasRef,
    scaleRef: canvas.scaleRef,
    onAfterDraw: afterEdit,
  });

  const cropTool = useCropTool({
    canvasRef: canvas.canvasRef,
    scaleRef: canvas.scaleRef,
    maxWidth,
    maxHeight,
    onCanvasSizeChange: canvas.setCanvasSize,
    onAfterCrop: afterEdit,
  });

  const handleUndo = () => {
    const data = history.undo();
    if (data) {
      canvas.restoreCanvas(data);
      exportImage();
    }
  };

  const handleRedo = () => {
    const data = history.redo();
    if (data) {
      canvas.restoreCanvas(data);
      exportImage();
    }
  };

  const handleReset = () => {
    const data = history.reset();
    if (data) {
      canvas.restoreCanvas(data);
      exportImage();
      cropTool.clearCropArea();
      setIsTextMode(false);
    }
  };

  // テキストモード切り替え（配置ボタン）
  const toggleText = () => {
    setIsTextMode((prev) => !prev);
    if (isTextMode) {
      // テキストモードOFF → トリミングモードへ
      textTool.stopPlacing();
    } else {
      // トリミングモードOFF → テキストモードへ
      cropTool.clearCropArea();
      textTool.startPlacing();
    }
  };

  // Canvas上のマウス操作ハンドラ
  const handleMouseDown = (event: React.MouseEvent<HTMLCanvasElement>) => {
    if (isTextMode) {
      textTool.handleCanvasClick(event);
      // テキスト配置後、配置ボタンをOFFに戻す
      setIsTextMode(false);
    } else {
      // テキストモードでなければトリミング範囲選択
      cropTool.handleMouseDown(event);
    }
  };

  return (
    <div className="space-y-2">
      <EditorToolbar
        canUndo={history.canUndo}
        canRedo={history.canRedo}
        canReset={history.canReset}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onReset={handleReset}
        isTextActive={isTextMode}
        onToggleText={toggleText}
        textColor={textTool.textColor}
        textWeight={textTool.textWeight}
        textInput={textTool.textInput}
        onTextColorChange={textTool.setTextColor}
        onTextWeightChange={textTool.setTextWeight}
        onTextInputChange={textTool.setTextInput}
        cropArea={cropTool.cropArea}
        onCropExecute={cropTool.executeCrop}
      />
      <EditorCanvasArea
        canvasRef={canvas.canvasRef}
        canvasSize={canvas.canvasSize}
        cursorStyle={isTextMode ? "crosshair" : "crosshair"}
        cropArea={cropTool.cropArea}
        showCropOverlay={!isTextMode}
        onMouseDown={handleMouseDown}
        onMouseMove={cropTool.handleMouseMove}
        onMouseUp={cropTool.handleMouseUp}
      />
    </div>
  );
};
