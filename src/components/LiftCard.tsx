import React from "react";

interface LiftCardProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  id?: string;
  disabled?: boolean;
}

/** Card that lifts 2px with a deeper shadow on hover (CSS .ss-lift in index.css). Replaced the old mouse tilt + glare (Task 19). */
export default function LiftCard({ children, onClick, className = "", id, disabled = false }: LiftCardProps) {
  return (
    <div id={id} onClick={disabled ? undefined : onClick} className={`ss-lift relative select-none overflow-hidden ${className}`}>
      <div className="ss-lift-inner h-full w-full flex flex-col justify-between">
        <div className="relative z-10 h-full flex flex-col justify-between w-full">{children}</div>
      </div>
    </div>
  );
}
