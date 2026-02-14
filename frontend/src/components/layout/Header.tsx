// ヘッダーコンポーネント
import type { ReactElement } from "react";
import { Link, useLocation } from "react-router-dom";

export const Header = (): ReactElement => {
  const location = useLocation();

  // 現在のパスに応じてアクティブなリンクのスタイルを変更する
  const linkClass = (path: string): string => {
    const base = "px-4 py-2 rounded-md text-sm font-medium";
    return location.pathname === path
      ? `${base} bg-blue-600 text-white`
      : `${base} text-gray-700 hover:bg-gray-200`;
  };

  return (
    <header className="bg-white shadow-sm border-b">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold text-gray-800">
          📷 画像管理アプリ
        </Link>
        <nav className="flex gap-2">
          <Link to="/" className={linkClass("/")}>
            画像一覧
          </Link>
          <Link to="/categories" className={linkClass("/categories")}>
            カテゴリ管理
          </Link>
        </nav>
      </div>
    </header>
  );
};
