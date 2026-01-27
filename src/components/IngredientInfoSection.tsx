"use client";

import { Ingredient } from "@/data/mockData";
import IngredientItem from "./IngredientItem";

interface IngredientInfoSectionProps {
  ingredients: Ingredient[];
}

export default function IngredientInfoSection({
  ingredients,
}: IngredientInfoSectionProps) {
  if (ingredients.length === 0) return null;

  return (
    <section className="py-20 px-4 bg-[var(--color-bg)]">
      <div className="max-w-4xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <p className="text-xs font-bold tracking-widest text-[var(--color-secondary)] mb-4 uppercase">
            Ingredients
          </p>
          <h2 className="text-3xl md:text-4xl font-bold text-[var(--color-heading)]">
            주요 재료와 주의할 점
          </h2>
          <p className="text-[var(--color-ink-faint)] mt-4 max-w-lg mx-auto text-base">
            각 재료의 효능과 주의사항을 확인해보세요
          </p>
        </div>

        {/* Ingredients List */}
        <div className="space-y-6">
          {ingredients.map((ingredient) => (
            <IngredientItem key={ingredient.id} ingredient={ingredient} />
          ))}
        </div>
      </div>
    </section>
  );
}
