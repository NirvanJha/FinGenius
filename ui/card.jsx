import * as React from "react";

type CardVariant = "default" | "outline" | "shadow" | "glass";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  className?: string;
}

const variantClasses: Record<CardVariant, string> = {
  default: "bg-white border border-gray-200 shadow-sm",
  outline: "bg-white border-2 border-sky-500 shadow-none",
  shadow: "bg-white border border-gray-200 shadow-lg",
  glass: "bg-white/60 backdrop-blur-lg border border-gray-200 shadow-md",
};

const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ variant = "default", className = "", children, ...props }, ref) => (
    <div
      ref={ref}
      className={`
        rounded-xl p-6 transition 
        ${variantClasses[variant]} 
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  )
);
Card.displayName = "Card";

interface CardContentProps extends React.HTMLAttributes<HTMLDivElement> {}

const CardContent = React.forwardRef<HTMLDivElement, CardContentProps>(
  ({ className = "", children, ...props }, ref) => (
    <div
      ref={ref}
      className={`mt-2 text-base text-gray-700 ${className}`}
      {...props}
    >
      {children}
    </div>
  )
);
CardContent.displayName = "CardContent";

export { Card, CardContent };
