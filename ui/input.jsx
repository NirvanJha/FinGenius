import * as React from "react";

type InputVariant = "default" | "error" | "success" | "disabled";
type InputSize = "sm" | "md" | "lg";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  variant?: InputVariant;
  size?: InputSize;
  className?: string;
}

const variantClasses: Record<InputVariant, string> = {
  default:
    "bg-gray-800 border border-gray-700 text-white placeholder-gray-400 focus:ring-green-400",
  error:
    "bg-gray-800 border border-red-500 text-white placeholder-red-400 focus:ring-red-400",
  success:
    "bg-gray-800 border border-green-500 text-white placeholder-green-400 focus:ring-green-400",
  disabled:
    "bg-gray-700 border border-gray-600 text-gray-400 placeholder-gray-500 cursor-not-allowed opacity-60",
};

const sizeClasses: Record<InputSize, string> = {
  sm: "px-2 py-1 text-sm rounded",
  md: "px-3 py-2 text-base rounded-md",
  lg: "px-4 py-3 text-lg rounded-lg",
};

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      variant = "default",
      size = "md",
      className = "",
      disabled,
      ...props
    },
    ref
  ) => (
    <input
      ref={ref}
      disabled={variant === "disabled" || disabled}
      className={`
        w-full transition
        focus:outline-none focus:ring-2 focus:ring-offset-2
        ${variantClasses[variant]}
        ${sizeClasses[size]}
        ${className}
      `}
      {...props}
    />
  )
);

Input.displayName = "Input";
