import { zodResolver } from "@hookform/resolvers/zod";
import type { ReactElement } from "react";
import { forwardRef, useImperativeHandle } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import type { Category } from "../../../types";
import { Button } from "../../common/Button";

// バリデーションスキーマ
const uploadSchema = z.object({
  title: z.string().min(1, "タイトルを入力してください"),
  category_id: z.number().min(1, "カテゴリを選択してください"),
});

export type UploadFormData = z.infer<typeof uploadSchema>;

export interface UploadFormHandle {
  reset: () => void;
}

interface UploadFormProps {
  categories: Category[];
  isUploading: boolean;
  hasFile: boolean;
  progress: number;
  error: string | null;
  onSubmit: (data: UploadFormData) => void;
}

/** アップロードフォーム（ファイル選択・タイトル・カテゴリ・送信ボタン） */
export const UploadForm = forwardRef<UploadFormHandle, UploadFormProps>(
  (
    { categories, isUploading, hasFile, error, onSubmit },
    ref,
  ): ReactElement => {
    const {
      register,
      handleSubmit,
      formState: { errors },
      reset,
    } = useForm<UploadFormData>({
      resolver: zodResolver(uploadSchema),
    });

    // 親からresetを呼べるようにする
    useImperativeHandle(ref, () => ({ reset }));

    return (
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label
            htmlFor="title-input"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            タイトル
          </label>
          <input
            id="title-input"
            type="text"
            placeholder="画像のタイトルを入力"
            className="w-full border rounded-md px-3 py-2 text-sm"
            {...register("title")}
          />
          {errors.title && (
            <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="category-select"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            カテゴリ
          </label>
          <select
            id="category-select"
            className="w-full border rounded-md px-3 py-2 text-sm"
            defaultValue=""
            {...register("category_id", {
              setValueAs: (value: string) => Number(value),
            })}
          >
            <option value="" disabled>
              カテゴリを選択
            </option>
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

        {isUploading && (
          <div className="text-sm text-gray-500">uploading...</div>
        )}

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <Button type="submit" isLoading={isUploading} disabled={!hasFile}>
          アップロード
        </Button>
      </form>
    );
  },
);

UploadForm.displayName = "UploadForm";
