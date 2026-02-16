// 画像エディタ共通型・定数定義

// 操作モード
export type EditorMode = "none" | "text" | "crop";

// テキスト色
export type TextColor = "black" | "white";

// テキスト太さ
export type TextWeight = 1 | 2 | 3 | 4 | 5;

// テキスト太さに対応するフォントサイズ
export const FONT_SIZE_MAP: Record<TextWeight, number> = {
  1: 16,
  2: 24,
  3: 32,
  4: 48,
  5: 64,
};

// 最大操作履歴数
export const MAX_HISTORY = 5;

// 画像出力品質（JPEG）
export const EXPORT_QUALITY = 0.92;

// トリミング範囲
export interface CropArea {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

// エディタのキャンバスサイズ
export interface CanvasSize {
  width: number;
  height: number;
}
