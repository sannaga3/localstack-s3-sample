// カテゴリ追加フォームコンポーネント
import { zodResolver } from "@hookform/resolvers/zod";
import type { ReactElement } from "react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { createCategory } from "../../api/categoryApi";
import { Button } from "../common/Button";

// バリデーションスキーマ
const categorySchema = z.object({
  category_name: z.string().min(1, "カテゴリ名を入力してください"),
});

type CategoryFormData = z.infer<typeof categorySchema>;

interface CategoryFormProps {
  onCategoryCreated: () => void;
}

export const CategoryForm = ({
  onCategoryCreated,
}: CategoryFormProps): ReactElement => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema),
  });

  // カテゴリ作成処理
  const onSubmit = async (data: CategoryFormData) => {
    setIsSubmitting(true);
    setError(null);
    try {
      await createCategory(data.category_name);
      reset();
      onCategoryCreated();
    } catch (err) {
      console.error("カテゴリ作成エラー:", err);
      setError("カテゴリの作成に失敗しました");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex gap-4 items-start"
      >
        <div className="flex-1">
          <input
            type="text"
            placeholder="新しいカテゴリ名"
            className="w-full border rounded-md px-3 py-2 text-sm"
            {...register("category_name")}
          />
          {errors.category_name && (
            <p className="text-red-500 text-xs mt-1">
              {errors.category_name.message}
            </p>
          )}
        </div>
        <Button type="submit" isLoading={isSubmitting}>
          追加
        </Button>
      </form>
      {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
    </div>
  );
};
