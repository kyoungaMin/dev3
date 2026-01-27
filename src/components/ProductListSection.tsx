"use client";

import { Product } from "@/data/mockData";

interface ProductListSectionProps {
  products: Product[];
}

export default function ProductListSection({
  products,
}: ProductListSectionProps) {
  if (products.length === 0) return null;

  return (
    <section className="py-20 px-4 bg-[var(--color-bg)]">
      <div className="max-w-4xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <p className="text-xs font-bold tracking-widest text-[var(--color-secondary)] mb-4 uppercase">
            Shop
          </p>
          <h2 className="text-3xl md:text-4xl font-bold text-[var(--color-heading)]">
            구매 정보
          </h2>
          <p className="text-[var(--color-ink-faint)] mt-4 text-base tracking-wide max-w-lg mx-auto">
            신뢰할 수 있는 곳에서 좋은 재료를 구해보세요
          </p>
        </div>

        {/* Products List - Quiet Commerce, Clean & Minimal */}
        <div className="space-y-4">
          {products.map((product) => (
            <div
              key={product.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between
                       bg-white rounded-[var(--radius-md)] p-6
                       border border-[var(--color-border)]
                       hover:border-[var(--color-primary)] hover:shadow-sm transition-all duration-300 gap-4 group"
            >
              {/* Info */}
              <div>
                <h3 className="font-bold text-lg text-[var(--color-heading)] mb-2 group-hover:text-[var(--color-primary)] transition-colors">
                  {product.name}
                </h3>
                <div className="flex items-center gap-3 text-sm">
                  <span className="px-3 py-1 bg-[var(--color-accent)]/20 text-[var(--color-ink)] rounded-full text-xs font-bold">
                    {product.type}
                  </span>
                  <span className="text-[var(--color-ink-faint)]">
                    {product.priceRange}
                  </span>
                </div>
              </div>

              {/* CTA - Quiet, No Hard Sell */}
              <a
                href={product.url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 rounded-full text-sm font-semibold border border-[var(--color-border)] 
                         text-[var(--color-ink)] hover:text-[var(--color-primary)] hover:border-[var(--color-primary)] 
                         hover:bg-[var(--color-primary-light)] transition-all whitespace-nowrap text-center"
              >
                판매처 확인 →
              </a>
            </div>
          ))}
        </div>

        {/* Disclaimer */}
        <p className="mt-12 text-center text-xs text-[var(--color-ink-faint)] opacity-70">
          * 외부 쇼핑몰로 연결됩니다. 상품 구매 시 발생하는 문제는 해당 쇼핑몰에 문의해주세요.
        </p>
      </div>
    </section>
  );
}
