import { useCallback, useState } from "react";
import { MAX_HISTORY } from "../../types/editorTypes";

interface UseEditorHistoryReturn {
  history: ImageData[];
  historyIndex: number;
  canUndo: boolean;
  canRedo: boolean;
  canReset: boolean;
  initHistory: (imageData: ImageData) => void;
  saveToHistory: (imageData: ImageData) => void;
  undo: () => ImageData | null;
  redo: () => ImageData | null;
  reset: () => ImageData | null;
}

/**
 * Canvas操作履歴
 */
export const useEditorHistory = (): UseEditorHistoryReturn => {
  const [history, setHistory] = useState<ImageData[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const initHistory = useCallback((imageData: ImageData) => {
    setHistory([imageData]);
    setHistoryIndex(0);
  }, []);

  const saveToHistory = useCallback(
    (imageData: ImageData) => {
      setHistory((prev) => {
        // 現在位置以降の履歴を削除して新しい操作を追加
        const newHistory = prev.slice(0, historyIndex + 1);
        newHistory.push(imageData);
        // 最大数を超えたら古いものを削除
        if (newHistory.length > MAX_HISTORY + 1) {
          newHistory.shift();
        }
        return newHistory;
      });
      setHistoryIndex((prev) => {
        const nextIndex = prev + 1;
        return nextIndex > MAX_HISTORY ? MAX_HISTORY : nextIndex;
      });
    },
    [historyIndex],
  );

  const undo = useCallback((): ImageData | null => {
    if (historyIndex <= 0) return null;
    const newIndex = historyIndex - 1;
    setHistoryIndex(newIndex);
    return history[newIndex];
  }, [historyIndex, history]);

  const redo = useCallback((): ImageData | null => {
    if (historyIndex >= history.length - 1) return null;
    const newIndex = historyIndex + 1;
    setHistoryIndex(newIndex);
    return history[newIndex];
  }, [historyIndex, history]);

  const reset = useCallback((): ImageData | null => {
    if (history.length === 0) return null;
    setHistoryIndex(0);
    setHistory([history[0]]);
    return history[0];
  }, [history]);

  return {
    history,
    historyIndex,
    canUndo: historyIndex > 0,
    canRedo: historyIndex < history.length - 1,
    canReset: history.length > 1,
    initHistory,
    saveToHistory,
    undo,
    redo,
    reset,
  };
};
