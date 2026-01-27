"use client";

import { useState } from "react";

interface OriginTextToggleProps {
  text: string;
}

export default function OriginTextToggle({ text }: OriginTextToggleProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 text-sm text-[var(--color-ink-faint)]
                 hover:text-[var(--color-primary)] transition-colors group"
      >
        <div className={`w-5 h-5 rounded-full border border-[var(--color-border)] flex items-center justify-center bg-white group-hover:border-[var(--color-primary)] transition-colors
                        ${isOpen ? "bg-[var(--color-primary)] border-[var(--color-primary)] text-white" : ""}`}>
          <span className={`transition-transform duration-200 text-[10px] ${isOpen ? "-rotate-90" : "rotate-90"}`}>
            ›
          </span>
        </div>
        <span className="font-bold tracking-tight">동의보감 원문</span>
      </button>

      <div className={`grid transition-all duration-300 ease-in-out ${isOpen ? "grid-rows-[1fr] mt-4" : "grid-rows-[0fr] mt-0"}`}>
        <div className="overflow-hidden">
          <div className="p-6 bg-[var(--color-bg-warm)] rounded-[var(--radius-md)] border border-[var(--color-border)] relative">
            <span className="absolute top-4 left-4 text-4xl text-[var(--color-primary)] opacity-20 font-serif leading-none">
              &ldquo;
            </span>
            <p className="primary-font text-base text-[var(--color-ink)] leading-loose pl-6 pt-2 font-serif">
              {text}
            </p>
            <span className="absolute bottom-4 right-4 text-4xl text-[var(--color-primary)] opacity-20 font-serif leading-none">
              &rdquo;
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
