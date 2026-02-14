// フッターコンポーネント
import type { ReactElement } from "react";

export const Footer = (): ReactElement => {
  return (
    <footer className="bg-white border-t mt-auto">
      <div className="max-w-6xl mx-auto px-4 py-4 text-center text-sm text-gray-500">
        &copy; 2026 画像管理アプリ - LocalStack S3 + React + MySQL
      </div>
    </footer>
  );
};
