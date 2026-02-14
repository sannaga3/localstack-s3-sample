// カテゴリ管理ページ
import type { ReactElement } from "react";
import { useCallback, useEffect, useState } from "react";
import { getCategories } from "../api/categoryApi";
import { CategoryForm } from "../components/Category/CategoryForm";
import { CategoryList } from "../components/Category/CategoryList";
import type { Category } from "../types";

export const CategoryPage = (): ReactElement => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // カテゴリ取得処理
  const fetchCategories = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getCategories();
      setCategories(data);
    } catch (err) {
      console.error("カテゴリ取得エラー:", err);
      setError("カテゴリの取得に失敗しました");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">読み込み中...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-xl font-bold mb-4">カテゴリ管理</h2>
        <CategoryForm onCategoryCreated={fetchCategories} />
      </section>
      <section>
        <h2 className="text-xl font-bold mb-4">カテゴリ一覧</h2>
        <CategoryList
          categories={categories}
          onCategoryDeleted={fetchCategories}
          onCategoryUpdated={fetchCategories}
        />
      </section>
    </div>
  );
};
