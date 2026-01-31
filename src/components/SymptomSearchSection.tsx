"use client";

import { useState } from "react";

interface SymptomSearchSectionProps {
  onSearch: (query: string) => void;
  isLoading?: boolean;
  isCompact?: boolean;
}

export default function SymptomSearchSection({
  onSearch,
  isLoading = false,
  isCompact = false,
}: SymptomSearchSectionProps) {
  const [query, setQuery] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
    }
  };

  const quickChips = ["불면", "피로", "소화불량", "두통", "감기"];

  return (

    <section className={`
      ${isCompact
        ? "sticky top-16 z-40 py-4 bg-[var(--color-bg)]/95 backdrop-blur border-b border-[var(--color-border)] shadow-sm transition-all duration-300"
        : "min-h-[75vh] flex items-center justify-center px-4 bg-gradient-brand"}
    `}>
      <div className={`
        ${isCompact ? "w-full max-w-4xl mx-auto px-4 flex items-center gap-4" : "max-w-xl mx-auto text-center"}
        transition-all duration-300
      `}>
        {/* Hero Content - Only show when not compact */}
        {!isCompact && (
          <>
            <p className="text-xs font-bold tracking-[0.2em] text-[var(--color-primary)] mb-6 uppercase">
              Donguibogam Wisdom
            </p>
            <h1 className="text-4xl md:text-6xl font-bold text-[var(--color-heading)] mb-8 leading-[1.1] tracking-tight">
              오늘, 몸이 원하는<br />음식을 찾아보세요
            </h1>
            <p className="text-[var(--color-ink-faint)] text-lg md:text-xl mb-12 max-w-lg mx-auto leading-relaxed font-normal">
              증상을 알려주시면 동의보감의 지혜로<br className="hidden md:block" />
              당신에게 필요한 음식을 추천해드려요
            </p>
          </>
        )}

        {/* Search Form */}
        <form onSubmit={handleSubmit} className={`${isCompact ? "flex-1 m-0" : "mb-8 w-full"}`}>
          <div className="relative group">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="어떤 증상이 불편하신가요?"
              className={`w-full bg-white border-2 border-[var(--color-border-hover)]
                       text-[var(--color-heading)] placeholder:text-[#A8A29E] rounded-full shadow-lg
                       focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[var(--color-primary-light)]
                       transition-all duration-300 outline-none
                       ${isCompact ? "py-3 pl-6 pr-24 text-base" : "px-8 py-5 pr-32 text-lg"}
              `}
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={isLoading || !query.trim()}
              className={`absolute right-2 top-1/2 -translate-y-1/2 rounded-full
                       bg-[var(--color-primary)] text-white font-bold hover:bg-[var(--color-apricot-dark)]
                       disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed
                       transition-all duration-200 shadow-md hover:shadow-lg transform active:scale-95
                       ${isCompact ? "px-4 py-1.5 text-xs" : "px-6 py-3 text-sm"}
              `}
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-white rounded-full animate-bounce"></span>
                  <span className="w-1.5 h-1.5 bg-white rounded-full animate-bounce delay-75"></span>
                  <span className="w-1.5 h-1.5 bg-white rounded-full animate-bounce delay-150"></span>
                </span>
              ) : (
                "검색"
              )}
            </button>
          </div>
        </form>

        {/* Quick Chips - Only show when not compact */}
        {!isCompact && (
          <div className="flex flex-wrap justify-center gap-3">
            {quickChips.map((item) => (
              <button
                key={item}
                onClick={() => {
                  setQuery(item);
                  onSearch(item);
                }}
                className="chip hover:scale-105 active:scale-95"
              >
                {item}
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
