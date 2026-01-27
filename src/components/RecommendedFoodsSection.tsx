"use client";

import { Food } from "@/data/mockData";
import Image from "next/image";

interface RecommendedFoodsSectionProps {
  foods: Food[];
  onViewDetail?: (food: Food) => void;
}

export default function RecommendedFoodsSection({
  foods,
  onViewDetail,
}: RecommendedFoodsSectionProps) {
  if (foods.length === 0) return null;

  return (
    <section className="py-20 px-4 bg-[var(--color-bg)]">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <p className="text-xs font-bold tracking-widest text-[var(--color-primary)] mb-4 uppercase">
            Recommended Diet
          </p>
          <h2 className="text-3xl md:text-4xl font-bold text-[var(--color-heading)]">
            이 증상에 도움이 될 수 있어요
          </h2>
        </div>

        {/* Food Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {foods.map((food) => (
            <article
              key={food.id}
              className="card-brand p-5 group cursor-pointer flex flex-col h-full hover:-translate-y-1 transition-transform duration-300 border-none shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-md)] bg-white/50 backdrop-blur-sm"
              onClick={() => onViewDetail?.(food)}
            >
              {/* Image Container */}
              <div className="aspect-[4/3] mb-5 img-container relative flex items-center justify-center rounded-[var(--radius-md)] overflow-hidden">
                {food.image ? (
                  <Image
                    src={food.image}
                    alt={food.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                ) : (
                  <span className="text-6xl opacity-70">🍲</span>
                )}
              </div>

              {/* Content */}
              <div className="space-y-3 flex-1">
                <div className="flex justify-between items-start">
                  <h3 className="text-xl font-bold text-[var(--color-heading)]
                                   group-hover:text-[var(--color-primary)] transition-colors">
                    {food.name}
                  </h3>
                  {food.category && (
                    <span className="text-[10px] font-bold tracking-wider uppercase text-[var(--color-primary)] bg-[var(--color-primary-light)] px-2 py-1 rounded-full">
                      {food.category}
                    </span>
                  )}
                </div>

                <p className="text-[var(--color-ink-faint)] text-sm leading-relaxed line-clamp-3">
                  {food.summary}
                </p>

                <div className="pt-4 mt-auto">
                  <div className="flex flex-wrap gap-1.5">
                    {food.ingredients.slice(0, 3).map((ingredient, idx) => (
                      <span key={idx} className="px-2.5 py-1 text-xs font-medium rounded-full bg-[var(--color-bg-warm)] text-[var(--color-ink)] border border-[var(--color-border)]">
                        {ingredient}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
