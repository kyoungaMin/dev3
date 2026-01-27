"use client";

interface EmptyStateProps {
  query: string;
}

export default function EmptyState({ query }: EmptyStateProps) {
  return (
    <section className="py-32 px-4 bg-gradient-brand">
      <div className="max-w-md mx-auto text-center">
        {/* Icon */}
        <div className="w-20 h-20 rounded-full bg-[var(--color-lemon)]
                      flex items-center justify-center mx-auto mb-8">
          <span className="text-4xl">🌱</span>
        </div>

        {/* Message */}
        <h2 className="text-2xl font-semibold text-[var(--color-ink)] mb-4">
          &ldquo;{query}&rdquo;
        </h2>
        <p className="text-[var(--color-text-light)] mb-10">
          이 증상에 대한 정보를 준비 중이에요.
          <br />
          다른 키워드로 검색해보세요.
        </p>

        {/* Suggestions */}
        <div className="flex flex-wrap justify-center gap-2">
          {["불면", "피로", "소화불량"].map((suggestion) => (
            <span
              key={suggestion}
              className="px-4 py-2 chip"
            >
              {suggestion}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
