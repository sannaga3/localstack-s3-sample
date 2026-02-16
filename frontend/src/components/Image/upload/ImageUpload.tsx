import type { ReactElement } from "react";
import { useCallback, useRef, useState } from "react";
import { uploadImage } from "../../../api/imageApi";
import type { Category } from "../../../types";
import { DropZone } from "./DropZone";
import type { UploadFormData, UploadFormHandle } from "./UploadForm";
import { UploadForm } from "./UploadForm";

interface ImageUploadProps {
  categories: Category[];
  onUploadComplete: () => void;
}

export const ImageUpload = ({
  categories,
  onUploadComplete,
}: ImageUploadProps): ReactElement => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [progress, setProgress] = useState<number>(0);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const editedBlobRef = useRef<Blob | null>(null);
  const formRef = useRef<UploadFormHandle>(null);

  // ファイル選択処理
  const handleFileSelect = useCallback((file: File) => {
    setError(null);
    setSelectedFile(file);
    editedBlobRef.current = null;
    // プレビュー生成
    const reader = new FileReader();
    reader.onload = (event) => {
      setPreview(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  }, []);

  const handleSubmit = async (data: UploadFormData) => {
    if (!selectedFile) {
      setError("画像ファイルを選択してください");
      return;
    }

    setIsUploading(true);
    setError(null);
    setProgress(0);

    try {
      // 編集済み画像がある場合はそちらを使用
      const fileToUpload = editedBlobRef.current
        ? new File([editedBlobRef.current], selectedFile.name, {
            type: selectedFile.type,
          })
        : selectedFile;

      await uploadImage(
        fileToUpload,
        data.title,
        data.category_id,
        setProgress,
      );
      // 成功後にリセット
      setSelectedFile(null);
      setPreview(null);
      setProgress(0);
      editedBlobRef.current = null;
      formRef.current?.reset();
      onUploadComplete();
    } catch (err) {
      console.error("アップロードエラー:", err);
      setError("画像のアップロードに失敗しました");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      <DropZone
        selectedFile={selectedFile}
        preview={preview}
        onFileSelect={handleFileSelect}
        onEditedImage={(blob: Blob) => {
          editedBlobRef.current = blob;
        }}
        onError={setError}
      />
      <UploadForm
        ref={formRef}
        categories={categories}
        isUploading={isUploading}
        hasFile={!!selectedFile}
        progress={progress}
        error={error}
        onSubmit={handleSubmit}
      />
    </div>
  );
};
