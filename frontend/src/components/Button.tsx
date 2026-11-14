import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "dark" | "outline" | "glass" | "night";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: "lg" | "md" | "sm";
  full?: boolean;
};

const variantClass: Record<Variant, string> = {
  // 민트 메인 버튼
  primary: "bg-primary text-white active:bg-primary-dark disabled:bg-disabled disabled:text-white",
  // 검은 버튼
  dark: "bg-ink text-white active:bg-black disabled:bg-disabled",
  // 흰 바탕 테두리 버튼
  outline: "border border-line bg-white text-ink active:bg-gray-50 disabled:text-ink-muted",
  // 어두운 배경 위 반투명 버튼 (온보딩)
  glass: "border border-white/70 bg-white/15 text-white backdrop-blur-sm active:bg-white/25",
  // 검은 배경 위 회색 버튼 (온보딩·캐릭터 소환)
  night: "border border-white/25 bg-[#3d4040] text-white active:bg-[#4a4e4e] disabled:border-white/10 disabled:bg-[#262828] disabled:text-white/35",
};

const sizeClass = {
  lg: "h-[52px] rounded-xl text-base",
  md: "h-11 rounded-xl text-[15px]",
  sm: "h-9 rounded-lg text-sm",
};

export default function Button({
  variant = "primary",
  size = "lg",
  full = true,
  className = "",
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-1.5 px-4 font-semibold transition-colors disabled:cursor-not-allowed ${variantClass[variant]} ${sizeClass[size]} ${full ? "w-full" : ""} ${className}`}
      {...rest}
    />
  );
}
