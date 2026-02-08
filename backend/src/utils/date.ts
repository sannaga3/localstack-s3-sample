// 日付関連のユーティリティ関数

/**
 * Dateオブジェクトを「YYYY-MM-DD HH:mm:ss」形式の文字列に変換
 * @param date Dateオブジェクト
 * @returns フォーマット済み文字列
 */
export const formatDateTime = (date: Date): string => {
  const pad = (n: number) => n.toString().padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hour = pad(date.getHours());
  const minute = pad(date.getMinutes());
  const second = pad(date.getSeconds());
  return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
};
