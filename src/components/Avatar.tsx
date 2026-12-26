import { useState } from "react";

interface AvatarProps {
  src?: string;
  alt: string;
  initials: string;
  tone?: string;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps["size"]>, string> = {
  sm: "w-9 h-9 text-xs",
  md: "w-12 h-12 text-sm",
  lg: "w-16 h-16 text-lg",
  xl: "w-20 h-20 text-xl",
};

export function Avatar({
  src,
  alt,
  initials,
  tone = "from-blue-700 to-blue-900",
  size = "md",
  className = "",
}: AvatarProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`shrink-0 rounded-xl bg-gradient-to-br ${tone} text-white font-semibold flex items-center justify-center select-none ${SIZE_CLASSES[size]} ${className}`}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`shrink-0 rounded-xl object-cover object-top bg-slate-100 ${SIZE_CLASSES[size]} ${className}`}
    />
  );
}
