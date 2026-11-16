type LogoProps = {
  className?: string;
};

// "SA:I" 로고 텍스트
export default function Logo({ className = "" }: LogoProps) {
  return (
    <span className={`font-extrabold tracking-tight text-logo ${className}`}>
      SA:I
    </span>
  );
}
