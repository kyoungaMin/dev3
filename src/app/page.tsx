"use client";

import { useState, useRef } from "react";
import { searchBySymptom, searchByIngredient, searchByFoodCategory, SearchResult } from "@/data/mockData";
import SymptomSearchSection from "@/components/SymptomSearchSection";
import RecommendedFoodsSection from "@/components/RecommendedFoodsSection";
import VideoRecommendationSection from "@/components/VideoRecommendationSection";
import IngredientInfoSection from "@/components/IngredientInfoSection";
import ProductListSection from "@/components/ProductListSection";
import EmptyState from "@/components/EmptyState";
import Sidebar from "@/components/Sidebar";

export default function Home() {
  const [searchResult, setSearchResult] = useState<SearchResult | null>(null);
  const [searchedQuery, setSearchedQuery] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [selectedType, setSelectedType] = useState<"symptom" | "food" | "ingredient" | null>(null);
  const [selectedValue, setSelectedValue] = useState<string | null>(null);

  const resultsRef = useRef<HTMLDivElement>(null);

  const handleSearch = async (query: string) => {
    setIsLoading(true);
    setSearchedQuery(query);
    setSelectedType("symptom"); // Search implies symptom search usually
    setSelectedValue(query);

    await new Promise((resolve) => setTimeout(resolve, 500));

    const result = searchBySymptom(query);
    setSearchResult(result);
    setHasSearched(true);
    setIsLoading(false);

    if (result && resultsRef.current) {
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    }
  };

  const handleCategorySelect = (type: "symptom" | "food" | "ingredient", value: string) => {
    setSelectedType(type);
    setSelectedValue(value);
    setSearchedQuery(value); // Update search input visual if you want

    setIsLoading(true);
    setHasSearched(true);

    setTimeout(() => {
      let result: SearchResult | null = null;

      if (type === "symptom") {
        result = searchBySymptom(value);
      } else if (type === "ingredient") {
        result = searchByIngredient(value);
      } else if (type === "food") {
        result = searchByFoodCategory(value);
      }

      setSearchResult(result);
      setIsLoading(false);
    }, 500);
  };

  const scrollToIngredients = () => {
    const section = document.getElementById("ingredients-section");
    section?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <main className="min-h-screen bg-[var(--color-bg)]">
      {/* Header - Light, Sticky */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[var(--color-bg)]/95 backdrop-blur-sm border-b border-[var(--color-line)]">
        <div className="max-w-[1400px] mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <a href="/" className="text-lg font-bold text-[var(--color-ink)] flex items-center gap-2">
            <span className="text-xl">🌿</span>
            밥이약이다
          </a>

          {/* Nav */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
            <a href="#" className="text-[var(--color-ink-faint)] hover:text-[var(--color-apricot)] transition-colors">About</a>
            <a href="#" className="text-[var(--color-ink-faint)] hover:text-[var(--color-apricot)] transition-colors">Shop</a>
          </nav>
        </div>
      </header>

      {/* Layout Container */}
      <div className="pt-16 flex max-w-[1400px] mx-auto">

        {/* Sidebar */}
        <Sidebar
          onSelectCategory={handleCategorySelect}
          selectedType={selectedType}
          selectedValue={selectedValue}
        />

        {/* Main Content */}
        <div className="flex-1 lg:pl-64 min-h-[calc(100vh-64px)]">
          {/* If no search, show Hero. If search, show Results. */}

          {/* Search/Hero Section */}
          <SymptomSearchSection
            onSearch={handleSearch}
            isLoading={isLoading}
            isCompact={hasSearched}
          />

          {/* Results Dashboard */}
          <div ref={resultsRef} className="px-4 md:px-10 pb-20">
            {hasSearched && !isLoading && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                {/* Dashboard Header */}
                <div className="py-10 border-b border-[var(--color-border)] mb-10">
                  <h2 className="text-3xl font-bold text-[var(--color-heading)] mb-2">
                    {selectedType === 'food'
                      ? `${selectedValue} 모음`
                      : selectedType === 'ingredient'
                        ? `${selectedValue}의 효능`
                        : `${selectedValue} 처방`}
                  </h2>
                  <p className="text-[var(--color-ink-faint)]">
                    {selectedType === 'food'
                      ? '선택하신 카테고리에 해당하는 추천 음식입니다.'
                      : selectedType === 'ingredient'
                        ? '선택하신 식재료의 효능과 관련 정보를 확인하세요.'
                        : '동의보감에 기초한 맞춤형 제안입니다.'}
                  </p>
                </div>

                {searchResult ? (
                  <div className="space-y-16">
                    <RecommendedFoodsSection
                      foods={searchResult.foods}
                      onViewDetail={scrollToIngredients}
                    />
                    <VideoRecommendationSection videos={searchResult.videos} />
                    <div id="ingredients-section">
                      <IngredientInfoSection ingredients={searchResult.ingredients} />
                    </div>
                    <ProductListSection products={searchResult.products} />

                    {/* Disclaimer */}
                    <div className="p-6 bg-[var(--color-bg-warm)] rounded-xl text-center text-sm text-[var(--color-ink-faint)]">
                      이 정보는 건강에 대한 일반적인 참고 자료입니다. 전문적인 의학적 진단은 의사와 상담하세요.
                    </div>
                  </div>
                ) : (
                  <EmptyState query={searchedQuery} />
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
