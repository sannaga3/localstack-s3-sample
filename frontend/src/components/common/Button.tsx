// 汎用ボタンコンポーネント
import type { ButtonHTMLAttributes, ReactElement } from "react";

type ButtonVariant = "primary" | "danger" | "secondary";
type ButtonSize = "sm" | "md";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
}

// バリアント別スタイルの定義
const variantStyles: Record<ButtonVariant, string> = {
  primary: "bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-300",
  danger: "bg-red-600 text-white hover:bg-red-700 disabled:bg-red-300",
  secondary: "bg-gray-200 text-gray-700 hover:bg-gray-300 disabled:bg-gray-100",
};

// サイズ別スタイルの定義
const sizeStyles: Record<ButtonSize, string> = {
  sm: "px-3 py-1 text-xs rounded",
  md: "px-4 py-2 text-sm rounded-md",
};

export const Button = ({
  variant = "primary",
  size = "md",
  isLoading = false,
  children,
  className = "",
  disabled,
  ...props
}: ButtonProps): ReactElement => {
  return (
    <button
      className={`font-medium transition-colors cursor-pointer
        ${sizeStyles[size]}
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
