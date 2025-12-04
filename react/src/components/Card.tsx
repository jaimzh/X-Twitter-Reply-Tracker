import React from "react";

interface CardProps {
  title?: string;
  icon?: React.ReactNode;
  content?: React.ReactNode;
  className?: string;
  /** 'orange' | 'blue' | 'none' - controls the border hover color and group behavior */
  hoverVariant?: "orange" | "blue" | "none";
}

const Card: React.FC<CardProps> = ({
  title,
  icon,
  content,
  className = "",
  hoverVariant = "orange",
}) => {
  const base =
    "bg-zinc-900/80 rounded-xl p-3 border border-zinc-800/50 transition-all hover:bg-zinc-800/50";
  let hoverClass: string;
  if (hoverVariant === "blue") {
    hoverClass = "group hover:border-blue-500/30";
  } else if (hoverVariant === "none") {
    hoverClass = "";
  } else {
    hoverClass = "group hover:border-orange-500/30";
  }

  return (
    <div className={`${base} ${hoverClass} ${className}`}>
      <div className="flex flex-col items-center justify-center h-full">
        {(icon || title) && (
          <div className="flex items-center gap-1 mb-1">
            {icon && <div className="flex items-center">{icon}</div>}
            {title && (
              <span className="text-zinc-500 text-[10px] font-bold uppercase tracking-wider">
                {title}
              </span>
            )}
          </div>
        )}

        <div className="w-full flex items-center justify-center">{content}</div>
      </div>
    </div>
  );
};

export default Card;
