// 汎用ボタンコンポーネント
import type { ButtonHTMLAttributes, ReactElement } from "react";

type ButtonVariant = "primary" | "danger" | "secondary";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  isLoading?: boolean;
}

// バリアント別スタイルの定義
const variantStyles: Record<ButtonVariant, string> = {
  primary: "bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-300",
  danger: "bg-red-600 text-white hover:bg-red-700 disabled:bg-red-300",
  secondary: "bg-gray-200 text-gray-700 hover:bg-gray-300 disabled:bg-gray-100",
};

export const Button = ({
  variant = "primary",
  isLoading = false,
  children,
  className = "",
  disabled,
  ...props
}: ButtonProps): ReactElement => {
  return (
    <button
      className={`px-4 py-2 rounded-md text-sm font-medium
        transition-colors cursor-pointer
        ${variantStyles[variant]}
        ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="flex items-center gap-2">
          <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
          処理中...
        </span>
      ) : (
        children
      )}
    </button>
  );
};
