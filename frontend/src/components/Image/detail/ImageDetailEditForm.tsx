// 画像編集フォームコンポーネント
import { zodResolver } from "@hookform/resolvers/zod";
import type { ReactElement } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import type { Category } from "../../../types";
import { Button } from "../../common/Button";

// 画像更新バリデーションスキーマ
const updateSchema = z.object({
  title: z.string().min(1, "タイトルを入力してください"),
  category_id: z.number().min(1, "カテゴリを選択してください"),
});

export type UpdateFormData = z.infer<typeof updateSchema>;

interface ImageDetailEditFormProps {
  defaultTitle: string;
  defaultCategoryId: number;
  categories: Category[];
  isUpdating: boolean;
  onSubmit: (data: UpdateFormData) => void;
  onCancel: () => void;
}

/** 画像のタイトル・カテゴリ編集フォーム */
export const ImageDetailEditForm = ({
  defaultTitle,
  defaultCategoryId,
  categories,
  isUpdating,
  onSubmit,
  onCancel,
}: ImageDetailEditFormProps): ReactElement => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UpdateFormData>({
    resolver: zodResolver(updateSchema),
    defaultValues: {
      title: defaultTitle,
      category_id: defaultCategoryId,
    },
  });

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="w-full max-w-md space-y-3"
    >
      <div>
        <label
          htmlFor="edit-title"
          className="block text-sm font-medium text-gray-700"
        >
          タイトル
        </label>
        <input
          id="edit-title"
          type="text"
          className="w-full border rounded-md px-3 py-2 text-sm mt-1"
          {...register("title")}
        />
        {errors.title && (
          <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>
        )}
      </div>
      <div>
        <label
          htmlFor="edit-category"
          className="block text-sm font-medium text-gray-700"
        >
          カテゴリ
        </label>
        <select
          id="edit-category"
          className="w-full border rounded-md px-3 py-2 text-sm mt-1"
          {...register("category_id", {
            setValueAs: (value: string) => Number(value),
          })}
        >
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.category_name}
            </option>
          ))}
        </select>
        {errors.category_id && (
          <p className="text-red-500 text-xs mt-1">
            {errors.category_id.message}
          </p>
        )}
      </div>
      <div className="flex gap-2">
        <Button type="submit" isLoading={isUpdating}>
          保存
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          キャンセル
        </Button>
      </div>
    </form>
  );
};
