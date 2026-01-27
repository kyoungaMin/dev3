"use client";

interface SidebarProps {
    onSelectCategory: (type: "symptom" | "food" | "ingredient", value: string) => void;
    selectedType: "symptom" | "food" | "ingredient" | null;
    selectedValue: string | null;
}

export default function Sidebar({
    onSelectCategory,
    selectedType,
    selectedValue,
}: SidebarProps) {
    const symptoms = ["불면", "피로", "소화불량", "두통", "감기"];
    const foodTypes = ["차/음료", "죽/식사"];
    const ingredients = ["대추", "산조인", "연자육", "인삼", "황기", "생강"];

    return (
        <aside className="w-64 h-screen fixed left-0 top-16 border-r border-[var(--color-border)] bg-[var(--color-bg)] overflow-y-auto hidden lg:block custom-scrollbar">
            <div className="p-8">
                {/* Symptom Category */}
                <div className="mb-12">
                    <h3 className="text-xs font-bold tracking-widest text-[var(--color-ink-faint)] mb-6 uppercase">Symptoms</h3>
                    <ul className="space-y-1">
                        {symptoms.map((symptom) => (
                            <li key={symptom}>
                                <button
                                    onClick={() => onSelectCategory("symptom", symptom)}
                                    className={`w-full text-left px-4 py-3 rounded-[var(--radius-sm)] text-sm transition-all duration-200
                    ${selectedType === "symptom" && selectedValue === symptom
                                            ? "bg-[var(--color-primary)] text-white font-bold shadow-md"
                                            : "text-[var(--color-ink)] hover:bg-[var(--color-bg-warm)] hover:text-[var(--color-primary)] opacity-80 hover:opacity-100"
                                        }`}
                                >
                                    {symptom}
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Ingredient Category */}
                <div className="mb-12">
                    <h3 className="text-xs font-bold tracking-widest text-[var(--color-ink-faint)] mb-6 uppercase">Ingredients</h3>
                    <ul className="space-y-1">
                        {ingredients.map((item) => (
                            <li key={item}>
                                <button
                                    onClick={() => onSelectCategory("ingredient", item)}
                                    className={`w-full text-left px-4 py-3 rounded-[var(--radius-sm)] text-sm transition-all duration-200
                    ${selectedType === "ingredient" && selectedValue === item
                                            ? "bg-[var(--color-secondary)] text-[var(--color-heading)] font-bold shadow-md"
                                            : "text-[var(--color-ink)] hover:bg-[var(--color-bg-warm)] hover:text-[var(--color-secondary)] opacity-80 hover:opacity-100"
                                        }`}
                                >
                                    {item}
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Food Category */}
                <div className="mb-12">
                    <h3 className="text-xs font-bold tracking-widest text-[var(--color-ink-faint)] mb-6 uppercase">Food Types</h3>
                    <ul className="space-y-1">
                        {foodTypes.map((type) => (
                            <li key={type}>
                                <button
                                    onClick={() => onSelectCategory("food", type)}
                                    className={`w-full text-left px-4 py-3 rounded-[var(--radius-sm)] text-sm transition-all duration-200
                    ${selectedType === "food" && selectedValue === type
                                            ? "bg-[var(--color-accent)] text-[var(--color-heading)] font-bold shadow-sm"
                                            : "text-[var(--color-ink)] hover:bg-[var(--color-bg-warm)] hover:text-[var(--color-heading)] opacity-80 hover:opacity-100"
                                        }`}
                                >
                                    {type}
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </aside>
    );
}
