"use client";

import { Ingredient } from "@/data/mockData";
import OriginTextToggle from "./OriginTextToggle";
import Image from "next/image";

interface IngredientItemProps {
  ingredient: Ingredient;
}

export default function IngredientItem({ ingredient }: IngredientItemProps) {
  return (
    <div className="bg-white border border-[var(--color-border)] rounded-[var(--radius-md)] p-8 shadow-sm hover:shadow-md transition-all duration-300">
      {/* Header */}
      <div className="flex items-center gap-5 mb-8">
        <div className="w-16 h-16 rounded-[var(--radius-sm)] bg-[var(--color-primary-light)] overflow-hidden relative flex items-center justify-center text-3xl shadow-inner">
          {ingredient.image ? (
            <Image
              src={ingredient.image}
              alt={ingredient.name}
              fill
              className="object-cover"
              sizes="64px"
            />
          ) : (
            "🌿"
          )}
        </div>
        <div>
          <span className="text-xs font-bold tracking-widest text-[var(--color-primary)] mb-1 block uppercase">
            Ingredient Focus
          </span>
          <h3 className="text-2xl font-bold text-[var(--color-heading)]">
            {ingredient.name}
          </h3>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-10">
        {/* Benefits */}
        <div>
          <p className="text-sm font-bold text-[var(--color-heading)] mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[var(--color-primary)]"></span>
            주요 효능 (Benefits)
          </p>
          <ul className="space-y-3">
            {ingredient.benefits.map((benefit, idx) => (
              <li key={idx} className="flex items-start gap-3 text-[var(--color-ink)] text-sm leading-relaxed">
                <svg className="w-5 h-5 text-[var(--color-secondary)] flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                {benefit}
              </li>
            ))}
          </ul>
        </div>

        {/* Cautions */}
        {ingredient.cautions.length > 0 && (
          <div>
            <p className="text-sm font-bold text-[var(--color-error)] mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[var(--color-error)]"></span>
              주의사항 (Cautions)
            </p>
            <ul className="space-y-3">
              {ingredient.cautions.map((caution, idx) => (
                <li key={idx} className="flex items-start gap-3 text-[var(--color-ink-faint)] text-sm leading-relaxed bg-[var(--color-bg-warm)] p-3 rounded-lg">
                  <span className="mt-0.5 flex-shrink-0 text-xl">⚠️</span>
                  {caution}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Origin Text */}
      <div className="mt-8 pt-6 border-t border-[var(--color-border)]">
        <OriginTextToggle text={ingredient.originText} />
      </div>
    </div>
  );
}
